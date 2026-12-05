const test = require('node:test'), assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { fixture } = require('./helpers/mercado-pago-com02.cjs');
const { consultarCheckoutWeb, iniciarCheckoutWeb } = require('../functions/assinaturas-mp-checkout.cjs');
const { processarNotificacao } = require('../functions/assinaturas-mp-worker.cjs');
test('COM03 integração do checkout com reserva, titularidade e confirmação financeira', { skip: !process.env.FIRESTORE_EMULATOR_HOST }, async t => {
  assert.match(process.env.GCLOUD_PROJECT,/^demo-/); assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8893');
  const admin=require('../functions/node_modules/firebase-admin');
  const app=admin.initializeApp({projectId:process.env.GCLOUD_PROJECT},randomUUID()),db=app.firestore(); t.after(()=>app.delete());
  const op=f=>({...f.opcoes(),simulacao:true,emailCompradorTeste:'comprador@example.invalid',retornoCheckout:'https://example.invalid/planos?checkout=retorno',urlCheckoutSimulado:id=>'/__com03/checkout?operacao='+id});
  const pedido=(f,plano='prata',idempotencia=randomUUID())=>({auth:{uid:f.uid},data:{plano,periodicidade:'mensal',idempotencia}});
  const consultar=f=>consultarCheckoutWeb(db,{auth:{uid:f.uid},data:{}},op(f));
  await t.test('três planos: preço do servidor, reserva e checkout simulado sem concessão por retorno',async()=>{
    for(const [plano,valor]of [['prata',14.9],['ouro',29.9],['diamante',49.9]]){
      const f=await fixture(db,{criarReserva:false,plano}); assert.equal((await consultar(f)).elegivel,true);
      const request=pedido(f,plano),r=await iniciarCheckoutWeb(db,request,op(f));
      assert.equal(r.simulacao,true); assert.match(r.checkoutUrl,/^\/__com03\/checkout\?/);
      assert.equal(f.chamadas.find(c=>c.method==='POST').corpo.auto_recurring.transaction_amount,valor);
      assert.equal((await consultar(f)).plano,'free'); assert.equal((await consultar(f)).elegivel,false);
      assert.equal((await consultar(f)).estado,'pendente');
      const repetida=await iniciarCheckoutWeb(db,request,op(f)); assert.equal(repetida.estado,'processando');
      assert.equal(f.chamadas.filter(c=>c.method==='POST').length,1);
      assert.equal((await db.doc(`assinaturasGrupos/${f.grupoId}`).get()).exists,false);
      const {p}=f.fatura(); await processarNotificacao(db,await f.evento('payment',p.id),f.opcoes());
      assert.equal((await consultar(f)).plano,plano); assert.equal((await consultar(f)).estado,'ativo');
    }
  });
  await t.test('anônimo, membro, preço e grupo forjados, periodicidade e gates bloqueados',async()=>{
    const f=await fixture(db,{criarReserva:false});
    await assert.rejects(iniciarCheckoutWeb(db,{data:pedido(f).data},op(f)),{code:'unauthenticated'});
    for(const alteracao of [{preco:1},{grupoId:'outro'},{simulacao:true},{periodicidade:'anual'}]) await assert.rejects(iniciarCheckoutWeb(db,{...pedido(f),data:{...pedido(f).data,...alteracao}},op(f)),{code:'invalid-argument'});
    await assert.rejects(iniciarCheckoutWeb(db,pedido(f),{...op(f),simulacao:false}),{code:'failed-precondition'});
    assert.equal((await consultarCheckoutWeb(db,{auth:{uid:f.uid},data:{}},{})).elegivel,false);
    await db.doc(`grupos/${f.grupoId}`).update({titularUid:'outro'});
    assert.equal((await consultar(f)).estado,'somente_titular');
    await assert.rejects(iniciarCheckoutWeb(db,pedido(f),op(f)),{code:'permission-denied'});
    assert.equal(f.chamadas.filter(c=>c.method==='POST').length,0);
  });
  await t.test('Google Play existente bloqueia web e duas tentativas web só criam um contrato simulado',async()=>{
    const f=await fixture(db,{criarReserva:false});
    await db.doc(`assinaturasGrupos/${f.grupoId}`).set({provedor:'google_play',estado:'ativo'});
    assert.equal((await consultar(f)).estado,'outro_canal'); assert.equal((await consultar(f)).elegivel,false);
    await assert.rejects(iniciarCheckoutWeb(db,pedido(f),op(f)),{code:'failed-precondition'});
    const g=await fixture(db,{criarReserva:false});
    const rs=await Promise.allSettled([iniciarCheckoutWeb(db,pedido(g),op(g)),iniciarCheckoutWeb(db,pedido(g,'ouro'),op(g))]);
    assert.equal(rs.filter(r=>r.status==='fulfilled').length,1); assert.equal(g.chamadas.filter(c=>c.method==='POST').length,1);
  });
  await t.test('estado ativo sem prova válida não é apresentado como pagamento confirmado',async()=>{
    const f=await fixture(db,{criarReserva:false});
    await db.doc(`assinaturasGrupos/${f.grupoId}`).set({provedor:'mercado_pago',estado:'ativo',verificado:false});
    const r=await consultar(f); assert.notEqual(r.estado,'ativo'); assert.equal(r.plano,'free');
  });
});
