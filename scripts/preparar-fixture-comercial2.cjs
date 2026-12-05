// Provisionamento explícito de uma única fixture; nunca copia dados de clientes.
const fs=require('node:fs'),assert=require('node:assert/strict');
const admin=require('../functions/node_modules/firebase-admin');
if(process.argv[2]!=='--project=ponto-app-1c55a'||process.env.FIRESTORE_EMULATOR_HOST||process.env.FIREBASE_AUTH_EMULATOR_HOST)throw Error('Destino não autorizado.');
const segredo=JSON.parse(fs.readFileSync(0,'utf8'));
const uid='demo_play_comercial2_admin_v1',grupoId='demo_play_comercial2_v1',email='ap1303-comercial2-admin@example.test';
assert.equal(segredo.email,email);assert.equal(typeof segredo.senha,'string');assert.ok(segredo.senha.length>=24);
admin.initializeApp({projectId:'ponto-app-1c55a'});
(async()=>{
  const db=admin.firestore(),auth=admin.auth();
  const existente=await auth.getUser(uid).catch(e=>{if(e.code==='auth/user-not-found')return null;throw e;});
  if(existente){assert.equal(existente.email,email);assert.equal(existente.customClaims?.acsFixtureComercial2,true);}
  const refs=[db.doc('grupos/'+grupoId),db.doc('vinculosUsuarios/'+uid),db.doc(`grupos/${grupoId}/users/${uid}`)];
  const snaps=await db.getAll(...refs);
  if(snaps.some(s=>s.exists)){
    assert.ok(snaps.every(s=>s.exists));assert.equal(snaps[0].data().fixtureComercial,true);assert.equal(snaps[0].data().titularUid,uid);assert.equal(snaps[1].data().grupoId,grupoId);
    console.log(JSON.stringify({fixturePreservada:true,gatesAlterados:false}));return;
  }
  if(!existente){await auth.createUser({uid,email,password:segredo.senha,displayName:'Administrador fictício comercial 2'});await auth.setCustomUserClaims(uid,{acsFixtureComercial2:true});}
  await db.runTransaction(async tx=>{
    const atuais=await tx.getAll(...refs);assert.ok(atuais.every(s=>!s.exists));
    tx.create(refs[0],{nome:'AP1303 — HOMOLOGAÇÃO COMERCIAL FICTÍCIA 2',ativo:true,fixtureComercial:true,titularUid:uid,assinaturasAtivas:false,schemaVersion:1,criadoEm:admin.firestore.FieldValue.serverTimestamp()});
    tx.create(refs[1],{ativo:true,grupoId,criadoEm:admin.firestore.FieldValue.serverTimestamp()});
    tx.create(refs[2],{nome:'Administrador fictício comercial 2',email,role:'admin',ativo:true,permissions:{accessPonto:true,accessAdmin:true,manageUsers:true,createTasks:true,realizarCompras:true}});
  });
  console.log(JSON.stringify({fixtureCriada:true,uid,grupoId,login:email,gatesAlterados:false,assinaturaCriada:false}));
})().catch(()=>{console.error('Provisionamento interrompido; não sobrescrever conta ou grupo existente.');process.exitCode=1;}).finally(()=>admin.app().delete());
