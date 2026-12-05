import {LoadingState} from '../components/ui/primitives';
import AuthBrand from '../components/AuthBrand';
import '../styles/entrada-corporate.css';
import modulos from '../../functions/permissoes-modulos.cjs';
import { cadastroPontoSelecionado } from '../utils/cadastroPonto';
import { jornadaNaData, cargaNaData } from '../../functions/jornada.mjs';
import PontoAcompanhamento from '../components/PontoAcompanhamento';
import AvatarPerfil from '../components/AvatarPerfil';
import PainelNotificacoes from '../components/PainelNotificacoes';
import { dataExibicao } from '../utils/datasExibicao.js';
import SenhaInput from '../components/SenhaInput';
import useResumoPonto from '../components/useResumoPonto';
import PontoAjuste from '../components/PontoAjuste';
import RelogioPonto from '../components/RelogioPonto';
import usePontoOperacoes from '../components/usePontoOperacoes';
import PontoOperacoes from '../components/PontoOperacoes';
import PontoRevisao from '../components/PontoRevisao';
import {criarOperacaoPonto} from '../utils/pontoOperacao';
import {EM_ABERTO} from '../services/pontoFila';
import {dataOperacional, agoraNoFusoPonto} from '../utils/dataPonto';
import PratosDia from '../components/PratosDia';
import { collection, doc } from '../services/dadosGrupo';
import { BrandMark, AccountButton, SessionIdentity, Badge, Icon } from '../components/ui';
import { useState, useEffect, useMemo, useRef } from "react";
import { login, logout } from "../services/auth";
import {
  carregarDiaPorData,
  getProximaAcao,
} from "../services/ponto";
import { onSnapshot, query, where, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from "../services/firebase";
import BottomNav from "../components/BottomNav";
import PontoResumo from "../components/PontoResumo";
import {PontoTimeline,PontoSincronia} from '../components/PontoJornadaVisual';
import '../styles/ponto-corporate.css';
import ResumoTarefas from "../components/ResumoTarefas";

import { canAccessPonto, normalizeRole } from "../utils/roles";
import { obterPosicaoAtual } from "../utils/localizacao";
import { nomeFeriado } from "../utils/feriados";
import "../styles/funcionaria.css";
import "../styles/tarefas.css";
import "../styles/nav.css";

const DIAS_ORDEM = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
const DIAS_EXIBICAO = {
  domingo: "Domingo",
  segunda: "Segunda",
  terca: "Terça",
  quarta: "Quarta",
  quinta: "Quinta",
  sexta: "Sexta",
  sabado: "Sábado",
};

function dataAgendadaEhFolga(dataIso) {
  if (!dataIso) return false;
  const [ano, mes, dia] = String(dataIso).split("-").map(Number);
  const data = new Date(ano, mes - 1, dia);
  return data.getDay() === 0 || Boolean(nomeFeriado(data));
}



function dataKeyDeDate(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function formatarDataBr(dataIso) {
  if (!dataIso) return "";
  return dataExibicao(dataIso);
}




function calcularCargaMensalPrevista(mes, funcionario) {
  if (!mes) return 0;
  const [anoTexto, mesTexto] = mes.split("-");
  const ano = Number(anoTexto);
  const mesIndex = Number(mesTexto) - 1;
  if (!Number.isFinite(ano) || !Number.isFinite(mesIndex)) return 0;

  const ultimoDia = new Date(ano, mesIndex + 1, 0).getDate();
  let total = 0;

  for (let dia = 1; dia <= ultimoDia; dia += 1) {
    total += cargaNaData(funcionario, `${mes}-${String(dia).padStart(2, '0')}`);
  }

  return total;
}

function getDiaSemanaAtualKey() {
  return DIAS_ORDEM[agoraNoFusoPonto().getDay()];
}

function formatarHoraJornada(hora) {
  if (!hora) return "";
  const [horas, minutos] = String(hora).split(":");
  return Number(minutos) === 0 ? `${Number(horas)}h` : `${Number(horas)}h${minutos}`;
}

function normalizarDiaSemana(valor) {
  if (!valor) return "";
  const bruto = String(valor)
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const mapa = {
    "segunda-feira": "segunda",
    segunda: "segunda",
    seg: "segunda",
    terca: "terca",
    "terca-feira": "terca",
    ter: "terca",
    quarta: "quarta",
    "quarta-feira": "quarta",
    qua: "quarta",
    quinta: "quinta",
    "quinta-feira": "quinta",
    qui: "quinta",
    sexta: "sexta",
    "sexta-feira": "sexta",
    sex: "sexta",
    sabado: "sabado",
    "sabado-feira": "sabado",
    sab: "sabado",
    domingo: "domingo",
    dom: "domingo",
  };

  return mapa[bruto] || bruto;
}

function getIndiceDiaSemana(dia) {
  if (!dia) return -1;
  return DIAS_ORDEM.indexOf(dia);
}

function formatHora(hora) {
  return hora || "--:--";
}

function horaParaMinutosSeguro(hora) {
  if (!hora || typeof hora !== "string") return null;
  const partes = hora.split(":");
  if (partes.length !== 2) return null;

  const h = Number(partes[0]);
  const m = Number(partes[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;

  return h * 60 + m;
}

function minutosDesdeMeiaNoiteAgora() {
  const agora = agoraNoFusoPonto();
  return agora.getHours() * 60 + agora.getMinutes();
}

function calcularHorasDiaParcial(dia, desconsiderarIntervalo = false, intervaloPrevistoMin = 60) {
  if (!dia?.entrada) return 0;

  const entrada = horaParaMinutosSeguro(dia.entrada);
  if (entrada === null) return 0;

  const hojeEhSabado = agoraNoFusoPonto().getDay() === 6;
  const saida = horaParaMinutosSeguro(dia?.saida);
  const saidaIntervalo = horaParaMinutosSeguro(dia?.saidaIntervalo);
  const entradaIntervalo = horaParaMinutosSeguro(dia?.entradaIntervalo);

  if (saida !== null) {
    if (typeof dia?.totalMin === "number" && Number.isFinite(dia.totalMin)) {
      return Math.max(0, dia.totalMin);
    }

    if (hojeEhSabado) {
      return Math.max(0, saida - entrada);
    }

    if (desconsiderarIntervalo) return Math.max(0, saida - entrada - intervaloPrevistoMin);

    const intervalo =
      saidaIntervalo !== null && entradaIntervalo !== null ? entradaIntervalo - saidaIntervalo : 0;
    return Math.max(0, saida - entrada - intervalo);
  }

  if (hojeEhSabado) {
    return Math.max(0, minutosDesdeMeiaNoiteAgora() - entrada);
  }

  if (saidaIntervalo !== null && entradaIntervalo === null) {
    return Math.max(0, saidaIntervalo - entrada);
  }

  if (saidaIntervalo !== null && entradaIntervalo !== null) {
    return Math.max(0, saidaIntervalo - entrada + (minutosDesdeMeiaNoiteAgora() - entradaIntervalo));
  }

  return Math.max(0, minutosDesdeMeiaNoiteAgora() - entrada);
}



function formatMinutos(min) {
  const valorSeguro = Number.isFinite(min) ? min : 0;
  const negativo = valorSeguro < 0;
  const valor = Math.abs(valorSeguro);
  const horas = Math.floor(valor / 60);
  const minutos = valor % 60;
  return `${negativo ? "-" : ""}${horas}h ${String(minutos).padStart(2, "0")}min`;
}

function formatMinutosCompact(min) {
  const valor = Math.max(0, Number.isFinite(min) ? min : 0);
  const horas = Math.floor(valor / 60);
  const minutos = valor % 60;
  return `${horas}h${String(minutos).padStart(2, "0")}`;
}

function formatMinutosRelogio(min) {
  const valor = Math.max(0, Number.isFinite(min) ? min : 0);
  const horas = Math.floor(valor / 60);
  const minutos = valor % 60;
  return `${horas}:${String(minutos).padStart(2, "0")}`;
}

function formatMinutosComSinal(min) {
  if (min > 0) return `+${formatMinutos(min)}`;
  return formatMinutos(min);
}

export default function Ponto({ user, onNavigate, rotaAtual }) {
  const podeAcessarPonto = canAccessPonto(user);
  const podeVerTarefas = modulos.permiteModulo(user, 'tarefas');
  const podeVerAvisos = modulos.permiteModulo(user, 'avisos');
  const administrador = normalizeRole(user?.role) === 'admin';
  const podeRegistrar = podeAcessarPonto && normalizeRole(user?.role) === 'funcionario';
  const [funcionariosPonto, setFuncionariosPonto] = useState([]);
  const [funcionarioConsulta, setFuncionarioConsulta] = useState('');

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erroLogin, setErroLogin] = useState("");
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [dia, setDia] = useState(null);
  const [jornadaConhecida,setJornadaConhecida]=useState('');
  const filaPonto=usePontoOperacoes(user);
  const [mensagem, setMensagem] = useState("");
  const [ajusteLocalizacao,setAjusteLocalizacao]=useState(null);
  const [loading, setLoading] = useState(false);

  const [diaSelecionadoSemana, setDiaSelecionadoSemana] = useState(null);
  const [logDiaSelecionado, setLogDiaSelecionado] = useState(null);
  const [loadingLogDia, setLoadingLogDia] = useState(false);
  const [carregandoDia, setCarregandoDia] = useState(true), [erroDia,setErroDia] = useState('');
  const [tickTempoReal, setTickTempoReal] = useState(0);
  const [validandoLocalizacao, setValidandoLocalizacao] = useState(false);






  const [tarefasPendentes, setTarefasPendentes] = useState([]);
  const [avulsasConcluidasHoje, setAvulsasConcluidasHoje] = useState([]);
  const [loadingTarefas, setLoadingTarefas] = useState(true);
  const [erroTarefas, setErroTarefas] = useState("");
  const [quantidadeNovasTarefas, setQuantidadeNovasTarefas] = useState(0);
  const [tarefasFixasHoje, setTarefasFixasHoje] = useState([]);
  const [tarefasFixasConcluidas, setTarefasFixasConcluidas] = useState(new Set());
  const [tarefaFixaSalvando, setTarefaFixaSalvando] = useState("");
  const [notificacoes, setNotificacoes] = useState([]);
  const [notificacoesAbertas, setNotificacoesAbertas] = useState(false);

  const funcionarioId = !podeAcessarPonto ? '' : administrador ? funcionarioConsulta : user?.funcionarioId || '';
  const rotinaFuncionarioId=podeRegistrar && podeVerTarefas?funcionarioId:'';
  const avisosFuncionarioId=podeRegistrar && podeVerAvisos?funcionarioId:'';
  const [cadastroConsulta,setCadastroConsulta]=useState(null);
  const chaveCadastro=funcionarioId?JSON.stringify([user?.uid,user?.grupoId||'',funcionarioId]):'';
  const cadastroAtual=cadastroPontoSelecionado(cadastroConsulta,chaveCadastro);
  const {escala,jornadas,cargaSegSexMin,cargaSabadoMin,bancoHorasInicio,desconsiderarIntervalo,intervaloPrevistoMin}=cadastroAtual;
  const funcionarioNome=cadastroAtual.pronto?{id:funcionarioId,nome:cadastroAtual.nome,...cadastroAtual.perfil}:null;
  const usuarioSemLogin = !funcionarioId;
  const nomeExibicao = funcionarioNome?.id === funcionarioId ? funcionarioNome.nome : 'Funcionária';
  useEffect(() => {
    if (!administrador || !podeAcessarPonto) return;
    return onSnapshot(collection(db, 'users'), snapshot => {
      const porId = new Map();
      snapshot.docs.forEach(d => {
        const perfil = d.data();
        if (normalizeRole(perfil.role) === 'funcionario' && perfil.ativo !== false && perfil.funcionarioId) porId.set(perfil.funcionarioId, {
          id: perfil.funcionarioId, nome: perfil.nome || 'Funcionária',
          fotoPerfilUid: d.id, temFotoPerfil: perfil.temFotoPerfil, fotoPerfilVersao: perfil.fotoPerfilVersao,
        });
      });
      const opcoes = [...porId.values()];
      setFuncionariosPonto(opcoes);
      setFuncionarioConsulta(atual => porId.has(atual) ? atual : '');
    }, () => setMensagem('Não foi possível consultar as funcionárias.'));
  }, [administrador, podeAcessarPonto]);
  const dataHojeExibicao = dataExibicao(dataOperacional());
  const dataHojeKey = dataOperacional();

  const cadastroResumo=useMemo(()=>({escala,cargaSegSexMin,cargaSabadoMin,desconsiderarIntervalo,intervaloPrevistoMin,jornadas}),[escala,cargaSegSexMin,cargaSabadoMin,desconsiderarIntervalo,intervaloPrevistoMin,jornadas]);
  const {bancoHoras,horasPendentesAnterior,diasSemana,trabalhadoMin,erro:erroResumo,carregando:carregandoResumo}=useResumoPonto({funcionarioId,hoje:dataHojeKey,dia,jornadaCarregada:!carregandoDia&&!erroDia&&cadastroAtual.pronto,funcionario:cadastroResumo,inicioContagem:bancoHorasInicio});
  const resumoMes={metaMin:calcularCargaMensalPrevista(dataHojeKey.slice(0,7),cadastroResumo),trabalhadoMin};

  useEffect(() => {
    setCarregandoDia(Boolean(funcionarioId)); setErroDia(''); setDia(null); setJornadaConhecida('');
    if (!funcionarioId) return;
    return onSnapshot(query(collection(db, 'dias'), where('funcionarioId', '==', funcionarioId), where('dataKey', '==', dataHojeKey)), {includeMetadataChanges:true}, snapshot => {
      if(!snapshot.metadata.fromCache)setJornadaConhecida(dataHojeKey);
      setDia(snapshot.docs[0]?.data() || null); setCarregandoDia(false);
    }, () => { setErroDia('Não foi possível carregar a jornada. Atualize a página.'); setCarregandoDia(false); });
  }, [funcionarioId, dataHojeKey]);

  useEffect(() => {
    if(!funcionarioId)return;
    let ativo=true;
    const parar=onSnapshot(doc(db,'funcionarios',funcionarioId),snap=>{
      if(!ativo)return;
      setCadastroConsulta(snap.exists()?{chave:chaveCadastro,dados:snap.data()}:{chave:chaveCadastro,erro:'Cadastro do funcionário não encontrado.'});
    },()=>{if(ativo)setCadastroConsulta({chave:chaveCadastro,erro:'Não foi possível carregar a escala deste funcionário.'});});
    return()=>{ativo=false;parar();};
  },[funcionarioId,chaveCadastro]);



  useEffect(() => {
    if (!rotinaFuncionarioId) {
      setLoadingTarefas(false);
      return undefined;
    }

    const unsubscribe = onSnapshot(
      collection(db, "tarefas"),
      (snapshot) => {
        const pendentes = [], concluidas = [];
        const diaAtual = getDiaSemanaAtualKey();
        const indiceHoje = getIndiceDiaSemana(diaAtual);
        const hojeEhFeriado = Boolean(nomeFeriado(agoraNoFusoPonto()));
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() || {};
          const dataAgendada = data.dataAgendada || "";
          if (dataAgendadaEhFolga(dataAgendada)) return;
          if (!dataAgendada && hojeEhFeriado) return;
          const hojeDataKey = dataKeyDeDate(agoraNoFusoPonto());
          if (dataAgendada && dataAgendada > hojeDataKey) return;
          const diaTarefa = normalizarDiaSemana(data.diaSemana);
          const indiceTarefa = getIndiceDiaSemana(diaTarefa);
          if (!dataAgendada && indiceTarefa !== -1 && indiceTarefa > indiceHoje) return;
          if (data.concluida) {
            const quando = data.concluidaEm?.toDate?.();
            if (quando && dataKeyDeDate(quando) === hojeDataKey) concluidas.push({ id: docSnap.id, titulo: data.titulo || docSnap.id });
            return;
          }
          pendentes.push({
            id: docSnap.id,
            titulo: data.titulo || docSnap.id,
            diaSemana: diaTarefa || data.diaSemana || "",
            dataAgendada,
            atrasada: dataAgendada
              ? dataAgendada < hojeDataKey
              : indiceTarefa !== -1 && indiceTarefa < indiceHoje,
            solicitadoPorNome: data.solicitadoPorNome || "",
          });
        });
        pendentes.sort((a, b) => {
          if (a.dataAgendada && b.dataAgendada && a.dataAgendada !== b.dataAgendada) {
            return a.dataAgendada.localeCompare(b.dataAgendada);
          }
          if (a.dataAgendada) return -1;
          if (b.dataAgendada) return 1;
          return (a.titulo || "").localeCompare(b.titulo || "");
        });
        setTarefasPendentes(pendentes);
        setAvulsasConcluidasHoje(concluidas);
        setLoadingTarefas(false);
      },
      (error) => {
        console.error("[PONTO][ERRO] Falha ao observar tarefas:", error);
        setErroTarefas("Não foi possível carregar as tarefas.");
        setLoadingTarefas(false);
      }
    );

    return () => unsubscribe();
  }, [rotinaFuncionarioId, bancoHorasInicio]);

  useEffect(() => {
    if (!rotinaFuncionarioId) return undefined;
    const diaHoje = agoraNoFusoPonto().getDay();
    return onSnapshot(collection(db, "tarefasSemanais"), (snapshot) => {
      const fixas = snapshot.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .filter((item) => item.ativa !== false && Number(item.diaSemana) === diaHoje)
        .sort((a, b) => (a.turno || "manha").localeCompare(b.turno || "manha"));
      setTarefasFixasHoje(fixas);
    }, () => setErroTarefas("Não foi possível carregar a rotina fixa."));
  }, [rotinaFuncionarioId]);

  useEffect(() => {
    if (!rotinaFuncionarioId) return undefined;
    const hojeDataKey = dataKeyDeDate(agoraNoFusoPonto());
    return onSnapshot(
      collection(db, "funcionarios", rotinaFuncionarioId, "conclusoesRotina"),
      (snapshot) => {
        setTarefasFixasConcluidas(new Set(
          snapshot.docs
            .map((item) => item.data())
            .filter((item) => item.dataKey === hojeDataKey)
            .map((item) => item.tarefaId)
        ));
      },
      () => setErroTarefas("Não foi possível carregar as conclusões da rotina fixa.")
    );
  }, [rotinaFuncionarioId]);

  useEffect(() => {
    if (!avisosFuncionarioId) return undefined;
    const storageKey = `notificacoesLidas:${avisosFuncionarioId}`;
    const lidaAte = Number(localStorage.getItem(storageKey) || 0);
    return onSnapshot(collection(db, "notificacoes"), (snapshot) => {
      const itens = snapshot.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .filter((item) => item.criadoEm?.toMillis?.() > lidaAte)
        .sort((a, b) => (b.criadoEm?.toMillis?.() || 0) - (a.criadoEm?.toMillis?.() || 0));
      setNotificacoes(itens);
      setQuantidadeNovasTarefas(itens.length);
    });
  }, [avisosFuncionarioId]);

  function marcarNotificacoesComoLidas() {
    if (funcionarioId) localStorage.setItem(`notificacoesLidas:${funcionarioId}`, String(Date.now()));
    setNotificacoes([]);
    setQuantidadeNovasTarefas(0);
    setNotificacoesAbertas(false);
  }

  useEffect(() => {
    const intervalId = setInterval(() => {
      setTickTempoReal((valor) => valor + 1);
    }, 30000);

    return () => clearInterval(intervalId);
  }, []);

  const registroEmAndamento = useRef(false);
  const proximaAcao = getProximaAcao(dia, desconsiderarIntervalo);
  const diaAtualSemana = DIAS_ORDEM[agoraNoFusoPonto().getDay()];

  const tentativaBloqueando=filaPonto.operacoes.some(o=>o.payload.funcionarioId===funcionarioId&&o.payload.jornadaData===dataHojeKey&&(EM_ABERTO.includes(o.status)||o.status==='confirmado'&&o.payload.tipo===proximaAcao));
  async function handleClick(modalidade = 'online') {
    if (!podeRegistrar || tentativaBloqueando || !filaPonto.pronta) return;
    if (carregandoDia || erroDia || proximaAcao === "ENCERRADO" || !funcionarioId || registroEmAndamento.current) return;

    if(modalidade==='offline_pendente' && (jornadaConhecida!==dataHojeKey || !window.confirm('Salvar captura offline pendente? Não é ponto confirmado e não altera sua jornada até a análise administrativa.')))return;
    const capturadoEmMs=Date.now();
    registroEmAndamento.current = true;
    setLoading(true);
    setValidandoLocalizacao(true);
    setMensagem("");
    setAjusteLocalizacao(null);

    try {
      setMensagem("Validando localização...");

      const amostra = await obterPosicaoAtual();
      setValidandoLocalizacao(false);
      if(dataOperacional()!==dataHojeKey)throw Error('O dia mudou durante a captura. Recarregue a jornada; turno atravessando meia-noite não é suportado.');
      const payload=criarOperacaoPonto({user,contexto:user.grupoId?{tipo:'grupo',id:user.grupoId}:{tipo:'legado'},funcionarioId,tipo:proximaAcao,jornadaData:dataHojeKey,modalidade,amostra,agora:capturadoEmMs});
      await filaPonto.salvar(payload);
      setMensagem('Tentativa salva. Confira o resultado em Tentativas e pendências.');
    } catch (error) {
      setAjusteLocalizacao(error?.ajusteLocalizacao||null);
      if (error?.message === "Permissão de localização negada.") {
        setMensagem("Permissão de localização negada. Ative o GPS para registrar o ponto.");
      } else {
        setMensagem(error?.message || "GPS indisponível. Não foi possível validar localização.");
      }
    } finally {
      registroEmAndamento.current = false;
      setValidandoLocalizacao(false);
      setLoading(false);
    }
  }

  function getLabel() {
    switch (proximaAcao) {
      case "ENTRADA":
        return "Registrar Entrada";
      case "SAIDA_INTERVALO":
        return "Iniciar Intervalo";
      case "ENTRADA_INTERVALO":
        return "Voltar do Intervalo";
      case "SAIDA":
        return "Encerrar Expediente";
      case "ENCERRADO":
        return "Expediente Encerrado";
      default:
        return "Registrar";
    }
  }

  function getButtonClass() {
    switch (proximaAcao) {
      case "ENTRADA":
        return "btn-verde";
      case "SAIDA_INTERVALO":
        return "btn-laranja";
      case "ENTRADA_INTERVALO":
        return "btn-azul";
      case "SAIDA":
        return "btn-roxo";
      default:
        return "btn-cinza";
    }
  }

  function getBancoClass() {
    if (bancoHoras < 0) return "negativo";
    if (bancoHoras > 0) return "positivo";
    return "neutro";
  }

  const horasTrabalhadasMin = (dia ? calcularHorasDiaParcial(dia, desconsiderarIntervalo, intervaloPrevistoMin) : 0) + tickTempoReal * 0;

  const horasSemanaMin = useMemo(() => {
    if (!diasSemana || diasSemana.length === 0) return 0;
    return diasSemana.reduce((acc, registro) => {
      if (!registro) return acc;
      if (
        registro?.ajusteTipo === "atestado" ||
        registro?.ajusteTipo === "dispensa" ||
        registro?.ajusteTipo === "ferias" ||
        registro?.ajusteTipo === "falta"
      ) {
        return acc;
      }
      if (registro.dataKey === dia?.dataKey) return acc + horasTrabalhadasMin;
      const total = Number.isFinite(registro.totalMin) ? registro.totalMin : 0;
      return acc + total;
    }, 0);
  }, [diasSemana, dia?.dataKey, horasTrabalhadasMin]);

  const diaHoje = agoraNoFusoPonto().getDay();
  const escalaHoje = jornadaNaData(cadastroResumo, dataHojeKey).escala?.[DIAS_ORDEM[diaHoje]];
  const metaMin = cargaNaData(cadastroResumo, dataHojeKey);
  const horarioDia = escalaHoje?.inicio && escalaHoje?.fim
    ? `${formatarHoraJornada(escalaHoje.inicio)} às ${formatarHoraJornada(escalaHoje.fim)}`
    : metaMin > 0
      ? "Horário ainda não cadastrado"
      : "Dia sem expediente";
  const progressoPct = metaMin > 0 ? Math.min(100, Math.round((horasTrabalhadasMin / metaMin) * 100)) : 0;

  async function handleSelecionarDiaEscala(diaSemana) {
    if (!funcionarioId) return;

    setDiaSelecionadoSemana(diaSemana);
    setLoadingLogDia(true);

    try {
      const indiceDia = DIAS_ORDEM.indexOf(diaSemana);
      const dataKey = dataKeyDeDate(new Date(agoraNoFusoPonto().setDate(agoraNoFusoPonto().getDate() - agoraNoFusoPonto().getDay() + indiceDia)));
      const diaLog = await carregarDiaPorData(funcionarioId, dataKey);

      setLogDiaSelecionado({
        diaSemana,
        dataKey,
        entrada: diaLog?.entrada || null,
        saidaIntervalo: diaLog?.saidaIntervalo || null,
        entradaIntervalo: diaLog?.entradaIntervalo || null,
        saida: diaLog?.saida || null,
      });
    } catch (error) {
      console.error("[PONTO][ERRO] Falha ao carregar log do dia selecionado:", error);
      setLogDiaSelecionado(null);
    } finally {
      setLoadingLogDia(false);
    }
  }

  async function handleConcluirTarefa(tarefaId) {
    if (!funcionarioId || !podeVerTarefas) return;

    try {
      await updateDoc(doc(db, "tarefas", tarefaId), {
        concluida: true,
        concluidaEm: serverTimestamp(),
        concluidaPor: funcionarioId,
      });
    } catch (error) {
      console.error("[PONTO][ERRO] Falha ao concluir tarefa:", error);
      setErroTarefas("Não foi possível concluir a tarefa.");
    }
  }

  async function handleConcluirTarefaFixa(tarefaId) {
    if (!podeVerTarefas || !funcionarioId || tarefasFixasConcluidas.has(tarefaId) || tarefaFixaSalvando) return;

    const hojeDataKey = dataKeyDeDate(agoraNoFusoPonto());
    setTarefaFixaSalvando(tarefaId);
    setErroTarefas("");
    try {
      await setDoc(doc(db, "funcionarios", funcionarioId, "conclusoesRotina", `${hojeDataKey}_${tarefaId}`), {
        tarefaId,
        dataKey: hojeDataKey,
        concluidaEm: serverTimestamp(),
        concluidaPor: funcionarioId,
      });
    } catch (error) {
      console.error("[PONTO][ERRO] Falha ao concluir tarefa fixa:", error);
      setErroTarefas("Não foi possível marcar a rotina como realizada.");
    } finally {
      setTarefaFixaSalvando("");
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setErroLogin("");
    setLoadingLogin(true);

    try {
      await login(email.trim(), senha);
    } catch (error) {
      console.error("[PONTO][ERRO] Falha no login:", error.code);
      setErroLogin("Email ou senha invalidos.");
    } finally {
      setLoadingLogin(false);
    }
  }

  if (!user) {
    return (
      <div className="page-bg page-ponto ponto-corporate entrada-corporate auth-corporate">
        <main className="page-shell auth-layout">
          <header><AuthBrand contexto="Registro de ponto"/></header>

          <section className="card status-card">
            <h2>Entrar no ponto</h2>
            <details className="auth-nota"><summary>Sobre registros offline</summary><p className="text-muted">Para reconciliar tentativas salvas, conecte-se e entre na mesma conta e grupo. Sem recuperar o contexto da jornada nesta abertura, não é possível capturar outro ponto offline.</p></details>
            <p className="text-muted">
              Entre com seu email e senha para acessar suas marcacoes, banco de horas e horarios.
            </p>

            <form className="admin-login-form" onSubmit={handleLogin}>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  placeholder="email@empresa.com"
                  required
                />
              </label>

              <label className="field">
                <span>Senha</span>
                <SenhaInput
                  value={senha}
                  onChange={(event) => setSenha(event.target.value)}
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  required
                />
              </label>

              {erroLogin && <p className="mensagem erro">{erroLogin}</p>}
              <p className="text-muted">Ao entrar, o celular poderá pedir permissão para os avisos do app.</p>
              <div className="login-acoes"><button type="button" className="btn btn-secondary" onClick={() => onNavigate('/cadastro')}>Criar minha conta e grupo</button>
              <button type="button" className="btn btn-secondary" onClick={() => onNavigate('/recuperar-senha')}>Esqueci minha senha</button></div>

              <button type="submit" className="btn btn-primary" disabled={loadingLogin}>
                {loadingLogin ? <span className="auth-submit-busy"><span className="ds-spinner" aria-hidden="true"/>Entrando...</span> : "Entrar"}
              </button>
            </form>
          </section>
        </main>

        <BottomNav activePath={rotaAtual} onNavigate={onNavigate} user={user} />
      </div>
    );
  }

  if (user && !podeAcessarPonto) {
    return (
      <div className="page-bg page-ponto ponto-corporate">
        <main className="page-shell">
          <header className="ponto-header page-header">
            <div className="page-title-row">
              <BrandMark />
            </div>
            <p className="page-subtitle">Registro de ponto</p>
          </header>

          <section className="card status-card">
            <h2>Acesso restrito</h2>
            <p className="text-muted">
              O perfil consulta nao possui acesso ao ponto. Use o painel Admin para consultar as
              informacoes do sistema.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate && onNavigate("/admin")}
            >
              Ir para Admin
            </button>
          </section>
        </main>

        <BottomNav activePath={rotaAtual} onNavigate={onNavigate} user={user} />
      </div>
    );
  }

  if(administrador)return <PontoAcompanhamento escala={jornadaNaData(cadastroResumo, dataHojeKey).escala} user={user} onNavigate={onNavigate} funcionarios={funcionariosPonto} funcionarioId={funcionarioId} selecionar={setFuncionarioConsulta} nome={nomeExibicao} hoje={dataHojeKey} dia={dia} diasSemana={diasSemana} bancoHoras={bancoHoras} horasHoje={horasTrabalhadasMin} horasSemana={horasSemanaMin} horasMes={trabalhadoMin-(Number(dia?.totalMin)||0)+horasTrabalhadasMin} carregando={carregandoDia||carregandoResumo||Boolean(funcionarioId&&!cadastroAtual.pronto&&!cadastroAtual.erro)} erro={erroDia||erroResumo||cadastroAtual.erro||mensagem}/>;

  return (
    <div className="page-bg page-ponto ponto-corporate">
      <main className="page-shell">
        <header className="ui-header ponto-cabecalho"><div className="ui-header-top"><BrandMark /><AccountButton /><div className="ui-header-actions">
          {podeVerAvisos && <div className="notificacoes-wrap">
            <button type="button" className="notificacoes-balao" aria-label={`${quantidadeNovasTarefas} notificações não lidas`} aria-expanded={notificacoesAbertas} onClick={() => setNotificacoesAbertas((aberta) => !aberta)}>
              <Icon name="bell" />
              {quantidadeNovasTarefas > 0 && <b>{quantidadeNovasTarefas > 9 ? "9+" : quantidadeNovasTarefas}</b>}
            </button>
            {notificacoesAbertas && <PainelNotificacoes itens={notificacoes} fechar={() => setNotificacoesAbertas(false)} marcarLidas={marcarNotificacoesComoLidas}/>}
          </div>}
        </div></div><SessionIdentity /><section className="ponto-identidade" aria-label="Identificação da funcionária"><AvatarPerfil className="ponto-avatar" usuario={user?.funcionarioId===funcionarioId && ['funcionario','funcionaria'].includes(user?.role)?{...user,nome:nomeExibicao}:{...funcionarioNome,nome:nomeExibicao}}/><div className="ponto-identidade-nome"><span className="ponto-identidade-rotulo">Registro de ponto</span><h1>{nomeExibicao}</h1></div><div className="ponto-identidade-data"><Icon name="clock" /><span>{dataHojeExibicao}</span></div></section></header>

        {administrador && <section className="card"><label className="field"><span>Funcionária</span><select value={funcionarioConsulta} onChange={e => setFuncionarioConsulta(e.target.value)}><option value="">Selecione</option>{funcionariosPonto.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}</select></label></section>}
        {administrador&&funcionarioId&&<PontoAjuste key={funcionarioId} funcionarioId={funcionarioId} nome={nomeExibicao}/>}
        {erroResumo&&<p role="alert">{erroResumo}</p>}
        <div className="ponto-painel">
        <section className="card ponto-hero">
          <Badge tone={proximaAcao === 'ENTRADA' || proximaAcao === 'ENCERRADO' ? 'neutral' : 'success'}>{carregandoDia ? 'Carregando jornada…' : erroDia ? 'Jornada indisponível' : proximaAcao === 'ENTRADA' ? 'Fora do expediente' : proximaAcao === 'ENCERRADO' ? 'Expediente encerrado' : proximaAcao === 'ENTRADA_INTERVALO' ? 'Em intervalo' : 'Em expediente'}</Badge>
          <p className="ponto-hero-data"><Icon name="calendar"/>{dataHojeExibicao}</p>
          <RelogioPonto />
        {podeRegistrar && <button
          onClick={() => handleClick('online')}
          disabled={!filaPonto.pronta || tentativaBloqueando || carregandoDia || Boolean(erroDia) || loading || validandoLocalizacao || proximaAcao === "ENCERRADO" || usuarioSemLogin}
          className={`ponto-action ${getButtonClass()}`}
        >
          <Icon name="clock"/><span>{carregandoDia ? "Carregando jornada…" : validandoLocalizacao
            ? "Validando localização..."
            : loading
            ? "Processando..."
            : getLabel()}</span>
        </button>}
        {podeRegistrar && <button type="button" className="btn btn-secondary" disabled={!filaPonto.pronta || tentativaBloqueando || loading || carregandoDia || jornadaConhecida!==dataHojeKey || proximaAcao==='ENCERRADO'} onClick={()=>handleClick('offline_pendente')}>Salvar captura offline pendente</button>}
        <PontoTimeline dia={dia} proximaAcao={proximaAcao} indisponivel={carregandoDia || Boolean(erroDia)}/>
        </section>
        <PontoResumo bancoHoras={bancoHoras} horasPendentesAnterior={horasPendentesAnterior} formatMinutos={formatMinutos} formatMinutosCompact={formatMinutosCompact} formatMinutosRelogio={formatMinutosRelogio} horasTrabalhadasMin={horasTrabalhadasMin} metaMin={metaMin} progressoPct={progressoPct} horarioDia={horarioDia} />
        </div>
        {podeRegistrar && <PontoSincronia fila={filaPonto}/>}
        {podeRegistrar && <PontoOperacoes fila={filaPonto} />}
        {podeRegistrar && <PontoRevisao key={`${user.uid}:${user.grupoId||''}`} user={user} />}
        {modulos.permiteModulo(user, 'alimentacao') && ['admin','funcionario','consulta'].includes(user.role) && <PratosDia user={user} apenasHoje />}
        {podeVerTarefas && <><ResumoTarefas titulo="Tarefas fixas" concluidas={tarefasFixasHoje.filter(t => tarefasFixasConcluidas.has(t.id)).length} total={tarefasFixasHoje.length}>
          <p className="text-muted">{dataHojeExibicao}</p>
          {!tarefasFixasHoje.length && <p>Nenhuma tarefa fixa para hoje.</p>}
          <div className="tarefas-fixas-lista">{tarefasFixasHoje.map((tarefa) => {
            const concluida = tarefasFixasConcluidas.has(tarefa.id);
            return <button type="button" className={`tarefa-fixa-destaque ${concluida ? "concluida" : "pendente"}`} key={tarefa.id} disabled={concluida || tarefaFixaSalvando === tarefa.id || usuarioSemLogin} onClick={() => handleConcluirTarefaFixa(tarefa.id)} aria-label={concluida ? `${tarefa.titulo}: realizada` : `Marcar ${tarefa.titulo} como realizada`}><span className="tarefa-pin" aria-hidden="true">{concluida ? "✓" : "•"}</span><strong>{tarefa.titulo}</strong><span className={`tarefas-status ${concluida ? "concluida" : "pendente"}`}>{concluida ? "Realizada" : tarefaFixaSalvando === tarefa.id ? "Salvando..." : "Pendente"}</span><span className={`tarefa-periodo ${tarefa.turno === "tarde" ? "tarde" : "manha"}`}>{tarefa.turno === "tarde" ? "Tarde" : "Manhã"}{tarefa.horario ? ` · ${tarefa.horario}` : ""}</span></button>;
          })}</div>
        </ResumoTarefas>

        <ResumoTarefas titulo="Tarefas avulsas" concluidas={avulsasConcluidasHoje.length} total={tarefasPendentes.length + avulsasConcluidasHoje.length} carregando={loadingTarefas}>
          {loadingTarefas && <LoadingState>Carregando tarefas...</LoadingState>}
          {erroTarefas && <p className="mensagem erro">{erroTarefas}</p>}
          {!loadingTarefas && tarefasPendentes.length === 0 && <p className="text-muted">Nenhuma tarefa pendente.</p>}
          {!loadingTarefas && tarefasPendentes.length > 0 && <div className="tarefas-itens">{tarefasPendentes.map((tarefa) => <div key={tarefa.id} className={`tarefas-item ${tarefa.atrasada ? "atrasada" : "vence-hoje"}`}><div><strong>{tarefa.titulo}</strong>{tarefa.solicitadoPorNome && <span className="tarefas-por">Solicitado por: {tarefa.solicitadoPorNome}</span>}{tarefa.dataAgendada && <span className="tarefas-por">Agendada para: {formatarDataBr(tarefa.dataAgendada)}</span>}{tarefa.diaSemana && <span className="tarefas-por">Dia: <span className={tarefa.atrasada ? "tarefas-dia-atrasada" : "tarefas-dia-selecionado"}>{tarefa.diaSemana}</span></span>}</div><button type="button" className="btn btn-secondary tarefas-concluir" disabled={usuarioSemLogin} onClick={() => handleConcluirTarefa(tarefa.id)}>Concluir</button></div>)}</div>}
          {avulsasConcluidasHoje.map(tarefa => <p className="tarefa-resumo-concluida" key={tarefa.id}>✓ {tarefa.titulo} — concluída hoje</p>)}
        </ResumoTarefas></>}





        {usuarioSemLogin && (
          <p className="text-muted">
            {administrador ? 'Selecione uma funcionária para consultar o ponto.' : 'Esta conta precisa estar vinculada ao cadastro da funcionária para registrar ponto.'}
          </p>
        )}

        <details className="card"><summary>Banco de horas, resumo mensal e escala</summary>
        <section className="card status-card">
          <h2>Status do Dia</h2>
          <div className="status-row">
            <span>Entrada</span>
            <strong>{formatHora(dia?.entrada)}</strong>
          </div>
          <div className="status-row">
            <span>Horas trabalhadas na semana</span>
            <strong>{formatMinutos(horasSemanaMin)}</strong>
          </div>
          <div className="status-row">
            <span>Banco de horas</span>
            <strong className={getBancoClass()}>{formatMinutosComSinal(bancoHoras)}</strong>
          </div>

          <div className="status-row">
            <span>Meta do mês</span>
            <strong>{formatMinutos(resumoMes.metaMin)}</strong>
          </div>
          <div className="status-row">
            <span>Trabalhado no mês</span>
            <strong>{formatMinutos(resumoMes.trabalhadoMin)}</strong>
          </div>
        </section>

        {escala && (
          <section className="card escala-card">
            <h2>Sua Escala</h2>
            <div className="escala-lista">
              {DIAS_ORDEM.filter((diaSemana) => escala[diaSemana]).map((diaSemana) => (
                <button
                  type="button"
                  key={diaSemana}
                  onClick={() => handleSelecionarDiaEscala(diaSemana)}
                  className={`escala-item ${diaSemana === diaAtualSemana ? "dia-atual" : ""} ${
                    diaSelecionadoSemana === diaSemana ? "dia-selecionado" : ""
                  }`}
                >
                  <span className="escala-dia">{DIAS_EXIBICAO[diaSemana]}</span>
                  <span className="escala-horario">
                    {escala[diaSemana].inicio} — {escala[diaSemana].fim}
                  </span>
                </button>
              ))}
            </div>

          </section>
        )}

        <section className="card log-card">
          <h2>Histórico do dia selecionado</h2>
          {loadingLogDia && <LoadingState>Carregando...</LoadingState>}

          {!loadingLogDia && !logDiaSelecionado && (
            <p className="text-muted">Toque em um dia da sua escala para visualizar o log.</p>
          )}

          {!loadingLogDia && logDiaSelecionado && (
            <div className="log-detalhe">
              <p className="log-dia">
                {DIAS_EXIBICAO[logDiaSelecionado.diaSemana]} ({dataExibicao(logDiaSelecionado.dataKey)})
              </p>
              <div className="log-linha">
                <span>Entrada</span>
                <strong>{formatHora(logDiaSelecionado.entrada)}</strong>
              </div>
              <div className="log-linha">
                <span>Saída intervalo</span>
                <strong>{formatHora(logDiaSelecionado.saidaIntervalo)}</strong>
              </div>
              <div className="log-linha">
                <span>Volta intervalo</span>
                <strong>{formatHora(logDiaSelecionado.entradaIntervalo)}</strong>
              </div>
              <div className="log-linha">
                <span>Saída final</span>
                <strong>{formatHora(logDiaSelecionado.saida)}</strong>
              </div>
            </div>
          )}
        </section>

        </details>{erroDia && <p className="mensagem erro" role="alert">{erroDia}</p>}
        {mensagem && <p role="status" className="mensagem">{mensagem}</p>}
        {ajusteLocalizacao && <details className="card"><summary>Como ajustar a localização</summary><p>Abra Configurações do Android → Aplicativos → Tá no Ponto → Permissões → Localização. Selecione “Permitir durante o uso” e “Usar localização precisa”. Confira também se Localização está ligada no painel do Android. Depois volte ao app e toque novamente em registrar.</p></details>}

        {!usuarioSemLogin && (
          <button onClick={logout} className="btn btn-muted">
            Sair
          </button>
        )}
      </main>

      <BottomNav activePath={rotaAtual} onNavigate={onNavigate} user={user} />
    </div>
  );
}
