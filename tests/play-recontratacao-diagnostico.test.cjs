const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{createHash}=require('node:crypto');
function fixture(opcoes={}){
 const token='token-ficticio-nao-logar',uid='uid-ficticio-nao-logar',grupo='grupo-ficticio-nao-logar',hash=t=>createHash('sha256').update(t).digest('hex'),compraId='google_play_'+hash(token),logs=[];let consultas=0,interpretacoes=0;
 const direito={versao:1,verificado:true,provedor:'google_play',teste:false,estado:'expirado',validoAte:100,compraId};
 const compra={uid,grupoId:grupo,teste:false,pacote:'br.dev.acstech.ap1303',provedor:'google_play',token},entrega={confirmada:true,compraId,uid,grupoId:grupo,teste:false};
 const dados={['assinaturasGrupos/'+grupo]:direito,['assinaturasCompras/'+compraId]:compra,['assinaturasEntregas/'+compraId]:entrega};
 const raiz={doc:p=>({get:async()=>({data:()=>dados[p]})})};
 class HttpsError extends Error{constructor(code,message){super(message);this.code=code;}}
 const module={exports:{}};vm.runInNewContext(fs.readFileSync('functions/assinaturas-play-recontratacao.cjs','utf8'),{module,exports:module.exports,console:{warn:(...args)=>logs.push(JSON.parse(JSON.stringify(args)))},require:id=>{
  if(id==='firebase-functions/v2/https')return{HttpsError};
  if(id==='./assinaturas-play.cjs')return{hash,config:{pacote:compra.pacote},interpretarCompraPlay:(_r,contexto)=>{interpretacoes++;assert.equal(contexto.uid,uid);assert.equal(contexto.grupoId,grupo);if(opcoes.erroInterpretacao)throw opcoes.erroInterpretacao;return{teste:false,estado:opcoes.estado||'expirado',validoAte:100};}};
  throw Error('Import proibido: '+id);
 }});
 const cliente={consultar:async t=>{consultas++;assert.equal(t,token);if(opcoes.erroConsulta)throw opcoes.erroConsulta;return{subscriptionState:'SUBSCRIPTION_STATE_EXPIRED',lineItems:[{autoRenewingPlan:{autoRenewEnabled:false},identidade:uid}],linkedPurchaseToken:token,email:'fixture@example.invalid',respostaBruta:'nao-logar'};}};
 return{...module.exports,logs,direito,compra,entrega,token,uid,grupo,consultas:()=>consultas,interpretacoes:()=>interpretacoes,executar:()=>module.exports.conferirAnterior(raiz,grupo,uid,'nova-compra',false,cliente,200)};
}
test('diagnóstico de consulta sanitiza código e relança o mesmo erro sem token ou identidade',async()=>{
 const erro=Object.assign(Error('resposta privada nao-logar'),{code:'codigo-secreto'}),f=fixture({erroConsulta:erro});await assert.rejects(f.executar(),e=>e===erro);
 assert.deepEqual(f.logs,[['play_recontratacao_diagnostico',{etapa:'consulta_play',codigo:'outro'}]]);assert.equal(f.interpretacoes(),0);
 for(const segredo of [f.token,f.uid,f.grupo,erro.message,erro.code])assert.ok(!JSON.stringify(f.logs).includes(segredo));
});
test('diagnóstico de interpretação registra somente campos permitidos e relança o erro',async()=>{
 const erro=Object.assign(Error('respostaBruta nao-logar'),{code:'permission-denied'}),f=fixture({erroInterpretacao:erro});await assert.rejects(f.executar(),e=>e===erro);
 assert.deepEqual(f.logs,[['play_recontratacao_diagnostico',{etapa:'interpretacao',expirada:true,renovacaoPresente:true,tipoRenovacao:'boolean',tokenVinculado:true,itens:1,codigo:'permission-denied'}]]);
 for(const segredo of [f.token,f.uid,f.grupo,erro.message,'fixture@example.invalid','respostaBruta'])assert.ok(!JSON.stringify(f.logs).includes(segredo));
});
test('recontratação válida mantém prova e não emite diagnóstico',async()=>{
 const f=fixture(),r=await f.executar();assert.equal(r.token,f.token);assert.equal(r.prova.estado,'expirado');assert.equal(f.consultas(),1);assert.deepEqual(f.logs,[]);
});
test('elegibilidade, identidade e benefício anterior continuam obrigatórios',async()=>{
 for(const mudar of [f=>{f.direito.validoAte=300;},f=>{f.compra.uid='outra';},f=>{f.entrega.confirmada=false;}]){const f=fixture();mudar(f);await assert.rejects(f.executar(),e=>e.code==='failed-precondition');assert.equal(f.consultas(),0);assert.deepEqual(f.logs,[]);}
 const renovada=fixture({estado:'ativo'});await assert.rejects(renovada.executar(),e=>e.code==='failed-precondition');assert.deepEqual(renovada.logs,[]);
});
