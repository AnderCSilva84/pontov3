export const hoje=new Date(Date.now()-3*3600000).toISOString().slice(0,10);
const ms=h=>Date.parse(`${hoje}T${h}:00-03:00`);
export const cuidados=[{id:'c1',nome:'Marina Exemplo',tipo:'adulto',destinatarios:'todos'},{id:'c2',nome:'Pipoca',tipo:'cao',destinatarios:'todos'}];
const base={versao:1,ativo:true,repeticao:'diario',dataInicio:hoje,destinatarios:'todos',usuarioId:'u1',criadaPor:'u1',criadaPorNome:'Alex Exemplo',criadaEmMs:ms('06:00'),responsavelDescricao:'Equipe de exemplo',observacao:'Dados fictícios para revisão visual.',proximoDisparoEmMs:ms('00:00')};
export const lembretes=[
 {...base,id:'l1',cuidadoId:'c1',nomeCuidado:'Marina Exemplo',destinatarioCuidado:'adulto',titulo:'Rotina da manhã',tipo:'cuidado',horario:'00:00',horarios:['00:00','18:00']},
 {...base,id:'l2',cuidadoId:'c2',nomeCuidado:'Pipoca',destinatarioCuidado:'cao',titulo:'Passeio no jardim',tipo:'passeio',horario:'17:00',horarios:['17:00']},
 {...base,id:'l3',cuidadoId:'c1',nomeCuidado:'Marina Exemplo',destinatarioCuidado:'adulto',titulo:'Rotina de acompanhamento',tipo:'cuidado',ativo:false,horario:'11:00',horarios:['11:00']},
 {...base,id:'l4',cuidadoId:'c2',nomeCuidado:'Pipoca',destinatarioCuidado:'cao',titulo:'Cuidado realizado',tipo:'cuidado',horario:'00:01',horarios:['00:01'],ocorrencias:[{id:`1_${ms('00:01')}`,horarioMs:ms('00:01'),status:'concluido',concluidaEmMs:ms('00:02'),concluidaPor:'u1',concluidaPorNome:'Alex Exemplo'}]}
];
const estado=()=>typeof window==='undefined'?'conteudo':new URLSearchParams(window.location.search).get('estado')||'conteudo';
export const db={};
export const collection=(_db,path)=>({path});
export function onSnapshot(_ref,next){let ativo=true;queueMicrotask(()=>{if(ativo)next({docs:[{id:'u1',data:()=>({nome:'Alex Exemplo',role:'admin',ativo:true,lembretesHabilitados:true})},{id:'u2',data:()=>({nome:'Dani Exemplo',role:'funcionario',ativo:true,babaCuidadora:true})}]});});return()=>{ativo=false;};}
export async function operarLembrete(op){
 if(estado()==='carregando')return new Promise(()=>{});
 if(estado()==='erro')throw Error('Falha simulada na consulta local.');
 if(op==='listarCuidados')return {cuidados:estado()==='vazio'?[]:cuidados};
 if(op==='listar')return {lembretes:estado()==='vazio'?[]:lembretes,pessoasInteracoes:{}};
 if(op==='consultarOcorrencia')return {...lembretes[0],horarioMs:ms('00:00'),liberada:true,concluida:false};
 throw Error('Prévia fictícia: gravações e confirmações não são executadas.');
}
export const registrarPdf=v=>v;
export function validarPdf(){}
export async function registrarPush(){throw Error('Prévia local: envio de notificações bloqueado.');}
export const testarPush=registrarPush;
export async function compartilharPdfNativo(){throw Error('Prévia local: compartilhamento bloqueado.');}
export async function gerarPdfLembretes(){throw Error('Prévia local: PDF real não executado.');}
