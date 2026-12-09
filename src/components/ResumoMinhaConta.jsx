import {useContext,useEffect,useState} from 'react';
import {SessaoContext} from './ui/SessaoContext';
import {GrupoAtivoContext} from './GrupoAtivoContext';
import {consultarAssinatura} from '../services/assinaturas';
import {auth} from '../services/firebase';
import {ROLE_LABELS,normalizeRole} from '../utils/roles';
export default function ResumoMinhaConta({sessao,onNavigate}) {
 const perfil=useContext(SessaoContext),grupo=useContext(GrupoAtivoContext);
 const uid=sessao.uid,gid=perfil?.uid===uid?perfil.grupoId:null,chave=`${uid}:${gid||'legado'}`;
 const [resultado,setResultado]=useState(null);
 useEffect(()=>{let vivo=true;consultarAssinatura().then(r=>{if(vivo&&auth.currentUser?.uid===uid)setResultado({chave,nome:r?.modo==='ativo'?r.assinatura?.direitos?.nome:null});}).catch(()=>{if(vivo)setResultado({chave,nome:null});});return()=>{vivo=false;};},[uid,chave]);
 const papel=perfil?.uid===uid?ROLE_LABELS[normalizeRole(perfil.role)]:null;
 const provedores=sessao.providerData.map(p=>p.providerId==='google.com'?'Google':p.providerId==='password'?'E-mail e senha':p.providerId).join(' · ');
 return <section className="card minha-conta-resumo"><h2>Identidade e acesso</h2><dl>
  <div><dt>Nome</dt><dd>{perfil?.uid===uid&&perfil.nome||sessao.displayName||'Nome não informado'}</dd></div>
  <div><dt>E-mail</dt><dd>{sessao.email||'Não informado'}</dd></div>
  <div><dt>Autenticação</dt><dd>{provedores||'Não confirmada'}</dd></div>
  <div><dt>Grupo ativo</dt><dd>{grupo?.nome||'Sem grupo confirmado'}</dd></div>
  <div><dt>Papel no grupo</dt><dd>{grupo?.titular?'Titular · ':''}{papel||'Sem papel confirmado'}</dd></div>
  <div><dt>Plano vigente</dt><dd>{resultado?.chave===chave?resultado.nome||'Não foi possível confirmar o plano':'Consultando plano…'}</dd></div>
 </dl><button type="button" className="btn btn-secondary" onClick={()=>onNavigate('/planos')}>Consultar planos</button></section>;
}
