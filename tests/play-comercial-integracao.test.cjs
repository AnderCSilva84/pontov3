const test=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
test('comercial: transações reais em Firestore local isolado', {skip:!process.env.FIRESTORE_EMULATOR_HOST}, async t=>{
  assert.match(process.env.GCLOUD_PROJECT,/^demo-/);
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8891');
  const admin=require('../functions/node_modules/firebase-admin');
  const app=admin.initializeApp({projectId:process.env.GCLOUD_PROJECT},randomUUID()),db=app.firestore();t.after(()=>app.delete());
  const {processarCompraPlayComercial}=require('../functions/assinaturas-play-entrega.cjs');
  const {autorizarInicioCompraPlayComercial}=require('../functions/assinaturas-play-inicio.cjs');
  const {reconciliarCompraPlayTeste,receberRtdnPlay}=require('../functions/assinaturas-play-reconciliacao.cjs');
  const {hash,contaPlay,config}=require('../functions/assinaturas-play.cjs');
  const {resolverAssinatura}=require('../functions/assinaturas-dominio.cjs');
  async function fixture(){
    const uid='u_'+randomUUID(),grupoId='g_'+uid,token='ficticio_'+randomUUID(),compraId='google_play_'+hash(token);
    let agora=Date.now(),ack=false,posts=0,negados=0;
    await db.doc(`grupos/${grupoId}`).set({ativo:true,titularUid:uid,assinaturasAtivas:true});
    await db.doc(`vinculosUsuarios/${uid}`).set({ativo:true,grupoId});
    await db.doc(`grupos/${grupoId}/users/${uid}`).set({ativo:true,role:'admin'});
    await db.doc('assinaturasConfiguracao/google_play').set({comercialAtivo:true,inicioCompraComercialAtivo:true,entregaComercialAtiva:true,direitosComerciaisHomologados:true,reconhecimentoComercialAtivo:true,comercialGruposPermitidos:[grupoId]});
    const resposta={kind:'androidpublisher#subscriptionPurchaseV2',startTime:new Date(agora-10000).toISOString(),subscriptionState:'SUBSCRIPTION_STATE_ACTIVE',externalAccountIdentifiers:{obfuscatedExternalAccountId:contaPlay(uid,grupoId)},lineItems:[{productId:'ta_no_ponto_prata',expiryTime:new Date(agora+600000).toISOString(),offerDetails:{basePlanId:'mensal'},autoRenewingPlan:{autoRenewEnabled:true}}]};
    const opcoes={relogio:()=>agora,cliente:{consultar:async()=>({...structuredClone(resposta),acknowledgementState:ack?'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED':'ACKNOWLEDGEMENT_STATE_PENDING'}),reconhecer:async()=>{
      assert.equal((await db.doc('assinaturasEntregas/'+compraId).get()).data()?.confirmada,true,'ACK precisa de entrega durável');
      posts++;if(negados>0){negados--;throw Error('transporte fictício');}ack=true;
    }}};
    return {uid,grupoId,token,compraId,resposta,opcoes,request:{auth:{uid},data:{token}},
      direito:async()=>(await db.doc(`assinaturasGrupos/${grupoId}`).get()).data(),
      avancar:n=>{agora+=n;},agora:()=>agora,posts:()=>posts,falharAck:()=>{negados=1;}};
  }
  await t.test('duas entregas concorrentes geram um direito, uma entrega e ACK posterior',async()=>{
    const f=await fixture();const rs=await Promise.allSettled([processarCompraPlayComercial(db,f.request,f.opcoes),processarCompraPlayComercial(db,f.request,f.opcoes)]);
    assert.ok(rs.some(r=>r.status==='fulfilled'));
    assert.equal((await f.direito()).compraId,f.compraId);assert.equal((await f.direito()).teste,false);
    assert.equal((await db.collection('assinaturasEntregas').where('grupoId','==',f.grupoId).get()).size,1);
    await processarCompraPlayComercial(db,f.request,f.opcoes);assert.equal(f.posts(),1);
  });
  await t.test('restauração recupera renovação sem RTDN, cancelamento e expiração preservam cadastro',async()=>{
    const f=await fixture();await processarCompraPlayComercial(db,f.request,f.opcoes);
    f.avancar(61000);const novoFim=f.agora()+3600000;f.resposta.lineItems[0].expiryTime=new Date(novoFim).toISOString();
    await processarCompraPlayComercial(db,f.request,f.opcoes);assert.equal((await f.direito()).validoAte,novoFim);
    f.avancar(61000);f.resposta.subscriptionState='SUBSCRIPTION_STATE_CANCELED';f.resposta.lineItems[0].autoRenewingPlan.autoRenewEnabled=false;
    await processarCompraPlayComercial(db,f.request,f.opcoes);assert.equal(resolverAssinatura(await f.direito(),f.agora()).plano,'prata');
    assert.equal((await f.direito()).estado,'cancelamento_agendado');
    f.avancar(3600001);f.resposta.subscriptionState='SUBSCRIPTION_STATE_EXPIRED';
    await processarCompraPlayComercial(db,f.request,f.opcoes);assert.equal(resolverAssinatura(await f.direito(),f.agora()).plano,'free');
    assert.equal((await db.doc(`grupos/${f.grupoId}/users/${f.uid}`).get()).exists,true);
  });
  await t.test('cancelada durante período pago é entregue e reconhecida sem reativar renovação',async()=>{
    const f=await fixture();f.resposta.subscriptionState='SUBSCRIPTION_STATE_CANCELED';f.resposta.lineItems[0].autoRenewingPlan.autoRenewEnabled=false;
    assert.equal((await processarCompraPlayComercial(db,f.request,f.opcoes)).direitosConcedidos,true);
    assert.equal(f.posts(),1);assert.equal((await f.direito()).renovacaoAutomatica,false);
  });
  await t.test('falha de ACK mantém entrega e fila retomável; tentativa seguinte recupera',async()=>{
    const f=await fixture();f.resposta.lineItems[0].expiryTime=new Date(f.agora()+3600000).toISOString();f.falharAck();const r=await processarCompraPlayComercial(db,f.request,f.opcoes);
    assert.equal(r.direitosConcedidos,true);assert.equal(r.reconciliacaoPendente,true);
    assert.equal((await db.doc(`assinaturasEventos/entrega_${f.compraId}`).get()).data().estado,'pendente');
    f.avancar(900001);await processarCompraPlayComercial(db,f.request,f.opcoes);assert.equal(f.posts(),2);
  });
  await t.test('gate fechado e produto/conta inválidos não entregam; reserva impede concorrência',async()=>{
    const f=await fixture(),request={auth:{uid:f.uid},data:{produtoId:'ta_no_ponto_prata'}};
    const rs=await Promise.allSettled([autorizarInicioCompraPlayComercial(db,request),autorizarInicioCompraPlayComercial(db,request)]);
    assert.equal(rs.filter(r=>r.status==='fulfilled').length,1);
    await db.doc('assinaturasConfiguracao/google_play').update({comercialAtivo:false});
    await assert.rejects(processarCompraPlayComercial(db,f.request,f.opcoes));assert.equal(await f.direito(),undefined);
  });
  await t.test('RTDN duplicado só reconcilia compra própria e mantém ACK único',async()=>{
    const f=await fixture();await processarCompraPlayComercial(db,f.request,f.opcoes);
    const evento={data:{message:{messageId:'msg_'+randomUUID(),data:Buffer.from(JSON.stringify({version:'1.0',packageName:config.pacote,eventTimeMillis:String(f.agora()),subscriptionNotification:{version:'1.0',notificationType:4,purchaseToken:f.token}})).toString('base64')}}};
    await receberRtdnPlay(db,evento,f.opcoes);await receberRtdnPlay(db,evento,f.opcoes);assert.equal(f.posts(),1);
    await reconciliarCompraPlayTeste(db,f.compraId,f.opcoes);assert.equal((await f.direito()).plano,'prata');
  });

  await t.test('recontratação vencida preserva histórico, entrega uma vez e ignora callbacks antigos',async()=>{
    const f=await fixture();await processarCompraPlayComercial(db,f.request,f.opcoes);
    const antigo=await f.direito(),novoToken='novo_'+randomUUID(),novoId='google_play_'+hash(novoToken);
    f.avancar(700000);
    const consultaAntiga=f.opcoes.cliente.consultar,antiga=await consultaAntiga();antiga.subscriptionState='SUBSCRIPTION_STATE_EXPIRED';
    const nova=structuredClone(antiga);nova.subscriptionState='SUBSCRIPTION_STATE_ACTIVE';nova.startTime=new Date(f.agora()-1000).toISOString();nova.lineItems[0].expiryTime=new Date(f.agora()+3600000).toISOString();nova.linkedPurchaseToken=f.token;
    let reconhecida=false;
    f.opcoes.cliente.consultar=async token=>token===f.token?antiga:{...nova,acknowledgementState:reconhecida?'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED':'ACKNOWLEDGEMENT_STATE_PENDING'};
    f.opcoes.cliente.reconhecer=async token=>{assert.equal(token,novoToken);assert.equal((await db.doc('assinaturasEntregas/'+novoId).get()).data()?.confirmada,true);reconhecida=true;};
    assert.equal((await autorizarInicioCompraPlayComercial(db,{auth:{uid:f.uid},data:{produtoId:'ta_no_ponto_prata'}},f.agora(),f.opcoes)).autorizada,true);
    const request={auth:{uid:f.uid},data:{token:novoToken}};
    assert.equal((await processarCompraPlayComercial(db,request,f.opcoes)).direitosConcedidos,true);
    assert.equal((await f.direito()).compraId,novoId);assert.equal((await db.doc('assinaturasGrupos/'+f.grupoId+'/historico/'+f.compraId).get()).data().compraId,antigo.compraId);
    assert.equal((await db.doc('assinaturasCompras/'+f.compraId).get()).data().substituidaPor,novoId);
    assert.equal((await processarCompraPlayComercial(db,request,f.opcoes)).repetida,true);
    const antes=await f.direito();await reconciliarCompraPlayTeste(db,f.compraId,f.opcoes);assert.deepEqual(await f.direito(),antes);
    assert.equal((await db.collection('assinaturasEntregas').where('grupoId','==',f.grupoId).get()).size,2);
  });
  await t.test('recontratação não confia só no vencimento local: renovada/pendente/conta alheia não substitui',async()=>{
    for(const caso of ['renovada','pendente','conta','concorrente']){
      const f=await fixture();await processarCompraPlayComercial(db,f.request,f.opcoes);f.avancar(700000);
      const antes=await f.direito(),old=await f.opcoes.cliente.consultar();old.subscriptionState=caso==='renovada'?'SUBSCRIPTION_STATE_ACTIVE':'SUBSCRIPTION_STATE_EXPIRED';if(caso==='renovada')old.lineItems[0].expiryTime=new Date(f.agora()+100000).toISOString();
      const novo={...structuredClone(old),subscriptionState:caso==='pendente'?'SUBSCRIPTION_STATE_PENDING':'SUBSCRIPTION_STATE_ACTIVE',startTime:new Date(f.agora()-1000).toISOString()};novo.lineItems[0].expiryTime=new Date(f.agora()+3600000).toISOString();if(caso==='conta')novo.externalAccountIdentifiers.obfuscatedExternalAccountId=contaPlay('outra',f.grupoId);
      const nt='n_'+randomUUID();f.opcoes.cliente.consultar=async token=>token===f.token?old:novo;
      if(caso==='concorrente')await db.doc('assinaturasGrupos/'+f.grupoId).update({validoAte:f.agora()+3600000});
      await assert.rejects(processarCompraPlayComercial(db,{auth:{uid:f.uid},data:{token:nt}},f.opcoes));
      assert.equal((await f.direito()).compraId,antes.compraId);assert.equal((await db.collection('assinaturasEntregas').where('grupoId','==',f.grupoId).get()).size,1);
    }
  });
  await t.test('script administrativo abre/fecha somente fixture e preserva direito criado durante teste',async()=>{
    const f=await fixture();await db.doc(`grupos/${f.grupoId}`).update({assinaturasAtivas:false});
    await db.doc('assinaturasConfiguracao/google_play').delete();
    const fs=require('node:fs'),vm=require('node:vm'),fonte=fs.readFileSync('scripts/janela-play-privada.cjs','utf8').replace('.catch(()=>{console.error(','.catch(erro=>{console.error(erro);console.error(');
    const arquivos={'output/monetizacao/janela-privada.json':JSON.stringify({versionCode:11,pacote:config.pacote,grupoId:f.grupoId,uid:f.uid})};
    // O SDK exige Promise do próprio contexto; a CLI real não atravessa realms.
    const firestore=()=>({doc:db.doc.bind(db),collection:db.collection.bind(db),runTransaction:fn=>db.runTransaction(async tx=>await fn(tx))});firestore.FieldValue=admin.firestore.FieldValue;
    const sdk={initializeApp:()=>{},firestore,auth:()=>({getUser:async()=>({disabled:false})}),app:()=>({delete:async()=>{}})};
    const json=v=>JSON.parse(JSON.stringify(v));
    async function executar(acao){
      const processo={argv:['node','script',acao],env:{},exitCode:0},logs=[];
      await vm.runInNewContext(fonte,{require:n=>n==='node:fs'?{readFileSync:p=>arquivos[p],existsSync:p=>Object.hasOwn(arquivos,p),writeFileSync:(p,v)=>{arquivos[p]=v;},renameSync:(a,b)=>{arquivos[b]=arquivos[a];delete arquivos[a];}}:n.includes('firebase-admin')?sdk:n==='node:assert/strict'?{...assert,deepEqual:(a,b)=>assert.deepEqual(json(a),json(b))}:require(n),process:processo,console:{log:x=>logs.push(x),error:x=>logs.push(x)}});
      assert.equal(processo.exitCode,0,logs.join('\n'));
    }
    await executar('abrir');
    const c=(await db.doc('assinaturasConfiguracao/google_play').get()).data();
    assert.deepEqual(c.gruposPermitidos,[f.grupoId]);assert.equal(c.inicioCompraTesteAtivo,true);assert.notEqual(c.comercialAtivo,true);
    await db.doc(`assinaturasGrupos/${f.grupoId}`).set({marcador:'preservar-teste'});
    await executar('fechar');
    assert.equal((await db.doc('assinaturasConfiguracao/google_play').get()).exists,false);
    assert.equal((await db.doc(`grupos/${f.grupoId}`).get()).data().assinaturasAtivas,false);
    assert.equal((await f.direito()).marcador,'preservar-teste');
  });
});
