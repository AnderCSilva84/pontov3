import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import config from '../docs/design-system/home-preview.config.mjs';
for(const edition of ['completa','android-sem-cuidados'])test(`Home preserva módulos, perfis e edição ${edition}`,async()=>{
 const server=await createServer({configFile:false,plugins:config.plugins,define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify(edition)},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
 try{
  const {default:Home}=await server.ssrLoadModule('/src/pages/Home.jsx');
  const render=(role,permissions={})=>renderToStaticMarkup(h(Home,{user:{uid:'fixture',nome:'Pessoa Exemplo',role,permissions},onNavigate:()=>{}}));
  const admin=render('admin');
  assert.match(admin,/Olá, Pessoa!/);assert.match(admin,/Vamos organizar seu dia/);assert.match(admin,/alt="Tá no Ponto"/);
  const cards=html=>[...html.matchAll(/class="home-module"[^]*?<span>([^<]+)<\/span><\/button>/g)].map(m=>m[1]);
  assert.deepEqual(cards(admin),['Ponto','Tarefas','Gestão','Compras','Alimentação','Lembretes',...(edition==='completa'?['Cuidados']:[])]);
  const worker=cards(render('funcionario',{accessCompras:false,accessAvisos:false}));assert.ok(!worker.includes('Gestão'));assert.ok(!worker.includes('Compras'));assert.ok(!worker.includes('Lembretes'));
  const consult=cards(render('consulta'));assert.ok(!consult.includes('Ponto'));assert.ok(!consult.includes('Cuidados'));assert.ok(consult.includes('Gestão'));
  assert.ok(!admin.includes('>No Bolso</span>'),'No Bolso não deve ser adicionado ao navegador');
 }finally{await server.close();}
});
