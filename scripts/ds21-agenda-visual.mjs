import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
await fs.mkdir('output/ds21',{recursive:true});
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-address=127.0.0.1','--remote-debugging-port=9341',`--user-data-dir=${process.cwd()}/tmp/chrome-ds21`,'about:blank'],{stdio:'ignore',windowsHide:true});
let ws;
try{
 let tab;for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9341/json')).json()).find(t=>t.type==='page');if(tab)break;}catch{}await new Promise(r=>setTimeout(r,150));}
 assert.ok(tab,'Chrome indisponível');ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
 let id=0;const pending=new Map(),errors=[];
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 await send('Page.enable');await send('Runtime.enable');
 const wait=()=>ev(`new Promise((resolve,reject)=>{const end=Date.now()+20000;const tick=()=>{if(document.querySelector('.home-module'))return resolve(true);if(Date.now()>end)return reject(Error('Home não montou'));setTimeout(tick,100)};tick()})`);

 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:'http://127.0.0.1:5210/docs/design-system/tarefas-preview.html'});
 await ev(`new Promise((resolve,reject)=>{const end=Date.now()+25000;const tick=()=>{if(document.querySelector('.tarefas-indicador-acao'))return resolve(true);if(Date.now()>end)return reject(Error('Agenda não montou'));setTimeout(tick,100)};tick()})`);
 const count=()=>ev('document.querySelectorAll(".agenda-tarefa").length');
 assert.equal(await count(),3);
 await ev('document.querySelectorAll(".tarefas-indicador-acao")[1].click()');assert.equal(await count(),2);
 await ev('document.querySelectorAll(".tarefas-indicador-acao")[2].click()');assert.equal(await count(),1);
 await ev('document.querySelectorAll(".tarefas-indicador-acao")[0].click()');assert.equal(await count(),3);
 const timeline=await ev('[...document.querySelectorAll(".tarefas-timeline li time")].map(e=>e.textContent)');assert.deepEqual(timeline,['09:00','10:30','14:00']);
 assert.equal(await ev('document.documentElement.scrollWidth>innerWidth'),false);
 await send('Emulation.setDeviceMetricsOverride',{width:1366,height:1000,deviceScaleFactor:1,mobile:false});
 assert.equal(await ev('getComputedStyle(document.querySelector(".bottom-nav")).backgroundColor'),'rgb(8, 39, 131)');
 assert.deepEqual(errors,[]);
 await fs.writeFile('output/ds21/agenda-validacao.json',JSON.stringify({filtros:{total:3,pendentes:2,concluidas:1},timeline,azul:'#082783',errors},null,2));
 console.log('Filtros clicáveis, horários de hoje, mobile sem overflow e azul lateral aprovados.');
}finally{ws?.close();chrome.kill();}
