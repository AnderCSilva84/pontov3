import {calcularFolha} from '../../functions/folha-calculos.mjs';
export const competencia='2026-12';
export const estado=()=>typeof window==='undefined'?'conteudo':new URLSearchParams(window.location.search).get('estado')||'conteudo';
export const funcionarios=[{id:'f1',nome:'Alex Exemplo',salarioBase:3200,cargo:'Assistente',ativo:true},{id:'f2',nome:'Dani Exemplo',salarioBase:2500,cargo:'Auxiliar',ativo:true}];
const base={competencia,salarioBase:3200,bonus:200,horasExtras:120,adicionais:0,divisorHoras:220,descontarHoras:true,horasDevidas:0,faltas:0,inssAutomatico:true,bonusSemIncidenciaInss:true,cobrarValeTransporte:false,adiantamentos:0,outrosDescontos:50};
export const totaisExemplo=calcularFolha(base,{total:120,itens:[]},{total:100,itens:[]});
export const folhas=[{id:'f1_2026-12',...base,...totaisExemplo,funcionarioId:'f1',funcionarioNome:'Alex Exemplo',status:'em_andamento',versao:1,calculoVersao:3},{id:'f1_2026-11',...base,...totaisExemplo,competencia:'2026-11',funcionarioId:'f1',status:'pronta_pagamento',versao:2,calculoVersao:3},{id:'f1_2026-10',...base,...totaisExemplo,competencia:'2026-10',funcionarioId:'f1',status:'paga',versao:3,calculoVersao:3}];
export const lancamentos=[{id:'t1',tipo:'transporte',tipoLabel:'Transporte',funcionarioId:'f1',valor:120,valorLiquido:120,dataPagamento:'2026-12-01',competenciaMes:competencia,descricao:'Transporte fictício'},{id:'a1',tipo:'adiantamento',tipoLabel:'Adiantamento',funcionarioId:'f1',valor:300,valorLiquido:300,dataPagamento:'2026-12-01',competenciaMes:competencia,descricao:'Adiantamento de exemplo',parcelamento:{versao:1,quantidade:3,primeiraCompetencia:competencia,intervaloMeses:1}},{id:'s1',tipo:'salario',funcionarioId:'f1',valor:3000,valorLiquido:3000,dataPagamento:'2026-10-30',competenciaMes:'2026-10',descricao:'Pagamento fictício anterior'}];
export const db={};
export const collection=(_db,...path)=>({path:path.join('/')});
export const doc=collection;
export async function bloqueado(){throw Error('Prévia fictícia: gravações, pagamentos e PDFs reais não são executados.');}
function dados(ref){if(ref.path==='funcionarios')return funcionarios;if(ref.path==='filiais')return [{id:'b1',nome:'Unidade Exemplo',cidade:'Cidade Exemplo'}];if(ref.path==='cargos')return [{id:'g1',nome:'Assistente'}];if(ref.path==='folhasPagamento')return folhas;if(ref.path==='documentosTrabalhistas')return [{id:'d1',funcionarioId:'f1',titulo:'Documento fictício',tipo:'outro',mesReferencia:competencia,url:''}];return [];}
export function onSnapshot(ref,next,fail){let ativa=true;if(estado()==='carregando')return()=>{};queueMicrotask(()=>{if(!ativa)return;if(estado()==='erro'){fail?.(Error('Falha simulada local.'));return;}if(ref.path==='escritorioConfiguracoes/empregador'){next({data:()=>({nome:'Empresa Exemplo',documento:'',endereco:'Endereço fictício'})});return;}const lista=estado()==='vazio'?[]:dados(ref);next({docs:lista.map(d=>({id:d.id,data:()=>d}))});});return()=>{ativa=false;};}
export async function getDoc(ref){if(estado()==='erro')throw Error('Falha simulada local.');if(estado()==='carregando')return new Promise(()=>{});if(ref.path.startsWith('funcionarios/'))return {exists:()=>true,data:()=>funcionarios.find(f=>ref.path.endsWith(f.id))};let f=folhas.find(f=>ref.path.endsWith(f.id));if(estado()==='nova')f=null;if(f&&estado()==='fechada')f={...f,status:'pronta_pagamento'};if(f&&estado()==='paga')f={...f,status:'paga'};return {exists:()=>Boolean(f),data:()=>f};}
export function observarLancamentosFinanceiros(next,fail){let ativo=true;if(estado()==='carregando')return()=>{};queueMicrotask(()=>{if(!ativo)return;if(estado()==='erro')fail?.(Error('Falha simulada local.'));else next(estado()==='vazio'?[]:lancamentos);});return()=>{ativo=false;};}
export const operarEscritorio=bloqueado,cadastrarFuncionario=bloqueado,salvarFolhaPagamento=bloqueado,criarLancamentoFinanceiro=bloqueado,excluirLancamentoFinanceiro=bloqueado,cancelarParcelasAdiantamento=bloqueado;
export async function calcularBancoHorasMes(){return 0;}
export const registrarPdf=v=>v;
export function validarPdf(){}
export const gerarReciboFinanceiro=bloqueado,abrirComprovanteExterno=bloqueado;
export const pdfAndroid=()=>false;
