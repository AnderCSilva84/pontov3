import {horariosDoDia} from '../utils/tarefasAgenda';
import { cadastrarTarefa } from '../services/tarefasCadastro';
import { dataExibicao } from '../utils/datasExibicao.js';
import PratosDia from '../components/PratosDia';
import { collection, doc } from '../services/dadosGrupo';
import useDialogFocus from '../utils/useDialogFocus';
import { PageHeader, Accordion, Button, Card, Feedback, Icon } from '../components/ui';
import AgendaTarefas from '../components/AgendaTarefas';
import { useEffect, useState, useRef, useCallback } from "react";
import { onSnapshot, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from "../services/firebase";
import BottomNav from "../components/BottomNav";
import { canCreateTasks } from "../utils/roles";
import { dataIsoLocal } from "../utils/feriados";
import "../styles/tarefas.css";
import "../styles/tarefas-corporate.css";
import "../styles/nav.css";

const DIAS_FORM = [
  { value: 1, label: "Segunda-feira" }, { value: 2, label: "Terça-feira" },
  { value: 3, label: "Quarta-feira" }, { value: 4, label: "Quinta-feira" },
  { value: 5, label: "Sexta-feira" }, { value: 6, label: "Sábado" },
];

export default function Tarefas({ user, onNavigate, rotaAtual }) {
  const [hoje,setHoje]=useState(dataIsoLocal);
  useEffect(()=>{const atualizar=()=>setHoje(dataIsoLocal());const timer=setInterval(atualizar,60000);window.addEventListener('focus',atualizar);return()=>{clearInterval(timer);window.removeEventListener('focus',atualizar);};},[]);
  const podeCriar = canCreateTasks(user);
  const [titulo, setTitulo] = useState("");
  const [diaSemana, setDiaSemana] = useState(1);
  const [turno, setTurno] = useState("manha");
  const [horario, setHorario] = useState("");
  const [tarefas, setTarefas] = useState([]);
  const [fontesCarregadas,setFontesCarregadas] = useState({fixas:false,avulsas:false});
  const [tarefasAvulsas, setTarefasAvulsas] = useState([]);
  const [tituloAvulsa, setTituloAvulsa] = useState("");
  const [dataAvulsa, setDataAvulsa] = useState(dataIsoLocal());
  const [turnoAvulsa, setTurnoAvulsa] = useState("manha");
  const [horarioAvulsa, setHorarioAvulsa] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [edicao, setEdicao] = useState(null);
  const tentativaFixa = useRef(null), tentativaAvulsa = useRef(null);
  const dialogRef = useRef(null);
  const fecharDialog = useCallback(() => setEdicao(null), []);
  useDialogFocus(dialogRef, Boolean(edicao), fecharDialog);

  useEffect(() => {
    if (!user) return undefined;
    return onSnapshot(collection(db, "tarefasSemanais"), (snapshot) => {
      setTarefas(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).filter((item) => item.ativa !== false)); setFontesCarregadas(antes=>({...antes,fixas:true}));
    }, () => setErro("Não foi possível carregar as tarefas semanais."));
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    return onSnapshot(collection(db, "tarefas"), (snapshot) => {
      setTarefasAvulsas(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))); setFontesCarregadas(antes=>({...antes,avulsas:true}));
    }, () => setErro("Não foi possível carregar as tarefas avulsas."));
  }, [user]);

  async function adicionar(event) {
    event.preventDefault(); if (!titulo.trim() || !podeCriar) return;
    setSalvando(true); setErro("");
    try {
      const dados = { titulo: titulo.trim(), diaSemana: Number(diaSemana), turno, horario: horario || '' };
      const chave = JSON.stringify(dados);
      if (tentativaFixa.current?.chave !== chave) tentativaFixa.current = { chave, id: crypto.randomUUID() };
      await cadastrarTarefa('fixa', tentativaFixa.current.id, dados);
      tentativaFixa.current = null;
      setTitulo("");
      setHorario("");
    } catch (e) { setErro(e.code?.startsWith("functions/") && e.code !== "functions/internal" ? e.message : "Não foi possível cadastrar a tarefa."); }
    finally { setSalvando(false); }
  }

  async function adicionarAvulsa(event) {
    event.preventDefault();
    if (!tituloAvulsa.trim() || !dataAvulsa || !podeCriar) return;
    setSalvando(true); setErro("");
    try {
      const dados = { titulo: tituloAvulsa.trim(), dataAgendada: dataAvulsa, turno: turnoAvulsa, horario: horarioAvulsa || '' };
      const chave = JSON.stringify(dados);
      if (tentativaAvulsa.current?.chave !== chave) tentativaAvulsa.current = { chave, id: crypto.randomUUID() };
      await cadastrarTarefa('avulsa', tentativaAvulsa.current.id, dados);
      tentativaAvulsa.current = null;
      setTituloAvulsa("");
      setHorarioAvulsa("");
    } catch (e) { setErro(e.code?.startsWith("functions/") && e.code !== "functions/internal" ? e.message : "Não foi possível cadastrar a tarefa avulsa."); }
    finally { setSalvando(false); }
  }

  async function excluirTarefaFixa(tarefa) {
    if (!podeCriar || !window.confirm('Excluir esta tarefa?')) return;
    setErro("");
    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, "tarefasSemanais", tarefa.id));
      batch.set(doc(collection(db, "notificacoes")), {
        titulo: "Rotina fixa atualizada",
        mensagem: `A tarefa “${tarefa.titulo}” foi removida da rotina.`,
        tipo: "tarefa_fixa_removida",
        criadoEm: serverTimestamp(),
        criadoPor: user.uid,
      });
      await batch.commit();
    } catch {
      setErro("Não foi possível excluir a tarefa fixa.");
    }
  }

  async function excluirTarefaAvulsa(tarefa) {
    if (!podeCriar || !window.confirm('Excluir esta tarefa?')) return;
    setErro("");
    try {
      await writeBatch(db).delete(doc(db, "tarefas", tarefa.id)).commit();
    } catch {
      setErro("Não foi possível excluir a tarefa avulsa.");
    }
  }

  function tarefasDoDia(dia) {
    return tarefas.filter((item) => Number(item.diaSemana) === dia);
  }

  function avulsasDoDia(dia) {
    return tarefasAvulsas.filter((item) => {
      const [ano, mesNumero, dataDia] = String(item.dataAgendada || "").split("-").map(Number);
      return ano && mesNumero && dataDia && new Date(ano, mesNumero - 1, dataDia).getDay() === dia;
    });
  }

  function renderGrupoDia(dia, incluirAvulsas = false) {
    const fixas = tarefasDoDia(dia.value);
    const avulsas = incluirAvulsas ? avulsasDoDia(dia.value) : [];
    const itens = [
      ...fixas.map((item) => ({ ...item, tipoEdicao: "fixa" })),
      ...avulsas.map((item) => ({ ...item, tipoEdicao: "avulsa" })),
    ];
    return <Accordion className="tarefas-dia-grupo" key={`${incluirAvulsas ? "gerenciar" : "rotina"}-${dia.value}`} title={<><span>{dia.label}</span><b>{itens.length}</b></>}>{itens.length ? <div className="tarefas-itens">{itens.map((item) => <div className="tarefas-item" key={`${item.tipoEdicao}-${item.id}`}><div><strong>{item.titulo}</strong><span className="tarefas-por">{item.tipoEdicao === "avulsa" ? `Avulsa · ${dataExibicao(item.dataAgendada)}` : `Toda semana · ${item.turno === "tarde" ? "Tarde" : "Manhã"}`}{item.horario ? ` · ${item.horario}` : ""}</span></div>{podeCriar && <div className="tarefas-item-acoes"><button type="button" className="btn btn-secondary tarefas-concluir" onClick={() => iniciarEdicao(item, item.tipoEdicao)}>Editar</button><button type="button" className="btn btn-danger tarefas-concluir" onClick={() => item.tipoEdicao === "fixa" ? excluirTarefaFixa(item) : excluirTarefaAvulsa(item)}>Excluir</button></div>}</div>)}</div> : <p className="text-muted tarefas-dia-vazio">Nenhuma tarefa neste dia.</p>}</Accordion>;
  }

  function iniciarEdicao(tarefa, tipo) {
    setEdicao({
      id: tarefa.id,
      tipo,
      titulo: tarefa.titulo || "",
      horario: tarefa.horario || "",
      turno: tarefa.turno || "manha",
      diaSemana: Number(tarefa.diaSemana) || 1,
      dataAgendada: tarefa.dataAgendada || dataIsoLocal(),
    });
    setErro("");
  }

  async function salvarEdicao(event) {
    event.preventDefault();
    if (!edicao?.titulo?.trim() || !podeCriar) return;
    setSalvando(true); setErro("");
    try {
      if (edicao.tipo === "fixa") {
        await updateDoc(doc(db, "tarefasSemanais", edicao.id), {
          titulo: edicao.titulo.trim(),
          horario: edicao.horario || "",
          turno: edicao.turno,
          diaSemana: Number(edicao.diaSemana),
          atualizadoEm: serverTimestamp(),
          atualizadoPor: user.uid,
        });
      } else {
        const [ano, numeroMes, dia] = edicao.dataAgendada.split("-").map(Number);
        const data = new Date(ano, numeroMes - 1, dia);
        await updateDoc(doc(db, "tarefas", edicao.id), {
          titulo: edicao.titulo.trim(),
          horario: edicao.horario || "",
          turno: edicao.turno,
          dataAgendada: edicao.dataAgendada,
          diaSemana: ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"][data.getDay()],
          atualizadoEm: serverTimestamp(),
          atualizadoPor: user.uid,
        });
      }
      setEdicao(null);
    } catch {
      setErro("Não foi possível atualizar a tarefa.");
    } finally {
      setSalvando(false);
    }
  }

  if (!user) return <div className="page-bg page-tarefas"><main className="page-shell tarefas-shell tarefas-corporate"><h1>Tarefas semanais</h1><p className="text-muted">Entre no aplicativo para visualizar o calendário.</p></main><BottomNav activePath={rotaAtual} onNavigate={onNavigate} user={user} /></div>;
  return (
    <div className="page-bg page-tarefas"><main className="page-shell tarefas-shell tarefas-corporate">
      <PageHeader title="Tarefas" subtitle="Tarefas e cardápio do seu grupo." />
      <PratosDia user={user} />
      <div className="tarefas-workspace"><div className="tarefas-workspace-agenda"><AgendaTarefas carregando={(!fontesCarregadas.fixas || !fontesCarregadas.avulsas) && !erro} user={user} fixas={tarefas} avulsas={tarefasAvulsas} editar={iniciarEdicao} podeEditar={podeCriar} /></div><aside className="tarefas-workspace-tools" aria-label="Planejamento de tarefas"><header className="tarefas-planejamento-titulo"><span className="tarefas-eyebrow">Organização</span><h2>Planeje a rotina</h2><p>Cadastros e horários da equipe em um só lugar.</p></header>

      {podeCriar && <Accordion className="card tarefas-expansivel tarefas-criacao tarefas-criacao-fixa" title={<><span className="tarefas-criacao-icone"><Icon name="calendar"/></span><span><strong>Cadastrar tarefa semanal</strong><small>Repita nos dias da rotina</small></span><span className="tarefas-criacao-abrir" aria-hidden="true">+</span></>}><form className="tarefas-card tarefas-form-semanal" onSubmit={adicionar}><label className="field"><span>Tarefa fixa</span><input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex: Trocar roupa de cama" required /></label><label className="field"><span>Repete toda</span><select value={diaSemana} onChange={(e) => setDiaSemana(e.target.value)}>{DIAS_FORM.map((dia) => <option key={dia.value} value={dia.value}>{dia.label}</option>)}</select></label><label className="field"><span>Período</span><select value={turno} onChange={(e) => setTurno(e.target.value)}><option value="manha">Manhã</option><option value="tarde">Tarde</option></select></label><label className="field"><span>Horário (opcional)</span><input type="time" value={horario} onChange={(e) => setHorario(e.target.value)} /></label><Button type="submit" variant="primary" className="btn btn-primary" disabled={salvando}>{salvando ? "Salvando..." : "Cadastrar tarefa fixa"}</Button></form></Accordion>}
      {podeCriar && <Accordion className="card tarefas-expansivel tarefas-criacao tarefas-criacao-avulsa" title={<><span className="tarefas-criacao-icone"><Icon name="plus"/></span><span><strong>Criar tarefa avulsa</strong><small>Uma atividade para uma data</small></span><span className="tarefas-criacao-abrir" aria-hidden="true">+</span></>}><form className="tarefas-card tarefas-form-semanal" onSubmit={adicionarAvulsa}><label className="field"><span>Tarefa avulsa</span><input value={tituloAvulsa} onChange={(e) => setTituloAvulsa(e.target.value)} placeholder="Ex: Limpar os vidros" required /></label><label className="field"><span>Data</span><input type="date" value={dataAvulsa} onChange={(e) => setDataAvulsa(e.target.value)} required /></label><label className="field"><span>Período</span><select value={turnoAvulsa} onChange={(e) => setTurnoAvulsa(e.target.value)}><option value="manha">Manhã</option><option value="tarde">Tarde</option></select></label><label className="field"><span>Horário (opcional)</span><input type="time" value={horarioAvulsa} onChange={(e) => setHorarioAvulsa(e.target.value)} /></label><Button type="submit" variant="secondary" className="btn btn-secondary" disabled={salvando}>{salvando ? "Salvando..." : "Criar tarefa avulsa"}</Button></form></Accordion>}
      {erro && <Feedback tone="danger">{erro}</Feedback>}
      {podeCriar && <Accordion className="card tarefas-expansivel" title={<>Gerenciar tarefas por dia <b>{tarefas.length + tarefasAvulsas.length}</b></>}><div className="tarefas-dias-grupos">{DIAS_FORM.map((dia) => renderGrupoDia(dia, true))}</div></Accordion>}
      {edicao && <div ref={dialogRef} className="tarefas-edicao-overlay" role="dialog" aria-modal="true" aria-label="Editar tarefa"><form className="card tarefas-edicao" onSubmit={salvarEdicao}><div className="section-header"><h2>Editar tarefa {edicao.tipo === "fixa" ? "fixa" : "avulsa"}</h2><button type="button" className="tarefas-edicao-fechar" onClick={() => setEdicao(null)} aria-label="Fechar">×</button></div><label className="field"><span>Texto da tarefa</span><input value={edicao.titulo} onChange={(e) => setEdicao({ ...edicao, titulo: e.target.value })} required /></label>{edicao.tipo === "fixa" ? <label className="field"><span>Dia da semana</span><select value={edicao.diaSemana} onChange={(e) => setEdicao({ ...edicao, diaSemana: e.target.value })}>{DIAS_FORM.map((dia) => <option key={dia.value} value={dia.value}>{dia.label}</option>)}</select></label> : <label className="field"><span>Data</span><input type="date" value={edicao.dataAgendada} onChange={(e) => setEdicao({ ...edicao, dataAgendada: e.target.value })} required /></label>}<label className="field"><span>Período</span><select value={edicao.turno} onChange={(e) => setEdicao({ ...edicao, turno: e.target.value })}><option value="manha">Manhã</option><option value="tarde">Tarde</option></select></label><label className="field"><span>Horário (opcional)</span><input type="time" value={edicao.horario} onChange={(e) => setEdicao({ ...edicao, horario: e.target.value })} /></label><div className="tarefas-edicao-acoes"><button type="submit" className="btn btn-success" disabled={salvando}>{salvando ? "Salvando..." : "Salvar alterações"}</button><button type="button" className="btn btn-muted" onClick={() => setEdicao(null)}>Cancelar</button></div></form></div>}
      <Card className="card tarefas-lista tarefas-timeline"><div className="tarefas-timeline-titulo"><Icon name="clock"/><h2>Horários programados</h2></div><p className="tarefas-timeline-contexto">Programações de hoje · {dataExibicao(hoje)}</p>{horariosDoDia(tarefas,tarefasAvulsas,hoje).length?<ol>{horariosDoDia(tarefas,tarefasAvulsas,hoje).map(item=><li key={item.tipoAgenda+'-'+item.id}><time dateTime={item.horario}>{item.horario}</time><div><strong>{item.titulo}</strong><span>{dataExibicao(hoje)}</span></div></li>)}</ol>:<p className="text-muted">Nenhum horário programado para hoje.</p>}</Card>

      <Accordion className="card tarefas-expansivel" title={<>Rotina cadastrada <b>{tarefas.length}</b></>}>{tarefas.length ? <div className="tarefas-dias-grupos">{DIAS_FORM.map((dia) => renderGrupoDia(dia))}</div> : <p className="text-muted">Nenhuma tarefa fixa cadastrada.</p>}</Accordion>
    </aside></div></main><BottomNav activePath={rotaAtual} onNavigate={onNavigate} user={user} /></div>
  );
}
