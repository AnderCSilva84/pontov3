import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const mode=process.argv[2];assert.ok(['before','after'].includes(mode));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-address=127.0.0.1','--remote-debugging-port=9342',`--user-data-dir=${process.cwd()}/tmp/chrome-ds21-publico`,'about:blank'],{stdio:'ignore',windowsHide:true});
let ws;
try{
 let tab;for(let i=0;i<80;i++){try{tab=(await(await fetch('http://127.0.0.1:9342/json')).json()).find(t=>t.type==='page');if(tab)break;}catch{}await new Promise(r=>setTimeout(r,150));}assert.ok(tab);
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map();
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});ws.addEventListener('message',e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 await send('Page.enable');await send('Page.navigate',{url:'https://ponto.acstech.dev.br/'});
 await ev(`new Promise((resolve,reject)=>{const end=Date.now()+30000;const tick=()=>{if(document.querySelector('input[type="password"]'))return resolve(true);if(Date.now()>end)return reject(Error('Entrada pública não montou'));setTimeout(tick,150)};tick()})`);
 await ev(`Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Worker indisponível')),30000))])`);
 const marker='home-premium-azul-oficial';
 if(mode==='before')await ev(`localStorage.setItem('ds21-qa-marcador',${JSON.stringify(marker)})`);
 else{
  const m=JSON.parse(await fs.readFile('output/ds21-publicacao/manifesto.json','utf8'));const expected='ap1303-shell-'+m.shell;
  await ev(`(async()=>{const reg=await navigator.serviceWorker.getRegistration('/');await reg.update();await new Promise((resolve,reject)=>{const end=Date.now()+30000;const tick=async()=>{if((await caches.keys()).includes(${JSON.stringify(expected)}))return resolve(true);if(Date.now()>end)return reject(Error('Cache atualizado não encontrado'));setTimeout(tick,200)};tick()})})()`);
  assert.equal(await ev(`localStorage.getItem('ds21-qa-marcador')`),marker);
 }
 const result=await ev(`(async()=>({url:location.href,loginVisible:!!document.querySelector('input[type="password"]'),worker:(await navigator.serviceWorker.getRegistration('/'))?.active?.scriptURL,shellCaches:(await caches.keys()).filter(k=>k.startsWith('ap1303-shell-')),localMarker:localStorage.getItem('ds21-qa-marcador')}))()`);
 if(mode==='after')await ev(`localStorage.removeItem('ds21-qa-marcador')`);
 await fs.writeFile('output/ds21-publicacao/browser-'+mode+'.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{ws?.close();chrome.kill();}
