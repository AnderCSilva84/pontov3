export * from './gestao-fixture.mjs';
import {users} from './gestao-fixture.mjs';
import {lancamentos,folhas} from './financeiro-fixture.mjs';
export const estado=()=>typeof window==='undefined'?'conteudo':new URLSearchParams(window.location.search).get('estado')||'conteudo';
export const funcionarios=[{id:'f1',nome:'Alex Exemplo',ativo:true,cargaSegSexMin:480,cargaSabadoMin:0,escala:Object.fromEntries(['segunda','terca','quarta','quinta','sexta'].map(d=>[d,{inicio:'08:00',fim:'17:00',cargaMin:480}]))},{id:'f2',nome:'Dani Exemplo',ativo:true,cargaSegSexMin:420,cargaSabadoMin:0}];
export function diasExemplo(inicio='2026-12-01'){const mes=inicio.slice(0,7);return [{dataKey:mes+'-01',entrada:'08:00',saidaIntervalo:'12:00',entradaIntervalo:'13:00',saida:'17:00',totalMin:480,saldoMin:0},{dataKey:mes+'-02',entrada:'08:00',saida:'17:30',totalMin:510,saldoMin:30},{dataKey:mes+'-03',entrada:'08:00',saida:'16:00',totalMin:420,saldoMin:-60}];}
export const query=(ref,...filtros)=>({ref,filtros});
export const where=(...args)=>args;
export async function listarFuncionarios(){if(estado()==='vazio')return [];if(estado()==='erro')throw Error('Falha simulada local.');return funcionarios;}
export async function buscarDiasPorPeriodo(_id,inicio){if(estado()==='carregando')return new Promise(()=>{});if(estado()==='erro')throw Error('Falha simulada local.');return estado()==='vazio'?[]:diasExemplo(inicio);}
export async function getDocs(consulta){if(estado()==='carregando')return new Promise(()=>{});if(estado()==='erro')throw Error('Falha simulada local.');const ref=consulta.ref||consulta;let lista=ref==='users'?users:ref==='financeiro'?lancamentos:ref==='folhasPagamento'?folhas:ref==='documentosTrabalhistas'?[{id:'d1',titulo:'Documento fictício',funcionarioNome:'Alex Exemplo',mesReferencia:'2026-12',url:''}]:[];if(estado()==='vazio')lista=[];for(const [campo,op,valor]of consulta.filtros||[])if(op==='==')lista=lista.filter(d=>d[campo]===valor);return {docs:lista.map(d=>({id:d.id,data:()=>d}))};}
export const registrarPdf=v=>v;
export function validarPdf(){throw Error('Prévia local: PDFs reais não são executados.');}
export const pdfAndroid=()=>false;
export async function abrirComprovanteExterno(){throw Error('Prévia fictícia: arquivo externo bloqueado.');}
export async function exportarPdfPonto(){if(typeof window!=='undefined')window.alert('Prévia fictícia: geração de PDF bloqueada. Nenhum arquivo real foi gerado.');}
