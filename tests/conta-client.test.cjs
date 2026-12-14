const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const fonte=p=>fs.readFileSync(p,'utf8').replace(/import[\s\S]*?from ['"][^'"]+['"];?/g,'').replace(/export /g,'');

test('protocolo confirmado persiste como solicitação pendente, sem afirmar exclusão concluída',async()=>{
 const storage=new Map(),u={uid:'google-protocolo',providerData:[{providerId:'google.com'}],getIdToken:async()=>{}};
 const c={auth:{currentUser:u},functions:{},executarAutenticacao:fn=>fn(),reautenticarGoogle:async()=>u,criarRecuperacaoSenha:()=>{},sendPasswordResetEmail:()=>{},obterGrupoAtual:()=>null,filaPonto:{listarConta:async()=>[]},resumirPendencias:()=>({}),listarTentativasTitular:()=>[],httpsCallable:()=>async()=>({data:{solicitacao:{protocolo:u.uid,status:'aguardando_analise'}}}),sessionStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)}};
 vm.createContext(c);vm.runInContext(fonte('src/services/conta.js'),c);await c.solicitarExclusao(null,true);
 assert.equal(c.lerReciboExclusao().protocolo,u.uid);assert.equal(c.lerReciboExclusao().status,'aguardando_analise');assert.equal(storage.size,1);
});

test('redirect de reauth não envia exclusão; Google-only ignora senha autofill e conta vinculada aceita ambos',async()=>{
 let google=0,password=0,calls=0,refresh=0;
 const u={uid:'a',email:'fixture@example.invalid',providerData:[{providerId:'google.com'}],getIdToken:async()=>{refresh++;}};
 const c={auth:{currentUser:u},functions:{},executarAutenticacao:fn=>fn(),reautenticarGoogle:async()=>{google++;return{redirect:true};},EmailAuthProvider:{credential:()=>({})},reauthenticateWithCredential:async()=>{password++;},criarRecuperacaoSenha:()=>{},sendPasswordResetEmail:()=>{},httpsCallable:()=>async()=>{calls++;return{data:{}};}};
 vm.createContext(c);vm.runInContext(fonte('src/services/conta.js'),c);
 await assert.rejects(c.solicitarExclusao(null,true),{code:'conta/redirect'});assert.equal(calls,0);assert.equal(refresh,0);
 c.reautenticarGoogle=async()=>{google++;return u;};assert.equal(await c.confirmarIdentidade('autofill indevido'),u.uid);assert.equal(password,0);
 u.providerData.push({providerId:'password'});await c.confirmarIdentidade();assert.equal(google,3);await c.confirmarIdentidade('senha');assert.equal(password,1);
 u.providerData=[{providerId:'password'}];await c.confirmarIdentidade('senha');assert.equal(password,2);
});

test('primeiro acesso Google passa de cache para opções de grupo sem recarregar',async()=>{
 const {estadoPerfil}=await import('../src/utils/googleAuth.js');let listener;const snaps=[],estados=[];
 const u={uid:'novo',providerData:[{providerId:'google.com'}]};
 const c={auth:{currentUser:u},onAuthStateChanged:(_a,f)=>{listener=f;return()=>{};},onSnapshot:(_d,_o,f)=>{snaps.push(f);return()=>{};},doc:(...a)=>a,db:{},definirGrupoAtual:()=>{},estadoPerfil,criarCadastroTitular:()=>({}),firebaseConfig:{projectId:'demo'},window:{dispatchEvent:()=>{}},Event};
 vm.createContext(c);vm.runInContext(fonte('src/services/auth.js'),c);const stop=c.observeAuth(()=>{},s=>estados.push(s.estado));listener(u);
 const missing=fromCache=>({exists:()=>false,metadata:{fromCache}});
 snaps[0](missing(true));assert.equal(estados.at(-1),'carregando');snaps[0](missing(false));snaps[1](missing(true));assert.equal(estados.at(-1),'carregando');snaps[1](missing(false));assert.equal(estados.at(-1),'novo');stop();
});

