// Ensaio automatizado real de SW/IndexedDB/Auth/Functions, exclusivamente em localhost/demo-ap1303.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {createServer as httpServer} from 'node:http';
import {spawn,execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {build as viteBuild} from 'vite';
import {build as esbuild} from 'esbuild';
import {runInNewContext} from 'node:vm';

const require=createRequire(import.meta.url),admin=require('../functions/node_modules/firebase-admin');
const root=process.cwd(),anterior=resolve('tmp/pwa06-anterior'),out=resolve('output/pwa06'),origem='http://127.0.0.1:5396';
assert.equal(execFileSync('git',['diff','9b1268a','--','src','public','vite.config.js'],{encoding:'utf8'}).trim(),'','Cliente aprovado congelado');
const hub=await fetch('http://127.0.0.1:4412/emulators').then(r=>r.json());
for(const [nome,port]of [['auth',9098],['firestore',8877],['functions',5007]])assert.equal(hub[nome]?.port,port);
process.env.GCLOUD_PROJECT='demo-ap1303';process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:8877';process.env.FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9098';
const tag=crypto.randomUUID().slice(0,8),uid='pwa06_'+tag,grupo='pwa06_'+tag,email=tag+'@example.test',senha='Pwa06-Ficticio-2026!';
const app=admin.initializeApp({projectId:'demo-ap1303'},uid),db=app.firestore();
await app.auth().createUser({uid,email,password:senha});
await db.doc('grupos/'+grupo).create({nome:'PWA06 fictício',ativo:true,titularUid:'titular-ficticio',assinaturasAtivas:false,fixturePwa06:true});
await db.doc('vinculosUsuarios/'+uid).create({grupoId:grupo,ativo:true});
await db.doc(`grupos/${grupo}/users/${uid}`).create({nome:'PWA06 Fictício',role:'funcionario',ativo:true,funcionarioId:uid,permissions:{accessPonto:true}});
await db.doc(`grupos/${grupo}/funcionarios/${uid}`).create({nome:'PWA06 Fictício',ativo:true,locaisPermitidos:[],cargaSegSexMin:480,cargaSabadoMin:0});
await fs.mkdir(out,{recursive:true});
const pastas={anterior:resolve(out,'anterior-local'),ds2:resolve(out,'ds2-local')},helpers={};
for(const [fase,source]of [['anterior',anterior],['ds2',root]]){
 console.log('Build isolado: '+fase);
 await viteBuild({root:source,configFile:resolve(source,'vite.config.js'),mode:'compras-test',build:{outDir:pastas[fase],emptyOutDir:true}});
 const caminho=p=>JSON.stringify(resolve(source,p).replaceAll('\\','/'));
 const helper=`import {auth,functions,ambiente} from ${caminho('src/services/firebase.js')};
 import {signInWithEmailAndPassword} from 'firebase/auth';import {httpsCallable} from 'firebase/functions';
 import {filaPonto,escopoPonto} from ${caminho('src/services/pontoFila.js')};
 import {criarSincronizadorPonto} from ${caminho('src/services/pontoSincronizacao.js')};
 const contexto={tipo:'grupo',id:${JSON.stringify(grupo)}},uid=${JSON.stringify(uid)};
 export async function sessao(){await auth.authStateReady();return {uid:auth.currentUser?.uid||null,projectId:ambiente.config.projectId,emuladores:ambiente.emuladores};}
 export async function login(email,senha){return (await signInWithEmailAndPassword(auth,email,senha)).user.uid;}
 export async function capturar(){for(let i=0;i<2;i++){const ms=Date.now()-i*86400000,jornadaData=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Fortaleza'}).format(new Date(ms));await filaPonto.inserir({versao:1,operacaoId:crypto.randomUUID(),uid,contexto,funcionarioId:uid,tipo:'ENTRADA',modalidade:'offline_pendente',jornadaData,capturadoEmMs:ms,fuso:'America/Fortaleza',offsetMin:180,amostra:{latitude:0,longitude:0,precisaoMetros:10,instanteMs:ms}});}return ler();}
 export async function ler(){return filaPonto.listar(escopoPonto(uid,contexto));}
 export async function sincronizar(){const sync=criarSincronizadorPonto({fila:filaPonto,sessaoAtual:()=>({uid:auth.currentUser?.uid,contexto}),enviar:p=>httpsCallable(functions,'registrarOperacaoPonto',{timeout:25000})(p).then(r=>r.data)});return sync({uid,contexto});}
 export async function repetir(payload){return (await httpsCallable(functions,'registrarOperacaoPonto')(payload)).data;}`;
 const bundle=await esbuild({stdin:{contents:helper,resolveDir:root,sourcefile:'pwa06-helper.js'},bundle:true,write:false,format:'iife',globalName:'PWA06',platform:'browser',define:{'import.meta.env':JSON.stringify({MODE:'compras-test',PROD:true,VITE_AP1303_DESTINO:'emuladores',VITE_AP1303_EDICAO:'completa'})}});
 helpers[fase]=bundle.outputFiles[0].text;
}
const shells={};for(const fase of Object.keys(pastas)){const self={};runInNewContext(readFileSync(resolve(pastas[fase],'app-shell-manifest.js'),'utf8'),{self});shells[fase]=self.AP1303_SHELL;}
assert.notEqual(shells.anterior.versao,shells.ds2.versao);
let fase='anterior';const requests=[];
const servidor=httpServer(async(req,res)=>{try{const path=decodeURIComponent(new URL(req.url,origem).pathname);let file=resolve(pastas[fase],'.'+path);assert.ok(file.startsWith(pastas[fase]));let bytes;try{bytes=await fs.readFile(file);}catch{file=resolve(pastas[fase],'index.html');bytes=await fs.readFile(file);}res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png'}[extname(file)]||'application/octet-stream'));requests.push({fase,path});res.end(bytes);}catch{res.writeHead(500).end();}});
await new Promise(r=>servidor.listen(5396,'127.0.0.1',r));
let chrome,ws,id=0;const pending=new Map(),evidencias={anterior:'45e840a',candidata:'9b1268a',origem,projeto:'demo-ap1303',tipo:'automatizado Chrome headless; nenhum aparelho físico',shells:{anterior:shells.anterior.versao,ds2:shells.ds2.versao},checks:[]};
const perfil=resolve('tmp/chrome-pwa06-'+tag);
async function iniciar(){
 chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-address=127.0.0.1','--remote-debugging-port=9336',`--user-data-dir=${perfil}`,'about:blank'],{stdio:'ignore',windowsHide:true});
 let tab;for(let n=0;n<80;n++){try{tab=(await(await fetch('http://127.0.0.1:9336/json')).json()).find(t=>t.type==='page');if(tab)break;}catch{}await new Promise(r=>setTimeout(r,150));}assert.ok(tab);
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}});
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
 await send('Network.setBlockedURLs',{urls:['https://*.googleapis.com/*','https://*.gstatic.com/*','https://*.acstech.dev.br/*','https://*.netlify.app/*']});
}
const send=(method,params={})=>new Promise((resolve,reject)=>{const numero=++id,timer=setTimeout(()=>{pending.delete(numero);reject(Error('Timeout '+method));},60000);pending.set(numero,{resolve,reject,timer});ws.send(JSON.stringify({id:numero,method,params}));});
const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const wait=expression=>ev(`new Promise((resolve,reject)=>{const fim=Date.now()+45000;async function tick(){try{if(await (${expression}))return resolve(true);}catch{}if(Date.now()>fim)return reject(Error('Condição não atingida: '+${JSON.stringify(expression)}));setTimeout(tick,150);}tick();})`);
const rede=offline=>send('Network.emulateNetworkConditions',{offline,latency:0,downloadThroughput:-1,uploadThroughput:-1});
async function fechar(){if(!ws)return;const closed=new Promise(r=>ws.addEventListener('close',r,{once:true}));ws.send(JSON.stringify({id:++id,method:'Browser.close'}));await Promise.race([closed,new Promise(r=>setTimeout(r,5000))]);ws.close();chrome.kill();ws=null;await new Promise(r=>setTimeout(r,1000));}
try{
 await iniciar();await send('Page.navigate',{url:origem+'/conta'});await wait(`document.getElementById('root')?.children.length>0`);
 await ev(helpers.anterior);assert.equal(await ev(`PWA06.login(${JSON.stringify(email)},${JSON.stringify(senha)})`),uid);
 await wait(`document.body.textContent.includes('PWA06 Fictício')`);
 await wait(`navigator.serviceWorker.controller!==null`);
 await wait(`caches.has('ap1303-shell-${shells.anterior.versao}')`);
 await ev(`localStorage.setItem('pwa06-sentinela','preservar');new Promise((resolve,reject)=>{const r=indexedDB.open('pwa06-sentinela',1);r.onupgradeneeded=()=>r.result.createObjectStore('dados');r.onsuccess=()=>{const tx=r.result.transaction('dados','readwrite');tx.objectStore('dados').put('preservar','marca');tx.oncomplete=()=>{r.result.close();resolve(true)};};r.onerror=reject;})`);
 await rede(true);const antes=await ev(`PWA06.capturar()`);assert.equal(antes.length,2);assert.ok(antes.every(o=>o.status==='pendente'));
 evidencias.checks.push('Duas capturas offline reais em IndexedDB da versão anterior, sem transmissão');
 await ev(`window.__pwa06ControllerChanges=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.__pwa06ControllerChanges++)`);
 fase='ds2';await rede(false);await ev(`navigator.serviceWorker.getRegistration('/').then(r=>r.update()).then(()=>true)`);
 await wait(`window.__pwa06ControllerChanges>0`);await wait(`caches.has('ap1303-shell-${shells.ds2.versao}')`);
 evidencias.controllerChanges=await ev(`window.__pwa06ControllerChanges`);
 await send('Page.reload',{ignoreCache:true});await wait(`document.body.textContent.includes('PWA06 Fictício')`);await ev(helpers.ds2);
 assert.deepEqual((await ev(`PWA06.ler()`)).map(o=>o.payload),antes.map(o=>o.payload));
 assert.equal((await ev(`PWA06.sessao()`)).uid,uid);assert.equal(await ev(`localStorage.getItem('pwa06-sentinela')`),'preservar');
 const cache=await ev(`caches.open('ap1303-shell-${shells.ds2.versao}').then(async c=>(await c.keys()).map(r=>new URL(r.url).pathname))`);
 for(const asset of shells.ds2.assets)assert.ok(cache.includes(asset),asset);
 assert.ok(requests.some(r=>r.fase==='ds2'&&/assets\/App-/.test(r.path)));
 evidencias.checks.push('Worker trocado por controllerchange; novo shell completo em cache e novos assets carregados; sessão e payloads íntegros');
 await fechar();await iniciar();await rede(true);await send('Page.navigate',{url:origem+'/conta'});await wait(`document.getElementById('root')?.children.length>0`);await ev(helpers.ds2);
 assert.equal((await ev(`PWA06.sessao()`)).uid,uid);assert.deepEqual((await ev(`PWA06.ler()`)).map(o=>o.payload),antes.map(o=>o.payload));
 const sentinela=await ev(`new Promise((resolve,reject)=>{const r=indexedDB.open('pwa06-sentinela',1);r.onsuccess=()=>{const q=r.result.transaction('dados').objectStore('dados').get('marca');q.onsuccess=()=>{r.result.close();resolve(q.result)};q.onerror=reject;};r.onerror=reject;})`);assert.equal(sentinela,'preservar');
 evidencias.reaberturaOffline={shell:true,authUidPreservado:true,payloadsPreservados:2,sentinelaIndexedDB:true,perfilNaInterface:await ev(`document.body.textContent.includes('PWA06 Fictício')`)};
 evidencias.checks.push('Chrome fechado/reaberto com o mesmo perfil e rede offline: shell, Auth e IndexedDB preservados, sem limpar dados');
 await rede(false);await send('Page.reload',{ignoreCache:true});await wait(`document.body.textContent.includes('PWA06 Fictício')`);await ev(helpers.ds2);
 assert.equal((await ev(`PWA06.ler()`)).length,2);
 await send('Page.navigate',{url:origem+'/ponto'});await wait(`document.body.textContent.includes('PWA06 Fictício')`);await ev(helpers.ds2);
 await wait(`PWA06.ler().then(ops=>ops.length===2&&ops.every(o=>o.status==='recebida'))`);
 const depois=await ev(`PWA06.ler()`);assert.deepEqual(depois.map(o=>o.payload),antes.map(o=>o.payload));
 const replay=await ev(`PWA06.repetir(${JSON.stringify(antes[0].payload)})`);assert.deepEqual(replay,depois[0].resultado);
 const segunda=await ev(`PWA06.sincronizar()`);assert.equal(segunda,0);
 const recibos=await db.collection(`grupos/${grupo}/pontoOperacoes`).get(),pendencias=await db.collection(`grupos/${grupo}/pontoPendencias`).get(),registros=await db.collection(`grupos/${grupo}/registros`).get();
 assert.equal(recibos.size,2);assert.equal(pendencias.size,2);assert.equal(registros.size,0);
 evidencias.sincronizacao={operacoes:2,status:'recebida/aguardando análise',recibos:recibos.size,pendencias:pendencias.size,marcacoes:registros.size,replayMesmoResultado:true,segundaSincronizacao:segunda};
 evidencias.checks.push('Aplicativo retomou a fila pela callable real emulada; replay idempotente e segunda sincronização sem duplicidade');
 // Retorno de código anterior na mesma origem, também sem limpar o perfil.
 fase='anterior';await ev(`window.__pwa06ControllerChanges=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.__pwa06ControllerChanges++)`);await ev(`navigator.serviceWorker.getRegistration('/').then(r=>r.update()).then(()=>true)`);await wait(`window.__pwa06ControllerChanges>0`);
 await send('Page.navigate',{url:origem+'/conta'});await wait(`document.body.textContent.includes('PWA06 Fictício')`);await ev(helpers.anterior);
 assert.equal((await ev(`PWA06.sessao()`)).uid,uid);assert.deepEqual((await ev(`PWA06.ler()`)).map(o=>o.payload),antes.map(o=>o.payload));
 evidencias.checks.push('Retorno ao build anterior atualiza worker, mantém sessão e histórico local de operações');
 evidencias.aprovado=true;console.log(JSON.stringify(evidencias,null,2));
}catch(e){evidencias.aprovado=false;evidencias.erro=e.message;throw e;}finally{
 await fs.writeFile(resolve(out,'atualizacao-offline.json'),JSON.stringify(evidencias,null,2));
 await fechar();await new Promise(r=>servidor.close(r));await app.delete();
}
