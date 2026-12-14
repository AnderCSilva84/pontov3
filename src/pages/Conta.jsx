import GoogleAcesso from '../components/GoogleAcesso';
import ResumoMinhaConta from '../components/ResumoMinhaConta';
import VinculoGoogle from '../components/VinculoGoogle';
import ExclusaoConta from '../components/ExclusaoConta';
import {retomarGoogleRedirect} from '../services/googleAuth';
import FotoPerfilEditor from '../components/FotoPerfilEditor';
import SenhaInput from '../components/SenhaInput';
import {ConfigurarAvisosAndroid} from '../components/NotificacoesAndroid';
import {androidPush} from '../services/pushNativo';
import {useEffect,useRef,useState} from 'react';
import {onAuthStateChanged} from 'firebase/auth';
import {auth} from '../services/firebase';
import {login,logout} from '../services/auth';
import {operarConta,solicitarExclusao,transferirAdministracao,concluirExclusao,reconciliarConta,descartarCapturasConta,lerReciboExclusao,limparContaLocal,atualizarContaAtual} from '../services/conta';
import {PageHeader} from '../components/ui';
import {Capacitor} from '@capacitor/core';
import {mensagemErroConta} from '../utils/contaFeedback';
const edicaoPlay = import.meta.env.VITE_AP1303_EDICAO === 'android-sem-cuidados';
export default function Conta({onNavigate}) {
 const [sessao,setSessao]=useState(null),[pedido,setPedido]=useState(null),[resumo,setResumo]=useState(null),[erro,setErro]=useState(''),[aviso,setAviso]=useState(''),[ocupado,setOcupado]=useState(false),[admins,setAdmins]=useState([]),[assistida,setAssistida]=useState(false),[recibo,setRecibo]=useState(()=>lerReciboExclusao());
 const versao=useRef(0),trava=useRef(false),revisao=useRef(0),ultimoUid=useRef(undefined);
 useEffect(()=>{
  const ciclo=versao,leituras=revisao;
  let vivo=true;
  async function carregar(v){
   const r=++revisao.current;
   try{const [res,f]=await atualizarContaAtual();if(vivo&&v===versao.current&&r===revisao.current&&!trava.current){setPedido(res.solicitacao);setResumo(f);setErro('');}}
   catch(e){if(vivo&&v===versao.current&&r===revisao.current)setErro(mensagemErroConta(e));}
  }
  const parar=onAuthStateChanged(auth,u=>{
   const uid=u?.uid||null;if(ultimoUid.current===uid)return;ultimoUid.current=uid;
   const v=++versao.current;revisao.current++;trava.current=false;setSessao(u);setPedido(null);setResumo(null);setAdmins([]);setAssistida(false);setErro('');setAviso('');setOcupado(false);setRecibo(u?null:lerReciboExclusao());
   if(u)carregar(v);
  });
  // O retorno apenas consulta o pedido existente; nunca reenvia uma exclusão.
  retomarGoogleRedirect().then(()=>{if(vivo&&auth.currentUser&&!trava.current)carregar(versao.current);}).catch(e=>{if(vivo)setErro(mensagemErroConta(e));});
  return()=>{vivo=false;ultimoUid.current=undefined;ciclo.current++;leituras.current++;parar();};
 },[]);
 async function executar(fn,aplicar){if(trava.current)return;trava.current=true;revisao.current++;setOcupado(true);setErro('');setAviso('');const v=versao.current;
  try{const r=await fn();if(v===versao.current)aplicar?.(r);}
  catch(e){if(v===versao.current){setErro(mensagemErroConta(e));
   if(['functions/deadline-exceeded','functions/unavailable','functions/internal'].includes(e.code))try{const [r,f]=await atualizarContaAtual();if(v===versao.current){setPedido(r.solicitacao);setResumo(f);if(['processando','concluida'].includes(r.solicitacao?.status)){setErro('');setAviso('Localizamos sua solicitação. Continue pelo andamento exibido nesta tela.');}}}catch{/* Mantém o erro quando o servidor ainda não confirmou o resultado. */}
  }}finally{if(v===versao.current){trava.current=false;setOcupado(false);}}}
 const atualizar=()=>executar(atualizarContaAtual,([r,f])=>{setPedido(r.solicitacao);setResumo(f);});
 useEffect(()=>{
  if(pedido?.status!=='processando'||!sessao)return;
  let tentativas=0;
  const timer=setInterval(()=>{if(tentativas>=20){clearInterval(timer);setAviso('O acompanhamento automático foi pausado. Use Conferir andamento para consultar novamente.');return;}if(!trava.current){tentativas++;atualizar();}},3000);
  return()=>clearInterval(timer);
 // Atualizar consulta somente status e fila; não envia uma nova confirmação.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[pedido?.status,sessao?.uid]);
 return <div className="page-bg"><main className="page-shell conta-painel"><PageHeader title="Minha conta" back={()=>onNavigate('/ponto')}/>
  {sessao&&<FotoPerfilEditor/>}
  {sessao&&<ResumoMinhaConta sessao={sessao} onNavigate={onNavigate}/>}
  {sessao&&androidPush()&&<ConfigurarAvisosAndroid/>}
  {sessao&&!edicaoPlay&&Capacitor.getPlatform()==='android'&&<section className="card"><h2>No Bolso</h2><button className="btn btn-secondary" onClick={()=>onNavigate('/integracoes/no-bolso')}>Consultar valores</button></section>}
  {!sessao?<section className="card"><h2>Excluir conta sem instalar o aplicativo</h2><p>Entre na própria conta para solicitar e confirmar a exclusão. Informar somente email ou protocolo não autoriza excluir.</p>
   {recibo&&<p role="status">{recibo.status==='concluida'?'Conta excluída. Históricos e dados compartilhados informados permanecem sob responsabilidade do grupo.':'Conclusão ainda não confirmada neste aparelho. Consulte o responsável pelo grupo com o protocolo.'} Protocolo: {recibo.protocolo}{recibo.limpezaPendente&&' A limpeza local precisa ser repetida neste aparelho.'}{recibo.reciboTemporario&&' Guarde o protocolo: este navegador não permitiu salvar o recibo.'}</p>}
   {recibo?.limpezaPendente&&<button className="btn btn-secondary" disabled={ocupado} onClick={()=>executar(()=>limparContaLocal(recibo.protocolo,recibo),()=>setRecibo(lerReciboExclusao()))}>Repetir limpeza local</button>}
   <GoogleAcesso disabled={ocupado}/><form className="compras-form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);e.currentTarget.reset();executar(()=>login(f.get('email'),f.get('senha')));}}><label className="field"><span>Email</span><input name="email" type="email" autoComplete="username" required/></label><label className="field"><span>Senha</span><SenhaInput name="senha" autoComplete="current-password" required/></label><button className="btn btn-primary" disabled={ocupado}>Entrar na própria conta</button></form>
   <button className="compras-link" onClick={()=>onNavigate('/recuperar-senha')}>Esqueci minha senha</button><p>Para recuperação operacional, procure o administrador responsável pelo seu grupo e informe somente o protocolo. Nunca envie sua senha.</p></section>:<>
   <VinculoGoogle key={sessao.uid} sessao={sessao}/><section className="card"><h2>Gerenciar minha conta</h2><p>Sair encerra a sessão neste aparelho e preserva sua conta e seu vínculo com o grupo.</p><button className="btn btn-secondary" disabled={ocupado} onClick={()=>logout()}>Sair da sessão</button><p>Desvincular-se de um grupo e excluir um grupo são operações distintas da exclusão da conta pessoal. Não estão disponíveis nesta tela. A exclusão pessoal abaixo respeita titularidade, assinatura e retenção; ela não apaga o grupo nem seus históricos.</p></section>
   <ExclusaoConta key={sessao.uid} sessao={sessao} pedido={pedido} resumo={resumo} ocupado={ocupado} admins={admins} assistida={assistida} onNavigate={onNavigate}
    verificar={pronto=>executar(atualizarContaAtual,([r,f])=>{setPedido(r.solicitacao);setResumo(f);pronto();})}
    solicitar={(senha,confirmar)=>executar(()=>solicitarExclusao(senha,confirmar),r=>{setPedido(r.solicitacao);setAviso('Solicitação registrada. Confira a confirmação definitiva abaixo.');})}
    concluir={(senha,confirmar,encerrar)=>executar(()=>concluirExclusao(senha,confirmar,encerrar),r=>setPedido(r.solicitacao))}
    reconciliar={()=>executar(reconciliarConta,setResumo)} descartar={()=>executar(descartarCapturasConta,setResumo)}
    consultarTitularidade={()=>executar(()=>operarConta({acao:'administradores'}),r=>{setAdmins(r.administradores);setAssistida(!!r.assistida);})}
    transferir={(senha,destino)=>executar(async()=>{await transferirAdministracao(senha,destino);return atualizarContaAtual();},([r,f])=>{setAdmins([]);setAviso('Titularidade transferida. Confira o andamento para continuar.');setPedido(r.solicitacao);setResumo(f);})}
    atualizar={atualizar}/>
  </>}{ocupado&&!sessao&&<p role="status" className="mensagem">Aguarde a confirmação de identidade.</p>}{erro&&<p role="alert" className="mensagem erro">{erro}</p>}{aviso&&<p role="status" className="mensagem">{aviso}</p>}
 </main></div>;
}
