import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {randomUUID} from 'node:crypto';
import {initializeApp,deleteApp} from 'firebase/app';
import {getAuth,connectAuthEmulator,GoogleAuthProvider,EmailAuthProvider,createUserWithEmailAndPassword,signInWithEmailAndPassword,signInWithCredential,linkWithCredential,reauthenticateWithCredential,signOut} from 'firebase/auth';
import {getFirestore,connectFirestoreEmulator,doc,getDoc,setDoc} from 'firebase/firestore';
const require=createRequire(import.meta.url);
test('Google isolado: Auth real emulado, vínculo, Free, Rules e preservação',{skip:process.env.ISSUE35_EMULADORES!=='1'},async t=>{
 assert.equal(process.env.GCLOUD_PROJECT,'demo-issue35');assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,'127.0.0.1:9105');assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8895');assert.ok(!process.env.GOOGLE_APPLICATION_CREDENTIALS);
 const admin=require('../functions/node_modules/firebase-admin'),server=admin.initializeApp({projectId:'demo-issue35'},randomUUID()),db=server.firestore();
 const app=initializeApp({projectId:'demo-issue35',apiKey:'demo-key',appId:'demo-google'},randomUUID()),auth=getAuth(app),client=getFirestore(app);connectAuthEmulator(auth,'http://127.0.0.1:9105',{disableWarnings:true});connectFirestoreEmulator(client,'127.0.0.1',8895);
 t.after(async()=>{await signOut(auth);await deleteApp(app);await server.delete();});
 const {criarGrupo}=require('../functions/grupos.cjs'),{consultarAssinatura}=require('../functions/assinaturas.cjs');
 const cred=(sub,email)=>GoogleAuthProvider.credential(JSON.stringify({sub,email,email_verified:true}));
 const email='fixture-'+randomUUID()+'@example.invalid',g=cred('google-'+randomUUID(),email);
 let uid,grupoId;
 await t.test('novo Google autentica sem grupo ou benefício automático',async()=>{uid=(await signInWithCredential(auth,g)).user.uid;assert.equal((await db.doc('vinculosUsuarios/'+uid).get()).exists,false);assert.equal((await db.doc('assinaturasGrupos/g_'+uid).get()).exists,false);});
 await t.test('cadastro explícito é idempotente e começa Free; elegibilidade usa contrato atual',async()=>{
   await db.doc('assinaturasConfiguracao/google_play').set({comercialAtivo:true,inicioCompraComercialAtivo:true,entregaComercialAtiva:true,direitosComerciaisHomologados:true,reconhecimentoComercialAtivo:true,comercialNovosGruposAtivo:true,comercialNovosGruposDesde:Date.now()-60000,comercialGruposPermitidos:[],gruposPermitidos:[]});
   const request={auth:{uid,token:{email}},data:{nome:'Pessoa fixture',nomeGrupo:'Grupo fixture'}};
   grupoId=(await criarGrupo(db,request)).grupoId;assert.equal((await criarGrupo(db,request)).jaCriado,true);assert.equal(grupoId,'g_'+uid);
   const r=await consultarAssinatura(db,{auth:request.auth,data:{}});assert.equal(r.assinatura.plano,'free');assert.equal(r.contratacaoDisponivel,true);assert.equal((await db.doc('assinaturasGrupos/'+grupoId).get()).exists,false);
   assert.equal((await getDoc(doc(client,'grupos',grupoId,'users',uid))).data().role,'admin');
 });
 let passwordUser,linked;
 await t.test('vinculação explícita conserva UID password e permite os dois logins',async()=>{
   await signOut(auth);const mail='password-'+randomUUID()+'@example.invalid',password='SenhaFicticia123!';passwordUser=(await createUserWithEmailAndPassword(auth,mail,password)).user;linked=cred('link-'+randomUUID(),mail);
   await reauthenticateWithCredential(passwordUser,EmailAuthProvider.credential(mail,password));await linkWithCredential(passwordUser,linked);
   const original=passwordUser.uid;assert.deepEqual(passwordUser.providerData.map(x=>x.providerId).sort(),['google.com','password']);
   await signOut(auth);assert.equal((await signInWithCredential(auth,linked)).user.uid,original);await signOut(auth);assert.equal((await signInWithEmailAndPassword(auth,mail,password)).user.uid,original);
 });
 await t.test('Google reautentica conta vinculada e conta diferente não confirma identidade',async()=>{assert.equal((await reauthenticateWithCredential(auth.currentUser,linked)).user.uid,passwordUser.uid);await assert.rejects(reauthenticateWithCredential(auth.currentUser,g));assert.equal(auth.currentUser.uid,passwordUser.uid);});
 await t.test('credencial já usada não funde contas ou acessos e Rules isolam o grupo',async()=>{
   await assert.rejects(linkWithCredential(auth.currentUser,g));assert.equal(auth.currentUser.uid,passwordUser.uid);
   await assert.rejects(getDoc(doc(client,'grupos',grupoId,'users',uid)),/permission|permissions/i);
   await assert.rejects(setDoc(doc(client,'grupos',grupoId,'users',passwordUser.uid),{role:'admin',ativo:true}),/permission|permissions/i);
   assert.equal((await db.doc('grupos/'+grupoId).get()).data().titularUid,uid);
 });
 await t.test('outro login Google preserva grupo/permissões anteriores sem duplicação',async()=>{await signOut(auth);assert.equal((await signInWithCredential(auth,g)).user.uid,uid);assert.equal((await getDoc(doc(client,'vinculosUsuarios',uid))).data().grupoId,grupoId);assert.equal((await db.collection('grupos').where('titularUid','==',uid).get()).size,1);assert.equal((await db.doc('assinaturasGrupos/'+grupoId).get()).exists,false);});
});
