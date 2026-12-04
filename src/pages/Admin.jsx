import {LoadingState} from '../components/ui/primitives';
import AuthBrand from '../components/AuthBrand';
import '../styles/entrada-corporate.css';
import { jornadasParaExibicao, removerProgramacaoFutura } from '../utils/programacaoJornada';
import { avisarAcao } from '../utils/feedbackAcao';
import IdentidadeFuncionario from '../components/IdentidadeFuncionario';
import { gerirAcesso } from '../services/gestaoAcessos';
import { criarModeloJornada, validarModeloJornada, cargaNaData, jornadaNaData } from '../../functions/jornada.mjs';
import { dataExibicao, dataHoraExibicao } from '../utils/datasExibicao.js';
import SenhaInput from '../components/SenhaInput';
import {cuidadosDisponiveis} from '../utils/edicaoBuild';
import {coordenadasValidas} from '../utils/mapaLocal';
import PontoAjuste from '../components/PontoAjuste';
import LocalMapa from '../components/LocalMapa';
import {obterPosicaoAtual} from '../utils/localizacao';
import { collection, doc } from '../services/dadosGrupo';
import { PageHeader, Icon, Accordion, Card, Button, Badge } from '../components/ui';
import GestaoFiltrosUsuarios from '../components/GestaoFiltrosUsuarios';
import PontoRevisao from '../components/PontoRevisao';
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { criarUsuario, excluirUsuario, login, logout } from "../services/auth";
import { listarFuncionarios, buscarDiasPorPeriodo } from "../services/ponto";
import { addDoc, runTransaction, getDocs, setDoc, updateDoc, getDoc, deleteDoc, query, where, serverTimestamp, documentId, limit, orderBy, startAfter } from 'firebase/firestore';
import { db } from "../services/firebase";
import BottomNav from "../components/BottomNav";
import {
  canConsultSystem,
  canListEmployees,
  canManageUsers,
  getDefaultPermissionsForRole,
  getUserPermissions,
  normalizeRole,
  ROLE_ADMIN,
  ROLE_CONSULTA,
  ROLE_FUNCIONARIO,
  ROLE_LABELS,
} from "../utils/roles";
import "../styles/admin.css";
import "../styles/nav.css";
import "../styles/relatorios-corporate.css";

function mesAtualISO() {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;
}

function formatarDataBr(dataIso) {
  if (!dataIso) return "-";
  return dataExibicao(dataIso);
}

function dataParaDate(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return valor;
  if (typeof valor.toDate === "function") return valor.toDate();
  if (typeof valor.seconds === "number") return new Date(valor.seconds * 1000);
  return null;
}

function formatarDataHora(valor) {
  const data = dataParaDate(valor);
  if (!data) return "-";
  return dataHoraExibicao(data);
}

