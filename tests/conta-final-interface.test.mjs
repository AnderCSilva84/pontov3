import test from 'node:test';import assert from 'node:assert/strict';import {createServer} from 'vite';import {createElement as h} from 'react';import {renderToStaticMarkup} from 'react-dom/server';import fs from 'node:fs';
import homeConfig from '../docs/design-system/home-preview.config.mjs';
test('fluxo progressivo e cabeçalho com grupo extenso, sem ações fora de contexto',async()=>{
 const fixture={name:'final-fixture',enforce:'pre',transform(_code,id){if(id.replaceAll('\\','/').endsWith('/src/services/firebase.js'))return 'export const auth={currentUser:{uid:"fixture"}},db={},functions={},firebaseConfig={},ambiente={};';}};
 const server=await createServer({configFile:false,plugins:[fixture,...homeConfig.plugins],optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
 try{
  const {default:Exclusao}=await server.ssrLoadModule('/src/components/ExclusaoConta.jsx');const {default:Home}=await server.ssrLoadModule('/src/pages/Home.jsx');
  const {GrupoAtivoContext}=await server.ssrLoadModule('/src/components/GrupoAtivoContext.js');
  const base={sessao:{uid:'fixture',providerData:[{providerId:'google.com'}]},resumo:{onlineIncerto:0,offlineNaoEnviado:0},pedido:{protocolo:'fixture',status:'aguardando_analise',motivos:[]},admins:[],ocupado:false};
  const render=mais=>renderToStaticMarkup(h(Exclusao,{...base,...mais}));
  const google=render({});assert.match(google,/mesma conta Google/);assert.doesNotMatch(google,/type="password"|registrar solicita|Conferir registros enviados|Descartar somente/);
  assert.match(render({sessao:{providerData:[{providerId:'password'}]}}),/type="password"/);
  const inicio=render({pedido:null});assert.match(inicio,/Verificar pendências/);assert.doesNotMatch(inicio,/Excluir definitivamente|type="password"/);
  const offline=render({resumo:{onlineIncerto:1,offlineNaoEnviado:2}});assert.match(offline,/Conferir registros enviados/);assert.match(offline,/Descartar somente/);assert.doesNotMatch(offline,/Excluir definitivamente/);
  const processamento=render({pedido:{...base.pedido,status:'processando'}});assert.match(processamento,/acompanhando/);assert.doesNotMatch(processamento,/Excluir definitivamente|type="password"/);
  assert.match(render({pedido:{...base.pedido,motivos:['transferir_titularidade']}}),/único integrante ativo/);
  assert.match(render({pedido:{...base.pedido,motivos:['transferir_titularidade']}}),/Confirmar novamente sua identidade não resolve a pendência de titularidade/);
  const titular=render({pedido:{...base.pedido,motivos:['transferir_titularidade']}});
  for(const texto of ['Grupos legados:','Grupos comerciais Free elegíveis:','Grupos com cobrança paga ou ainda renovável:','A própria transferência prepara o novo titular','não tente criar um segundo administrador'])assert.ok(titular.includes(texto),texto);
  assert.doesNotMatch(google,/Grupos legados:|Grupos comerciais Free elegíveis:|Grupos com cobrança paga/);
  assert.doesNotMatch(google,/prepare outro administrador/);
  assert.doesNotMatch(render({pedido:{...base.pedido,motivos:['transferir_titularidade']},admins:[{uid:'outro',nome:'Outra pessoa'}]}),/name="encerrar"/);
  assert.doesNotMatch(render({pedido:{...base.pedido,motivos:['transferir_titularidade']},admins:[{uid:'outro',nome:'Outra pessoa'}]}),/Excluir definitivamente/);
  assert.match(render({assistida:true}),/Excluir definitivamente/,'restrição de titularidade antiga não bloqueia quem já transferiu');
  assert.doesNotMatch(render({assistida:true,pedido:{...base.pedido,motivos:['transferir_titularidade']}}),/Excluir definitivamente/);
  const user={uid:'fixture',nome:'Pessoa Exemplo',role:'admin',fotoInteracao:null};const nome='Grupo de homologação da família e equipe com nome bastante extenso para testar a identificação';
  const home=renderToStaticMarkup(h(GrupoAtivoContext.Provider,{value:{nome}},h(Home,{user,onNavigate:()=>{}})));
  assert.ok(home.indexOf('grupo-ativo-rotulo')>home.indexOf('home-greeting'));assert.ok(home.indexOf('grupo-ativo-rotulo')>home.indexOf('Olá, Pessoa!'));
  const dir='output/issue35-pwa-homologacao';if(fs.existsSync(dir+'/assets')){
   const css=fs.readdirSync(dir+'/assets').filter(p=>/^(index|App|Home|Conta)-.*\.css$/.test(p)).map(p=>`<link rel="stylesheet" href="/assets/${p}">`).join('');
   const logo=fs.readdirSync(dir+'/assets').find(p=>/^ta-no-ponto-.*\.png$/.test(p));
   const homeExport=home.replaceAll('/src/assets/ta-no-ponto.png','/assets/'+logo);
   fs.writeFileSync(dir+'/preview-final.html',`<!doctype html><html lang="pt-BR"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prévia fictícia Issue35</title>${css}<body>${homeExport}<main class="page-shell" id="exclusao"><h1>Prévia visual — conta fictícia (sem operações)</h1>${google}<h2>Registros pendentes</h2>${offline}<h2>Acompanhamento</h2>${processamento}</main></body></html>`);
  }
 }finally{await server.close();}
});
