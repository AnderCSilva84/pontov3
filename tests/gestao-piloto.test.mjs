import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parse} from '@babel/parser';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {gestaoFixturePlugin} from '../docs/design-system/gestao-preview.config.mjs';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
const server=await createServer({configFile:false,cacheDir:'output/.vite-gestao-test',plugins:[gestaoFixturePlugin(),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('android-sem-cuidados')},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
const {default:Admin}=await server.ssrLoadModule('/src/pages/Admin.jsx');
const {default:Filters}=await server.ssrLoadModule('/src/components/GestaoFiltrosUsuarios.jsx');
test('Gestão real mantém gates e atalhos sem serviços',()=>{
 const render=user=>renderToStaticMarkup(h(Admin,{user,rotaAtual:'/admin',onNavigate:()=>{}}));
 const admin=render({uid:'fixture',role:'admin',nome:'Exemplo',grupoId:'fixture'});
 for(const text of ['Gestão','Escritório contábil','Histórico contábil','Novo usuário','Usuários cadastrados','Avisos'])assert.ok(admin.includes(text),text);
 assert.match(admin,/gestao-piloto/);
 const restricted=render({uid:'fixture',role:'funcionario',grupoId:'fixture'});assert.match(restricted,/Acesso restrito/);assert.ok(!restricted.includes('Novo usuário'));
});
test('filtros repassam valores e callbacks controlados',()=>{
 const calls=[];const node=Filters({buscaUsuario:'ana',setBuscaUsuario:v=>calls.push(v),filtroPerfil:'admin',setFiltroPerfil:v=>calls.push(v),perfis:{admin:'Administrador'}});
 const [input,select]=node.props.children;input.props.onChange({target:{value:'bia'}});select.props.onChange({target:{value:'consulta'}});
 assert.deepEqual(calls,['bia','consulta']);assert.equal(input.props.value,'ana');assert.equal(select.props.value,'admin');
});
test('funções de negócio e handlers existentes são preservados no AST',()=>{
 // Inclui a padronização de datas já aprovada no cliente Android 15.
 // EntradaAcesso Google substituiu o formulário anterior na candidata homologada da #35.
 const before=execFileSync('git',['show','058bd85:src/pages/Admin.jsx'],{encoding:'utf8'}),afterSource=fs.readFileSync('src/pages/Admin.jsx','utf8');
 const normalize=node=>JSON.stringify(node,(key,value)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(key)?undefined:value);
 const collect=source=>{const functions=new Map(),handlers=[];const walk=node=>{if(!node||typeof node!=='object')return;if(node.type==='FunctionDeclaration'&&node.id.name!=='Admin')functions.set(node.id.name,normalize(node));if(node.type==='JSXAttribute'&&/^on[A-Z]/.test(node.name.name||''))handlers.push(normalize(node.value));for(const [key,value]of Object.entries(node))if(key!=='loc')Array.isArray(value)?value.forEach(walk):walk(value);};walk(parse(source,{sourceType:'module',plugins:['jsx']}));return {functions,handlers}};
 const original=collect(before),current=collect(afterSource),filters=collect(fs.readFileSync('src/components/GestaoFiltrosUsuarios.jsx','utf8'));
 for(const [name,body]of original.functions)assert.equal(current.functions.get(name),body,name);
 const available=[...current.handlers,...filters.handlers];for(const handler of original.handlers)assert.ok(available.includes(handler),'handler removido ou alterado');
});
