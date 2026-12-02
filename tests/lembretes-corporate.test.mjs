import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parse} from '@babel/parser';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {lembretesFixturePlugin} from '../docs/design-system/lembretes-preview.config.mjs';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
import {lembretes} from '../docs/design-system/lembretes-fixture.mjs';
const server=await createServer({configFile:false,cacheDir:'output/.vite-lembretes-test',plugins:[lembretesFixturePlugin(),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
const {default:Resumo}=await server.ssrLoadModule('/src/components/LembretesResumo.jsx');
const {default:Modulo}=await server.ssrLoadModule('/src/pages/Lembretes.jsx');
test('indicadores contam cadastros carregados, sem confundir ocorrências concluídas',()=>{
 const html=renderToStaticMarkup(h(Resumo,{lembretes}));
 assert.match(html,/Cadastros no filtro/);assert.match(html,/>4<\/strong>/);assert.match(html,/>3<\/strong>/);assert.match(html,/>1<\/strong>/);
 assert.ok(!html.includes('Concluídos'));
 assert.equal((renderToStaticMarkup(h(Resumo,{lembretes:[]})).match(/>0<\/strong>/g)||[]).length,3);
});
test('entrada de cuidados mantém gate existente e ações administrativas',()=>{
 const original=globalThis.window;globalThis.window={location:{search:''}};
 try {const render=user=>renderToStaticMarkup(h(Modulo,{user,onNavigate:()=>{}}));
 assert.match(render({uid:'u1',role:'admin',nome:'Exemplo'}),/Novo lembrete/);
 assert.ok(!render({uid:'u1',role:'funcionario',babaCuidadora:true}).includes('Novo lembrete'));
 assert.match(render({uid:'u1',role:'funcionario'}),/Consulte o cardápio em Tarefas/);
 }finally{globalThis.window=original;}
});
test('formulários, operações, consultas e handlers preservam a base',()=>{
 const norm=node=>JSON.stringify(node,(key,value)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(key)?undefined:value);
 function collect(source){const funcs=new Map(),handlers=[],calls=[];const walk=node=>{if(!node||typeof node!=='object')return;if(node.type==='FunctionDeclaration'&&!['Lembretes','LembretesCuidados'].includes(node.id.name))funcs.set(node.id.name,norm(node));if(node.type==='JSXAttribute'&&/^on[A-Z]/.test(node.name.name||''))handlers.push(norm(node.value));if(node.type==='CallExpression'&&['onSnapshot','operarLembrete','acoesPendentesDoDia','listarAtoresCuidados','atorDoLembrete','registrarPush','testarPush','gerarPdfLembretes'].includes(node.callee?.name))calls.push(norm(node));for(const [k,v]of Object.entries(node))if(k!=='loc')Array.isArray(v)?v.forEach(walk):walk(v);};walk(parse(source,{sourceType:'module',plugins:['jsx']}));return {funcs,handlers,calls};}
 const file='src/pages/Lembretes.jsx',before=collect(execFileSync('git',['show',`f567d6b:${file}`],{encoding:'utf8'})),now=collect(fs.readFileSync(file,'utf8'));
 for(const [name,body]of before.funcs)assert.equal(now.funcs.get(name),body,name);
 for(const handler of before.handlers)assert.ok(now.handlers.includes(handler),'handler alterado');
 assert.deepEqual(now.calls.sort(),before.calls.sort(),'consultas/operações alteradas');
});
