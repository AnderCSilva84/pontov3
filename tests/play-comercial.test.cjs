const test = require('node:test'), assert = require('node:assert/strict');
const {autorizarInicioCompraPlayComercial,autorizarInicioCompraPlayTeste} = require('../functions/assinaturas-play-inicio.cjs');
const {processarCompraPlayComercial,processarCompraPlayTeste} = require('../functions/assinaturas-play-entrega.cjs');
const {reconciliarCompraPlayTeste} = require('../functions/assinaturas-play-reconciliacao.cjs');
const {contaPlay,hash} = require('../functions/assinaturas-play.cjs');
const {consultarAssinatura} = require('../functions/assinaturas.cjs');
function fixture() {
  const agora=Date.parse('2026-12-03T18:00:00Z'), token='token-ficticio-comercial', compraId='google_play_'+hash(token);
  let seq=0, posts=0, ack=false;
  const dados={
    'vinculosUsuarios/u':{ativo:true,grupoId:'g'}, 'grupos/g':{ativo:true,titularUid:'u',assinaturasAtivas:true},
    'grupos/g/users/u':{ativo:true,role:'admin'},
    'assinaturasConfiguracao/google_play':{comercialAtivo:true,inicioCompraComercialAtivo:true,entregaComercialAtiva:true,
      direitosComerciaisHomologados:true,reconhecimentoComercialAtivo:true,comercialGruposPermitidos:['g']},
  };
  const ref=path=>({path,get:async()=>snap(path),collection:n=>({doc:id=>ref(`${path}/${n}/${id}`)})});
  const snap=path=>({exists:!!dados[path],data:()=>structuredClone(dados[path]),ref:ref(path)});
  let fila=Promise.resolve();
  const db={doc:ref,runTransaction:fn=>{
    const p=fila.then(async()=>{const writes=[]; const tx={get:async r=>snap(r.path),getAll:async(...rs)=>rs.map(r=>snap(r.path)),
      create:(r,d)=>{assert.ok(!dados[r.path]);writes.push([r.path,d]);},
      set:(r,d)=>writes.push([r.path,d]),update:(r,d)=>{assert.ok(dados[r.path]);writes.push([r.path,{...dados[r.path],...d}]);}};
      const r=await fn(tx);for(const[p,d]of writes)dados[p]=structuredClone(d);return r;});fila=p.catch(()=>{});return p;
  }};
  const resposta={kind:'androidpublisher#subscriptionPurchaseV2',startTime:new Date(agora-1000).toISOString(),
    acknowledgementState:'ACKNOWLEDGEMENT_STATE_PENDING',subscriptionState:'SUBSCRIPTION_STATE_ACTIVE',
    externalAccountIdentifiers:{obfuscatedExternalAccountId:contaPlay('u','g')},
    lineItems:[{productId:'ta_no_ponto_prata',expiryTime:new Date(agora+1000000).toISOString(),offerDetails:{basePlanId:'mensal'},autoRenewingPlan:{autoRenewEnabled:true}}]};
  const opcoes={relogio:()=>agora,novoId:()=>String(++seq),cliente:{consultar:async()=>({...structuredClone(resposta),acknowledgementState:ack?'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED':resposta.acknowledgementState}),reconhecer:async()=>{posts++;ack=true;}}};
  return {db,dados,agora,opcoes,resposta,compraId,posts:()=>posts,request:{auth:{uid:'u'},data:{token}},config:dados['assinaturasConfiguracao/google_play']};
}
test('comercial: início separado, entrega atômica, restauração idempotente e ACK somente após entrega',async()=>{
  const f=fixture(), inicio={auth:{uid:'u'},data:{produtoId:'ta_no_ponto_prata'}};
  assert.equal((await consultarAssinatura(f.db,{auth:{uid:'u'},data:{}},f.agora)).contratacaoDisponivel,true);
  await assert.rejects(autorizarInicioCompraPlayTeste(f.db,inicio,f.agora),{code:'failed-precondition'});
  assert.equal((await autorizarInicioCompraPlayComercial(f.db,inicio,f.agora)).teste,false);
  await reconciliarCompraPlayTeste(f.db,f.compraId,f.opcoes);assert.equal(f.posts(),0);
  const r=await processarCompraPlayComercial(f.db,f.request,f.opcoes);assert.equal(r.teste,false);assert.equal(r.direitosConcedidos,true);
  const original=structuredClone(f.dados['assinaturasGrupos/g']);assert.equal(original.teste,false);assert.equal(f.posts(),1);
  assert.equal((await processarCompraPlayComercial(f.db,f.request,f.opcoes)).repetida,true);
  assert.deepEqual(f.dados['assinaturasGrupos/g'],original);
  await reconciliarCompraPlayTeste(f.db,f.compraId,f.opcoes);assert.equal(f.posts(),1);
  await reconciliarCompraPlayTeste(f.db,f.compraId,f.opcoes);assert.equal(f.posts(),1);
});
test('comercial: gate off, grupo externo, conta errada e payload forjado não entregam',async()=>{
  for(const alterar of [f=>{f.config.comercialAtivo=false;},f=>{f.config.comercialGruposPermitidos=['outro'];},f=>{f.resposta.externalAccountIdentifiers.obfuscatedExternalAccountId=contaPlay('outro','g');},f=>{f.request.data.teste=false;}]){
    const f=fixture();alterar(f);await assert.rejects(processarCompraPlayComercial(f.db,f.request,f.opcoes));assert.ok(!f.dados['assinaturasGrupos/g']);assert.equal(f.posts(),0);
  }
});
test('comercial: teste da loja, pendência e cadeia vinculada não concedem direito real',async()=>{
  for(const alterar of [f=>{f.resposta.testPurchase={};},f=>{f.resposta.subscriptionState='SUBSCRIPTION_STATE_PENDING';},f=>{f.resposta.linkedPurchaseToken='anterior';}]){
    const f=fixture();alterar(f);await assert.rejects(processarCompraPlayComercial(f.db,f.request,f.opcoes));assert.ok(!f.dados['assinaturasGrupos/g']);assert.equal(f.posts(),0);
  }
});
test('comercial: endpoint QA recusa compra real e listas QA/comercial sobrepostas bloqueiam comercial',async()=>{
  const f=fixture();f.config.homologacaoAtiva=true;f.config.gruposPermitidos=['g'];
  await assert.rejects(processarCompraPlayTeste(f.db,f.request,f.opcoes));
  await assert.rejects(processarCompraPlayComercial(f.db,f.request,f.opcoes));assert.ok(!f.dados['assinaturasGrupos/g']);
});
test('comercial: cancelamento conserva período pago; expiração não remove cadastros',async()=>{
  const f=fixture();await processarCompraPlayComercial(f.db,f.request,f.opcoes);
  await reconciliarCompraPlayTeste(f.db,f.compraId,f.opcoes);
  f.resposta.subscriptionState='SUBSCRIPTION_STATE_CANCELED';f.resposta.lineItems[0].autoRenewingPlan.autoRenewEnabled=false;
  await reconciliarCompraPlayTeste(f.db,f.compraId,f.opcoes);
  assert.equal(f.dados['assinaturasGrupos/g'].estado,'cancelamento_agendado');
  f.resposta.subscriptionState='SUBSCRIPTION_STATE_EXPIRED';
  await reconciliarCompraPlayTeste(f.db,f.compraId,f.opcoes);
  assert.equal(f.dados['assinaturasGrupos/g'].estado,'expirado');assert.equal(f.dados['grupos/g/users/u'].ativo,true);
});

