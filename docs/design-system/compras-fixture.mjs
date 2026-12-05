const stamp={seconds:1796148000,toDate:()=>new Date(1796148000000),toMillis:()=>1796148000000};
export const listas=[{id:'l1',titulo:'Compras da semana · equipe de exemplo',status:'em_compra',tipoCompra:'supermercado',criadaPor:'u1',criadaPorNome:'Alex Exemplo',criadaEm:stamp,quantidadeItens:5,versao:1},{id:'l2',titulo:'Reposição para o escritório',status:'rascunho',tipoCompra:'supermercado',criadaPor:'u2',criadaPorNome:'Beatriz Exemplo',criadaEm:stamp,quantidadeItens:2,versao:1}];
export const categorias=[{id:'c1',nome:'Mercearia',icone:'📦',ordem:1},{id:'c2',nome:'Limpeza e higiene',icone:'🧼',ordem:2}];
export const produtos=[['p1','Arroz de exemplo','Pacote 1 kg','c1'],['p2','Feijão de exemplo','Pacote 1 kg','c1'],['p3','Café com nome longo para testar a apresentação','Pacote 500 g','c1'],['p4','Sabão de exemplo','Embalagem 1 un','c2'],['p5','Detergente de exemplo','Frasco 500 ml','c2']].map(([id,nome,apresentacao,categoriaId])=>({id,nome,apresentacao,categoriaId,unidadeCompra:'un',tiposCompra:['supermercado'],ativo:true}));
export const itens=produtos.map((p,i)=>({id:'i'+i,produtoId:p.id,nomeSnapshot:p.nome,apresentacao:p.apresentacao,categoriaId:p.categoriaId,unidadeCompra:'un',unidadePlanejada:'un',quantidadePlanejada:1,estado:['pendente','comprado','comprado_sem_preco','pendente','nao_comprado'][i],solicitadaPor:'u1',solicitadaPorNome:'Alex Exemplo',versao:1,...(i===1?{quantidadeComprada:1,precoUnitarioCentavos:750,totalCentavos:750,supermercadoId:'m1',supermercadoNome:'Mercado fictício'}:{})}));
const state=()=>new URLSearchParams(globalThis.location?.search||'').get('estado')||'conteudo';
const noop=()=>{};
const blocked=async()=>{throw Error('Operação bloqueada na prévia fictícia; nenhum dado foi enviado.');};
export const db={};
export const collection=(_db,...parts)=>({path:parts.join('/'),kind:'collection'}),doc=(_db,...parts)=>({path:parts.join('/'),kind:'doc'});
export const query=(ref,...filters)=>({...ref,filters}),where=(...args)=>args,orderBy=()=>null,limit=()=>null;
export function onSnapshot(ref,success,error){let active=true;queueMicrotask(()=>{if(!active||state()==='carregando')return;if(state()==='erro'){error?.(Error('Falha fictícia'));return;}let data=[];
 if(ref.kind==='doc'){const item=ref.path.startsWith('users/')?undefined:listas.find(l=>ref.path==='comprasListas/'+l.id);success({id:item?.id,exists:()=>Boolean(item),data:()=>item});return;}
 if(ref.path==='categoriasCompras')data=categorias;
 if(ref.path==='supermercados')data=[{id:'m1',nome:'Mercado fictício',filial:'Centro',cidade:'Cidade Exemplo',ativo:true}];
 if(ref.path==='comprasListas')data=ref.filters?.some(f=>Array.isArray(f)&&Array.isArray(f[2])&&f[2].includes('finalizada'))?[]:listas;
 if(ref.path==='comprasListas/l1/itens')data=itens;
 if(ref.path==='comprasListas/l2/itens')data=[itens[0],itens[3]];
 if(state()==='vazio'&&ref.path!=='categoriasCompras')data=[];
 success({docs:data.map(x=>({id:x.id,data:()=>x})),size:data.length});});return()=>{active=false;};}
export const operarCompras=async op=>op==='inicializar'?{ok:true}:blocked();
export const consultarEstimativa=async()=>({referencias:{}}),consultarPrecos=async()=>({registros:[],listas:[],rankings:{frequencias:[],variacoes:[],precos:[]}});
export function useCatalogoContexto(_user,tipo){return {produtos:state()==='vazio'||state()==='carregando'||!tipo?[]:produtos,carregando:state()==='carregando',erro:state()==='erro'?'Erro fictício do catálogo':'',temMais:false,atualizar:noop,mais:noop,todos:noop,parar:noop,aplicarMescla:noop};}
export function useCategoriasCompras(){return {config:{habilitadas:['supermercado','farmacia'],versao:1},carregando:state()==='carregando',erro:state()==='erro'?'Erro fictício de categorias':'',atualizar:noop};}
export const registrarPdf=x=>x,validarPdf=noop,compartilharPdfNativo=blocked,gerarPdfListaCompras=blocked,gerarPdfGastosCompras=blocked,gerarPdfComparacaoPrecos=blocked;
