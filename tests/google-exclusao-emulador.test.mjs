import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {initializeApp,deleteApp} from 'firebase/app';
import {getAuth,connectAuthEmulator,GoogleAuthProvider,EmailAuthProvider,signInWithCredential,createUserWithEmailAndPassword,linkWithCredential,reauthenticateWithCredential,signOut} from 'firebase/auth';
const require=createRequire(import.meta.url);
test('exclusão com identidade Google, password e vinculada',{skip:process.env.ISSUE35_EMULADORES!=='1'},async t=>{
 assert.equal(process.env.GCLOUD_PROJECT,'demo-issue35');assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,'127.0.0.1:9105');assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8895');
 const admin=require('../functions/node_modules/firebase-admin');const server=admin.initializeApp({projectId:'demo-issue35'},randomUUID()),db=server.firestore(),adminAuth=server.auth();
 const app=initializeApp({projectId:'demo-issue35',apiKey:'demo-key',appId:'demo-exclusao'},randomUUID()),auth=getAuth(app);connectAuthEmulator(auth,'http://127.0.0.1:9105',{disableWarnings:true});
 t.after(async()=>{await signOut(auth);await deleteApp(app);await server.delete();});
 const {operarConta}=require('../functions/conta.cjs');
 const pendencias={onlineIncerto:0,offlineNaoEnviado:0,recebidas:0,conflitos:0,confirmadas:0};
 async function call(data){const token=await adminAuth.verifyIdToken(await auth.currentUser.getIdToken(true));return operarConta(db,adminAuth,{auth:{uid:token.uid,token},data});}
 for(const mode of ['google','password','linked-google','linked-password'])await t.test(mode+' reautentica e exclui somente o próprio acesso',async()=>{
  await signOut(auth);const email=randomUUID()+'@example.invalid',senha='Ficticia-Exclusao123!',g=GoogleAuthProvider.credential(JSON.stringify({sub:randomUUID(),email,email_verified:true}));
  if(mode==='google')await signInWithCredential(auth,g);else{await createUserWithEmailAndPassword(auth,email,senha);if(mode.startsWith('linked'))await linkWithCredential(auth.currentUser,g);}
  const uid=auth.currentUser.uid,gid='exclusao_'+uid;
  await db.doc('grupos/'+gid).set({ativo:true,titularUid:'outro',assinaturasAtivas:true});
  await db.doc('vinculosUsuarios/'+uid).set({ativo:true,grupoId:gid});await db.doc(`grupos/${gid}/users/${uid}`).set({ativo:true,role:'consulta'});
  await db.doc('assinaturasGrupos/'+gid).set({plano:'ouro',marcador:'preservar'});await db.doc(`grupos/${gid}/financeiro/historico`).set({autor:uid,valor:123});
  await reauthenticateWithCredential(auth.currentUser,mode==='google'||mode==='linked-google'?g:EmailAuthProvider.credential(email,senha));assert.equal(auth.currentUser.uid,uid);
  await assert.rejects(call({acao:'solicitar',uid:'outro',confirmacao:true,pendencias}),{code:'invalid-argument'});
  assert.equal((await call({acao:'solicitar',confirmacao:true,pendencias})).solicitacao.protocolo,uid);
  const r=await call({acao:'concluir',confirmacao:true,pendencias});assert.equal(r.solicitacao.status,'concluida');await assert.rejects(adminAuth.getUser(uid),{code:'auth/user-not-found'});
  assert.equal((await db.doc('grupos/'+gid).get()).data().ativo,true);assert.equal((await db.doc('assinaturasGrupos/'+gid).get()).data().marcador,'preservar');assert.equal((await db.doc(`grupos/${gid}/financeiro/historico`).get()).data().valor,123);
 });
 await t.test('titular Google com outro integrante: três reauth não contornam transferência; após resolver exclui somente titular',async()=>{
  await signOut(auth);
  const g=GoogleAuthProvider.credential(JSON.stringify({sub:randomUUID(),email:randomUUID()+'@example.invalid',email_verified:true}));
  await signInWithCredential(auth,g);
  const uid=auth.currentUser.uid,gid='titular_'+uid,outro='membro_'+randomUUID();
  await adminAuth.createUser({uid:outro,email:outro+'@example.invalid',password:'Ficticia-Exclusao123!'});
  await db.doc('grupos/'+gid).set({ativo:true,titularUid:uid});
  for(const [id,role] of [[uid,'admin'],[outro,'consulta']]){
   await db.doc('vinculosUsuarios/'+id).set({ativo:true,grupoId:gid});
   await db.doc(`grupos/${gid}/users/${id}`).set({ativo:true,role});
  }
  await db.doc(`grupos/${gid}/financeiro/historico`).set({valor:123,autor:uid});
  for(let tentativa=0;tentativa<3;tentativa++){
   await reauthenticateWithCredential(auth.currentUser,g);
   const token=await adminAuth.verifyIdToken(await auth.currentUser.getIdToken(true));
   assert.equal(token.uid,uid);assert.ok(Math.abs(Date.now()/1000-token.auth_time)<300);
   const r=await call({acao:'solicitar',confirmacao:true,pendencias});
   assert.equal(r.solicitacao.protocolo,uid);
   assert.equal(r.solicitacao.status,'aguardando_analise');
   await assert.rejects(call({acao:'concluir',confirmacao:true,pendencias}),{code:'failed-precondition',message:'Transfira a titularidade para outro administrador ativo antes de excluir.'});
   assert.equal((await db.doc('contaSolicitacoes/'+uid).get()).data().etapa,undefined);
   assert.equal((await db.collection('contaExecucoes').where('uid','==',uid).get()).size,0);
   assert.ok(await adminAuth.getUser(uid));
  }
  assert.equal((await db.collection('contaSolicitacoes').where('uid','==',uid).get()).size,1);
  // Preparação exclusivamente fictícia: outro integrante torna-se administrador antes da transferência existente.
  await db.doc(`grupos/${gid}/users/${outro}`).update({role:'admin'});
  await call({acao:'transferir',confirmacao:true,destinatario:outro});
  const r=await call({acao:'concluir',confirmacao:true,pendencias});
  assert.equal(r.solicitacao.status,'concluida');
  await assert.rejects(adminAuth.getUser(uid),{code:'auth/user-not-found'});
  assert.ok(await adminAuth.getUser(outro));
  assert.equal((await db.doc('grupos/'+gid).get()).data().titularUid,outro);
  assert.equal((await db.doc(`grupos/${gid}/users/${outro}`).get()).data().ativo,true);
  assert.equal((await db.doc(`grupos/${gid}/financeiro/historico`).get()).data().valor,123);
 });
});
