import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { spawn } from 'node:child_process';
const origem = 'http://127.0.0.1:5313', pagina = origem + '/docs/comercial/com03-preview.html';
await fs.mkdir('output/com03', { recursive: true });
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--disable-gpu','--disable-background-networking','--no-first-run','--remote-debugging-address=127.0.0.1','--remote-debugging-port=9343',`--user-data-dir=${process.cwd()}/tmp/chrome-com03-${Date.now()}`,'about:blank'], { stdio:'ignore', windowsHide:true });
let ws; const erros = [], externos = [], posts = [], medidas = [];
try {
  let tab;
  for (let i=0;i<70;i++) { try { tab=(await(await fetch('http://127.0.0.1:9343/json')).json()).find(t=>t.type==='page'); if(tab)break; } catch {} await new Promise(r=>setTimeout(r,150)); }
  assert.ok(tab,'Chrome de teste indisponível');
  ws=new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let id=0; const pendentes=new Map();
  const enviar=(method,params={})=>new Promise((resolve,reject)=>{const numero=++id,timer=setTimeout(()=>{pendentes.delete(numero);reject(Error('Timeout CDP: '+method));},30000);pendentes.set(numero,{resolve:v=>{clearTimeout(timer);resolve(v);},reject});ws.send(JSON.stringify({id:numero,method,params}));});
  ws.addEventListener('message',evento=>{
    const m=JSON.parse(evento.data),p=pendentes.get(m.id); if(p){pendentes.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}
    if(m.method==='Runtime.exceptionThrown')erros.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
    if(m.method==='Network.requestWillBeSent'&&m.params.request.method==='POST'&&m.params.request.url.includes('/__com03/api/checkout')) posts.push(m.params.request.postData);
    if(m.method==='Fetch.requestPaused'){
      const url=m.params.request.url;
      if(url.startsWith(origem+'/')||url.startsWith('data:')) enviar('Fetch.continueRequest',{requestId:m.params.requestId}).catch(()=>{});
      else { externos.push(url);enviar('Fetch.failRequest',{requestId:m.params.requestId,errorReason:'BlockedByClient'}).catch(()=>{}); }
    }
  });
  const ev=async expression=>{let r;try{r=await enviar('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});}catch(e){if(expression.includes('.click()')&&e.message.includes('navigated'))return;throw e;}if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
  const esperar=async expression=>{for(let rodada=0;rodada<5;rodada++){try{return await ev(`new Promise((resolve,reject)=>{const fim=Date.now()+20000;function conferir(){if(${expression})return resolve(true);if(Date.now()>fim)return reject(Error('Estado não encontrado: '+location.href));setTimeout(conferir,80)}conferir()})`);}catch(e){if(!/navigated|context was destroyed|Cannot find context/.test(e.message))throw e;await new Promise(r=>setTimeout(r,200));}}throw Error('Navegação não estabilizou');};
  await enviar('Page.enable');await enviar('Runtime.enable');await enviar('Network.enable');await enviar('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
  const run=String(Date.now());
  async function abrir(estado='disponivel',numero=run,extra=''){
    await enviar('Page.navigate',{url:`${pagina}?estado=${estado}&amostra=${numero}${extra}`});
    await esperar(`document.querySelector('.planos-grade') && !document.querySelector('.ds-loading')`);
    await esperar(`document.querySelector('.planos-aviso')?.textContent && ${estado==='falha' ? `document.querySelector('.planos-aviso').textContent.includes('Não foi possível')` : `document.querySelector('.planos-aviso').textContent.indexOf('indisponível no momento')===-1`}`);
  }
  for(const width of [320,390,768,1440]){
    await enviar('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
    await abrir('disponivel',run+'1');
    await esperar(`document.querySelectorAll('.planos-cartao>.ds-button').length===3`);
    const medida=await ev(`({width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,botoes:[...document.querySelectorAll('.planos-cartao>.ds-button')].map(e=>({altura:e.getBoundingClientRect().height,disabled:e.disabled}))})`);
    assert.equal(medida.overflow,false,`overflow ${width}`);assert.ok(medida.botoes.every(b=>b.altura>=44&&!b.disabled));medidas.push(medida);
    if([320,390,1440].includes(width)){const png=await enviar('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(`output/com03/planos-${width}.png`,Buffer.from(png.data,'base64'));}
  }
  for(const [i,nome,valor]of [[2,'Prata','14,90'],[3,'Ouro','29,90'],[4,'Diamante','49,90']]){
    await enviar('Emulation.setDeviceMetricsOverride',{width:390,height:1000,deviceScaleFactor:1,mobile:false});
    await abrir('disponivel',run+i);
    await esperar(`document.querySelectorAll('.planos-cartao>.ds-button').length===3`);
    await ev(`[...document.querySelectorAll('.planos-cartao>.ds-button')].find(b=>b.textContent==='Assinar ${nome}').click()`);
    await esperar(`document.querySelector('dialog')?.open`);
    assert.match(await ev(`document.querySelector('dialog').textContent`),new RegExp(valor));
    assert.equal(await ev(`document.documentElement.scrollWidth>innerWidth`),false);
    if(i===2){const png=await enviar('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile('output/com03/confirmacao-390.png',Buffer.from(png.data,'base64'));}
    const antes=posts.length;
    await ev(`(()=>{const b=[...document.querySelectorAll('dialog button')].find(b=>b.textContent==='Confirmar assinatura mensal');b.click();b.click()})()`);
    await esperar(`location.pathname==='/__com03/checkout'`);
    assert.equal(posts.length-antes,1,'clique duplo não envia duas contratações');
    await ev(`document.querySelector('a').click()`);
    await esperar(`document.querySelector('.planos-aviso')?.textContent.includes('Pagamento pendente')`);
    assert.match(await ev(`document.querySelector('.planos-status').textContent`),/Seu plano: Free/);
    assert.equal(await ev(`[...document.querySelectorAll('.planos-cartao>.ds-button')].every(b=>b.disabled)`),true);
  }
  const estados={processando:'processando',pendente:'Pagamento pendente',ativo:'Assinatura ativa',recusado:'Pagamento recusado',carencia:'carência de três dias',cancelamento_agendado:'Renovação cancelada',mudanca_agendada:'Troca de plano programada',falha:'Não foi possível',outro_canal:'Google Play',somente_titular:'Somente o titular'};
  for(const [estado,texto]of Object.entries(estados)){
    await abrir(estado,run+'9');await esperar(`document.querySelector('.planos-aviso')?.textContent.includes(${JSON.stringify(texto)})`);
    assert.equal(await ev(`[...document.querySelectorAll('.planos-cartao>.ds-button')].every(b=>b.disabled)`),true,estado);
  }
  await abrir('disponivel',run+'8','&checkout=retorno&status=approved&plano=diamante');
  assert.match(await ev(`document.querySelector('.planos-aviso').textContent`),/processando/);
  assert.match(await ev(`document.querySelector('.planos-status').textContent`),/Seu plano: Free/);
  await abrir('android',run+'7');
  assert.equal(await ev(`document.querySelectorAll('.planos-cartao>.ds-button').length`),0);
  assert.equal(await ev(`document.body.textContent.includes('Mercado Pago')`),false);
  assert.deepEqual(externos,[]);assert.deepEqual(erros,[]);
  await fs.writeFile('output/com03/browser.json',JSON.stringify({medidas,planosSimulados:3,cliqueDuplo:'uma requisição',estados:Object.keys(estados),retornoSemPagamento:'Free',androidSemCheckoutWeb:true,externos,erros},null,2));
  console.log('COM03 navegador: 3 planos, 10 estados, 4 larguras, clique duplo, retorno Free e Android aprovados.');
} finally { ws?.close();chrome.kill(); }
