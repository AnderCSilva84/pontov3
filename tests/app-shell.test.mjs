import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
for(const edition of ['android-sem-cuidados','completa'])test(`navegação mantém destinos/perfis e permissões: ${edition}`,async()=>{
  const server=await createServer({configFile:false,plugins:[shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify(edition)},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true},appType:'custom'});
  try{
    const {default:Nav}=await server.ssrLoadModule('/src/components/BottomNav.jsx');
    const {PageHeader}=await server.ssrLoadModule('/src/components/ui/index.jsx');
    const {SessaoContext}=await server.ssrLoadModule('/src/components/ui/SessaoContext.js');
    const render=(role,permissions={})=>renderToStaticMarkup(h(Nav,{user:{uid:'f',nome:'Exemplo',role,grupoId:'fixture',permissions},activePath:'/lista-compras/consulta',onNavigate:()=>{}}));
    const admin=render('admin');
    for(const label of ['Ponto','Compras','Tarefas','Alimentação','Lembretes','Gestão'])assert.ok(admin.includes(`>${label}</span>`),label);
    assert.equal(admin.includes('>Cuidados</span>'),edition==='completa');
    assert.match(admin,/aria-current="page"/);
    const compact=admin.match(/<div class="nav-compact">([^]*?)<\/div>/)?.[1];
    assert.ok(compact,'navegação compacta presente');
    for(const label of ['Início','Ponto','Tarefas','Mais']) assert.ok(compact.includes(`>${label}</span>`),label);
    assert.ok(!compact.includes('>Compras</span>'),'Compras continua acessível no menu Mais');
    const worker=render('funcionario',{accessCompras:false});
    assert.ok(!worker.includes('>Gestão</span>'));assert.ok(!worker.includes('>Compras</span>'));assert.ok(worker.includes('>Comprovantes</span>'));
    const consultation=render('consulta',{accessCompras:false});assert.ok(!consultation.includes('>Ponto</span>'));assert.ok(!consultation.includes('>Compras</span>'));
    const guest=renderToStaticMarkup(h(Nav,{activePath:'/tarefas'}));assert.ok(!guest.includes('>Ponto</span>'));
    const header=renderToStaticMarkup(h(SessaoContext.Provider,{value:{uid:'fixture',nome:'Perfil fictício',role:'admin'}},h(PageHeader,{title:'Compras',subtitle:'Contexto preservado',back:()=>{}})));
    assert.match(header,/alt="Tá no Ponto"/);assert.match(header,/aria-label="Minha conta"/);assert.match(header,/<h1>Compras<\/h1>/);assert.match(header,/Contexto preservado/);assert.match(header,/type="button"[^>]*aria-label="Voltar"/);
    assert.match(header,/Conectado como Perfil fictício/);
  }finally{await server.close();}
});