function dataKeyParaDate(dataKey) {
  if (!dataKey) return null;
  const [ano, mes, dia] = String(dataKey).split("-");
  if (!ano || !mes || !dia) return null;
  return new Date(Number(ano), Number(mes) - 1, Number(dia));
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

function calcularTotalMinutos({ entrada, saidaIntervalo, entradaIntervalo, saida, isSabado, desconsiderarIntervalo, intervaloPrevistoMin }) {
  const entradaMin = horaParaMinutosSeguro(entrada);
  const saidaMin = horaParaMinutosSeguro(saida);
  if (entradaMin === null || saidaMin === null) return 0;
  if (saidaMin <= entradaMin) return 0;

  if (isSabado) {
    return Math.max(0, saidaMin - entradaMin);
  }

  if (desconsiderarIntervalo) {
    const intervalo = Number.isFinite(Number(intervaloPrevistoMin)) ? Number(intervaloPrevistoMin) : 60;
    return Math.max(0, saidaMin - entradaMin - intervalo);
  }

  const saidaIntervaloMin = horaParaMinutosSeguro(saidaIntervalo);
  const entradaIntervaloMin = horaParaMinutosSeguro(entradaIntervalo);
  const intervalo =
    saidaIntervaloMin !== null && entradaIntervaloMin !== null
      ? Math.max(0, entradaIntervaloMin - saidaIntervaloMin)
      : 0;

  return Math.max(0, saidaMin - entradaMin - intervalo);
}

function getCargaDiaMin(dataKey, funcionario) { return cargaNaData(funcionario, dataKey); }

function getDatasNoIntervalo(dataInicio, dataFim) {
  const inicio = dataKeyParaDate(dataInicio);
  const fim = dataKeyParaDate(dataFim);
  if (!inicio || !fim || inicio.getTime() > fim.getTime()) return [];

  const datas = [];
  const cursor = new Date(inicio);

  while (cursor.getTime() <= fim.getTime()) {
    const ano = cursor.getFullYear();
    const mes = String(cursor.getMonth() + 1).padStart(2, "0");
    const dia = String(cursor.getDate()).padStart(2, "0");
    datas.push(`${ano}-${mes}-${dia}`);
    cursor.setDate(cursor.getDate() + 1);
  }

  return datas;
}

function labelDiaSemana(valor) {
  const mapa = {
    segunda: "Segunda",
    terca: "Terça",
    quarta: "Quarta",
    quinta: "Quinta",
    sexta: "Sexta",
    sabado: "Sábado",
    domingo: "Domingo",
  };
  return mapa[valor] || valor || "-";
}

const DIAS_ESCALA = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo"];

function labelAjusteTipo(valor) {
  const mapa = {
    manual: "Manual",
    atestado: "Atestado (abono)",
    dispensa: "Dispensa (abono)",
    ferias: "Período de férias",
    falta: "Falta",
    saida_mais_cedo: "Saída mais cedo",
  };
  return mapa[valor] || valor || "-";
}

function parseMinutosAjuste(valor) {
  if (!valor) return null;
  if (typeof valor === "number" && Number.isFinite(valor)) return valor;
  const texto = String(valor).trim();
  if (!texto) return null;
  if (/^\d+$/.test(texto)) return Number(texto);

  const hhmm = texto.match(/^(\d{1,3}):(\d{2})$/);
  if (hhmm) {
    const horas = Number(hhmm[1]);
    const minutos = Number(hhmm[2]);
    if (Number.isFinite(horas) && Number.isFinite(minutos)) {
      return horas * 60 + minutos;
    }
  }

  const match = texto.match(/(\d+)\s*h(?:oras?)?\s*(\d{1,2})?\s*min?/i);
  if (match) {
    const horas = Number(match[1] || 0);
    const minutos = Number(match[2] || 0);
    return horas * 60 + minutos;
  }

  return null;
}

function calcularPeriodo(mes) {
  const [ano, mesNumero] = mes.split("-");
  const ultimoDia = new Date(ano, mesNumero, 0).getDate();

  return {
    dataInicio: `${mes}-01`,
    dataFim: `${mes}-${String(ultimoDia).padStart(2, "0")}`,
  };
}
function getUltimoDiaMes(mes) {
  const [ano, mesNumero] = mes.split("-");
  const ultimoDia = new Date(ano, mesNumero, 0).getDate();
  return Number.isFinite(ultimoDia) ? ultimoDia : 0;
}

function dataKeyHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function calcularCargaMensalPrevista(mes, funcionario) {
  if (!mes) return 0;
  const [anoTexto, mesTexto] = mes.split("-");
  const ano = Number(anoTexto);
  const mesIndex = Number(mesTexto) - 1;
  if (!Number.isFinite(ano) || !Number.isFinite(mesIndex)) return 0;

  const ultimoDia = getUltimoDiaMes(mes);
  let total = 0;

  for (let dia = 1; dia <= ultimoDia; dia += 1) {
    const dataKey = `${anoTexto}-${mesTexto}-${String(dia).padStart(2, "0")}`;
    total += getCargaDiaMin(dataKey, funcionario);
  }

  return total;
}

function getLimiteDataKeyMes(mes) {
  if (!mes) return "";
  const mesAtual = mesAtualISO();
  if (mes > mesAtual) return "";
  if (mes === mesAtual) return dataKeyHoje();
  const ultimoDia = getUltimoDiaMes(mes);
  return `${mes}-${String(ultimoDia).padStart(2, "0")}`;
}

function getUltimaAcao(dias) {
  if (!dias.length) return null;

  const diasOrdenados = [...dias].sort((a, b) => (b.dataKey || "").localeCompare(a.dataKey || ""));

  for (const dia of diasOrdenados) {
    const mapaAcoes = [
      { chave: "saida", label: "Fim de expediente" },
      { chave: "entrada_intervalo", label: "Volta do intervalo" },
      { chave: "entradaIntervalo", label: "Volta do intervalo" },
      { chave: "saida_intervalo", label: "Saída para intervalo" },
      { chave: "saidaIntervalo", label: "Saída para intervalo" },
      { chave: "entrada", label: "Entrada" },
    ];

    for (const acao of mapaAcoes) {
      const hora = dia?.[acao.chave];
      if (hora && hora !== "-") {
        return {
          data: dia.dataKey || "",
          label: acao.label,
          hora,
        };
      }
    }
  }

  return null;
}

export default function Admin({ user, onNavigate, rotaAtual }) {
  const podeConsultarSistema = canConsultSystem(user);
  const podeGerenciarUsuarios = canManageUsers(user);
  const podeAlterarPonto = false; // Administradores apenas consultam marcações.
  const [buscaUsuario,setBuscaUsuario] = useState(''), [filtroPerfil,setFiltroPerfil] = useState('');
  const [adminEmail, setAdminEmail] = useState("");
  const [adminSenha, setAdminSenha] = useState("");
  const [adminErro, setAdminErro] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);
  const [funcionarios, setFuncionarios] = useState([]);
  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState("");
  const [mesSelecionado, setMesSelecionado] = useState(mesAtualISO());
  const [dias, setDias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataFiltroInicio, setDataFiltroInicio] = useState("");
  const [dataFiltroFim, setDataFiltroFim] = useState("");
  const [ajusteData, setAjusteData] = useState("");
  const [ajusteDataFim, setAjusteDataFim] = useState("");
  const [ajusteTipo, setAjusteTipo] = useState("manual");
  const [ajusteEntrada, setAjusteEntrada] = useState("");
  const [ajusteSaidaIntervalo, setAjusteSaidaIntervalo] = useState("");
  const [ajusteEntradaIntervalo, setAjusteEntradaIntervalo] = useState("");
  const [ajusteSaida, setAjusteSaida] = useState("");
  const [ajusteObservacao, setAjusteObservacao] = useState("");
  const [ajusteAbonoParcial, setAjusteAbonoParcial] = useState("");
  const [ajusteLoading, setAjusteLoading] = useState(false);
  const [ajusteErro, setAjusteErro] = useState("");
  const [ajusteSucesso, setAjusteSucesso] = useState("");
  const [ajusteExiste, setAjusteExiste] = useState(false);
  const [ajustesLog, setAjustesLog] = useState([]);
  const [ajustesLogLoading, setAjustesLogLoading] = useState(false);
  const [ajustesLogErro, setAjustesLogErro] = useState("");
  const [mostrarAjustesLog, setMostrarAjustesLog] = useState(false);
  const [ajustesLogExcluindo, setAjustesLogExcluindo] = useState({});
  const [usuarios, setUsuarios] = useState([]);
  const [loadingUsuarios, setLoadingUsuarios] = useState(false);
  const [erroUsuarios, setErroUsuarios] = useState("");
  const [usuarioNome, setUsuarioNome] = useState("");
  const [usuarioEmail, setUsuarioEmail] = useState("");
  const [usuarioSenha, setUsuarioSenha] = useState("");
  const [usuarioFuncionarioId, setUsuarioFuncionarioId] = useState("");
  const [usuarioRole, setUsuarioRole] = useState(ROLE_FUNCIONARIO);
  const [usuarioSalvando, setUsuarioSalvando] = useState(false);
  const [usuarioSucesso, setUsuarioSucesso] = useState("");
  const [usuarioEditandoId, setUsuarioEditandoId] = useState("");
  const [usuarioEdicaoRole, setUsuarioEdicaoRole] = useState(ROLE_FUNCIONARIO);
  const [usuarioEdicaoCuidadora, setUsuarioEdicaoCuidadora] = useState(false);
  const [usuarioEdicaoPermissoes, setUsuarioEdicaoPermissoes] = useState(
    getDefaultPermissionsForRole(ROLE_FUNCIONARIO)
  );
  const [usuarioAtualizandoId, setUsuarioAtualizandoId] = useState("");
  const [paginaUsuarios, setPaginaUsuarios] = useState(0);
  const [temProximaPaginaUsuarios, setTemProximaPaginaUsuarios] = useState(false);
  const cursoresUsuariosRef = useRef([null]);
  const [jornadaSegSexHoras, setJornadaSegSexHoras] = useState("8");
  const [jornadaSabadoHoras, setJornadaSabadoHoras] = useState("0");
  const [escalaForm, setEscalaForm] = useState({});
  const [modeloJornada, setModeloJornada] = useState("");
  const [vigenciaJornada, setVigenciaJornada] = useState(dataKeyHoje);
  const [jornadaSalvando, setJornadaSalvando] = useState(false);
  const [jornadaErro, setJornadaErro] = useState("");
  const [jornadaSucesso, setJornadaSucesso] = useState("");
  const [locais, setLocais] = useState([]);
  const [locaisPermitidosForm, setLocaisPermitidosForm] = useState([]);
  const [loadingLocais, setLoadingLocais] = useState(false);
  const [localNome, setLocalNome] = useState("");
  const [localEndereco,setLocalEndereco]=useState("");
  const [localLatitude, setLocalLatitude] = useState("");
  const [localLongitude, setLocalLongitude] = useState("");
  const [localRaioMetros, setLocalRaioMetros] = useState("150");
  const [localAtivo, setLocalAtivo] = useState(true);
  const [localSalvando, setLocalSalvando] = useState(false);
  const [localizandoAtual, setLocalizandoAtual] = useState(false);
  const [locaisSalvando, setLocaisSalvando] = useState(false);
  const [locaisErro, setLocaisErro] = useState("");
  const [locaisSucesso, setLocaisSucesso] = useState("");
  const [mostrarUsuarios, setMostrarUsuarios] = useState(false);
  const [mostrarAdmPonto, setMostrarAdmPonto] = useState(false);
  const ajusteSectionRef = useRef(null);
  const funcionarioAtual = useMemo(
    () => funcionarios.find((f) => f.id === funcionarioSelecionado),
    [funcionarios, funcionarioSelecionado]
  );
  const nomeFuncionario = funcionarioAtual?.nome || "";

  useEffect(() => {
    let ativo = true;
    async function carregarFuncionarios() {
      if (!canListEmployees(user)) { setFuncionarios([]); setFuncionarioSelecionado(""); return; }
      try {
        const lista = await listarFuncionarios();
        if (!ativo) return;
        setFuncionarios(lista);
        if (lista.length > 0) {
          let destino;try{destino=JSON.parse(sessionStorage.getItem("ap1303:configurar-funcionario"));}catch{/* Sem atalho pendente. */}
          if(destino?.uid===user.uid&&destino.grupoId===(user.grupoId||"")&&lista.some(f=>f.id===destino.id)){setFuncionarioSelecionado(destino.id);setMostrarAdmPonto(true);sessionStorage.removeItem("ap1303:configurar-funcionario");}else setFuncionarioSelecionado(atual=>lista.some(f=>f.id===atual)?atual:lista[0].id);
        }
      } catch {
        if (ativo) { setFuncionarios([]); setFuncionarioSelecionado(""); setAdminErro("Não foi possível carregar os funcionários. Confira a conexão e reabra a Gestão."); }
      }
    }

    carregarFuncionarios();
    return () => { ativo = false; };
  }, [user]);
  useEffect(() => {
    setModeloJornada("");
    const cadastroJornada = jornadaNaData(funcionarioAtual || {}, dataKeyHoje());
    const escalaAtual = cadastroJornada.escala || {};
    setVigenciaJornada(dataKeyHoje());
    const proximaEscala = {};

    DIAS_ESCALA.forEach((dia) => {
      const item = escalaAtual?.[dia];
      proximaEscala[dia] = {
        ativo: Boolean(item?.inicio && item?.fim),
        inicio: item?.inicio || "",
        fim: item?.fim || "",
        cargaHoras: Number.isFinite(Number(item?.cargaMin)) ? String(Number(item.cargaMin) / 60) : "",
      };
    });

    setEscalaForm(proximaEscala);
    setJornadaSegSexHoras(
      Number.isFinite(Number(cadastroJornada.cargaSegSexMin))
        ? String(Number(cadastroJornada.cargaSegSexMin) / 60)
        : "8"
    );
    setJornadaSabadoHoras(
      Number.isFinite(Number(cadastroJornada.cargaSabadoMin))
        ? String(Number(cadastroJornada.cargaSabadoMin) / 60)
        : "0"
    );
    setJornadaErro("");
    setJornadaSucesso("");
  }, [funcionarioAtual]);

  useEffect(() => {
    setLocaisPermitidosForm(
      Array.isArray(funcionarioAtual?.locaisPermitidos) ? funcionarioAtual.locaisPermitidos : []
    );
    setLocaisErro("");
    setLocaisSucesso("");
  }, [funcionarioAtual]);

  useEffect(() => {
    async function carregarAjuste() {
      if (!podeGerenciarUsuarios) return;
      setAjusteErro("");
      setAjusteSucesso("");
      if (ajusteTipo === "ferias") {
        setAjusteExiste(false);
        return;
      }
      if (!ajusteData || !funcionarioSelecionado) {
        setAjusteExiste(false);
        return;
      }

      try {
        const ref = doc(db, "dias", `${funcionarioSelecionado}_${ajusteData}`);
        const snap = await getDoc(ref);

        if (!snap.exists()) {
          setAjusteExiste(false);
          setAjusteTipo("manual");
          setAjusteEntrada("");
          setAjusteSaidaIntervalo("");
          setAjusteEntradaIntervalo("");
          setAjusteSaida("");
          setAjusteObservacao("");
          setAjusteAbonoParcial("");
          return;
        }

        const data = snap.data() || {};
        setAjusteExiste(true);
        setAjusteTipo(data.ajusteTipo || "manual");
        setAjusteEntrada(data.entrada || "");
        setAjusteSaidaIntervalo(data.saidaIntervalo || "");
        setAjusteEntradaIntervalo(data.entradaIntervalo || "");
        setAjusteSaida(data.saida || "");
        setAjusteObservacao(data.ajusteObservacao || "");
        setAjusteAbonoParcial(
          typeof data.ajusteAbonoMin === "number" ? String(data.ajusteAbonoMin) : ""
        );
      } catch (error) {
        console.error("[ADMIN][ERRO] Falha ao carregar ajuste:", error);
        setAjusteErro("Não foi possível carregar o ajuste.");
      }
    }

    carregarAjuste();
  }, [ajusteData, ajusteTipo, funcionarioSelecionado, podeGerenciarUsuarios]);

  async function handleAdminLogin(event) {
    event.preventDefault();
    setAdminErro("");
    setAdminLoading(true);

    try {
      await login(adminEmail, adminSenha);
    } catch {
      setAdminErro("Email ou senha inválidos.");
    } finally {
      setAdminLoading(false);
    }
  }

  useEffect(() => {
    async function buscarAutomaticamente() {
      if (!funcionarioSelecionado || !mesSelecionado) return;

      setLoading(true);
      const { dataInicio, dataFim } = calcularPeriodo(mesSelecionado);

      try {
        const resultado = await buscarDiasPorPeriodo(funcionarioSelecionado, dataInicio, dataFim);
        setDias(resultado);
      } catch (err) {
        console.error(err);
      }

      setLoading(false);
    }

    buscarAutomaticamente();
  }, [funcionarioSelecionado, mesSelecionado]);

  async function handleBuscar() {
    if (!funcionarioSelecionado || !mesSelecionado) return;

    setLoading(true);

    const { dataInicio, dataFim } = calcularPeriodo(mesSelecionado);

    try {
      const resultado = await buscarDiasPorPeriodo(funcionarioSelecionado, dataInicio, dataFim);
      setDias(resultado);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  }

  const carregarLocais = useCallback(async () => {
    if (!podeGerenciarUsuarios) return;

    setLoadingLocais(true);

    try {
      const snapshot = await getDocs(collection(db, "locais"));
      const itens = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        .sort((a, b) => (a.nome || a.id || "").localeCompare(b.nome || b.id || ""));

      setLocais(itens);
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao carregar locais:", error);
      setLocaisErro("Nao foi possivel carregar os locais.");
    } finally {
      setLoadingLocais(false);
    }
  }, [podeGerenciarUsuarios]);

  const usuariosCarregados = useRef(false);
  const carregarUsuarios = useCallback(async (pagina = 0) => {
    if (!podeGerenciarUsuarios) return;

    setLoadingUsuarios(true);
    setErroUsuarios("");

    try {
      const cursor = cursoresUsuariosRef.current[pagina] || null;
      const base = [orderBy(documentId()), limit(21)];
      if (cursor) base.splice(1, 0, startAfter(cursor));
      const snapshot = await getDocs(query(collection(db, "users"), ...base));
      const documentosPagina = snapshot.docs.slice(0, 20);
      const itens = documentosPagina
        .map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        .sort((a, b) => (a.nome || a.email || "").localeCompare(b.nome || b.email || ""));

      usuariosCarregados.current = true;
      setUsuarios(itens);
      setPaginaUsuarios(pagina);
      setTemProximaPaginaUsuarios(snapshot.docs.length > 20);
      if (documentosPagina.length) {
        cursoresUsuariosRef.current[pagina + 1] = documentosPagina[documentosPagina.length - 1];
      }
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao carregar usuarios:", error);
      setErroUsuarios("Nao foi possivel carregar os usuarios.");
    } finally {
      setLoadingUsuarios(false);
    }
  }, [podeGerenciarUsuarios]);

  useEffect(() => {
    if (!podeGerenciarUsuarios || !mostrarUsuarios || usuariosCarregados.current) return;
    carregarUsuarios();
  }, [carregarUsuarios, podeGerenciarUsuarios, mostrarUsuarios]);

  useEffect(() => {
    if (!podeGerenciarUsuarios) return;
    carregarLocais();
  }, [carregarLocais, podeGerenciarUsuarios]);

  async function removerJornadaProgramada(vigencia) {
    if(!funcionarioAtual||vigencia<=dataKeyHoje()||!window.confirm("Excluir esta programação futura? Os registros de ponto serão preservados."))return;
    setJornadaSalvando(true);setJornadaErro("");
    try{const id=funcionarioSelecionado,ref=doc(db,"funcionarios",id);const jornadas=await runTransaction(db,async tx=>{const atual=await tx.get(ref);if(!atual.exists())throw Error("Funcionário não encontrado.");const restantes=removerProgramacaoFutura(atual.data().jornadas,vigencia,dataKeyHoje());tx.update(ref,{jornadas:restantes});return restantes;});setFuncionarios(itens=>itens.map(f=>f.id===id?{...f,jornadas}:f));avisarAcao("Programação futura excluída.");}catch(e){setJornadaErro(e.message||"Não foi possível excluir a programação.");}finally{setJornadaSalvando(false);}
  }

  async function handleCriarUsuario(event) {
    event.preventDefault();
    if (!podeGerenciarUsuarios) return;

    const nome = usuarioNome.trim();
    const email = usuarioEmail.trim().toLowerCase();

    if (!nome || !email || !usuarioSenha) {
      setErroUsuarios("Preencha nome, email, senha e perfil.");
      return;
    }

    setUsuarioSalvando(true);
    setErroUsuarios("");
    setUsuarioSucesso("");

    try {
      const criado = await criarUsuario({
        nome,
        email,
        senha: usuarioSenha,
        role: usuarioRole,
        funcionarioId: usuarioRole === ROLE_FUNCIONARIO ? usuarioFuncionarioId || undefined : undefined,
        criadoPor: user?.uid || null,
      });

      setUsuarioNome("");
      setUsuarioEmail("");
      setUsuarioSenha("");
      setUsuarioRole(ROLE_FUNCIONARIO); setUsuarioFuncionarioId("");
      setUsuarioSucesso("Usuário criado. Complete o cadastro e configure sua jornada."); avisarAcao("Usuário criado com sucesso.");
      await carregarUsuarios();
      if (usuarioRole === ROLE_FUNCIONARIO) {
        const lista = await listarFuncionarios();
        setFuncionarios(lista); if(criado?.funcionarioId){setFuncionarioSelecionado(criado.funcionarioId);setMostrarAdmPonto(true);sessionStorage.setItem("ap1303:cadastro-escritorio",JSON.stringify({uid:user.uid,grupoId:user.grupoId||"",id:criado.funcionarioId}));onNavigate("/admin");}
      }
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao criar usuario:", error);
      setErroUsuarios(user?.grupoId ? error.message : "Nao foi possivel criar o usuario. Verifique email/senha e tente novamente.");
    } finally {
      setUsuarioSalvando(false);
    }
  }

  function iniciarEdicaoUsuario(item) {
    setUsuarioEdicaoCuidadora(item.role === ROLE_ADMIN ? item.lembretesHabilitados === true : item.babaCuidadora === true);
    setUsuarioEditandoId(item.id);
    setUsuarioEdicaoRole(normalizeRole(item.role) || ROLE_FUNCIONARIO);
    setUsuarioEdicaoPermissoes(getUserPermissions(item));
    setErroUsuarios("");
    setUsuarioSucesso("");
  }

  function abrirCadastroFuncionario(item) {
    const id = item?.funcionarioId || (normalizeRole(item?.role) === ROLE_FUNCIONARIO ? item?.id : "");
    if (!id) return;
    sessionStorage.setItem("ap1303:cadastro-escritorio", JSON.stringify({uid:user.uid,grupoId:user.grupoId||"",id}));
    onNavigate?.("/admin/financeiro");
  }

  function cancelarEdicaoUsuario() {
    setUsuarioEdicaoCuidadora(false);
    setUsuarioEditandoId("");
    setUsuarioEdicaoRole(ROLE_FUNCIONARIO);
    setUsuarioEdicaoPermissoes(getDefaultPermissionsForRole(ROLE_FUNCIONARIO));
  }

  function handleRoleEdicaoChange(role) {
    setUsuarioEdicaoRole(role);
    setUsuarioEdicaoPermissoes(getDefaultPermissionsForRole(role));
  }

  function handlePermissaoEdicaoChange(chave, valor) {
    setUsuarioEdicaoPermissoes((prev) => ({
      ...prev,
      [chave]: valor,
    }));
  }

  const tentativaAcesso = useRef(null);
  async function salvarAcesso(dados) {
    const chave = JSON.stringify(dados);
    if (tentativaAcesso.current?.chave !== chave) tentativaAcesso.current = { chave, operacaoId: crypto.randomUUID() };
    await gerirAcesso({ ...dados, operacaoId: tentativaAcesso.current.operacaoId });
    tentativaAcesso.current = null;
  }
  async function suspenderCompartilhamento(item) {
    setUsuarioAtualizandoId(item.id); setErroUsuarios('');
    try {
      await salvarAcesso({ operacao: 'suspender', uid: item.id });
      setUsuarioSucesso('Compartilhamento suspenso. Login e histórico próprio preservados.');
      await carregarUsuarios(paginaUsuarios);
    } catch (e) { setErroUsuarios(e.message || 'Não foi possível suspender o compartilhamento.'); }
    finally { setUsuarioAtualizandoId(''); }
  }

  async function handleSalvarAcessoUsuario(item) {
    if (!podeGerenciarUsuarios || !item?.id) return;

    setUsuarioAtualizandoId(item.id);
    setErroUsuarios("");
    setUsuarioSucesso("");

    try {
      const proximoRole = normalizeRole(usuarioEdicaoRole);
      await salvarAcesso({ operacao: 'alterar', uid: item.id, role: proximoRole, permissions: usuarioEdicaoPermissoes,
        ...(cuidadosDisponiveis ? { babaCuidadora: proximoRole === ROLE_FUNCIONARIO && usuarioEdicaoCuidadora, lembretesHabilitados: proximoRole === ROLE_ADMIN && usuarioEdicaoCuidadora } : {}) });

      setUsuarioSucesso("Acesso do usuario atualizado com sucesso.");
      cancelarEdicaoUsuario();
      await carregarUsuarios(paginaUsuarios);
      const lista = await listarFuncionarios();
      setFuncionarios(lista);
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao atualizar acesso do usuario:", error);
      setErroUsuarios(error.message || "Não foi possível atualizar o acesso do usuário.");
    } finally {
      setUsuarioAtualizandoId("");
    }
  }

  async function handleExcluirUsuario(item) {
    if (!podeGerenciarUsuarios || !item?.id || item.id === user?.uid) return;
    const identificacao = item.nome || item.email || "este usuário";
    if (!window.confirm(`Excluir o acesso de ${identificacao}? O histórico de ponto será preservado.`)) return;

    setUsuarioAtualizandoId(item.id);
    setErroUsuarios("");
    setUsuarioSucesso("");
    try {
      await excluirUsuario(item.id);
      setUsuarioSucesso("Usuário excluído com sucesso. O histórico foi preservado.");
      if (usuarioEditandoId === item.id) cancelarEdicaoUsuario();
      await carregarUsuarios(paginaUsuarios);
      const lista = await listarFuncionarios();
      setFuncionarios(lista);
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao excluir usuário:", error);
      setErroUsuarios(error?.message || "Não foi possível excluir o usuário.");
    } finally {
      setUsuarioAtualizandoId("");
    }
  }

  const carregarAjustesLog = useCallback(async () => {
    if (!podeGerenciarUsuarios) return;
    if (!funcionarioSelecionado) return;

    setAjustesLogLoading(true);
    setAjustesLogErro("");

    try {
      const q = query(collection(db, "ajustesPonto"), where("funcionarioId", "==", funcionarioSelecionado));
      const snap = await getDocs(q);
      const itens = [];

      snap.forEach((docSnap) => {
        const data = docSnap.data() || {};
        itens.push({
          id: docSnap.id,
          ...data,
        });
      });

      itens.sort((a, b) => {
        const da = dataParaDate(a.criadoEm);
        const db = dataParaDate(b.criadoEm);
        if (da && db) return db.getTime() - da.getTime();
        if (da) return -1;
        if (db) return 1;
        return 0;
      });

      setAjustesLog(itens);
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao carregar ajustes:", error);
      setAjustesLogErro("Não foi possível carregar o histórico.");
    } finally {
      setAjustesLogLoading(false);
    }
  }, [funcionarioSelecionado, podeGerenciarUsuarios]);

  useEffect(() => {
    if (mostrarAjustesLog && funcionarioSelecionado && podeGerenciarUsuarios) {
      carregarAjustesLog();
    }
  }, [carregarAjustesLog, mostrarAjustesLog, funcionarioSelecionado, podeGerenciarUsuarios]);

  async function handleExcluirLogAjuste(logId) {
    if (!podeAlterarPonto) return;
    if (!logId) return;
    setAjustesLogExcluindo((prev) => ({ ...prev, [logId]: true }));
    setAjustesLogErro("");

    try {
      await deleteDoc(doc(db, "ajustesPonto", logId));
      setAjustesLog((prev) => prev.filter((item) => item.id !== logId));
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao excluir log de ajuste:", error);
      setAjustesLogErro("Não foi possível excluir o registro do histórico.");
    } finally {
      setAjustesLogExcluindo((prev) => ({ ...prev, [logId]: false }));
    }
  }

  function limparCamposAjuste() {
    setAjusteData("");
    setAjusteDataFim("");
    setAjusteTipo("manual");
    setAjusteEntrada("");
    setAjusteSaidaIntervalo("");
    setAjusteEntradaIntervalo("");
    setAjusteSaida("");
    setAjusteObservacao("");
    setAjusteAbonoParcial("");
    setAjusteErro("");
    setAjusteSucesso("");
  }

  function prepararAjusteComDia(dia) {
    if (!podeGerenciarUsuarios) return;
    if (!dia?.dataKey) return;
    setAjusteData(dia.dataKey);
    setAjusteDataFim(dia.dataKey);
    setAjusteTipo(dia.ajusteTipo || "manual");
    setAjusteEntrada(dia.entrada || "");
    setAjusteSaidaIntervalo(dia.saidaIntervalo || "");
    setAjusteEntradaIntervalo(dia.entradaIntervalo || "");
    setAjusteSaida(dia.saida || "");
    setAjusteObservacao(dia.ajusteObservacao || "");
    setAjusteAbonoParcial(
      typeof dia.ajusteAbonoMin === "number" ? String(dia.ajusteAbonoMin) : ""
    );
    setAjusteErro("");
    setAjusteSucesso("");

    if (ajusteSectionRef.current) {
      ajusteSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  async function excluirHorarioPorData(dataKey) {
    if (!podeAlterarPonto) return;
    if (!funcionarioSelecionado || !dataKey) return;
    const confirmar = window.confirm("Tem certeza que deseja excluir este horário?");
    if (!confirmar) return;

    setAjusteErro("");
    setAjusteSucesso("");
    setAjusteLoading(true);

    try {
      const refDia = doc(db, "dias", `${funcionarioSelecionado}_${dataKey}`);
      const antesSnap = await getDoc(refDia);
      const antesData = antesSnap.exists() ? antesSnap.data() : null;

      await deleteDoc(refDia);

      await addDoc(collection(db, "ajustesPonto"), {
        acao: "excluir",
        funcionarioId: funcionarioSelecionado,
        dataKey,
        antes: antesData,
        criadoEm: serverTimestamp(),
        criadoPor: user?.uid || user?.funcionarioId || null,
      });

      setAjusteSucesso("Horário excluído."); avisarAcao("Horário excluído.");
      if (ajusteData === dataKey) {
        limparCamposAjuste();
        setAjusteExiste(false);
      }
      await handleBuscar();
      if (mostrarAjustesLog) {
        await carregarAjustesLog();
      }
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao excluir horário:", error);
      setAjusteErro("Não foi possível excluir o horário.");
    } finally {
      setAjusteLoading(false);
    }
  }

  async function handleSalvarAjuste() {
    if (!podeAlterarPonto) return;
    setAjusteErro("");
    setAjusteSucesso("");

    if (!funcionarioSelecionado || !ajusteData) {
      setAjusteErro("Selecione funcionário e data para salvar o ajuste.");
      return;
    }

    if (ajusteTipo === "ferias" && !ajusteDataFim) {
      setAjusteErro("Selecione a data final do período de férias.");
      return;
    }

    if (ajusteTipo === "ferias" && ajusteDataFim < ajusteData) {
      setAjusteErro("A data final de férias não pode ser menor que a data inicial.");
      return;
    }

    const funcionario = funcionarioAtual;
    const abonoMinInformado = parseMinutosAjuste(ajusteAbonoParcial);
    if (
      (ajusteTipo === "atestado" || ajusteTipo === "dispensa" || ajusteTipo === "ferias") &&
      abonoMinInformado !== null &&
      abonoMinInformado < 0
    ) {
      setAjusteErro("O abono parcial precisa ser positivo.");
      return;
    }

    const datasAjuste =
      ajusteTipo === "ferias" ? getDatasNoIntervalo(ajusteData, ajusteDataFim) : [ajusteData];

    if (datasAjuste.length === 0) {
      setAjusteErro("Informe um intervalo de datas válido.");
      return;
    }

    setAjusteLoading(true);
    try {
      const antesPeriodo = [];

      for (const dataKey of datasAjuste) {
        const cargaDiaMin = getCargaDiaMin(dataKey, funcionario);
        const dataAjuste = dataKeyParaDate(dataKey);
        const isSabado = dataAjuste ? dataAjuste.getDay() === 6 : false;
        let entrada = ajusteEntrada;
        let saidaIntervalo = ajusteSaidaIntervalo;
        let entradaIntervalo = ajusteEntradaIntervalo;
        let saida = ajusteSaida;
        let totalMin = 0;
        let saldoMin = 0;

        if (ajusteTipo === "atestado" || ajusteTipo === "dispensa" || ajusteTipo === "ferias") {
          const abonoMin =
            abonoMinInformado === null ? cargaDiaMin : Math.min(abonoMinInformado, cargaDiaMin);

          totalMin = abonoMin;
          saldoMin = abonoMinInformado === null ? 0 : abonoMin - cargaDiaMin;
          entrada = "";
          saidaIntervalo = "";
          entradaIntervalo = "";
          saida = "";
        } else if (ajusteTipo === "falta") {
          totalMin = 0;
          saldoMin = -cargaDiaMin;
          entrada = "";
          saidaIntervalo = "";
          entradaIntervalo = "";
          saida = "";
        } else {
          if (!entrada || !saida) {
            setAjusteErro("Informe entrada e saída para salvar o ajuste.");
            setAjusteLoading(false);
            return;
          }

          totalMin = calcularTotalMinutos({
            entrada,
            saidaIntervalo,
            entradaIntervalo,
            saida,
            isSabado,
            desconsiderarIntervalo: Boolean(funcionario?.desconsiderarIntervalo),
            intervaloPrevistoMin: funcionario?.intervaloPrevistoMin,
          });
          saldoMin = totalMin - cargaDiaMin;

          if (ajusteTipo === "saida_mais_cedo") {
            saldoMin = 0;
          }
        }

        const refDia = doc(db, "dias", `${funcionarioSelecionado}_${dataKey}`);
        const antesSnap = await getDoc(refDia);
        const antesData = antesSnap.exists() ? antesSnap.data() : null;
        antesPeriodo.push({ dataKey, antes: antesData });

        await setDoc(
          refDia,
          {
            funcionarioId: funcionarioSelecionado,
            dataKey,
            entrada: entrada || null,
            saidaIntervalo: saidaIntervalo || null,
            entradaIntervalo: entradaIntervalo || null,
            saida: saida || null,
            totalMin,
            saldoMin,
            encerrado: Boolean(saida),
            ajusteManual: true,
            ajusteTipo,
            ajusteObservacao: ajusteObservacao || "",
            ajusteAbonoMin:
              ajusteTipo === "atestado" || ajusteTipo === "dispensa" || ajusteTipo === "ferias"
                ? Number.isFinite(totalMin)
                  ? totalMin
                  : null
                : null,
            atualizadoEm: serverTimestamp(),
            atualizadoPor: user?.uid || user?.funcionarioId || null,
          },
          { merge: true }
        );
      }

      await addDoc(collection(db, "ajustesPonto"), {
        acao: "salvar",
        funcionarioId: funcionarioSelecionado,
        dataKey: ajusteData,
        dataFim: ajusteTipo === "ferias" ? ajusteDataFim : null,
        ajusteTipo,
        ajusteObservacao: ajusteObservacao || "",
        ajusteAbonoMin:
          ajusteTipo === "atestado" || ajusteTipo === "dispensa" || ajusteTipo === "ferias"
            ? abonoMinInformado
            : null,
        entrada: ajusteTipo === "manual" || ajusteTipo === "saida_mais_cedo" ? ajusteEntrada || null : null,
        saidaIntervalo:
          ajusteTipo === "manual" || ajusteTipo === "saida_mais_cedo"
            ? ajusteSaidaIntervalo || null
            : null,
        entradaIntervalo:
          ajusteTipo === "manual" || ajusteTipo === "saida_mais_cedo"
            ? ajusteEntradaIntervalo || null
            : null,
        saida: ajusteTipo === "manual" || ajusteTipo === "saida_mais_cedo" ? ajusteSaida || null : null,
        quantidadeDias: datasAjuste.length,
        antesPeriodo,
        criadoEm: serverTimestamp(),
        criadoPor: user?.uid || user?.funcionarioId || null,
      });

      setAjusteExiste(ajusteTipo !== "ferias");
      setAjusteSucesso(
        ajusteTipo === "ferias"
          ? `Período de férias salvo para ${datasAjuste.length} dia(s).`
          : "Ajuste salvo com sucesso."
      );
      await handleBuscar();
      if (mostrarAjustesLog) {
        await carregarAjustesLog();
      }
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao salvar ajuste:", error);
      setAjusteErro("Não foi possível salvar o ajuste.");
    } finally {
      setAjusteLoading(false);
    }
  }

  async function handleExcluirAjuste() {
    if (!podeAlterarPonto) return;
    setAjusteErro("");
    setAjusteSucesso("");

    if (!funcionarioSelecionado || !ajusteData) {
      setAjusteErro("Selecione funcionário e data para excluir o ajuste.");
      return;
    }

    if (ajusteTipo === "ferias" && !ajusteDataFim) {
      setAjusteErro("Selecione a data final do período de férias para excluir.");
      return;
    }

    if (ajusteTipo === "ferias" && ajusteDataFim < ajusteData) {
      setAjusteErro("A data final de férias não pode ser menor que a data inicial.");
      return;
    }

    setAjusteLoading(true);
    try {
      const datasAjuste =
        ajusteTipo === "ferias" ? getDatasNoIntervalo(ajusteData, ajusteDataFim) : [ajusteData];
      const antesPeriodo = [];

      for (const dataKey of datasAjuste) {
        const refDia = doc(db, "dias", `${funcionarioSelecionado}_${dataKey}`);
        const antesSnap = await getDoc(refDia);
        const antesData = antesSnap.exists() ? antesSnap.data() : null;
        antesPeriodo.push({ dataKey, antes: antesData });
        await deleteDoc(refDia);
      }

      await addDoc(collection(db, "ajustesPonto"), {
        acao: "excluir",
        funcionarioId: funcionarioSelecionado,
        dataKey: ajusteData,
        dataFim: ajusteTipo === "ferias" ? ajusteDataFim : null,
        antesPeriodo,
        criadoEm: serverTimestamp(),
        criadoPor: user?.uid || user?.funcionarioId || null,
      });

      setAjusteExiste(false);
      setAjusteSucesso(
        ajusteTipo === "ferias"
          ? `Período de férias excluído para ${datasAjuste.length} dia(s).`
          : "Ajuste excluído."
      );
      limparCamposAjuste();
      await handleBuscar();
      if (mostrarAjustesLog) {
        await carregarAjustesLog();
      }
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao excluir ajuste:", error);
      setAjusteErro("Não foi possível excluir o ajuste.");
    } finally {
      setAjusteLoading(false);
    }
  }

  function handleEscalaToggle(dia) {
    setEscalaForm((prev) => ({
      ...prev,
      [dia]: {
        ...prev[dia],
        ativo: !prev?.[dia]?.ativo,
        inicio: !prev?.[dia]?.ativo ? prev?.[dia]?.inicio || "08:00" : prev?.[dia]?.inicio || "",
        fim: !prev?.[dia]?.ativo ? prev?.[dia]?.fim || "17:00" : prev?.[dia]?.fim || "",
      },
    }));
  }

  function handleEscalaChange(dia, campo, valor) {
    setEscalaForm((prev) => ({
      ...prev,
      [dia]: {
        ...prev[dia],
        [campo]: valor,
      },
    }));
  }

  async function handleSalvarJornada() {
    if (!podeGerenciarUsuarios || !funcionarioSelecionado) return;

    const cargaSegSexMin = Math.round(Number(jornadaSegSexHoras) * 60);
    const cargaSabadoMin = Math.round(Number(jornadaSabadoHoras) * 60);

    if (!Number.isFinite(cargaSegSexMin) || cargaSegSexMin < 0) {
      setJornadaErro("Informe uma carga valida de segunda a sexta.");
      return;
    }

    if (!Number.isFinite(cargaSabadoMin) || cargaSabadoMin < 0) {
      setJornadaErro("Informe uma carga valida para sabado.");
      return;
    }

    const escala = {};

    for (const dia of DIAS_ESCALA) {
      const item = escalaForm?.[dia];
      if (!item?.ativo) continue;

      if (!item.inicio || !item.fim) {
        setJornadaErro(`Preencha inicio e fim para ${labelDiaSemana(dia)}.`);
        return;
      }

      escala[dia] = {
        inicio: item.inicio,
        fim: item.fim,
        cargaMin: Number.isFinite(Number(item.cargaHoras))
          ? Math.round(Number(item.cargaHoras) * 60)
          : dia === "sabado"
            ? cargaSabadoMin
            : dia === "domingo"
              ? 0
              : cargaSegSexMin,
      };
    }

    let dadosJornada = { cargaSegSexMin, cargaSabadoMin, escala };
    if (modeloJornada) {
      for (const dia of DIAS_ESCALA) if (!escala[dia]) escala[dia] = { inicio: '', fim: '', cargaMin: 0 };
      const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Fortaleza' });
      const erro = validarModeloJornada(Number(modeloJornada), vigenciaJornada, escala);
      if (erro) { setJornadaErro(erro); return; }
      if (vigenciaJornada < hoje) {
        setJornadaErro('Informe uma vigência válida a partir de hoje.'); return;
      }
      dadosJornada = { jornadas: [...(funcionarioAtual.jornadas || []).filter(j => j.vigencia !== vigenciaJornada),
        { ...dadosJornada, horasSemanais: Number(modeloJornada), vigencia: vigenciaJornada }] };
    } else if (funcionarioAtual.jornadas?.length) {
      setJornadaErro('Selecione uma modalidade e a vigência para alterar uma jornada programada.'); return;
    }
    setJornadaSalvando(true);
    setJornadaErro("");
    setJornadaSucesso("");

    try {
      await updateDoc(doc(db, "funcionarios", funcionarioSelecionado), {
        ...dadosJornada,
      });

      setFuncionarios((prev) =>
        prev.map((func) =>
          func.id === funcionarioSelecionado
            ? {
                ...func,
                ...dadosJornada,
              }
            : func
        )
      );
      setJornadaSucesso("Jornada atualizada com sucesso."); avisarAcao("Jornada salva.");
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao salvar jornada:", error);
      setJornadaErro("Nao foi possivel salvar a jornada.");
    } finally {
      setJornadaSalvando(false);
    }
  }

  function handleToggleLocalPermitido(localId) {
    setLocaisPermitidosForm((prev) =>
      prev.includes(localId) ? prev.filter((item) => item !== localId) : [...prev, localId]
    );
  }

  async function handleSalvarLocaisPermitidos() {
    if (!podeGerenciarUsuarios || !funcionarioSelecionado) return;

    setLocaisSalvando(true);
    setLocaisErro("");
    setLocaisSucesso("");

    try {
      await updateDoc(doc(db, "funcionarios", funcionarioSelecionado), {
        locaisPermitidos: locaisPermitidosForm,
      });

      setFuncionarios((prev) =>
        prev.map((func) =>
          func.id === funcionarioSelecionado
            ? { ...func, locaisPermitidos: [...locaisPermitidosForm] }
            : func
        )
      );
      setLocaisSucesso("Locais autorizados atualizados com sucesso."); avisarAcao("Locais autorizados salvos.");
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao salvar locais permitidos:", error);
      setLocaisErro("Nao foi possivel salvar os locais autorizados.");
    } finally {
      setLocaisSalvando(false);
    }
  }

  async function handleCriarLocal() {
    if (!podeGerenciarUsuarios) return;

    const nome = localNome.trim();
    const latitude = Number(String(localLatitude).replace(",", "."));
    const longitude = Number(String(localLongitude).replace(",", "."));
    const raioMetros = Number(String(localRaioMetros).replace(",", "."));

    if (!nome) {
      setLocaisErro("Informe o nome do local.");
      return;
    }

    if (!coordenadasValidas(localLatitude,localLongitude)) {
      setLocaisErro("Informe latitude e longitude validas.");
      return;
    }

    if (!Number.isFinite(raioMetros) || raioMetros <= 0) {
      setLocaisErro("Informe um raio valido em metros.");
      return;
    }

    setLocalSalvando(true);
    setLocaisErro("");
    setLocaisSucesso("");

    try {
      await addDoc(collection(db, "locais"), {
        nome,
        endereco: localEndereco.trim().slice(0,500),
        ativo: Boolean(localAtivo),
        raioMetros,
        localizacao: {
          latitude,
          longitude,
        },
        criadoEm: serverTimestamp(),
        criadoPor: user?.uid || null,
      });

      setLocalNome("");
      setLocalEndereco("");
      setLocalLatitude("");
      setLocalLongitude("");
      setLocalRaioMetros("150");
      setLocalAtivo(true);
      setLocaisSucesso("Local criado com sucesso."); avisarAcao("Local cadastrado.");
      await carregarLocais();
    } catch (error) {
      console.error("[ADMIN][ERRO] Falha ao criar local:", error);
      setLocaisErro("Nao foi possivel criar o local.");
    } finally {
      setLocalSalvando(false);
    }
  }

  async function handleUsarLocalizacaoAtual() {
    setLocalizandoAtual(true);
    setLocaisErro("");
    setLocaisSucesso("");

    try {
      const posicao = await obterPosicaoAtual();
      setLocalLatitude(String(posicao.latitude.toFixed(6)));
      setLocalLongitude(String(posicao.longitude.toFixed(6)));
      setLocaisSucesso("Localizacao atual preenchida com sucesso.");
    } catch (error) {
      setLocaisErro(error?.message || "Nao foi possivel capturar a localizacao atual.");
    } finally {
      setLocalizandoAtual(false);
    }
  }

  const { dataInicio, dataFim } = mesSelecionado
    ? calcularPeriodo(mesSelecionado)
    : { dataInicio: "", dataFim: "" };
  const metaMensalMin = calcularCargaMensalPrevista(mesSelecionado, funcionarioAtual);
  const limiteDataKeyMes = getLimiteDataKeyMes(mesSelecionado);
  const trabalhadoAteMin = limiteDataKeyMes
    ? dias.reduce((acc, dia) => {
        if (!dia?.dataKey) return acc;
        if (dia.dataKey > limiteDataKeyMes) return acc;
        const total = Number(dia.totalMin);
        return acc + (Number.isFinite(total) ? total : 0);
      }, 0)
    : 0;
  const saldoPeriodo = dias.reduce((acc, dia) => {
    if (
      dia?.ajusteTipo === "atestado" ||
      dia?.ajusteTipo === "dispensa" ||
      dia?.ajusteTipo === "ferias" ||
      dia?.ajusteTipo === "falta"
    )
      return acc;
    if (dia?.ajusteTipo === "saida_mais_cedo") return acc;
    return acc + (dia.saldoMin || 0);
  }, 0);

  function formatMinutos(min) {
    const negativo = min < 0;
    const valor = Math.abs(min);
    const horas = Math.floor(valor / 60);
    const minutos = valor % 60;

    return `${negativo ? "-" : ""}${horas}h ${String(minutos).padStart(2, "0")}min`;
  }

  function getSaldoClass(valor) {
    if (valor > 0) return "positivo";
    if (valor < 0) return "negativo";
    return "neutro";
  }

  const ultimaAcao = getUltimaAcao(dias);
  const diasFiltrados = dias.filter((dia) => {
    if (!dataFiltroInicio && !dataFiltroFim) return false;
    const chave = dia.dataKey || "";
    if (dataFiltroInicio && chave < dataFiltroInicio) return false;
    if (dataFiltroFim && chave > dataFiltroFim) return false;
    return true;
  });

  if (!user) {
    return (
      <div className="page-bg admin-bg entrada-corporate auth-corporate">
        <main className="page-shell admin-shell auth-layout">
          <header><AuthBrand contexto="Escritório"/></header>
          <section className="card admin-login-card">
            <h2>Acesso ao sistema</h2>
            <p className="text-muted">Entre com seu email e senha para acessar o painel.</p>
            <form className="admin-login-form" onSubmit={handleAdminLogin}>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  value={adminEmail}
                  onChange={(event) => setAdminEmail(event.target.value)}
                  placeholder="Digite seu email"
                  autoComplete="email"
                  required
                />
              </label>
              <label className="field">
                <span>Senha</span>
                <SenhaInput
                  value={adminSenha}
                  onChange={(event) => setAdminSenha(event.target.value)}
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  required
                />
              </label>
              {adminErro && <p role="alert" className="mensagem erro">{adminErro}</p>}
              <button type="button" className="compras-link" onClick={() => onNavigate('/recuperar-senha')}>Esqueci minha senha</button>
              <p className="text-muted">Ao entrar, o celular poderá pedir permissão para os avisos do app.</p>
              <button type="submit" className="btn btn-primary" disabled={adminLoading}>
                {adminLoading ? <span className="auth-submit-busy"><span className="ds-spinner" aria-hidden="true"/>Entrando...</span> : "Entrar"}
              </button>
            </form>
          </section>
        </main>
      </div>
    );
  }

  if (!podeConsultarSistema) {
    return (
      <div className="page-bg admin-bg">
        <main className="page-shell admin-shell">
          <header className="admin-header">
            <h1>Escritório</h1>
          </header>
          <p className="text-muted">Acesso restrito ao time administrativo e consulta.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate && onNavigate("/tarefas")}
          >
            Ir para Tarefas
          </button>
          <button type="button" className="btn btn-muted" onClick={logout}>
            Sair
          </button>
        </main>
        <BottomNav activePath={rotaAtual} onNavigate={onNavigate} user={user} />
      </div>
    );
  }

  return (
    <div className="page-bg admin-bg">
      <main className="page-shell admin-shell gestao-piloto">
        <PageHeader title="Gestão" subtitle="Usuários, acessos e escritório contábil.">{normalizeRole(user.role)===ROLE_ADMIN && <Button variant="secondary" onClick={()=>onNavigate?.('/avisos')}><Icon name="bell"/>Avisos</Button>}</PageHeader>
        {user.role==='admin'&&<PontoRevisao key={`${user.uid}:${user.grupoId||''}`} user={user} />}

        <p className="admin-ola">
          Olá, {user.nome} {normalizeRole(user.role) === ROLE_CONSULTA ? "(Consulta)" : ""}
        </p>
        {adminErro && <p role="alert" className="mensagem erro">{adminErro}</p>}

        {normalizeRole(user.role) === ROLE_ADMIN && (
          <div className="admin-atalhos">
            <button type="button" className="btn btn-secondary admin-financeiro-link" onClick={() => onNavigate && onNavigate("/admin/financeiro")}><Icon name="file"/><span>Escritório contábil</span></button>
            <button type="button" className="btn btn-secondary" onClick={() => onNavigate?.('/historico-contabil')}><Icon name="history"/><span>Histórico contábil</span></button>
            <button type="button" className={`btn admin-ponto-link ${mostrarAdmPonto ? "btn-primary" : "btn-secondary"}`} onClick={() => setMostrarAdmPonto((atual) => !atual)} aria-expanded={mostrarAdmPonto}><Icon name="clock"/><span>{mostrarAdmPonto ? "Fechar ponto e configurações" : "Ponto, ajustes e locais"}</span></button>
          </div>
        )}

        {podeGerenciarUsuarios && (
          <section className="admin-section">
            <div className="section-header">
              <h2>Usuários</h2>
              <span className="section-sub">Crie acessos para administrador, funcionário e consulta</span>
            </div>

            <Accordion className="card gestao-categoria" title="Novo usuário"><form className="filtros-card" onSubmit={handleCriarUsuario}>
              <label className="field">
                <span>Nome</span>
                <input
                  type="text"
                  value={usuarioNome}
                  onChange={(event) => setUsuarioNome(event.target.value)}
                  placeholder="Nome completo"
                />
              </label>

              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  value={usuarioEmail}
                  onChange={(event) => setUsuarioEmail(event.target.value)}
                  placeholder="email@empresa.com"
                />
              </label>

              <label className="field">
                <span>Senha</span>
                <SenhaInput
                  value={usuarioSenha}
                  onChange={(event) => setUsuarioSenha(event.target.value)}
                  placeholder={user?.grupoId ? 'Mínimo 8 caracteres' : 'Mínimo 6 caracteres'}
                  minLength={user?.grupoId ? 8 : 6}
                  maxLength={user?.grupoId ? 128 : undefined}
                />
              </label>

              <label className="field">
                <span>Perfil</span>
                <select value={usuarioRole} onChange={(event) => setUsuarioRole(event.target.value)}>
                  <option value={ROLE_ADMIN}>{ROLE_LABELS[ROLE_ADMIN]}</option>
                  <option value={ROLE_FUNCIONARIO}>{ROLE_LABELS[ROLE_FUNCIONARIO]}</option>
                  <option value={ROLE_CONSULTA}>{ROLE_LABELS[ROLE_CONSULTA]}</option>
                </select>
              </label>

              {user?.grupoId && usuarioRole === ROLE_FUNCIONARIO && <label className="field"><span>Vincular a funcionário cadastrado</span><select value={usuarioFuncionarioId} onChange={event => setUsuarioFuncionarioId(event.target.value)}><option value="">Criar novo cadastro (consome vaga)</option>{funcionarios.filter(f => f.ativo !== false).map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}</select><small>Um login por funcionário. Vincular preserva o cadastro, a jornada e o histórico.</small></label>}
              <button type="submit" className="btn btn-primary" disabled={usuarioSalvando}>
                {usuarioSalvando ? "Criando..." : "Criar usuário"}
              </button>
            </form></Accordion>

            {erroUsuarios && <p role="alert" className="mensagem erro">{erroUsuarios}</p>}
            {usuarioSucesso && <p className="mensagem">{usuarioSucesso}</p>}

            <div className="card tarefas-lista">
              <div className="usuarios-expandir"><h2>Usuários cadastrados</h2><Button variant="secondary" className="btn btn-secondary" aria-expanded={mostrarUsuarios} aria-controls="usuarios-cadastrados-conteudo" onClick={() => setMostrarUsuarios((atual) => !atual)}><Icon name="chevron" style={{transform:mostrarUsuarios?'rotate(-90deg)':'rotate(90deg)'}}/><span>{mostrarUsuarios?'Recolher':'Expandir'}</span></Button></div>
              {mostrarUsuarios && <><GestaoFiltrosUsuarios buscaUsuario={buscaUsuario} setBuscaUsuario={setBuscaUsuario} filtroPerfil={filtroPerfil} setFiltroPerfil={setFiltroPerfil} perfis={ROLE_LABELS}/>
              {loadingUsuarios && <LoadingState>Carregando usuários...</LoadingState>}
              {!loadingUsuarios && usuarios.length === 0 && (
                <p className="text-muted">Nenhum usuário encontrado.</p>
              )}
              {!loadingUsuarios && usuarios.length > 0 && (
                <><div className="tarefas-itens">
                  {usuarios.filter(item => (!filtroPerfil || normalizeRole(item.role) === filtroPerfil) && `${item.nome || ""} ${item.email || ""}`.toLowerCase().includes(buscaUsuario.toLowerCase())).map((item) => (
                    <Card as="article" key={item.id} className="tarefas-item gestao-user-card">
                      <div>
                        <strong><IdentidadeFuncionario perfil={{...item,uid:item.uid||item.id}}>{item.nome || item.email || item.id}</IdentidadeFuncionario></strong><Badge tone="neutral">{item.ativo === false ? "Inativo" : "Ativo"}</Badge>
                        {cuidadosDisponiveis && item.babaCuidadora === true && <span className="tarefas-por">Babá/Cuidadora · Lembretes habilitados</span>}
                        {cuidadosDisponiveis && item.role === ROLE_ADMIN && item.lembretesHabilitados === true && <span className="tarefas-por">Lembretes habilitados · 24 horas</span>}
                        <span className="tarefas-por">{item.email || "-"}</span>
                        <span className="tarefas-por">
                          Perfil: {ROLE_LABELS[normalizeRole(item.role)] || item.role || "-"}
                        </span>
                        {item.funcionarioId && (
                          <span className="tarefas-por">Funcionario ID: {item.funcionarioId}</span>
                        )}
                        {normalizeRole(item.role) === ROLE_FUNCIONARIO && !item.funcionarioId && (
                          <span className="tarefas-por">
                            Sem vinculo de funcionario. Edite para restaurar o ponto.
                          </span>
                        )}
                      </div>
                      <details className="ui-user-menu" open={usuarioEditandoId === item.id}><summary>Ações do usuário</summary><div className="detalhe-actions">
                        {usuarioEditandoId === item.id ? (
                          <>
                            <label className="field">
                              <span>Perfil</span>
                              <select
                                value={usuarioEdicaoRole}
                                onChange={(event) => handleRoleEdicaoChange(event.target.value)}
                              >
                                <option value={ROLE_ADMIN}>{ROLE_LABELS[ROLE_ADMIN]}</option>
                                <option value={ROLE_FUNCIONARIO}>{ROLE_LABELS[ROLE_FUNCIONARIO]}</option>
                                <option value={ROLE_CONSULTA}>{ROLE_LABELS[ROLE_CONSULTA]}</option>
                              </select>
                            </label>

                            <label className="jornada-dia-header">
                              <input
                                type="checkbox"
                                checked={Boolean(usuarioEdicaoPermissoes.accessPonto)}
                                onChange={(event) =>
                                  handlePermissaoEdicaoChange("accessPonto", event.target.checked)
                                }
                                disabled={
                                  normalizeRole(usuarioEdicaoRole) === ROLE_FUNCIONARIO ||
                                  normalizeRole(usuarioEdicaoRole) === ROLE_ADMIN
                                }
                              />
                              <span>Acessar ponto</span>
                            </label>

                            <label className="jornada-dia-header">
                              <input
                                type="checkbox"
                                disabled={normalizeRole(usuarioEdicaoRole) === ROLE_FUNCIONARIO}
                                checked={Boolean(usuarioEdicaoPermissoes.accessAdmin)}
                                onChange={(event) =>
                                  handlePermissaoEdicaoChange("accessAdmin", event.target.checked)
                                }
                              />
                              <span>Acessar gestão (somente perfis autorizados)</span>
                            </label>

                            <label className="jornada-dia-header">
                              <input
                                type="checkbox"
                                disabled={normalizeRole(usuarioEdicaoRole) === ROLE_FUNCIONARIO}
                                checked={Boolean(usuarioEdicaoPermissoes.manageUsers)}
                                onChange={(event) =>
                                  handlePermissaoEdicaoChange("manageUsers", event.target.checked)
                                }
                              />
                              <span>Gerenciar usuarios</span>
                            </label>

                            <label className="jornada-dia-header">
                              <input
                                type="checkbox"
                                disabled={normalizeRole(usuarioEdicaoRole) === ROLE_FUNCIONARIO}
                                checked={Boolean(usuarioEdicaoPermissoes.createTasks)}
                                onChange={(event) =>
                                  handlePermissaoEdicaoChange("createTasks", event.target.checked)
                                }
                              />
                              <span>Criar tarefas</span>
                            </label>

                            {normalizeRole(usuarioEdicaoRole) === ROLE_FUNCIONARIO && [['accessTarefas','Tarefas'],['accessCompras','Compras'],['accessAlimentacao','Alimentação'],['accessAvisos','Lembretes'],['accessCuidados','Cuidados']].map(([campo, titulo]) => <label className="jornada-dia-header" key={campo}><input type="checkbox" checked={usuarioEdicaoPermissoes[campo] !== false} onChange={event => handlePermissaoEdicaoChange(campo, event.target.checked)} /><span>{titulo}</span></label>)}
                            {cuidadosDisponiveis && normalizeRole(usuarioEdicaoRole) === ROLE_FUNCIONARIO && <label className="jornada-dia-header"><input type="checkbox" checked={usuarioEdicaoCuidadora} onChange={e => setUsuarioEdicaoCuidadora(e.target.checked)} /><span>Babá/Cuidadora — liberar aba Lembretes</span></label>}
                            {cuidadosDisponiveis && normalizeRole(usuarioEdicaoRole) === ROLE_ADMIN && <label className="jornada-dia-header"><input type="checkbox" checked={usuarioEdicaoCuidadora} onChange={e => setUsuarioEdicaoCuidadora(e.target.checked)} /><span>Receber lembretes — disponível 24 horas</span></label>}
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={() => handleSalvarAcessoUsuario(item)}
                              disabled={usuarioAtualizandoId === item.id}
                            >
                              {usuarioAtualizandoId === item.id ? "Salvando..." : "Salvar acesso"}
                            </button>

                            <button
                              type="button"
                              className="btn btn-muted"
                              onClick={cancelarEdicaoUsuario}
                              disabled={usuarioAtualizandoId === item.id}
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <><button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => iniciarEdicaoUsuario(item)}
                          >
                            Editar acesso
                          </button>{(item.funcionarioId || normalizeRole(item.role) === ROLE_FUNCIONARIO) && <button type="button" className="btn btn-primary" onClick={() => abrirCadastroFuncionario(item)}>Abrir cadastro</button>}{item.acessoCompartilhado === false && <span>Compartilhamento suspenso</span>}{item.id !== user?.uid && item.acessoCompartilhado !== false && <button type="button" className="btn btn-secondary" disabled={usuarioAtualizandoId === item.id} onClick={() => suspenderCompartilhamento(item)}>Suspender compartilhamento</button>}{item.id !== user?.uid && <button type="button" className="btn btn-danger" onClick={() => handleExcluirUsuario(item)} disabled={usuarioAtualizandoId === item.id}>{usuarioAtualizandoId === item.id ? "Excluindo..." : "Excluir usuário"}</button>}</>
                        )}
                      </div></details>
                    </Card>
                  ))}
                </div><div className="admin-paginacao"><button type="button" className="btn btn-muted" disabled={paginaUsuarios === 0 || loadingUsuarios} onClick={() => carregarUsuarios(paginaUsuarios - 1)}>Anterior</button><span>Página {paginaUsuarios + 1}</span><button type="button" className="btn btn-secondary" disabled={!temProximaPaginaUsuarios || loadingUsuarios} onClick={() => carregarUsuarios(paginaUsuarios + 1)}>Próxima</button></div></>
              )}</>}
            </div>
          </section>
        )}

        {mostrarAdmPonto && user.role === 'admin' && funcionarioSelecionado && <PontoAjuste key={funcionarioSelecionado} funcionarioId={funcionarioSelecionado} nome={nomeFuncionario}/>}
        {mostrarAdmPonto && <section className="admin-section relatorios-ponto" id="relatorio-ponto">
          <div className="section-header">
            <h2><Icon name="chart"/> Relatório de ponto</h2>
            <span className="section-sub">Jornada, resultados e banco de horas</span>
          </div>

          {funcionarioAtual&&<div className="cadastro-proximos-passos"><IdentidadeFuncionario funcionario={funcionarioAtual}/><button type="button" className="btn btn-primary" onClick={()=>{setMostrarAdmPonto(true);requestAnimationFrame(()=>document.getElementById("configuracao-jornada")?.scrollIntoView({behavior:"smooth",block:"start"}));}}>Configurar escala e locais</button><button type="button" className="btn btn-secondary" onClick={()=>{sessionStorage.setItem("ap1303:cadastro-escritorio",JSON.stringify({uid:user.uid,grupoId:user.grupoId||"",id:funcionarioSelecionado}));onNavigate("/admin/financeiro");}}>Completar cadastro</button></div>}<div className="card filtros-card">
            <label className="field">
              <span>Funcionário</span>
              <select
                value={funcionarioSelecionado}
                onChange={(e) => setFuncionarioSelecionado(e.target.value)}
              >
                {funcionarios.map((func) => (
                  <option key={func.id} value={func.id}>
                    {func.nome || func.id}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Mês</span>
              <input
                type="month"
                value={mesSelecionado}
                onChange={(e) => setMesSelecionado(e.target.value)}
              />
            </label>

            <button type="button" className="btn btn-primary" onClick={handleBuscar}>
              Buscar
            </button>
          </div>
          <p className="relatorio-contexto">Totais do mês selecionado. O intervalo de datas abaixo filtra somente o detalhamento.</p><div className="resumo-grid relatorios-indicadores">
            <article className="card resumo-card relatorio-indicador primary"><Icon name="calendar"/>
              <span>Meta do mês</span>
              <strong>{formatMinutos(metaMensalMin)}</strong>
            </article>

            <article className="card resumo-card relatorio-indicador success"><Icon name="clock"/>
              <span>Trabalhado até o momento</span>
              <strong>{formatMinutos(trabalhadoAteMin)}</strong>
            </article>

            <article className={`card resumo-card relatorio-indicador saldo ${getSaldoClass(saldoPeriodo)}`}><Icon name="chart"/>
              <span>Banco de horas</span>
              <strong className={getSaldoClass(saldoPeriodo)}>{formatMinutos(saldoPeriodo)}</strong>
            </article>
          </div>

          {podeGerenciarUsuarios && (
            <button
              type="button"
              className="btn btn-primary relatorio-exportar"
              onClick={async () => {
                const { exportarPdfPonto } = await import("../utils/exportarPdfPonto");
                await exportarPdfPonto(funcionarioSelecionado, nomeFuncionario, dataInicio, dataFim);
              }}
              disabled={!funcionarioSelecionado || !mesSelecionado}
            >
              <Icon name="file"/> Exportar PDF
            </button>
          )}

          <div className="card ultima-acao">
            <span className="text-muted">Última ação da funcionária</span>
            <strong>
              {ultimaAcao ? `${ultimaAcao.label} • ${ultimaAcao.hora}` : "Sem registros no período"}
            </strong>
            {ultimaAcao?.data && <span className="text-muted">Data: {formatarDataBr(ultimaAcao.data)}</span>}
          </div>

          {loading && <LoadingState>Carregando...</LoadingState>}

          <div className="filtros-data" role="group" aria-label="Intervalo do detalhamento">
            <input
              type="date"
              aria-label="Início do detalhamento"
              value={dataFiltroInicio}
              onChange={(e) => setDataFiltroInicio(e.target.value)}
            />
            <input
              type="date"
              aria-label="Fim do detalhamento"
              value={dataFiltroFim}
              onChange={(e) => setDataFiltroFim(e.target.value)}
            />
          </div>

          {diasFiltrados.length > 0 && (
            <div className="detalhes-grid">
              {diasFiltrados.map((dia, index) => (
                <section key={index} className="card detalhe-card">
                  <p>
                    <strong>Data:</strong> {formatarDataBr(dia.dataKey)}
                  </p>
                  <p>
                    <strong>Entrada:</strong> {dia.entrada || "-"}
                  </p>
                  <p>
                    <strong>Saída:</strong> {dia.saida || "-"}
                  </p>
                  {dia.ajusteTipo && (
                    <p>
                      <strong>Ajuste:</strong> {labelAjusteTipo(dia.ajusteTipo)}
                    </p>
                  )}
                  {dia.ajusteObservacao && (
                    <p>
                      <strong>Obs:</strong> {dia.ajusteObservacao}
                    </p>
                  )}
                  <div className="detalhe-total">
                    <span>Total: {formatMinutos(dia.totalMin || 0)}</span>
                    <span
                      className={getSaldoClass(
                        dia?.ajusteTipo === "saida_mais_cedo" ? 0 : dia.saldoMin || 0
                      )}
                    >
                      Saldo:{" "}
                      {formatMinutos(dia?.ajusteTipo === "saida_mais_cedo" ? 0 : dia.saldoMin || 0)}
                    </span>
                  </div>
                  {podeAlterarPonto && (
                    <div className="detalhe-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => prepararAjusteComDia(dia)}
                        disabled={ajusteLoading}
                      >
                        Editar horario
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => excluirHorarioPorData(dia.dataKey)}
                        disabled={ajusteLoading}
                      >
                        Excluir horario
                      </button>
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}

          {diasFiltrados.length === 0 && (
            <p className="text-muted">Selecione uma data ou intervalo para ver o detalhamento.</p>
          )}
        </section>}

        {mostrarAdmPonto && podeGerenciarUsuarios && funcionarioAtual && (
          <section className="admin-section">
            <div className="section-header">
              <h2 id="configuracao-jornada">Jornada de trabalho</h2><IdentidadeFuncionario funcionario={funcionarioAtual}/>
              <span className="section-sub">Defina horários e carga individual de cada dia para {nomeFuncionario}</span>
            </div>

            <div className="card jornada-card">
              <label className="field"><span>Modalidade semanal</span>
                <select value={modeloJornada} onChange={e => {
                  const valor = e.target.value; setModeloJornada(valor);
                  if (!valor) return;
                  if(Number(valor)===42&&vigenciaJornada<"2026-12-01")setVigenciaJornada("2026-12-01");
                  const modelo = criarModeloJornada(Number(valor));
                  setJornadaSegSexHoras(String(modelo.cargaSegSexMin / 60));
                  setJornadaSabadoHoras(String(modelo.cargaSabadoMin / 60));
                  setEscalaForm(Object.fromEntries(Object.entries(modelo.escala).map(([dia, item]) => [dia, { ...item, ativo: item.cargaMin > 0, cargaHoras: String(item.cargaMin / 60) }])));
                }}><option value="">Jornada personalizada atual</option><option value="44">44 horas — 6 dias</option><option value="42">42 horas — 5 dias e 2 folgas</option><option value="40">40 horas — 5 dias</option></select>
              </label>
              {modeloJornada && <label className="field"><span>Início da escala</span><input type="date" value={vigenciaJornada} min={Number(modeloJornada) === 42 ? '2026-12-01' : undefined} onChange={e => setVigenciaJornada(e.target.value)} /></label>}
              <p className="text-muted">42h: 8h24 por dia em cinco dias, disponível a partir de 01/12/2026. Ajuste os dias e horários antes de salvar. O intervalo não integra a carga.</p>
              {jornadasParaExibicao(funcionarioAtual.jornadas).map(j => <div className="jornada-programada" key={j.vigencia}><span>A partir de {formatarDataBr(j.vigencia)} · <strong>{j.horasSemanais}h semanais</strong></span>{j.vigencia>dataKeyHoje()?<button type="button" className="btn btn-secondary" disabled={jornadaSalvando} onClick={()=>removerJornadaProgramada(j.vigencia)}>Excluir programação</button>:<small>Histórico preservado</small>}</div>)}

              <div className="jornada-cargas">
                <label className="field">
                  <span>Carga seg-sex (horas)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={jornadaSegSexHoras}
                    onChange={(event) => setJornadaSegSexHoras(event.target.value)}
                  />
                </label>

                <label className="field">
                  <span>Carga sabado (horas)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={jornadaSabadoHoras}
                    onChange={(event) => setJornadaSabadoHoras(event.target.value)}
                  />
                </label>
              </div>

              <div className="jornada-escala">
                {DIAS_ESCALA.map((dia) => (
                  <div key={dia} className="jornada-dia">
                    <label className="jornada-dia-header">
                      <input
                        type="checkbox"
                        checked={Boolean(escalaForm?.[dia]?.ativo)}
                        onChange={() => handleEscalaToggle(dia)}
                      />
                      <span>{labelDiaSemana(dia)}</span>
                    </label>

                    <div className="jornada-horarios">
                      <input
                        type="time"
                        value={escalaForm?.[dia]?.inicio || ""}
                        aria-label={`Início de ${labelDiaSemana(dia)}`}
                        onChange={(event) => handleEscalaChange(dia, "inicio", event.target.value)}
                        disabled={!escalaForm?.[dia]?.ativo}
                      />
                      <input
                        type="time"
                        value={escalaForm?.[dia]?.fim || ""}
                        aria-label={`Fim de ${labelDiaSemana(dia)}`}
                        onChange={(event) => handleEscalaChange(dia, "fim", event.target.value)}
                        disabled={!escalaForm?.[dia]?.ativo}
                      />
                      <input
                        type="number"
                        min="0"
                        max="24"
                        step="0.01"
                        aria-label={`Carga de ${labelDiaSemana(dia)} em horas`}
                        placeholder="Carga (h)"
                        value={escalaForm?.[dia]?.cargaHoras || ""}
                        onChange={(event) => handleEscalaChange(dia, "cargaHoras", event.target.value)}
                        disabled={!escalaForm?.[dia]?.ativo}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSalvarJornada}
                disabled={jornadaSalvando}
              >
                {jornadaSalvando ? "Salvando..." : "Salvar jornada"}
              </button>

              {jornadaErro && <p role="alert" className="mensagem erro">{jornadaErro}</p>}
              {jornadaSucesso && <p className="mensagem">{jornadaSucesso}</p>}
            </div>
          </section>
        )}

        {mostrarAdmPonto && podeGerenciarUsuarios && funcionarioAtual && (
          <section className="admin-section">
            <div className="section-header">
              <h2>Locais Autorizados</h2>
              <span className="section-sub">Defina onde {nomeFuncionario} pode bater o ponto</span>
            </div>

            <div className="card locais-card">
              <LocalMapa latitude={localLatitude} longitude={localLongitude} raioMetros={localRaioMetros} endereco={localEndereco} onEndereco={setLocalEndereco} onSelecionar={p=>{setLocalLatitude(p.latitude.toFixed(6));setLocalLongitude(p.longitude.toFixed(6));}}/>
              <div className="locais-form-grid">
                <label className="field">
                  <span>Nome do local</span>
                  <input
                    type="text"
                    value={localNome}
                    onChange={(event) => setLocalNome(event.target.value)}
                    placeholder="Ex: Loja Centro"
                  />
                </label>
                <label className="field">
                  <span>Latitude</span>
                  <input
                    type="text"
                    value={localLatitude}
                    onChange={(event) => setLocalLatitude(event.target.value)}
                    placeholder="-3.731862"
                  />
                </label>
                <label className="field">
                  <span>Longitude</span>
                  <input
                    type="text"
                    value={localLongitude}
                    onChange={(event) => setLocalLongitude(event.target.value)}
                    placeholder="-38.526669"
                  />
                </label>
                <label className="field">
                  <span>Raio em metros</span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={localRaioMetros}
                    onChange={(event) => setLocalRaioMetros(event.target.value)}
                  />
                </label>
              </div>

              <div className="locais-form-actions">
                <button
                  type="button"
                  className="btn btn-muted"
                  onClick={handleUsarLocalizacaoAtual}
                  disabled={localizandoAtual}
                >
                  {localizandoAtual ? "Capturando localizacao..." : "Usar minha localizacao atual"}
                </button>
              </div>

              <label className="jornada-dia-header">
                <input
                  type="checkbox"
                  checked={localAtivo}
                  onChange={(event) => setLocalAtivo(event.target.checked)}
                />
                <span>Local ativo para validacao</span>
              </label>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCriarLocal}
                disabled={localSalvando}
              >
                {localSalvando ? "Salvando local..." : "Cadastrar local"}
              </button>

              <div className="locais-lista">
                {loadingLocais && <LoadingState>Carregando locais...</LoadingState>}
                {!loadingLocais && locais.length === 0 && (
                  <p className="text-muted">Nenhum local cadastrado ainda.</p>
                )}
                {!loadingLocais &&
                  locais.map((local) => (
                    <label key={local.id} className="item-checkbox local-checkbox">
                      <input
                        type="checkbox"
                        checked={locaisPermitidosForm.includes(local.id)}
                        onChange={() => handleToggleLocalPermitido(local.id)}
                      />
                      <span className="check-custom" aria-hidden="true" />
                      <span className="item-nome">
                        {local.nome || local.id}
                        <span className="local-meta">
                          {local.endereco&&<>{local.endereco} · </>}{local?.localizacao?.latitude}, {local?.localizacao?.longitude} • raio{" "}
                          {local?.raioMetros || 0}m • {local?.ativo ? "ativo" : "inativo"}
                        </span>
                      </span>
                    </label>
                  ))}
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSalvarLocaisPermitidos}
                disabled={locaisSalvando}
              >
                {locaisSalvando ? "Salvando..." : "Salvar locais autorizados"}
              </button>

              {locaisErro && <p role="alert" className="mensagem erro">{locaisErro}</p>}
              {locaisSucesso && <p className="mensagem">{locaisSucesso}</p>}
            </div>
          </section>
        )}

        {mostrarAdmPonto && podeAlterarPonto && (
          <section className="admin-section ajustes-section" ref={ajusteSectionRef}>
          <div className="section-header">
            <h2>Ajustes de ponto</h2>
            <span className="section-sub">Edite horários quando a funcionária esquecer ou registrar errado</span>
          </div>

          <div className="card ajuste-card">
            <div className="ajuste-grid">
              <label className="field">
                <span>{ajusteTipo === "ferias" ? "Data inicial" : "Data"}</span>
                <input
                  type="date"
                  value={ajusteData}
                  onChange={(e) => setAjusteData(e.target.value)}
                />
              </label>
              {ajusteTipo === "ferias" && (
                <label className="field">
                  <span>Data final</span>
                  <input
                    type="date"
                    value={ajusteDataFim}
                    min={ajusteData || undefined}
                    onChange={(e) => setAjusteDataFim(e.target.value)}
                  />
                </label>
              )}
              <label className="field">
                <span>Tipo de ajuste</span>
                <select value={ajusteTipo} onChange={(e) => setAjusteTipo(e.target.value)}>
                  <option value="manual">Manual (horário completo)</option>
                  <option value="saida_mais_cedo">Saída mais cedo</option>
                  <option value="atestado">Atestado (abono)</option>
                  <option value="dispensa">Dispensa (abono)</option>
                  <option value="ferias">Período de férias</option>
                  <option value="falta">Falta (sem abono)</option>
                </select>
              </label>
            </div>

            {(ajusteTipo === "manual" || ajusteTipo === "saida_mais_cedo") && (
              <div className="ajuste-horarios">
                <label className="field">
                  <span>Entrada</span>
                  <input
                    type="time"
                    value={ajusteEntrada}
                    onChange={(e) => setAjusteEntrada(e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Saída intervalo</span>
                  <input
                    type="time"
                    value={ajusteSaidaIntervalo}
                    onChange={(e) => setAjusteSaidaIntervalo(e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Volta intervalo</span>
                  <input
                    type="time"
                    value={ajusteEntradaIntervalo}
                    onChange={(e) => setAjusteEntradaIntervalo(e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Saída</span>
                  <input
                    type="time"
                    value={ajusteSaida}
                    onChange={(e) => setAjusteSaida(e.target.value)}
                  />
                </label>
              </div>
            )}

            {(ajusteTipo === "atestado" || ajusteTipo === "dispensa" || ajusteTipo === "ferias") && (
              <label className="field">
                <span>Abono parcial (opcional)</span>
                <input
                  type="text"
                  value={ajusteAbonoParcial}
                  onChange={(e) => setAjusteAbonoParcial(e.target.value)}
                  placeholder="Ex: 240, 4:00, 4h"
                />
              </label>
            )}

            <label className="field">
              <span>Observação</span>
              <input
                type="text"
                value={ajusteObservacao}
                onChange={(e) => setAjusteObservacao(e.target.value)}
                placeholder="Ex: atestado médico, saída antecipada"
              />
            </label>

            <div className="ajuste-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSalvarAjuste}
                disabled={ajusteLoading}
              >
                {ajusteLoading ? "Salvando..." : "Salvar ajuste"}
              </button>
              {(ajusteExiste || (ajusteTipo === "ferias" && ajusteData && ajusteDataFim)) && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleExcluirAjuste}
                  disabled={ajusteLoading}
                >
                  Excluir ajuste
                </button>
              )}
              <button
                type="button"
                className="btn btn-muted"
                onClick={limparCamposAjuste}
                disabled={ajusteLoading}
              >
                Limpar
              </button>
            </div>

            {ajusteErro && <p role="alert" className="mensagem erro">{ajusteErro}</p>}
            {ajusteSucesso && <p className="mensagem">{ajusteSucesso}</p>}
          </div>

          <button
            type="button"
            className="card ajustes-toggle"
            onClick={() => {
              setMostrarAjustesLog((prev) => {
                const proximo = !prev;
                if (proximo) {
                  carregarAjustesLog();
                }
                return proximo;
              });
            }}
          >
            <span>Histórico de ajustes</span>
            <span className="toggle-indicator">{mostrarAjustesLog ? "^" : "v"}</span>
          </button>

          {mostrarAjustesLog && (
            <div className="ajustes-log">
              <button type="button" className="btn btn-success" onClick={carregarAjustesLog}>
                Atualizar histórico
              </button>
              {ajustesLogLoading && <LoadingState>Carregando histórico...</LoadingState>}
              {ajustesLogErro && <p role="alert" className="mensagem erro">{ajustesLogErro}</p>}
              {!ajustesLogLoading && ajustesLog.length === 0 && (
                <p className="text-muted">Nenhum ajuste registrado.</p>
              )}
              {!ajustesLogLoading && ajustesLog.length > 0 && (
                <div className="card ajustes-log-lista">
                  {ajustesLog.map((item) => (
                    <div key={item.id} className="ajustes-log-item">
                      <div>
                        <strong>
                          {item.acao === "excluir" ? "Ajuste excluído" : "Ajuste salvo"}
                        </strong>
                        <span className="ajustes-log-meta">
                          {item.dataFim
                            ? `Período: ${formatarDataBr(item.dataKey || "")} até ${formatarDataBr(item.dataFim)}`
                            : `Data: ${formatarDataBr(item.dataKey || "")}`}
                        </span>
                        {item.ajusteTipo && (
                          <span className="ajustes-log-meta">
                            Tipo: {labelAjusteTipo(item.ajusteTipo)}
                          </span>
                        )}
                        {item.quantidadeDias ? (
                          <span className="ajustes-log-meta">
                            Dias no período: {item.quantidadeDias}
                          </span>
                        ) : null}
                        {item.ajusteObservacao && (
                          <span className="ajustes-log-meta">Obs: {item.ajusteObservacao}</span>
                        )}
                        <span className="ajustes-log-meta">
                          Por: {item.criadoPor || "-"} • {formatarDataHora(item.criadoEm)}
                        </span>
                      </div>
                      <button
                        type="button"
                        hidden={!podeAlterarPonto}
                        className="btn btn-danger ajustes-log-excluir"
                        onClick={() => handleExcluirLogAjuste(item.id)}
                        disabled={Boolean(ajustesLogExcluindo[item.id])}
                      >
                        {ajustesLogExcluindo[item.id] ? "Excluindo..." : "Excluir"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          </section>
        )}

        <button type="button" className="btn btn-muted" onClick={logout}>
          Sair
        </button>
      </main>

      <BottomNav activePath={rotaAtual} onNavigate={onNavigate} user={user} />
    </div>
  );
}
























