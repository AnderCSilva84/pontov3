const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return{promise,resolve};};
const tick=()=>new Promise(r=>setImmediate(r));
function runtime(pedido=null){
 let listener;const reads=[],redirect=deferred(),timers=[];
 const c={versao:{current:0},trava:{current:false},revisao:{current:0},ultimoUid:{current:undefined},pedido,sessao:{uid:'a'},auth:{currentUser:{uid:'a'}},useEffect:f=>f(),onAuthStateChanged:(_a,f)=>{listener=f;return()=>{};},atualizarContaAtual:()=>{const d=deferred();reads.push(d);return d.promise;},retomarGoogleRedirect:()=>redirect.promise,lerReciboExclusao:()=>null,mensagemErroConta:e=>e.message,setInterval:f=>{timers.push(f);return timers.length;},clearInterval:()=>{}};
 for(const key of ['Sessao','Pedido','Resumo','Admins','Assistida','Erro','Aviso','Ocupado','Recibo'])c['set'+key]=v=>{c[key.toLowerCase()]=v;};
 vm.createContext(c);const s=fs.readFileSync('src/pages/Conta.jsx','utf8');vm.runInContext(s.slice(s.indexOf(' useEffect(()=>{'),s.indexOf(' return <div className="page-bg"')),c);
 return{c,reads,redirect,timers,login:u=>{c.auth.currentUser=u;listener(u);}};
}
test('status inicial atrasado não apaga protocolo criado durante reauth',async()=>{
 const {c,reads,login}=runtime();login({uid:'a'});
 await c.executar(async()=>({solicitacao:{protocolo:'a',status:'aguardando_analise'}}),r=>c.setPedido(r.solicitacao));
 reads[0].resolve([{solicitacao:null},{}]);await tick();assert.equal(c.pedido.protocolo,'a');
 login({uid:'a'});assert.equal(c.pedido.protocolo,'a');assert.equal(reads.length,1);
});
test('um único envio mesmo com duplo toque e callback de reautenticação',async()=>{
 const {c,login}=runtime();login({uid:'a'});let calls=0;const d=deferred();
 const primeira=c.executar(()=>{calls++;return d.promise;},r=>c.setPedido(r));login({uid:'a'});await c.executar(()=>{calls++;});assert.equal(calls,1);
 d.resolve({protocolo:'a'});await primeira;assert.equal(c.pedido.protocolo,'a');
});
test('retorno redirect consulta pedido existente e atualiza UI sem reenviar exclusão',async()=>{
 const {c,reads,redirect,login}=runtime();login({uid:'a'});reads[0].resolve([{solicitacao:null},{}]);await tick();
 redirect.resolve('Identidade confirmada');await tick();assert.equal(reads.length,2);
 reads[1].resolve([{solicitacao:{protocolo:'a',status:'aguardando_analise'}},{}]);await tick();assert.equal(c.pedido.protocolo,'a');assert.equal(c.trava.current,false);
});
test('resposta de outra conta não altera a nova sessão',async()=>{
 const {c,reads,login}=runtime();login({uid:'a'});login({uid:'b'});reads[0].resolve([{solicitacao:{protocolo:'a'}},{}]);await tick();assert.equal(c.pedido,null);
 reads[1].resolve([{solicitacao:{protocolo:'b'}},{}]);await tick();assert.equal(c.pedido.protocolo,'b');
});
test('resultado remoto incerto busca protocolo automaticamente sem repetir mutação',async()=>{
 const {c,reads,login}=runtime();login({uid:'a'});const envio=c.executar(async()=>{throw{code:'functions/deadline-exceeded',message:'Resultado incerto'};});await tick();
 assert.equal(reads.length,2);reads[1].resolve([{solicitacao:{protocolo:'a',status:'processando'}},{}]);await envio;assert.equal(c.pedido.status,'processando');
});
test('recusa de titularidade não desaparece ao encontrar solicitação ainda pendente',async()=>{
 const {c,reads,login}=runtime();login({uid:'a'});reads[0].resolve([{solicitacao:{protocolo:'a',status:'aguardando_analise'}},{}]);await tick();
 const mensagem='Transfira a titularidade para outro administrador ativo antes de excluir.';
 const envio=c.executar(async()=>{throw{code:'functions/failed-precondition',message:mensagem};});await tick();
 if(reads[1])reads[1].resolve([{solicitacao:{protocolo:'a',status:'aguardando_analise'}},{}]);await envio;
 assert.equal(c.erro,mensagem);assert.equal(c.pedido.protocolo,'a');
});
test('timeout com protocolo apenas registrado mantém resultado da exclusão incerto',async()=>{
 const {c,reads,login}=runtime();login({uid:'a'});
 const envio=c.executar(async()=>{throw{code:'functions/deadline-exceeded',message:'Resultado incerto'};});await tick();
 reads[1].resolve([{solicitacao:{protocolo:'a',status:'aguardando_analise'}},{}]);await envio;
 assert.equal(c.erro,'Resultado incerto');assert.equal(c.pedido.protocolo,'a');
});
test('processamento é acompanhado automaticamente por consulta, sem novo envio',async()=>{
 const {c,reads,timers}=runtime({protocolo:'a',status:'processando'});assert.equal(timers.length,1);timers[0]();assert.equal(reads.length,1);
 reads[0].resolve([{solicitacao:{protocolo:'a',status:'concluida'}},{}]);await tick();assert.equal(c.pedido.status,'concluida');assert.equal(c.trava.current,false);
});
