const test = require('node:test'), assert = require('node:assert/strict'), { randomUUID } = require('node:crypto');
test('terminal Free: seleção, autoria, concorrência, continuidade e titularidade', { skip: !process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST }, async t => {
  assert.match(process.env.GCLOUD_PROJECT, /^demo-/); process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: process.env.GCLOUD_PROJECT });
  const admin = require('../functions/node_modules/firebase-admin'), api = require('../functions/index.js'), raiz = admin.firestore();
  const { bancoDoGrupo } = require('../functions/grupos-contexto.cjs'), { operarPontoTitular } = require('../functions/ponto-titular.cjs');
  const { cadastrarFuncionario } = require('../functions/funcionarios-cadastro.cjs'), { operarConta } = require('../functions/conta.cjs');
  const { partesOperacionais } = require('../functions/ponto-operacoes.cjs');
  t.after(() => admin.app().delete());
  async function fixture(quantidade = 2) {
    const uid = 'titular_' + randomUUID(), destino = 'destino_' + randomUUID(), grupoId = 'g_' + uid, db = bancoDoGrupo(raiz, grupoId);
    for (const id of [uid,destino]) await admin.auth().createUser({ uid:id, email:id+'@example.test', password:'Ficticia-123456' });
    await raiz.doc('grupos/' + grupoId).set({ ativo:true,titularUid:uid,assinaturasAtivas:true });
    for (const [id,role] of [[uid,'admin'],[destino,'consulta']]) {
      await raiz.doc('vinculosUsuarios/' + id).set({ grupoId,ativo:true });
      await db.doc('users/' + id).set({ nome:'Pessoa fictícia',role,ativo:true });
    }
    for (let i=1;i<=quantidade;i++) await db.doc('funcionarios/f'+i).set({ nome:'Funcionário '+i,ativo:true,locaisPermitidos:['casa'],desconsiderarIntervalo:true,intervaloPrevistoMin:0 });
    await db.doc('locais/casa').set({ ativo:true,raioMetros:100,localizacao:{latitude:0,longitude:0} });
    const agora = Date.now(), dia = partesOperacionais(agora).dataKey;
    const op = (data, tempo = agora, ator = uid) => operarPontoTitular(raiz, { auth:{uid:ator}, data }, tempo);
    const selecionar = ids => op({acao:'selecionar',funcionarioIds:ids,operacaoId:randomUUID()});
    const payload = (fid='f1',tipo='ENTRADA',mais={}) => ({acao:'registrar',funcionarioId:fid,tipo,operacaoId:randomUUID(),latitude:0,longitude:0,confirmouFuncionario:true,dataEsperada:dia,...mais});
    const conta = (data, ator=uid) => operarConta(raiz,admin.auth(),{auth:{uid:ator,token:{auth_time:Math.floor(Date.now()/1000)}},data});
    return {uid,destino,grupoId,db,agora,dia,op,selecionar,payload,conta};
  }

  await t.test('Free não inicia jornada no aparelho do titular, mesmo com seleção confirmada', async () => {
    const f=await fixture(3); await f.selecionar(['f1','f2']);
    const p=f.payload(); const r=await f.op(p);
    assert.equal(r.status,'rejeitada'); assert.match(r.mensagem,/login do funcionário/);
    assert.deepEqual(await f.op(p),r);
    assert.equal((await f.db.collection('dias').get()).size,0);
    assert.equal((await f.db.collection('registros').get()).size,0);
    await assert.rejects(f.selecionar(['f1','f2','f3']),{code:'invalid-argument'});
  });
  await t.test('conclusão legada preserva autoria e recibo idempotente', async () => {
    const f=await fixture(); await f.db.doc('dias/f1_'+f.dia).set({funcionarioId:'f1',dataKey:f.dia,entrada:'00:01'});
    const p=f.payload('f1','SAIDA');
    const rs=await Promise.all([f.op(p),f.op(p)]); assert.deepEqual(rs[0],rs[1]); assert.equal(rs[0].status,'confirmado');
    const docs=await f.db.collection('registros').get();assert.equal(docs.size,1);assert.equal(docs.docs[0].data().registradoPor,f.uid);
    await assert.rejects(f.op({...p,latitude:1}),{code:'already-exists'});
  });
  await t.test('conclusão legada exige GPS/local e confirmação; terceiro não herda jornada', async () => {
    const f=await fixture(); await f.db.doc('dias/f1_'+f.dia).set({funcionarioId:'f1',dataKey:f.dia,entrada:'00:01'});
    assert.equal((await f.op(f.payload('f1','SAIDA',{latitude:20}))).status,'rejeitada');
    await assert.rejects(f.op(f.payload('f1','SAIDA',{confirmouFuncionario:false})),{code:'invalid-argument'});
    assert.equal((await f.op(f.payload('f2','SAIDA'))).status,'rejeitada');
    assert.equal((await f.db.collection('registros').get()).size,0);
  });
  await t.test('cota e arquivamento preservam cadastros e jornada legada', async () => {
    const f=await fixture();const cadastrar=(operacao,id)=>cadastrarFuncionario(raiz,{auth:{uid:f.uid},data:{operacao,id,...(operacao==='criar'?{nome:'Excesso'}:{})}});
    await assert.rejects(cadastrar('criar','f3'),{code:'resource-exhausted'});
    await f.db.doc('dias/f1_'+f.dia).set({funcionarioId:'f1',dataKey:f.dia,entrada:'00:01'});
    await assert.rejects(cadastrar('arquivar','f1'),{code:'failed-precondition'});
    await f.op(f.payload('f1','SAIDA'));await cadastrar('arquivar','f1');
    assert.equal((await f.db.doc('funcionarios/f1').get()).data().ativo,false);
  });
  await t.test('cobrança paga exige assistência e não muda assinatura nem titular', async () => {
    const f=await fixture(); const pago={versao:1,verificado:true,provedor:'google_play',plano:'prata',estado:'ativo',inicioEm:Date.now()-10000,validoAte:Date.now()+600000,renovacaoAutomatica:true};
    await raiz.doc('assinaturasGrupos/'+f.grupoId).set(pago);
    await f.conta({acao:'solicitar',confirmacao:true,pendencias:{onlineIncerto:0,offlineNaoEnviado:0,recebidas:0,conflitos:0,confirmadas:0}});
    assert.equal((await f.conta({acao:'administradores'})).assistida,true);
    await assert.rejects(f.conta({acao:'transferir',confirmacao:true,destinatario:f.destino}),{code:'failed-precondition'});
    assert.equal((await raiz.doc('grupos/'+f.grupoId).get()).data().titularUid,f.uid);
    assert.deepEqual((await raiz.doc('assinaturasGrupos/'+f.grupoId).get()).data(),pago);
    assert.equal((await f.op({acao:'consultar'})).habilitado,false);
  });
  await t.test('destinatário em jornada ou em exclusão não recebe titularidade automaticamente', async () => {
    const f=await fixture(); await f.db.doc('users/'+f.destino).update({role:'funcionario',funcionarioId:'f1'});
    await f.db.doc('dias/f1_'+f.dia).set({funcionarioId:'f1',dataKey:f.dia,entrada:'08:00'});
    await f.conta({acao:'solicitar',confirmacao:true,pendencias:{onlineIncerto:0,offlineNaoEnviado:0,recebidas:0,conflitos:0,confirmadas:0}});
    const transferir=()=>f.conta({acao:'transferir',confirmacao:true,destinatario:f.destino});
    await assert.rejects(transferir(),{code:'failed-precondition'});
    await f.db.doc('dias/f1_'+f.dia).update({saida:'09:00'});
    await raiz.doc('contaSolicitacoes/'+f.destino).set({status:'aguardando_analise'});
    await assert.rejects(transferir(),{code:'failed-precondition'});
  });
});
