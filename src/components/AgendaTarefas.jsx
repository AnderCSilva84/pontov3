import { dataExibicao, competenciaExibicao } from '../utils/datasExibicao.js';
import { collection, doc } from '../services/dadosGrupo';
import { useEffect, useState } from 'react';
import { onSnapshot, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import { dataIsoLocal, feriadosBrasil } from '../utils/feriados';
import { normalizeRole } from '../utils/roles';
import { Icon, Segmented, LoadingState, EmptyState, Feedback, Input, Badge } from './ui';
import {TarefasResumo,TarefasProgresso} from './TarefasResumo';
import {filtrarTarefasStatus} from '../utils/tarefasAgenda';
const dias = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
export default function AgendaTarefas({ user, fixas, avulsas, editar, podeEditar, carregando }) {
  const [filtro,setFiltro]=useState('total');
  const [visao,setVisao] = useState('hoje'), [data,setData] = useState(dataIsoLocal), [conclusoes,setConclusoes] = useState({ chave:'', ids:new Set() }), [salvando,setSalvando] = useState(''), [erro,setErro] = useState('');
  const funcionarioId = user.funcionarioId || user.uid;
  const podeConcluir = ['admin','funcionario'].includes(normalizeRole(user.role));
  useEffect(() => {
    if (!podeConcluir) return;
    return onSnapshot(query(collection(db,'funcionarios',funcionarioId,'conclusoesRotina'),where('dataKey','==',data)), snap => setConclusoes({chave:funcionarioId+'_'+data,ids:new Set(snap.docs.map(d=>d.data().tarefaId))}),()=>setErro('Não foi possível consultar as conclusões.'));
  },[funcionarioId,data,podeConcluir]);
  const selecionada = new Date(data+'T12:00:00'), hoje = dataIsoLocal();
  const itens = [...fixas.filter(t=>Number(t.diaSemana)===selecionada.getDay()).map(t=>({...t,tipoAgenda:'fixa',feita:conclusoes.chave===funcionarioId+'_'+data&&conclusoes.ids.has(t.id)})),...avulsas.filter(t=>t.dataAgendada===data).map(t=>({...t,tipoAgenda:'avulsa',feita:t.concluida===true}))];
  const concluidas = itens.filter(t=>t.feita).length;
  const visiveis=filtrarTarefasStatus(itens,filtro);
  const inicio = new Date(selecionada); inicio.setDate(inicio.getDate()-((inicio.getDay()+6)%7));
  const semana = Array.from({length:7},(_,i)=>{const d=new Date(inicio);d.setDate(d.getDate()+i);return d;});
  const mes = new Date(selecionada.getFullYear(),selecionada.getMonth(),1), feriados = feriadosBrasil(mes.getFullYear());
  async function concluir(t) {
    if (salvando || t.feita || !podeConcluir || data!==hoje) return;
    setSalvando(t.id);setErro('');
    try { if(t.tipoAgenda==='fixa') await setDoc(doc(db,'funcionarios',funcionarioId,'conclusoesRotina',`${data}_${t.id}`),{tarefaId:t.id,dataKey:data,concluidaEm:serverTimestamp(),concluidaPor:funcionarioId});
      else await updateDoc(doc(db,'tarefas',t.id),{concluida:true,concluidaEm:serverTimestamp(),concluidaPor:funcionarioId});
    }catch{setErro('Não foi possível concluir a tarefa. Tente novamente.');}finally{setSalvando('');}
  }
  if (erro) return <Feedback tone="danger">{erro}</Feedback>;
  if (carregando || podeConcluir && conclusoes.chave !== funcionarioId+'_'+data) return <LoadingState skeleton>Carregando tarefas…</LoadingState>;
  return <section className="agenda-dia" aria-label="Agenda de tarefas"><TarefasResumo total={itens.length} concluidas={concluidas} filtro={filtro} onFiltro={setFiltro}/><div className="tarefas-agenda-cabecalho"><div><span className="tarefas-eyebrow">Sua agenda</span><h2>{dataExibicao(data)}</h2></div></div><div className="tarefas-agenda-filtros"><Segmented value={visao} onChange={v=>{setVisao(v);if(v==='hoje')setData(hoje);}} label="Visualização das tarefas" options={[["hoje","Hoje"],["semana","Semana"],["mes","Mês"]]}/>
    <Input label="Data das tarefas" type="date" value={data} onChange={e=>{if(e.target.value)setData(e.target.value);}}/></div>
    {visao==='semana' && <div className="agenda-datas">{semana.map(d=><button key={dataIsoLocal(d)} className={data===dataIsoLocal(d)?'active':''} onClick={()=>setData(dataIsoLocal(d))}><small>{dias[d.getDay()]}</small><b>{d.getDate()}</b></button>)}</div>}
    {visao==='mes' && <section className="card"><div className="section-header"><button className="icon-button" aria-label="Mês anterior" onClick={()=>setData(dataIsoLocal(new Date(mes.getFullYear(),mes.getMonth()-1,1)))}>‹</button><h2>{competenciaExibicao(dataIsoLocal(mes).slice(0,7))}</h2><button className="icon-button" aria-label="Próximo mês" onClick={()=>setData(dataIsoLocal(new Date(mes.getFullYear(),mes.getMonth()+1,1)))}>›</button></div><div className="calendario-grid calendario-semana">{dias.map(d=><span key={d}>{d}</span>)}</div><div className="calendario-grid">{Array.from({length:mes.getDay()},(_,i)=><span key={'v'+i}/>)}{Array.from({length:new Date(mes.getFullYear(),mes.getMonth()+1,0).getDate()},(_,i)=>{const d=new Date(mes.getFullYear(),mes.getMonth(),i+1),key=dataIsoLocal(d),q=fixas.filter(t=>Number(t.diaSemana)===d.getDay()).length+avulsas.filter(t=>t.dataAgendada===key).length;return <button className={'agenda-mes-dia '+(key===data?'active':'')} key={key} aria-label={`${i+1}: ${q} tarefas${feriados[key]?', '+feriados[key]:''}`} onClick={()=>setData(key)}><b>{i+1}</b>{q>0&&<small>{q}</small>}{feriados[key]&&<span title={feriados[key]}>•</span>}</button>;})}</div></section>}
    <TarefasProgresso total={itens.length} concluidas={concluidas}/>
    {erro&&<p className="mensagem erro" role="alert">{erro}</p>}
    {itens.length>0&&visiveis.length===0&&<EmptyState title={filtro==='pendentes'?'Nenhuma tarefa pendente nesta data.':'Nenhuma tarefa concluída nesta data.'}/>}<p className="sr-only" role="status">{visiveis.length} tarefas exibidas</p>{itens.length===0&&<EmptyState title="Nenhuma tarefa para esta data."/>}
    {['manha','tarde','noite'].map(turno=>{const grupo=visiveis.filter(t=>(t.turno||'manha')===turno);return grupo.length>0&&<section className="tarefas-turno" key={turno}><div className="tarefas-turno-titulo"><h2>{{manha:'Manhã',tarde:'Tarde',noite:'Noite'}[turno]}</h2><span>{grupo.length} {grupo.length===1?'tarefa':'tarefas'}</span></div><div className="tarefas-turno-lista">{grupo.map(t=><article className={`agenda-linha agenda-tarefa ${t.feita?'agenda-tarefa-concluida':''}`} key={t.tipoAgenda+t.id}><button className={'check-button '+(t.feita?'done':'')} aria-label={t.feita?`${t.titulo}: concluída`:`Concluir ${t.titulo}`} disabled={t.feita||!podeConcluir||data!==hoje||Boolean(salvando)} onClick={()=>concluir(t)}>{t.feita?<Icon name="check"/>:<span className="agenda-check-vazio" aria-hidden="true"/>}</button><div className="agenda-tarefa-texto"><div className="agenda-tarefa-meta"><span className="agenda-tarefa-horario"><Icon name="clock"/>{t.horario||'Sem horário'}</span><span className="agenda-tarefa-tipo">{t.tipoAgenda==='fixa'?'Rotina fixa':'Tarefa avulsa'}</span></div><strong>{t.titulo}</strong><Badge tone={t.feita?'success':'warning'}>{t.feita?'Concluída':'Pendente'}</Badge></div>{podeEditar&&<button className="icon-button" aria-label={`Detalhes de ${t.titulo}`} onClick={()=>editar(t,t.tipoAgenda)}><Icon name="chevron"/></button>}</article>)}</div></section>;})}
  </section>;
}
