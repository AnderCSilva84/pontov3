const test=require('node:test'),assert=require('node:assert/strict');
const {politicaPlay,grupoNovoComercial}=require('../functions/assinaturas-play-politica.cjs');
const {autorizarInicioCompraPlayComercial}=require('../functions/assinaturas-play-inicio.cjs');
const {processarCompraPlayComercial}=require('../functions/assinaturas-play-entrega.cjs');
const {reconciliarCompraPlayTeste}=require('../functions/assinaturas-play-reconciliacao.cjs');
const {consultarAssinatura}=require('../functions/assinaturas.cjs');
const {contaPlay,hash}=require('../functions/assinaturas-play.cjs');
function fixture(){
 const uid='cliente_novo',grupoId='g_'+uid,agora=Date.parse('2026-12-08T12:00:00Z'),token='token-ficticio-automatico',compraId='google_play_'+hash(token);let seq=0,acks=0,consultas=0;
 const c={comercialAtivo:true,inicioCompraComercialAtivo:true,entregaComercialAtiva:true,direitosComerciaisHomologados:true,reconhecimentoComercialAtivo:true,comercialGruposPermitidos:[],gruposPermitidos:[],comercialNovosGruposAtivo:true,comercialNovosGruposDesde:agora-10000};
 const grupo={ativo:true,assinaturasAtivas:true,schemaVersion:1,titularUid:uid,criadoEm:{toMillis:()=>agora-1000}};
 const dados={'assinaturasConfiguracao/google_play':c,['grupos/'+grupoId]:grupo,['vinculosUsuarios/'+uid]:{ativo:true,grupoId},['grupos/'+grupoId+'/users/'+uid]:{ativo:true,role:'admin'}};
 const ref=path=>({path,get:async()=>snap(path),collection:n=>({doc:id=>ref(path+'/'+n+'/'+id)})});const snap=path=>({exists:!!dados[path],data:()=>dados[path],ref:ref(path)});let fila=Promise.resolve();
 const db={doc:ref,runTransaction:fn=>{const p=fila.then(async()=>{const writes=[],tx={get:r=>r.get(),getAll:async(...rs)=>Promise.all(rs.map(r=>r.get())),create:(r,d)=>{assert.ok(!dados[r.path]);writes.push([r.path,d]);},set:(r,d)=>writes.push([r.path,d]),update:(r,d)=>{assert.ok(dados[r.path]);writes.push([r.path,{...dados[r.path],...d}]);}};const r=await fn(tx);for(const[p,d]of writes)dados[p]=d;return r;});fila=p.catch(()=>{});return p;}};
 const resposta={kind:'androidpublisher#subscriptionPurchaseV2',startTime:new Date(agora-1000).toISOString(),acknowledgementState:'ACKNOWLEDGEMENT_STATE_PENDING',subscriptionState:'SUBSCRIPTION_STATE_ACTIVE',externalAccountIdentifiers:{obfuscatedExternalAccountId:contaPlay(uid,grupoId)},lineItems:[{productId:'ta_no_ponto_prata',expiryTime:new Date(agora+1000000).toISOString(),offerDetails:{basePlanId:'mensal'},autoRenewingPlan:{autoRenewEnabled:true}}]};
 const opcoes={relogio:()=>agora,novoId:()=>String(++seq),cliente:{consultar:async()=>{consultas++;return{...structuredClone(resposta),acknowledgementState:acks?'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED':resposta.acknowledgementState};},reconhecer:async()=>{acks++;}}};
 return{uid,grupoId,grupo,c,dados,db,agora,token,compraId,resposta,opcoes,acks:()=>acks,consultas:()=>consultas,request:{auth:{uid},data:{token}},inicio:{auth:{uid},data:{produtoId:'ta_no_ponto_prata'}}};
}
test('grupos novos elegiveis nao precisam de allowlist; piloto antigo continua compativel',()=>{
 const f=fixture();assert.equal(grupoNovoComercial(f.c,f.grupoId,f.grupo),true);assert.equal(politicaPlay(f.c,f.grupoId,false,f.grupo).inicio,true);
 assert.equal(politicaPlay({...f.c,comercialNovosGruposAtivo:false},f.grupoId,false,f.grupo).inicio,false);
 assert.equal(politicaPlay({...f.c,comercialNovosGruposDesde:undefined},f.grupoId,false,f.grupo).habilitada,false);
 assert.equal(politicaPlay({...f.c,comercialGruposPermitidos:['piloto']},'piloto',false).inicio,true);
});
test('legados, fixtures anteriores ao corte e metadados invalidos falham fechados',()=>{
 const f=fixture();for(const g of [{...f.grupo,assinaturasAtivas:false},{...f.grupo,ativo:false},{...f.grupo,schemaVersion:0},{...f.grupo,criadoEm:{toMillis:()=>f.c.comercialNovosGruposDesde-1}},{...f.grupo,criadoEm:null},{...f.grupo,titularUid:'outro'}])assert.equal(politicaPlay(f.c,f.grupoId,false,g).habilitada,false);
 assert.equal(politicaPlay(f.c,'ap1303-principal',false,f.grupo).habilitada,false);
 assert.equal(politicaPlay({...f.c,gruposPermitidos:[f.grupoId]},f.grupoId,false,f.grupo).habilitada,false);
});
test('consulta, inicio, entrega real simulada, ACK e repeticao funcionam sem allowlist',async()=>{
 const f=fixture();assert.equal((await consultarAssinatura(f.db,{auth:{uid:f.uid},data:{}},f.agora)).contratacaoDisponivel,true);
 assert.equal((await autorizarInicioCompraPlayComercial(f.db,f.inicio,f.agora,f.opcoes)).teste,false);
 const r=await processarCompraPlayComercial(f.db,f.request,f.opcoes);assert.equal(r.direitosConcedidos,true);assert.equal(r.teste,false);assert.equal(f.acks(),1);
 assert.equal((await consultarAssinatura(f.db,{auth:{uid:f.uid},data:{}},f.agora)).assinatura.plano,'prata');
 const right=JSON.stringify(f.dados['assinaturasGrupos/'+f.grupoId]);await processarCompraPlayComercial(f.db,f.request,f.opcoes);assert.equal(f.acks(),1);assert.equal(JSON.stringify(f.dados['assinaturasGrupos/'+f.grupoId]),right);assert.deepEqual(f.c.comercialGruposPermitidos,[]);
});
test('fechar abertura automatica ou novos inicios preserva entrega paga, restauracao e reconciliacao',async()=>{
 for(const gate of ['comercialNovosGruposAtivo','inicioCompraComercialAtivo']){const f=fixture();f.c[gate]=false;
  await assert.rejects(autorizarInicioCompraPlayComercial(f.db,f.inicio,f.agora,f.opcoes),{code:'failed-precondition'});assert.equal(f.consultas(),0);
  assert.equal((await consultarAssinatura(f.db,{auth:{uid:f.uid},data:{}},f.agora)).contratacaoDisponivel,false);
  assert.equal((await processarCompraPlayComercial(f.db,f.request,f.opcoes)).direitosConcedidos,true);assert.equal(f.acks(),1);
  assert.equal((await consultarAssinatura(f.db,{auth:{uid:f.uid},data:{}},f.agora)).restauracaoPlayDisponivel,true);
  await reconciliarCompraPlayTeste(f.db,f.compraId,f.opcoes);assert.equal(f.acks(),1);
 }
});
test('elegibilidade automatica nao dispensa pagamento, identidade, canal ou controles financeiros',async()=>{
 for(const alterar of [f=>{f.resposta.externalAccountIdentifiers.obfuscatedExternalAccountId=contaPlay('outro',f.grupoId);},f=>{f.resposta.testPurchase={};},f=>{f.resposta.subscriptionState='SUBSCRIPTION_STATE_PENDING';},f=>{f.c.entregaComercialAtiva=false;},f=>{f.c.reconhecimentoComercialAtivo=false;},f=>{f.c.direitosComerciaisHomologados=false;}]){const f=fixture();alterar(f);await assert.rejects(processarCompraPlayComercial(f.db,f.request,f.opcoes));assert.equal(f.dados['assinaturasGrupos/'+f.grupoId],undefined);assert.equal(f.acks(),0);}
});
test('grupo legado permanece inalterado e sem novas contratacoes',async()=>{
 const f=fixture();f.grupo.assinaturasAtivas=false;const before=JSON.stringify(f.grupo);
 assert.equal((await consultarAssinatura(f.db,{auth:{uid:f.uid},data:{}},f.agora)).modo,'transicao');
 await assert.rejects(autorizarInicioCompraPlayComercial(f.db,f.inicio,f.agora,f.opcoes));assert.equal(JSON.stringify(f.grupo),before);assert.equal(f.consultas(),0);
});

test('os tres planos entregam exatamente seus beneficios sem allowlist',async()=>{
 for(const [plano,funcionarios]of [['prata',5],['ouro',15],['diamante',50]]){const f=fixture();f.inicio.data.produtoId='ta_no_ponto_'+plano;f.resposta.lineItems[0].productId=f.inicio.data.produtoId;
  assert.equal((await autorizarInicioCompraPlayComercial(f.db,f.inicio,f.agora,f.opcoes)).produtoId,f.inicio.data.produtoId);
  await processarCompraPlayComercial(f.db,f.request,f.opcoes);const r=await consultarAssinatura(f.db,{auth:{uid:f.uid},data:{}},f.agora);assert.equal(r.assinatura.plano,plano);assert.equal(r.assinatura.direitos.funcionarios,funcionarios);assert.equal(f.acks(),1);
 }
});
