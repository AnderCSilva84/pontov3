const test=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
test('contratação comercial com licença em janela privada', {skip:!process.env.FIRESTORE_EMULATOR_HOST},async t=>{
  assert.match(process.env.GCLOUD_PROJECT,/^demo-/);assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8891');
  const admin=require('../functions/node_modules/firebase-admin'),app=admin.initializeApp({projectId:process.env.GCLOUD_PROJECT},randomUUID()),db=app.firestore();t.after(()=>app.delete());
  const {autorizarInicioCompraPlayComercial}=require('../functions/assinaturas-play-inicio.cjs');
  const {processarCompraPlayComercial}=require('../functions/assinaturas-play-entrega.cjs');
  const {consultarAssinatura}=require('../functions/assinaturas.cjs');
  const {contaPlay,hash}=require('../functions/assinaturas-play.cjs');
  async function fixture(){
    const uid='u_'+randomUUID(),grupoId='g_'+uid,token=randomUUID();let agora=Date.now(),ack=false,posts=0;
    const c={homologacaoAtiva:true,inicioCompraTesteAtivo:true,entregaTesteAtiva:true,direitosHomologados:true,reconhecimentoTesteAtivo:true,gruposPermitidos:[grupoId],homologacaoComercialPrivadaAtiva:true,homologacaoComercialPrivadaUid:uid,janelaPrivadaACS:{id:randomUUID(),fecharAte:agora+600000}};
    await db.doc('assinaturasConfiguracao/google_play').set(c);await db.doc('grupos/'+grupoId).set({ativo:true,titularUid:uid,assinaturasAtivas:true});await db.doc('vinculosUsuarios/'+uid).set({ativo:true,grupoId});await db.doc(`grupos/${grupoId}/users/${uid}`).set({role:'admin',ativo:true});
    const resposta={kind:'androidpublisher#subscriptionPurchaseV2',testPurchase:{},startTime:new Date(agora-1000).toISOString(),subscriptionState:'SUBSCRIPTION_STATE_ACTIVE',externalAccountIdentifiers:{obfuscatedExternalAccountId:contaPlay(uid,grupoId)},lineItems:[{productId:'ta_no_ponto_prata',expiryTime:new Date(agora+1200000).toISOString(),offerDetails:{basePlanId:'mensal'},autoRenewingPlan:{autoRenewEnabled:true}}]};
    const opcoes={relogio:()=>agora,cliente:{consultar:async()=>({...resposta,acknowledgementState:ack?'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED':'ACKNOWLEDGEMENT_STATE_PENDING'}),reconhecer:async()=>{assert.equal((await db.doc('assinaturasEntregas/google_play_'+hash(token)).get()).data()?.confirmada,true);posts++;ack=true;}}};
    return {uid,grupoId,token,resposta,opcoes,agora:()=>agora,avancar:n=>{agora+=n;},posts:()=>posts,request:{auth:{uid},data:{token}},direito:()=>db.doc('assinaturasGrupos/'+grupoId).get()};
  }
  await t.test('mesmos endpoints comerciais entregam/ACK/restauram sem falsificar tipo ou duplicar',async()=>{
    const f=await fixture(),consulta=await consultarAssinatura(db,{auth:{uid:f.uid},data:{}},f.agora());assert.equal(consulta.homologacaoComercialPrivada,true);assert.equal(consulta.homologacaoPlayDisponivel,false);assert.equal(consulta.contratacaoDisponivel,true);
    const a=await autorizarInicioCompraPlayComercial(db,{auth:{uid:f.uid},data:{produtoId:'ta_no_ponto_prata'}},f.agora());assert.equal(a.teste,true);assert.equal(a.homologacaoPrivada,true);
    const r=await processarCompraPlayComercial(db,f.request,f.opcoes);assert.equal(r.teste,true);assert.equal(r.homologacaoPrivada,true);assert.equal(r.direitosConcedidos,true);assert.equal(f.posts(),1);
    const antes=(await f.direito()).data();assert.equal(antes.teste,true);assert.equal((await processarCompraPlayComercial(db,f.request,f.opcoes)).repetida,true);assert.deepEqual((await f.direito()).data(),antes);
    assert.equal((await db.collection('assinaturasEntregas').where('grupoId','==',f.grupoId).get()).size,1);
    await db.doc('assinaturasConfiguracao/google_play').update({homologacaoComercialPrivadaAtiva:false});await assert.rejects(processarCompraPlayComercial(db,f.request,f.opcoes));assert.deepEqual((await f.direito()).data(),antes);
  });
  await t.test('compra real não entra na janela licenciada',async()=>{const f=await fixture();delete f.resposta.testPurchase;await assert.rejects(processarCompraPlayComercial(db,f.request,f.opcoes));assert.equal((await f.direito()).exists,false);assert.equal(f.posts(),0);});
  await t.test('prazo vencido não habilita CTA nem entrega',async()=>{const f=await fixture();f.avancar(600001);assert.equal((await consultarAssinatura(db,{auth:{uid:f.uid},data:{}},f.agora())).contratacaoDisponivel,false);await assert.rejects(processarCompraPlayComercial(db,f.request,f.opcoes));assert.equal((await f.direito()).exists,false);assert.equal(f.posts(),0);});
});
