import {useState,useRef,useEffect} from 'react';
import {prepararVinculoGoogle,vincularGoogle} from '../services/googleAuth';
import {mensagemGoogle} from '../utils/googleAuth';
import {BotaoGoogle} from './GoogleAcesso';
import useGoogleOcupado from './useGoogleOcupado';
import SenhaInput from './SenhaInput';
export default function VinculoGoogle({sessao}) {
  const [senha,setSenha]=useState(''),[preparado,setPreparado]=useState(false),[aviso,setAviso]=useState(''),[feito,setFeito]=useState(false),ocupado=useGoogleOcupado(),vivo=useRef(true);
  useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[]);
  const conectado=feito||sessao.providerData.some(p=>p.providerId==='google.com');
  async function executar(){setAviso('');try{if(!preparado){await prepararVinculoGoogle(senha);if(vivo.current){setSenha('');setPreparado(true);setAviso('Identidade confirmada. Continue com Google para vincular.');}}else{await vincularGoogle();if(vivo.current){setFeito(true);setAviso('Conta Google vinculada à sua conta atual.');}}}catch(e){if(vivo.current){setPreparado(false);setAviso(mensagemGoogle(e));}}}
  return <section className="card google-card"><h2>Vincular conta Google</h2>{conectado?<p>Google vinculado à sua conta atual.</p>:<><p>Continue usando sua conta atual e adicione outra forma de entrar.</p><div className="google-account"><strong>{sessao.displayName||sessao.email}</strong><small>Conta atual · grupo preservado</small></div>{!preparado&&<label>Confirme sua senha atual<SenhaInput value={senha} onChange={e=>setSenha(e.target.value)} autoComplete="current-password" disabled={ocupado}/></label>}<BotaoGoogle onClick={executar} disabled={ocupado||(!preparado&&!senha)}>{ocupado?'Conectando…':preparado?'Continuar com Google':'Confirmar e vincular Google'}</BotaoGoogle><p className="google-note">Seu grupo, histórico e assinatura permanecem na conta atual.</p></>}{aviso&&<p role="status" className="google-feedback">{aviso}</p>}</section>;
}