function tornarPrivada(f){
 for(const k of ['comercialAtivo','inicioCompraComercialAtivo','entregaComercialAtiva','direitosComerciaisHomologados','reconhecimentoComercialAtivo'])f.config[k]=false;
 Object.assign(f.config,{homologacaoAtiva:true,inicioCompraTesteAtivo:true,entregaTesteAtiva:true,direitosHomologados:true,reconhecimentoTesteAtivo:true,gruposPermitidos:['g'],homologacaoComercialPrivadaAtiva:true,homologacaoComercialPrivadaUid:'u',janelaPrivadaACS:{id:'janela-ficticia',fecharAte:f.agora+1800000}});
 f.resposta.testPurchase={};return f;
}
test('comercial privado: mesmos endpoints/CTAs com compra realmente marcada como teste',async()=>{
 const f=tornarPrivada(fixture()),dados=await consultarAssinatura(f.db,{auth:{uid:'u'},data:{}},f.agora);
 assert.equal(dados.homologacaoComercialPrivada,true);assert.equal(dados.homologacaoPlayDisponivel,false);assert.equal(dados.contratacaoDisponivel,true);
 const a=await autorizarInicioCompraPlayComercial(f.db,{auth:{uid:'u'},data:{produtoId:'ta_no_ponto_prata'}},f.agora);
 assert.equal(a.teste,true);assert.equal(a.homologacaoPrivada,true);
 const r=await processarCompraPlayComercial(f.db,f.request,f.opcoes);assert.equal(r.teste,true);assert.equal(r.homologacaoPrivada,true);assert.equal(r.direitosConcedidos,true);
 assert.equal(f.dados['assinaturasGrupos/g'].teste,true);assert.equal(f.posts(),1);assert.equal(f.config.comercialAtivo,false);
 assert.equal((await processarCompraPlayComercial(f.db,f.request,f.opcoes)).repetida,true);
});
test('comercial privado: conta, prazo, compra real e mudança de janela não passam',async()=>{
 for(const alterar of [f=>{f.config.homologacaoComercialPrivadaUid='outro';},f=>{f.config.janelaPrivadaACS.fecharAte=f.agora-1;},f=>{delete f.resposta.testPurchase;},f=>{f.opcoes.cliente.consultar=async()=>{f.config.homologacaoComercialPrivadaAtiva=false;return f.resposta;};}]){
 const f=tornarPrivada(fixture());alterar(f);await assert.rejects(processarCompraPlayComercial(f.db,f.request,f.opcoes));assert.ok(!f.dados['assinaturasGrupos/g']);assert.equal(f.posts(),0);
 }
});
