import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parse} from '@babel/parser';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {alimentacaoFixturePlugin} from '../docs/design-system/alimentacao-preview.config.mjs';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
import {planos,pessoas} from '../docs/design-system/alimentacao-fixture.mjs';
const server=await createServer({configFile:false,cacheDir:'output/.vite-alimentacao-test',plugins:[alimentacaoFixturePlugin(),shellFixturePlugin(),{name:'form-apenas-teste',enforce:'pre',transform(code,id){if(id.replaceAll('\\','/').endsWith('/src/components/ProgramacaoAlimentar.jsx'))return code+'\nexport {FormPlano};'}},react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('android-sem-cuidados')},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
const {default:Alimentacao}=await server.ssrLoadModule('/src/pages/Alimentacao.jsx');
const {FormPlano}=await server.ssrLoadModule('/src/components/ProgramacaoAlimentar.jsx');
const {default:Resumo}=await server.ssrLoadModule('/src/components/AlimentacaoResumo.jsx');
test('resumo conta somente planos/refeições/pessoas já recebidos',()=>{
 const markup=renderToStaticMarkup(h(Resumo,{planos}));
 for(const value of [2,5,3])assert.ok(markup.includes(`>${value}</dd>`));
 const empty=renderToStaticMarkup(h(Resumo,{planos:[]}));assert.equal((empty.match(/>0<\/dd>/g)||[]).length,3);
});
test('admin mantém criação, funcionário não recebe novo controle e visitante mantém entrada',()=>{
 const render=user=>renderToStaticMarkup(h(Alimentacao,{user,onNavigate:()=>{}}));
 assert.match(render({uid:'u1',role:'admin'}),/Nova programação alimentar/);
 assert.ok(!render({uid:'u2',role:'funcionario'}).includes('Nova programação alimentar'));
 assert.match(render(null),/Entre na sua conta/);
});
test('formulário real preserva seleção, período, nomes de campos e limite ocupado',()=>{
 const markup=renderToStaticMarkup(h(FormPlano,{plano:planos[0],pessoas,ocupado:false,salvar:()=>{},cancelar:()=>{}}));
 for(const field of ['titulo','inicio','fim','destinatarios'])assert.ok(markup.includes(`name="${field}"`),field);
 assert.match(markup,/2 selecionadas/);assert.match(markup,/Horário da refeição 1/);assert.match(markup,/Forma de informar CHO da refeição 1/);
 assert.match(renderToStaticMarkup(h(FormPlano,{plano:planos[0],pessoas,ocupado:true})),/<fieldset disabled=""/);
});
test('handlers, operações e funções de negócio permanecem iguais à base visual',()=>{
 const norm=node=>JSON.stringify(node,(key,value)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(key)?undefined:value);
 function collect(source){const funcs=new Map(),handlers=[],operations=[];const walk=node=>{if(!node||typeof node!=='object')return;if(node.type==='FunctionDeclaration'&&!['FormPlano','ProgramacaoAlimentar','Alimentacao'].includes(node.id.name))funcs.set(node.id.name,norm(node));if(node.type==='JSXAttribute'&&/^on[A-Z]/.test(node.name.name||''))handlers.push(norm(node.value));if(node.type==='CallExpression'&&node.callee?.name==='operarLembrete')operations.push(norm(node));for(const [key,value]of Object.entries(node))if(key!=='loc')Array.isArray(value)?value.forEach(walk):walk(value);};walk(parse(source,{sourceType:'module',plugins:['jsx']}));return {funcs,handlers,operations};}
 for(const file of ['src/components/ProgramacaoAlimentar.jsx','src/pages/Alimentacao.jsx']){const before=collect(execFileSync('git',['show',`94928b6:${file}`],{encoding:'utf8'})),now=collect(fs.readFileSync(file,'utf8'));for(const [name,body]of before.funcs)assert.equal(now.funcs.get(name),body,name);for(const handler of before.handlers)assert.ok(now.handlers.includes(handler),file+' handler');assert.deepEqual(now.operations.sort(),before.operations.sort(),'chamadas de serviço');}
});
