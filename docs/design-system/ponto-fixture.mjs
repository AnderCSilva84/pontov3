import {dataOperacional} from '../../src/utils/dataPonto.js';
export const estado=()=>typeof window==='undefined'?'expediente':new URLSearchParams(window.location.search).get('estado')||'expediente';
export const hoje=dataOperacional();
export const cadastro={nome:'Alex Exemplo',cargaSegSexMin:480,cargaSabadoMin:240,intervaloPrevistoMin:60,escala:Object.fromEntries(['segunda','terca','quarta','quinta','sexta'].map(d=>[d,{inicio:'08:00',fim:'17:00'}]))};
export function diaExemplo(){const e=estado();return {dataKey:hoje,funcionarioId:'f1',...(e==='inicio'?{}:{entrada:'08:00'}),...(['intervalo','retorno','encerrado'].includes(e)?{saidaIntervalo:'12:00'}:{}),...(['retorno','encerrado'].includes(e)?{entradaIntervalo:'13:00'}:{}),...(e==='encerrado'?{saida:'17:00',encerrado:true,totalMin:480,saldoMin:0}:{totalMin:0})};}
export const db={},functions={};
export const auth={currentUser:{uid:'u1'}};
export const collection=(_db,...path)=>({path:path.join('/')});
export const doc=collection;
export const query=(ref,...filtros)=>({...ref,filtros});
export const where=(...args)=>args;
export const orderBy=(...args)=>args;
export const limit=n=>n;
function snapshot(ref){let dados=[];if(ref.path==='dias')dados=[diaExemplo()];if(ref.path==='users')dados=[{role:'funcionario',funcionarioId:'f1',nome:'Alex Exemplo',ativo:true}];const docs=dados.map((d,i)=>({id:String(i),data:()=>d}));return {docs,metadata:{fromCache:false},forEach:fn=>docs.forEach(fn)};}
export function onSnapshot(ref,...args){const next=args.find(a=>typeof a==='function'),fail=args.filter(a=>typeof a==='function')[1];let ativa=true;if(estado()==='carregando')return()=>{};queueMicrotask(()=>{if(!ativa)return;if(estado()==='erro'){fail?.(Error('Erro simulado local.'));return;}next(ref.path.startsWith('funcionarios/')&&!ref.path.includes('conclusoesRotina')?{exists:()=>true,data:()=>cadastro}:snapshot(ref));});return()=>{ativa=false;};}
export async function getDocs(ref){if(estado()==='erro')throw Error('Falha simulada local.');return snapshot(ref);}
export async function getDoc(){return {exists:()=>true,data:()=>cadastro};}
export function serverTimestamp(){return null;}
export async function bloqueado(){throw Error('Prévia fictícia: registros, gravações, localização e comprovantes reais não são executados.');}
export const setDoc=bloqueado,updateDoc=bloqueado,login=bloqueado,logout=bloqueado,obterPosicaoAtual=bloqueado;
export const observarGoogle=()=>()=>{},googleOcupado=()=>false,entrarGoogle=bloqueado;
export const httpsCallable=()=>bloqueado;
export function operacoesExemplo(){return [{payload:{operacaoId:'ficticia-confirmada',funcionarioId:'f1',jornadaData:hoje,tipo:'ENTRADA'},status:'confirmado',resultado:{hora:'08:00'}},...(estado()==='offline'?[{payload:{operacaoId:'ficticia-pendente',funcionarioId:'f1',jornadaData:hoje,tipo:'SAIDA_INTERVALO'},status:'pendente'}]:[])];}
export function useFilaExemplo(){return {operacoes:estado()==='inicio'?[]:operacoesExemplo(),pronta:estado()!=='carregando',erro:estado()==='erro'?'Erro simulado no armazenamento local.':'',salvar:bloqueado,retomar:()=>{},limpar:()=>{}};}
export async function revisarPendencia({acao}){if(acao==='listar')return {itens:[],cursor:null};return bloqueado();}
