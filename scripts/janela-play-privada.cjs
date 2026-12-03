// Operação administrativa restrita. Executar somente após autorização específica.
// Não usa credenciais do usuário, não inicia compra nem altera direitos financeiros.
const fs=require('node:fs'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const admin=require('../functions/node_modules/firebase-admin');
const acao=process.argv[2];
if(process.argv.length!==3||!['abrir','fechar'].includes(acao))throw Error('Informe abrir ou fechar. A abertura exige autorização específica do titular.');
if(process.env.FIRESTORE_EMULATOR_HOST||process.env.FIREBASE_AUTH_EMULATOR_HOST)throw Error('Não misturar ambientes.');
const arquivo='output/monetizacao/janela-execucao-privada.json';
const gates=['homologacaoAtiva','inicioCompraTesteAtivo','entregaTesteAtiva','direitosHomologados','reconhecimentoTesteAtivo'];
const campos=[...gates,'gruposPermitidos','janelaPrivadaACS'];
const plano=JSON.parse(fs.readFileSync('output/monetizacao/janela-privada.json','utf8'));
assert.equal(plano.versionCode,11);assert.equal(plano.pacote,'br.dev.acstech.ap1303');
assert.match(plano.grupoId,/^[\w-]{1,128}$/);assert.match(plano.uid,/^[\w-]{1,128}$/);
admin.initializeApp({projectId:'ponto-app-1c55a'});
(async()=>{
  const db=admin.firestore(),conf=db.doc('assinaturasConfiguracao/google_play'),grupo=db.doc(`grupos/${plano.grupoId}`);
  if(acao==='abrir'){
    assert.ok(!fs.existsSync(arquivo),'Conferir execução anterior antes de abrir outra janela.');
    assert.equal((await admin.auth().getUser(plano.uid)).disabled,false);
    const compras=await db.collection('assinaturasCompras').where('grupoId','==',plano.grupoId).limit(1).get();
    assert.ok(compras.empty,'Restaurar compra anterior em vez de iniciar outra.');
    const id=randomUUID(),abertaEm=Date.now();
    // Snapshot local é gravado antes do commit: permite fechar mesmo se a resposta se perder.
    await db.runTransaction(async tx=>{
      const snaps=await tx.getAll(conf,grupo,db.doc(`vinculosUsuarios/${plano.uid}`),db.doc(`grupos/${plano.grupoId}/users/${plano.uid}`),db.doc(`contaSolicitacoes/${plano.uid}`),db.doc(`assinaturasGrupos/${plano.grupoId}`));
      const [c={},g,v,p,e]=snaps.map(s=>s.data());
      assert.equal(g?.ativo,true);assert.equal(g.titularUid,plano.uid);assert.equal(v?.ativo,true);assert.equal(v.grupoId,plano.grupoId);assert.equal(p?.role,'admin');assert.notEqual(p.ativo,false);assert.ok(!e?.etapa);assert.ok(!snaps[5].exists);
      for(const k of gates)assert.notEqual(c[k],true);assert.equal(c.gruposPermitidos?.length||0,0);assert.ok(!c.janelaPrivadaACS);
      for(const k of ['comercialAtivo','inicioCompraComercialAtivo','entregaComercialAtiva','direitosComerciaisHomologados','reconhecimentoComercialAtivo'])assert.notEqual(c[k],true);
      const estado={id,grupoId:plano.grupoId,uid:plano.uid,abertaEm,fecharAte:abertaEm+30*60000,configExistia:snaps[0].exists,grupoAssinaturasAtivas:g.assinaturasAtivas===true,
        campos:Object.fromEntries(campos.map(k=>[k,{existe:Object.hasOwn(c,k),valor:c[k]??null}]))};
      fs.writeFileSync(arquivo,JSON.stringify(estado,null,2));
      tx.set(conf,{...Object.fromEntries(gates.map(k=>[k,true])),gruposPermitidos:[plano.grupoId],janelaPrivadaACS:{id,abertaEm,fecharAte:estado.fecharAte}},{merge:true});
      tx.update(grupo,{assinaturasAtivas:true,revisaoConta:admin.firestore.FieldValue.increment(1)});
    });
    console.log(JSON.stringify({aberta:true,privada:true,publico:false,fecharEmMinutos:30,fechamento:'acompanhado; executar fechar ao terminar'}));
  }else{
    const original=JSON.parse(fs.readFileSync(arquivo,'utf8'));assert.equal(original.grupoId,plano.grupoId);assert.equal(original.uid,plano.uid);
    await db.runTransaction(async tx=>{
      const [c,g]=(await tx.getAll(conf,grupo)).map(s=>s.data());
      assert.equal(c?.janelaPrivadaACS?.id,original.id);assert.deepEqual(c.gruposPermitidos,[plano.grupoId]);assert.equal(g?.titularUid,plano.uid);
      if(!original.configExistia&&Object.keys(c).every(k=>campos.includes(k)))tx.delete(conf);
      else tx.update(conf,Object.fromEntries(campos.map(k=>[k,original.campos[k].existe?original.campos[k].valor:admin.firestore.FieldValue.delete()])));
      tx.update(grupo,{assinaturasAtivas:original.grupoAssinaturasAtivas,revisaoConta:admin.firestore.FieldValue.increment(1)});
    });
    fs.renameSync(arquivo,arquivo.replace('.json',`-encerrada-${Date.now()}.json`));
    console.log(JSON.stringify({fechada:true,controlesRestaurados:true,comprasEDireitosPreservados:true}));
  }
})().catch(()=>{console.error('Janela interrompida: conferir controle privado e estado remoto antes de retomar. Nenhum dado pessoal foi registrado no log.');process.exitCode=1;}).finally(()=>admin.app().delete());
