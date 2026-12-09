import GoogleAcesso from '../components/GoogleAcesso';
import ResumoMinhaConta from '../components/ResumoMinhaConta';
import VinculoGoogle from '../components/VinculoGoogle';
import ConfirmacaoIdentidade from '../components/ConfirmacaoIdentidade';
import FotoPerfilEditor from '../components/FotoPerfilEditor';
import SenhaInput from '../components/SenhaInput';
import {ConfigurarAvisosAndroid} from '../components/NotificacoesAndroid';
import {androidPush} from '../services/pushNativo';
import {useEffect,useRef,useState} from 'react';
import {onAuthStateChanged} from 'firebase/auth';
import {auth} from '../services/firebase';
import {login,logout} from '../services/auth';
import {operarConta,resumoLocalConta,solicitarExclusao,transferirAdministracao,concluirExclusao,reconciliarConta,descartarCapturasConta,lerReciboExclusao,limparContaLocal,atualizarContaAtual} from '../services/conta';
import {PageHeader} from '../components/ui';
import {Capacitor} from '@capacitor/core';
import {mensagemErroConta} from '../utils/contaFeedback';
const edicaoPlay = import.meta.env.VITE_AP1303_EDICAO === 'android-sem-cuidados';
const nomes={aguardando_analise:'Solicitação registrada — exclusão ainda não iniciada',processando:'Exclusão em processamento',falha_recuperavel:'Processamento interrompido — pode ser retomado',concluida:'Conta excluída'};
export default function Conta({onNavigate}) {
 const [sessao,setSessao]=useState(null),[pedido,setPedido]=useState(null),[,setResumo]=useState(null),[erro,setErro]=useState(''),[aviso,setAviso]=useState(''),[ocupado,setOcupado]=useState(false),[admins,setAdmins]=useState([]),[recibo,setRecibo]=useState(()=>lerReciboExclusao());
 const versao=useRef(0),trava=useRef(false);
 useEffect(()=>{
  const ciclo=versao;
  const parar=onAuthStateChanged(auth,u=>{
   const v=++versao.current;setSessao(u);setPedido(null);setResumo(null);setAdmins([]);setErro('');setAviso('');setOcupado(false);setRecibo(u?null:lerReciboExclusao());
   if(u)Promise.all([operarConta({acao:'status'}),resumoLocalConta().catch(()=>null)]).then(async([r,f])=>{if(v===versao.current){if(r.solicitacao?.status==='concluida'){await limparContaLocal(u.uid,r.solicitacao);return;}setPedido(r.solicitacao);setResumo(f);}}).catch(()=>{if(v===versao.current)setErro('Não foi possível consultar. Confira a conexão e toque em Atualizar status.');});
  });return()=>{ciclo.current++;parar();};
 },[]);
 async function executar(fn,aplicar){if(trava.current)return;trava.current=true;setOcupado(true);setErro('');setAviso('');const v=versao.current;
  try{const r=await fn();if(v===versao.current)aplicar?.(r);}catch(e){if(v===versao.current)setErro(mensagemErroConta(e));}finally{trava.current=false;if(v===versao.current)setOcupado(false);}}
 const atualizar=()=>executar(atualizarContaAtual,([r,f])=>{setPedido(r.solicitacao);setResumo(f);});
 const transferir=pedido?.motivos?.some(m=>['ultimo_administrador','transferir_titularidade'].includes(m));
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
   <details className="card"><summary>Excluir minha conta</summary><p>Ao confirmar a exclusão definitiva, serão removidos seu login, perfil de acesso, vínculo, inscrições de dispositivos e integrações pessoais. Você perderá o acesso e não poderá entrar novamente nessa conta.</p><p>Seu grupo não será apagado. Ponto, folha, comprovantes, cadastro trabalhista, compras, preços, tarefas, cuidados e autorias compartilhadas serão preservados para continuidade e auditoria do grupo. Esses dados ainda podem identificar você; não são anônimos. O titular do grupo define o prazo e o tratamento final com orientação contábil/jurídica.</p><p>Capturas nunca enviadas exigem envio ou descarte explícito. Resultados online desconhecidos precisam ser reconciliados. Pendências já recebidas e marcações confirmadas continuam salvos no Tá no Ponto, sem aprovação ou rejeição automática.</p><p>A limpeza local atinge somente esta conta neste aparelho. Repita nos outros aparelhos usados. PDFs temporários de versões anteriores podem permanecer no cache do aparelho. Arquivos já salvos, impressos ou compartilhados externamente não podem ser revogados pelo app.</p>
   {pedido&&<><p role="status">{nomes[pedido.status]||pedido.status}</p><p>Protocolo: {pedido.protocolo}{pedido.etapa&&` · Etapa: ${pedido.etapa}`}</p></>}
   {transferir&&<><p>No Free, escolha um integrante ativo para receber a titularidade; o servidor mantém um único administrador. Se houver cobrança paga, a transferência exige atendimento assistido. Para um grupo sem outros membros, confirme o encerramento de acesso abaixo; históricos permanecem.</p><button className="btn btn-secondary" disabled={ocupado} onClick={()=>onNavigate('/admin')}>Abrir Gestão</button><button className="btn btn-secondary" disabled={ocupado} onClick={()=>executar(()=>operarConta({acao:'administradores'}),r=>{setAdmins(r.administradores);if(r.assistida)setAviso(r.mensagem);else if(!r.administradores.length)setAviso('Nenhum integrante elegível disponível para transferência.');})}>Escolher novo titular</button></>}
   {(!pedido||!pedido.etapa)&&<form className="compras-form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);e.currentTarget.reset();executar(()=>solicitarExclusao(f.get('senha'),f.get('confirmar')==='on'),r=>{setPedido(r.solicitacao);setAviso('Solicitação registrada. Sua conta ainda não foi excluída. Leia as condições abaixo e confirme a exclusão definitiva.');});}}><ConfirmacaoIdentidade sessao={sessao}/><label><input name="confirmar" type="checkbox" required/> Quero registrar a solicitação; a exclusão definitiva exige outra confirmação.</label><button className="btn btn-secondary" disabled={ocupado}>Confirmar identidade e registrar solicitação</button></form>}
   {pedido&&!['processando','concluida'].includes(pedido.status)&&<>
    <button className="btn btn-secondary" disabled={ocupado} onClick={()=>executar(reconciliarConta,setResumo)}>Reconciliar resultados desconhecidos</button>
    <button className="compras-link" disabled={ocupado} onClick={()=>executar(descartarCapturasConta,setResumo)}>Descartar capturas offline nunca enviadas</button>
    <form className="compras-form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);e.currentTarget.reset();executar(()=>concluirExclusao(f.get('senha'),f.get('confirmar')==='on',f.get('encerrar')==='on'),r=>setPedido(r.solicitacao));}}><ConfirmacaoIdentidade sessao={sessao}/><label><input type="checkbox" name="encerrar"/> Se eu for o único membro ativo e titular, encerrar o acesso ao grupo, preservando seus históricos.</label><label><input name="confirmar" type="checkbox" required/> Entendi os dados removidos e retidos e confirmo excluir definitivamente minha conta.</label><button className="btn btn-danger" disabled={ocupado}>{pedido.status==='falha_recuperavel'?'Retomar exclusão':'Excluir definitivamente minha conta'}</button></form>
   </>}
   {pedido?.status==='processando'&&<p>Não é necessário manter o app aberto. Consulte pelo botão abaixo, sem atualização automática. Se perder a sessão antes do recibo final, o responsável pode conferir e retomar pelo protocolo do pedido.</p>}
   {admins.length>0&&<form className="compras-form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);e.currentTarget.reset();executar(()=>transferirAdministracao(f.get('senha'),f.get('destinatario')),()=>{setAdmins([]);setAviso('Titularidade transferida. Atualize o status e confirme a exclusão quando desejar.');});}}><label className="field"><span>Novo titular</span><select name="destinatario" required>{admins.map(a=><option key={a.uid} value={a.uid}>{a.nome}</option>)}</select></label><ConfirmacaoIdentidade sessao={sessao}/><label><input type="checkbox" required/> Confirmo a transferência.</label><button className="btn btn-primary" disabled={ocupado}>Transferir administração</button></form>}
   <button className="btn btn-secondary" disabled={ocupado} onClick={atualizar}>Atualizar status</button></details>
  </>}{ocupado&&<p role="status" className="mensagem">Aguarde a confirmação de identidade e a resposta do servidor. Não é necessário repetir o envio.</p>}{erro&&<p role="alert" className="mensagem erro">{erro}</p>}{aviso&&<p role="status" className="mensagem">{aviso}</p>}
 </main></div>;
}
