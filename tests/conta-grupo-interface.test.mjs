import test from 'node:test';import assert from 'node:assert/strict';import {createServer} from 'vite';import react from '@vitejs/plugin-react';import {createElement as h} from 'react';import {renderToStaticMarkup} from 'react-dom/server';
test('Minha conta e cabeçalho: grupo, identidade, provedor e plano não presumido',async()=>{
 const fixture={name:'grupo-fixture',enforce:'pre',transform(_code,id){if(id.replaceAll('\\','/').endsWith('/src/services/firebase.js'))return 'export const auth={currentUser:{uid:"a"}},db={},functions={};';}};
 const server=await createServer({configFile:false,cacheDir:'output/.vite-conta-grupo-test',plugins:[fixture,react()],optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
 try{
  const {GrupoAtivoContext}=await server.ssrLoadModule('/src/components/GrupoAtivoContext.js');const {SessaoContext}=await server.ssrLoadModule('/src/components/ui/SessaoContext.js');
  const {GrupoAtivoRotulo}=await server.ssrLoadModule('/src/components/GrupoAtivo.jsx');const {default:Resumo}=await server.ssrLoadModule('/src/components/ResumoMinhaConta.jsx');
  const perfil={uid:'a',grupoId:'g_a',nome:'Pessoa fixture',role:'admin'},sessao={uid:'a',email:'fixture@example.invalid',providerData:[{providerId:'google.com'},{providerId:'password'}]};
  const wrap=child=>h(SessaoContext.Provider,{value:perfil},h(GrupoAtivoContext.Provider,{value:{nome:'Família & equipe',titular:true}},child));
  const header=renderToStaticMarkup(wrap(h(GrupoAtivoRotulo)));assert.match(header,/Família &amp; equipe/);assert.match(header,/title=/);assert.equal(renderToStaticMarkup(h(GrupoAtivoRotulo)),'');
  const html=renderToStaticMarkup(wrap(h(Resumo,{sessao,onNavigate:()=>{}})));for(const t of ['Pessoa fixture','fixture@example.invalid','Google · E-mail e senha','Grupo ativo','Titular ·','Administrador','Consultando plano'])assert.ok(html.includes(t),t);assert.doesNotMatch(html,/Plano vigente<\/dt><dd>Free/);
  perfil.role='funcionaria';assert.match(renderToStaticMarkup(wrap(h(Resumo,{sessao,onNavigate:()=>{}}))),/Funcionário/);
 }finally{await server.close();}
});
