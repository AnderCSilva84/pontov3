// Teste de frontend em Chrome headless isolado. Fixtures existentes; sem login ou dados remotos.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
import {gestaoFixturePlugin} from '../docs/design-system/gestao-preview.config.mjs';
import {comprasFixturePlugin} from '../docs/design-system/compras-preview.config.mjs';
import {lembretesFixturePlugin} from '../docs/design-system/lembretes-preview.config.mjs';
import {alimentacaoFixturePlugin} from '../docs/design-system/alimentacao-preview.config.mjs';

const widths=[320,360,390,430,768,1024,1440],resultados=[],erros=[];
const edicao=process.env.DS2_EDICAO||'completa';
assert.ok(['completa','android-sem-cuidados'].includes(edicao));
await fs.mkdir('output/pwa04',{recursive:true});
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-address=127.0.0.1','--remote-debugging-port=9334',`--user-data-dir=${process.cwd()}/tmp/chrome-pwa04`,'about:blank'],{stdio:'ignore',windowsHide:true});
let ws,server;
try{
 let tab;
 for(let i=0;i<80;i++){try{tab=(await(await fetch('http://127.0.0.1:9334/json')).json()).find(t=>t.type==='page');if(tab)break;}catch{}await new Promise(r=>setTimeout(r,150));}
 assert.ok(tab,'Chrome de teste indisponível');
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
 let id=0;const pending=new Map();
 const send=(method,params={})=>new Promise((resolve,reject)=>{const numero=++id;const timeout=setTimeout(()=>{pending.delete(numero);reject(Error('Timeout CDP: '+method));},60000);pending.set(numero,{resolve:r=>{clearTimeout(timeout);resolve(r);},reject});ws.send(JSON.stringify({id:numero,method,params}));});
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}if(m.method==='Runtime.exceptionThrown')erros.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const wait=expression=>ev(`new Promise((resolve,reject)=>{const fim=Date.now()+45000;const conferir=()=>{if(${expression})return resolve(true);if(Date.now()>fim)return reject(Error('Fixture não montou: '+location.href));setTimeout(conferir,80)};conferir()})`);
 await send('Page.enable');await send('Runtime.enable');
 const scenarios=[['gestao',gestaoFixturePlugin,'.gestao-piloto'],['compras',comprasFixturePlugin,'.compras-lista-cartao'],['lembretes',lembretesFixturePlugin,'.lembretes-cadastros-grade'],['alimentacao',alimentacaoFixturePlugin,'.alimentacao-cabecalho'],['refinamentos',gestaoFixturePlugin,'.aviso-linha']];
 for(const [nome,fixture,seletor]of scenarios.filter(([nome])=>edicao==='completa'||nome==='refinamentos')){
  server=await createServer({configFile:false,cacheDir:`output/.vite-pwa04-${nome}-${edicao}`,plugins:[fixture(),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify(edicao)},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},server:{host:'127.0.0.1',port:5394,strictPort:true,hmr:false}});
  await server.listen();
  for(const width of widths){
   await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
   await send('Page.navigate',{url:`http://127.0.0.1:5394/docs/design-system/${nome}-preview.html?estado=conteudo&w=${width}`});
   await wait(`document.querySelector(${JSON.stringify(seletor)})`);
   await ev(`document.querySelectorAll('details').forEach(d=>{if(d.textContent.includes('Gerenciar lembretes cadastrados'))d.open=true})`);
   const medida=await ev(`(()=>{const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';const nav=[...document.querySelectorAll('.bottom-nav .nav-item')].filter(visible);return {overflow:document.documentElement.scrollWidth>innerWidth,largura:innerWidth,nav:nav.map(e=>e.querySelector('.nav-label')?.textContent),menusInteiros:nav.every(e=>{const s=getComputedStyle(e.querySelector('.nav-label'));return s.overflowWrap==='normal'&&s.wordBreak==='normal'}),toques:nav.every(e=>e.getBoundingClientRect().height>=44),botoes:[...document.querySelectorAll('.page-shell .btn')].filter(visible).map(e=>({texto:e.textContent.trim().slice(0,60),largura:Math.round(e.getBoundingClientRect().width),altura:e.getBoundingClientRect().height})),etiquetas:[...document.querySelectorAll('.compras-lista-metadados .compras-etiqueta')].filter(visible).map(e=>e.getBoundingClientRect().height)}})()`);
   resultados.push({tela:nome,width,...medida});
   assert.equal(medida.overflow,false,`${nome}/${width}: overflow`);
   assert.equal(medida.menusInteiros,true,`${nome}/${width}: palavras no menu`);
   assert.equal(medida.toques,true,`${nome}/${width}: alvo de toque`);
   assert.ok(medida.botoes.every(b=>b.altura>=44),`${nome}/${width}: botão menor que 44px`);
   if(nome==='compras'){
    assert.equal(await ev(`[...document.querySelectorAll('.compras-lista-simbolo')].every(e=>e.getBoundingClientRect().width<=32.1)`),true,'ícone da lista compacto');
    assert.ok(new Set(medida.etiquetas.map(Math.round)).size<=1,'altura consistente das etiquetas');
   }
   if(width<768)assert.ok(medida.nav.length<=5,`${nome}/${width}: barra superlotada`);
   if([320,390,1440].includes(width)){const png=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(`output/pwa04/${nome}-${width}.png`,Buffer.from(png.data,'base64'));}
   if(width===390&&['compras','lembretes'].includes(nome)){
    await ev(`document.querySelector(${JSON.stringify(seletor)}).scrollIntoView({block:'start'})`);
    const png=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(`output/pwa04/${nome}-cards.png`,Buffer.from(png.data,'base64'));
   }
  }
  if(nome==='refinamentos'){
   await send('Emulation.setDeviceMetricsOverride',{width:320,height:1000,deviceScaleFactor:1,mobile:false});
   await send('Page.navigate',{url:'http://127.0.0.1:5394/docs/design-system/refinamentos-preview.html'});await wait(`document.querySelector('.nav-mais')`);
   assert.match(await ev(`document.querySelector('.nav-mais').getAttribute('aria-label')`),/Alimentação/);
   await ev(`document.querySelector('.nav-mais').click()`);await wait(`document.querySelector('.nav-more-panel')`);
   assert.deepEqual(await ev(`[...document.querySelectorAll('.nav-more-itens .nav-label')].map(e=>e.textContent)`),edicao==='completa'?['Cuidados','Alimentação','Gestão']:['Alimentação','Gestão']);
   await wait(`document.activeElement===document.querySelector('.nav-more-itens button')`);
   await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
   await wait(`!document.querySelector('.nav-more-panel')`);
   assert.equal(await ev(`document.activeElement===document.querySelector('.nav-mais')`),true,'Escape devolve foco');
   await ev(`document.querySelector('.nav-mais').click()`);await wait(`document.querySelector('.nav-more-panel')`);
   await ev(`document.querySelector('.nav-more-itens button').click()`);await wait(`!document.querySelector('.nav-more-panel')`);
   assert.ok((await ev(`document.querySelector('[role=status]').textContent`)).includes(edicao==='completa'?'/lembretes':'/alimentacao'));
   for(const perfil of ['funcionario','consulta']){
    await send('Page.navigate',{url:`http://127.0.0.1:5394/docs/design-system/refinamentos-preview.html?perfil=${perfil}&compras=nao`});await wait(`document.querySelector('.nav-mais')`);
    assert.equal(await ev(`!![...document.querySelectorAll('.nav-compact .nav-label')].find(e=>e.textContent==='Compras')`),false,'permissão Compras');
    await ev(`document.querySelector('.nav-mais').click()`);await wait(`document.querySelector('.nav-more-panel')`);
    if(perfil==='funcionario')assert.equal(await ev(`document.querySelector('.nav-more-itens').textContent.includes('Gestão')`),false,'funcionário sem Gestão');
   }
   resultados.push({navegacao:'Mais: ativo, abertura, foco, Escape, seleção, fechamento e perfis aprovados'});
  }
  await server.close();server=null;
 }
 assert.deepEqual(erros,[],'Erros JavaScript nas fixtures');
 console.log(`${resultados.length-1} layouts aprovados nas sete larguras; navegação e perfis aprovados.`);
}finally{
 await fs.writeFile('output/pwa04/layouts.json',JSON.stringify({resultados,erros},null,2));
 if(server)await server.close();
 if(ws){try{ws.send(JSON.stringify({id:999999,method:'Browser.close'}));}catch{}ws.close();}
 chrome.kill();
}
