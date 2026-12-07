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
 const report=[];
 for(const width of [360,390,430,768,1024,1366,1920]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:width<768?844:1000,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:'http://127.0.0.1:5211/docs/design-system/home-preview.html'});await wait();await ev('document.fonts.ready');await ev(`Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))`);
  const result=await ev(`(()=>{const visible=e=>e.getClientRects().length>0;const cards=[...document.querySelectorAll('.home-module')];const nav=[...document.querySelectorAll('.bottom-nav .nav-item')].filter(visible);const logo=document.querySelector('.home-brand img'),title=document.querySelector('.home-greeting h1'),brand=logo.getBoundingClientRect();return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,columns:getComputedStyle(document.querySelector('.home-modules')).gridTemplateColumns.split(' ').length,cards:cards.map(e=>e.textContent),nav:nav.map(e=>e.textContent),touch:cards.concat(nav).every(e=>e.getBoundingClientRect().height>=44),logo:logo.naturalWidth>0,logoWidth:brand.width,logoHeight:brand.height,font:getComputedStyle(title).fontFamily,fontStyle:getComputedStyle(title).fontStyle,titleColor:getComputedStyle(title).color,background:getComputedStyle(document.querySelector('.home-premium')).backgroundColor,header:getComputedStyle(document.querySelector('.home-header')).backgroundColor,cardWidth:cards[0].getBoundingClientRect().width,cardTextFits:cards.every(e=>{const s=e.lastElementChild;return s.scrollWidth<=s.clientWidth}),duplicateBrand:document.querySelector('.home-brand').textContent.trim()}})()`);
  assert.equal(result.overflow,false);assert.equal(result.touch,true);assert.equal(result.logo,true);assert.equal(result.titleColor,'rgb(255, 255, 255)');assert.equal(result.fontStyle,'normal');assert.ok(result.font.startsWith('system-ui'));assert.equal(result.duplicateBrand,'');assert.equal(result.background,'rgb(247, 249, 252)');assert.equal(result.cardTextFits,true);assert.equal(result.logoWidth,width>=1024?112:width>=768?96:80);assert.equal(result.logoHeight,result.logoWidth);if(width<768){assert.equal(result.columns,2);assert.deepEqual(result.nav,['Início','Ponto','Tarefas','Mais']);}
  assert.deepEqual(result.cards,['Ponto','Tarefas','Gestão','Compras','Alimentação','Lembretes','Cuidados']);report.push(result);
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(`output/ds21/home-${width}.png`,Buffer.from(shot.data,'base64'));
 }
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:780,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:'http://127.0.0.1:5211/docs/design-system/home-preview.html?perfil=funcionario&restrito=1'});await wait();
 const restricted=await ev(`[...document.querySelectorAll('.home-module')].map(e=>e.textContent)`);assert.ok(!restricted.includes('Gestão'));assert.ok(!restricted.includes('Compras'));
 await ev(`document.querySelector('[aria-label="Abrir menu"]').click()`);assert.equal(await ev(`!!document.querySelector('#home-menu')`),true);
 await ev(`document.querySelector('#home-menu button').click()`);assert.match(await ev(`document.querySelector('dialog').textContent`),/\/conta/);
 assert.deepEqual(errors,[]);await fs.writeFile('output/ds21/responsividade.json',JSON.stringify({report,restricted,errors},null,2));
 console.log('7 larguras aprovadas: grade, tipografia DS2, marca, contraste, superfícies, alvos de toque, menu e permissões.');
}finally{ws?.close();chrome.kill();}
