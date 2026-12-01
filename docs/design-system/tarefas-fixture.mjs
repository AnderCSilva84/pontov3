export const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Fortaleza',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const weekday=new Date(today+'T12:00:00').getDay();
export const fixas=[{id:'fixa-1',titulo:'Organizar os materiais e conferir a lista de itens da equipe de exemplo',diaSemana:weekday,turno:'manha',horario:'09:00',ativa:true},{id:'fixa-2',titulo:'Revisar a rotina semanal fictícia',diaSemana:(weekday+1)%7,turno:'tarde',horario:'15:00',ativa:true}];
export const avulsas=[{id:'avulsa-1',titulo:'Separar documentos de exemplo',dataAgendada:today,turno:'manha',horario:'10:30',concluida:true},{id:'avulsa-2',titulo:'Conferir sala de reunião fictícia',dataAgendada:today,turno:'tarde',horario:'14:00',concluida:false}];
export const db={};
export const collection=(_db,...segments)=>segments.join('/'),doc=(_db,...segments)=>segments.join('/');
export const query=ref=>ref,where=()=>null,serverTimestamp=()=>null;
export function onSnapshot(ref,success,error){let active=true;const mode=new URLSearchParams(globalThis.location?.search||'').get('estado')||'conteudo';queueMicrotask(()=>{if(!active||mode==='carregando')return;if(mode==='erro'){error?.(Error('Falha fictícia'));return;}const data=mode==='vazio'?[]:ref==='tarefasSemanais'?fixas:ref==='tarefas'?avulsas:[];success({docs:data.map(item=>({id:item.id,data:()=>item}))});});return()=>{active=false;};}
const blocked=async()=>{throw Error('Operação bloqueada na prévia fictícia; nenhum dado foi enviado.');};
export const cadastrarTarefa=blocked,setDoc=blocked,updateDoc=blocked;
export const writeBatch=()=>({delete(){return this;},set(){return this;},commit:blocked});
