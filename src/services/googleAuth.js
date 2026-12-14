import {GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,signInWithCredential,linkWithPopup,linkWithRedirect,linkWithCredential,reauthenticateWithPopup,reauthenticateWithRedirect,reauthenticateWithCredential,EmailAuthProvider} from 'firebase/auth';
import {Capacitor,registerPlugin} from '@capacitor/core';
import {auth,firebaseConfig} from './firebase';
import {criarFluxoGoogle,falhaGoogle,retornoGoogleValido} from '../utils/googleAuth';

const ponte = registerPlugin('GoogleIdentity');
let ocupado = false, preparo = null, retomada,confirmacaoRedirect=null;
const listeners = new Set();
const avisar = value => { ocupado=value; for(const fn of listeners)fn(); };
export const googleOcupado = () => ocupado;
export const observarGoogle = fn => {listeners.add(fn);return()=>listeners.delete(fn);};
export function exigirAcessoLivre() {if(ocupado)throw falhaGoogle('google/ocupado');}
export async function executarAutenticacao(fn) {exigirAcessoLivre();avisar(true);try{return await fn();}finally{avisar(false);}}
const chave = () => `ap1303-google-redirect:${firebaseConfig.projectId}`;
const provider = () => {const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p;};
const mobileWeb = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.matchMedia?.('(display-mode: standalone)').matches;
const fluxo = criarFluxoGoogle({
  usuario:()=>auth.currentUser,nativo:()=>Capacitor.isNativePlatform(),
  tokenNativo:async()=>{if(Capacitor.getPlatform()!=='android')throw falhaGoogle('google/configuracao');return (await ponte.signIn()).idToken;},
  credencial:token=>GoogleAuthProvider.credential(token),
  entrar:c=>signInWithCredential(auth,c),vincular:(u,c)=>linkWithCredential(u,c),reautenticar:(u,c)=>reauthenticateWithCredential(u,c),
  web:(acao,u)=>{
    if(import.meta.env.VITE_GOOGLE_REDIRECT_READY==='true' && mobileWeb()) {
      if(auth.config.authDomain!==window.location.hostname)throw falhaGoogle('google/configuracao');
      try{sessionStorage.setItem(chave(),JSON.stringify({acao,uid:u?.uid||null,criado:Date.now(),projeto:firebaseConfig.projectId}));}catch{throw falhaGoogle('google/configuracao');}
      const iniciar=acao==='entrar'?()=>signInWithRedirect(auth,provider()):acao==='vincular'?()=>linkWithRedirect(u,provider()):()=>reauthenticateWithRedirect(u,provider());
      return iniciar().then(()=>({redirect:true}));
    }
    return acao==='entrar'?signInWithPopup(auth,provider()):acao==='vincular'?linkWithPopup(u,provider()):reauthenticateWithPopup(u,provider());
  },alterado:avisar,
});
export const entrarGoogle = () => {exigirAcessoLivre();return fluxo.executar();};
export async function prepararVinculoGoogle(senha) {
  exigirAcessoLivre();const u=auth.currentUser;if(!u)throw falhaGoogle('google/sessao');
  avisar(true);preparo=null;
  try{
    if(u.providerData.some(p=>p.providerId==='password'))await reauthenticateWithCredential(u,EmailAuthProvider.credential(u.email,senha));
    else throw falhaGoogle('google/confirmacao');
    if(auth.currentUser?.uid!==u.uid)throw falhaGoogle('google/sessao');
    preparo={uid:u.uid,ate:Date.now()+180000};return u.uid;
  }finally{avisar(false);}
}
export function vincularGoogle() {
  exigirAcessoLivre();
  if(!preparo||preparo.uid!==auth.currentUser?.uid||preparo.ate<Date.now())throw falhaGoogle('google/confirmacao');
  preparo=null;return fluxo.executar('vincular');
}
export const reautenticarGoogle = () => {
  exigirAcessoLivre();const anterior=confirmacaoRedirect;confirmacaoRedirect=null;
  if(anterior?.uid===auth.currentUser?.uid&&anterior.ate>Date.now())return Promise.resolve(auth.currentUser);
  return fluxo.executar('reautenticar');
};
export async function limparSelecaoGoogle() {
  preparo=null;confirmacaoRedirect=null;
  if(Capacitor.getPlatform()==='android')await ponte.clear().catch(()=>{});
}
export function retomarGoogleRedirect() {
  if(Capacitor.isNativePlatform())return Promise.resolve(null);
  if(!retomada){
    let meta=null;try{meta=JSON.parse(sessionStorage.getItem(chave())||'null');}catch{/* Sem armazenamento próprio de credencial. */}
    const pendente=!!meta;
    if(pendente)avisar(true);
    retomada=getRedirectResult(auth).then(resultado=>{
      const acao=retornoGoogleValido(meta,resultado,firebaseConfig.projectId,auth.currentUser?.uid);
      if(meta&&resultado&&!acao)throw falhaGoogle('google/sessao');
      if(acao==='reautenticar')confirmacaoRedirect={uid:resultado.user.uid,ate:Date.now()+120000};
      return acao==='reautenticar'?'Identidade confirmada. Repita a ação desejada e suas confirmações.':acao==='vincular'?'Conta Google vinculada à sua conta atual.':null;
    }).finally(()=>{try{sessionStorage.removeItem(chave());}catch{/* O SDK controla o resultado, sem credencial armazenada pelo app. */}if(pendente)avisar(false);});
  }
  return retomada;
}