test('Google-only confirma identidade sem senha e não envia operação após cancelamento ou troca',async()=>{
 let chamadas=0,confirmacoes=0,atualizacoes=0;const user={uid:'google-a',providerData:[{providerId:'google.com'}],getIdToken:async()=>{atualizacoes++;}};
 const c={auth:{currentUser:user},functions:{},executarAutenticacao:fn=>fn(),reautenticarGoogle:async()=>{confirmacoes++;},criarRecuperacaoSenha:()=>{},sendPasswordResetEmail:()=>{},httpsCallable:()=>async()=>{chamadas++;return{data:{}};}};
 vm.createContext(c);vm.runInContext(fonte('src/services/conta.js'),c);
 assert.equal(await c.confirmarIdentidade(),user.uid);assert.equal(confirmacoes,1);assert.equal(atualizacoes,1);assert.equal(chamadas,0);
 c.reautenticarGoogle=async()=>{throw {code:'auth/popup-closed-by-user'};};await assert.rejects(c.solicitarExclusao(undefined,true));assert.equal(chamadas,0);
 c.reautenticarGoogle=async()=>{c.auth.currentUser={uid:'outro'};};await assert.rejects(c.confirmarIdentidade(),/sessão mudou/);assert.equal(chamadas,0);
});
test('reautenticação negada ou sessão trocada não iniciam solicitação',async()=>{
  let chamadas=0;const user={uid:'demo-a',email:'demo@example.test',providerData:[{providerId:'password'}],getIdToken:async()=>{}};
  const c={executarAutenticacao:fn=>fn(),reautenticarGoogle:async()=>{throw Error("Google não esperado");},googleOcupado:()=>false,limparSelecaoGoogle:async()=>{},estadoPerfil:({perfil,vinculo})=>perfil?.ativo===false||vinculo&&!perfil?"bloqueado":perfil?"ativo":"sem-perfil",listarTentativasTitular:()=>[],reconciliarTerminaisConta:async()=>{},auth:{currentUser:user},functions:{},EmailAuthProvider:{credential:()=>({})},reauthenticateWithCredential:async()=>{throw{code:'auth/invalid-credential'};},httpsCallable:()=>async()=>{chamadas++;return{data:{}};},criarRecuperacaoSenha:()=>{},sendPasswordResetEmail:()=>{},obterGrupoAtual:()=>null,escopoPonto:()=>'',filaPonto:{listar:async()=>[]},resumirPendencias:()=>({})};vm.createContext(c);vm.runInContext(fonte('src/services/conta.js'),c);
  await assert.rejects(c.solicitarExclusao('ficticia',true));assert.equal(chamadas,0);
  c.reauthenticateWithCredential=async()=>{c.auth.currentUser={uid:'demo-b'};};await assert.rejects(c.solicitarExclusao('ficticia',true),/sessão mudou/);assert.equal(chamadas,0);
});
test('logout offline cancela ou preserva fila; callback tardio não encerra outra conta',async()=>{
  const util=await import('../src/utils/cicloConta.js');const eventos=[];const ops=[{status:'incerta',payload:{modalidade:'online'}}];let aceita=false,signouts=0,trocar=false;
  const c={executarAutenticacao:fn=>fn(),reautenticarGoogle:async()=>{throw Error("Google não esperado");},googleOcupado:()=>false,limparSelecaoGoogle:async()=>{},estadoPerfil:({perfil,vinculo})=>perfil?.ativo===false||vinculo&&!perfil?"bloqueado":perfil?"ativo":"sem-perfil",listarTentativasTitular:()=>[],reconciliarTerminaisConta:async()=>{},auth:{currentUser:{uid:'demo-a'}},obterGrupoAtual:()=>null,escopoPonto:()=>'',filaPonto:{listar:async()=>ops},EM_ABERTO:['incerta'],...util,window:{confirm:()=>aceita,dispatchEvent:()=>eventos.push('suspender-fila')},Event,signOut:async()=>{signouts++;eventos.push('sair');},suspenderPushLocal:async()=>{eventos.push('push-local');if(trocar)c.auth.currentUser={uid:'demo-b'};},criarCadastroTitular:()=>({}),firebaseConfig:{projectId:'demo-ap1303'},console};vm.createContext(c);vm.runInContext(fonte('src/services/auth.js'),c);
  await c.logout();assert.equal(signouts,0);assert.equal(ops.length,1);
  aceita=true;await c.logout();assert.equal(signouts,1);assert.deepEqual(eventos,['suspender-fila','push-local','sair']);assert.equal(ops.length,1);
  c.auth.currentUser={uid:'demo-a'};trocar=true;await c.logout();assert.equal(signouts,1);assert.equal(c.auth.currentUser.uid,'demo-b');
});
test('perfil/vínculo tardios da sessão anterior não atualizam a nova sessão',()=>{
  let observar;const snaps=[],resultados=[];
  const c={executarAutenticacao:fn=>fn(),reautenticarGoogle:async()=>{throw Error("Google não esperado");},googleOcupado:()=>false,limparSelecaoGoogle:async()=>{},estadoPerfil:({perfil,vinculo})=>perfil?.ativo===false||vinculo&&!perfil?"bloqueado":perfil?"ativo":"sem-perfil",window:{dispatchEvent:()=>{}},Event,auth:{currentUser:{uid:'a'}},onAuthStateChanged:(_a,f)=>{observar=f;return()=>{};},onSnapshot:(_d,_options,ok)=>{snaps.push(ok);return()=>{};},doc:(...a)=>a,db:{},definirGrupoAtual:()=>{},criarCadastroTitular:()=>({}),firebaseConfig:{projectId:'demo-ap1303'},console};vm.createContext(c);vm.runInContext(fonte('src/services/auth.js'),c);
  const parar=c.observeAuth(u=>resultados.push(u));observar({uid:'a'});snaps[0]({exists:()=>true,data:()=>({ativo:true,grupoId:'g-a'})});const velho=snaps[1];
  c.auth.currentUser={uid:'b'};observar({uid:'b'});const antes=resultados.length;velho({exists:()=>true,data:()=>({ativo:true,role:'admin'})});assert.equal(resultados.length,antes);parar();
});
test('reconciliação reenvia original, preserva recibo e não lê a próxima conta após troca',async()=>{
 const payload={operacaoId:'original',uid:'a',contexto:{tipo:'grupo',id:'g'},modalidade:'online',amostra:{latitude:0,longitude:0,instanteMs:123}};
 const ops=[{payload,status:'incerta',tentativas:1}],aplicados=[];let enviado;
 const c={executarAutenticacao:fn=>fn(),reautenticarGoogle:async()=>{throw Error("Google não esperado");},googleOcupado:()=>false,limparSelecaoGoogle:async()=>{},estadoPerfil:({perfil,vinculo})=>perfil?.ativo===false||vinculo&&!perfil?"bloqueado":perfil?"ativo":"sem-perfil",listarTentativasTitular:()=>[],reconciliarTerminaisConta:async()=>{},auth:{currentUser:{uid:'a'}},functions:{},obterGrupoAtual:()=> 'g',escopoPonto:()=> 'escopo-a',window:{dispatchEvent:()=>{}},Event,crypto:require('node:crypto'),filaPonto:{listarConta:async uid=>{assert.equal(uid,'a');return ops;},assumirReconciliacao:async()=>ops[0],concluir:async(...args)=>aplicados.push(args)},httpsCallable:()=>async p=>{enviado=p;c.auth.currentUser={uid:'b'};return{data:{operacaoId:'original',status:'confirmado'}};},criarRecuperacaoSenha:()=>{},sendPasswordResetEmail:()=>{},resumirPendencias:()=>({})};
 vm.createContext(c);vm.runInContext(fonte('src/services/conta.js'),c);await assert.rejects(c.reconciliarConta(),/sessão mudou/);assert.strictEqual(enviado,payload);assert.equal(aplicados[0][0],'escopo-a');assert.equal(aplicados[0][3].status,'confirmado');assert.equal(c.auth.currentUser.uid,'b');
});
test('armazenamento do recibo indisponível não impede signOut nem apaga outra conta',async()=>{
 let saidas=0,reloads=0;const c={executarAutenticacao:fn=>fn(),reautenticarGoogle:async()=>{throw Error("Google não esperado");},googleOcupado:()=>false,limparSelecaoGoogle:async()=>{},estadoPerfil:({perfil,vinculo})=>perfil?.ativo===false||vinculo&&!perfil?"bloqueado":perfil?"ativo":"sem-perfil",listarTentativasTitular:()=>[],reconciliarTerminaisConta:async()=>{},auth:{currentUser:{uid:'a'}},functions:{},firebaseConfig:{projectId:'demo-ap1303'},filaPonto:{limparConta:async u=>assert.equal(u,'a')},localStorage:{removeItem:()=>{}},sessionStorage:{setItem:()=>{throw Error('indisponivel');},getItem:()=>null},window:{dispatchEvent:()=>{},location:{replace:()=>reloads++}},Event,suspenderPushLocal:async d=>assert.equal(d.remoto,false),signOut:async()=>{saidas++;c.auth.currentUser=null;},criarRecuperacaoSenha:()=>{},sendPasswordResetEmail:()=>{}};
 vm.createContext(c);vm.runInContext(fonte('src/services/conta.js'),c);await c.limparContaLocal('a',{protocolo:'a'});assert.equal(saidas,1);assert.equal(reloads,0);assert.equal(c.lerReciboExclusao().status,'concluida');assert.equal(c.lerReciboExclusao().reciboTemporario,true);
});
test('status concluído da conta anterior não limpa nem encerra a conta recém-conectada',async()=>{
 let resolver,limpezas=0,saidas=0;const c={executarAutenticacao:fn=>fn(),reautenticarGoogle:async()=>{throw Error("Google não esperado");},googleOcupado:()=>false,limparSelecaoGoogle:async()=>{},estadoPerfil:({perfil,vinculo})=>perfil?.ativo===false||vinculo&&!perfil?"bloqueado":perfil?"ativo":"sem-perfil",listarTentativasTitular:()=>[],reconciliarTerminaisConta:async()=>{},auth:{currentUser:{uid:'a'}},functions:{},obterGrupoAtual:()=>null,filaPonto:{listarConta:async()=>[],limparConta:async()=>limpezas++},resumirPendencias:()=>({}),httpsCallable:()=>()=>new Promise(r=>resolver=r),criarRecuperacaoSenha:()=>{},sendPasswordResetEmail:()=>{},signOut:async()=>saidas++};
 vm.createContext(c);vm.runInContext(fonte('src/services/conta.js'),c);const pedido=c.atualizarContaAtual();c.auth.currentUser={uid:'b'};resolver({data:{solicitacao:{protocolo:'a',status:'concluida'}}});await assert.rejects(pedido,/sessão mudou/);assert.equal(limpezas,0);assert.equal(saidas,0);assert.equal(c.auth.currentUser.uid,'b');
});
