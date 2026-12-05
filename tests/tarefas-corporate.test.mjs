import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parse} from '@babel/parser';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {tarefasFixturePlugin} from '../docs/design-system/tarefas-preview.config.mjs';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
const server=await createServer({configFile:false,cacheDir:'output/.vite-tarefas-test',plugins:[tarefasFixturePlugin(),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('android-sem-cuidados')},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
const {default:Tarefas}=await server.ssrLoadModule('/src/pages/Tarefas.jsx');
const {default:Agenda}=await server.ssrLoadModule('/src/components/AgendaTarefas.jsx');
const {TarefasResumo,TarefasProgresso}=await server.ssrLoadModule('/src/components/TarefasResumo.jsx');
test('indicadores e progresso derivam dos totais da data sem divisão por zero',()=>{
 const summary=renderToStaticMarkup(h(TarefasResumo,{total:3,concluidas:1}));
 assert.match(summary,/Total de tarefas/);assert.match(summary,/Pendentes/);assert.match(summary,/Concluídas/);
 for(const value of [3,2,1])assert.ok(summary.includes(`>${value}</dd>`));
 const partial=renderToStaticMarkup(h(TarefasProgresso,{total:3,concluidas:1}));
 assert.match(partial,/role="progressbar"/);assert.match(partial,/aria-valuenow="33"/);assert.match(partial,/aria-valuetext="1 de 3 tarefas concluídas"/);assert.ok(!partial.includes('<progress'));
 const empty=renderToStaticMarkup(h(TarefasProgresso,{total:0,concluidas:0}));assert.match(empty,/aria-valuenow="0"/);assert.ok(!/NaN|Infinity/.test(empty));
 assert.match(renderToStaticMarkup(h(TarefasProgresso,{total:2,concluidas:2})),/aria-valuenow="100"/);
});
test('criação e edição continuam limitadas ao papel autorizado',()=>{
 const render=role=>renderToStaticMarkup(h(Tarefas,{user:{uid:'fixture',role},rotaAtual:'/tarefas'}));
 const admin=render('admin'),employee=render('funcionario');
 assert.match(admin,/Cadastrar tarefa semanal/);assert.match(admin,/type="submit"/);assert.ok(!employee.includes('Cadastrar tarefa semanal'));
 assert.match(renderToStaticMarkup(h(Tarefas,{user:null})),/Entre no aplicativo/);
});
test('agenda oferece carregando, vazio e calendário sem alterar controles',()=>{
 const props={user:{uid:'fixture',role:'consulta'},fixas:[],avulsas:[],podeEditar:false};
 assert.match(renderToStaticMarkup(h(Agenda,{...props,carregando:true})),/role="status"/);
 const empty=renderToStaticMarkup(h(Agenda,{...props,carregando:false}));assert.match(empty,/Nenhuma tarefa para esta data/);assert.match(empty,/aria-pressed="true"/);assert.match(empty,/Data das tarefas/);
});
test('handlers e funções de operação são idênticos à base aprovada',()=>{
 const normalized=node=>JSON.stringify(node,(k,v)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(k)?undefined:v);
 function collect(source){const funcs=new Map(),handlers=[];const walk=node=>{if(!node||typeof node!=='object')return;if(node.type==='FunctionDeclaration'&&!['Tarefas','AgendaTarefas','renderGrupoDia'].includes(node.id.name))funcs.set(node.id.name,normalized(node));if(node.type==='JSXAttribute'&&/^on[A-Z]/.test(node.name.name||''))handlers.push(normalized(node.value));for(const [key,value]of Object.entries(node))if(key!=='loc')Array.isArray(value)?value.forEach(walk):walk(value);};walk(parse(source,{sourceType:'module',plugins:['jsx']}));return {funcs,handlers};}
 for(const file of ['src/pages/Tarefas.jsx','src/components/AgendaTarefas.jsx']){const before=collect(execFileSync('git',['show',`e35171c:${file}`],{encoding:'utf8'})),current=collect(fs.readFileSync(file,'utf8'));for(const [name,body]of before.funcs)assert.equal(current.funcs.get(name),body,name);for(const handler of before.handlers)assert.ok(current.handlers.includes(handler),file+' handler alterado');}
});
