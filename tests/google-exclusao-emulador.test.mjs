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
});
