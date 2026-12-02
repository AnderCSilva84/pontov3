import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parse} from '@babel/parser';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {comprasFixturePlugin} from '../docs/design-system/compras-preview.config.mjs';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
import {itens,listas} from '../docs/design-system/compras-fixture.mjs';
const server=await createServer({configFile:false,cacheDir:'output/.vite-compras-test',plugins:[comprasFixturePlugin(),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('android-sem-cuidados')},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
const {ComprasResumo,ComprasListasResumo}=await server.ssrLoadModule('/src/components/ComprasResumo.jsx');
const {resumirItensCompra}=await server.ssrLoadModule('/src/components/comprasIndicadores.js');
const {default:Modulo}=await server.ssrLoadModule('/src/components/ComprasModulo.jsx');
test('indicadores distinguem comprado sem preço e não comprado sem inventar conclusão',()=>{
 assert.deepEqual(resumirItensCompra(itens),{total:5,pendentes:2,comprados:2,semPreco:1,naoComprados:1,percent:40});
 const html=renderToStaticMarkup(h(ComprasResumo,{itens}));assert.match(html,/aria-valuenow="40"/);assert.match(html,/1 aguardando preço ou nota/);assert.match(html,/não equivale à finalização/);
 assert.equal(resumirItensCompra([]).percent,0);
 const overview=renderToStaticMarkup(h(ComprasListasResumo,{listas}));assert.match(overview,/Listas abertas/);assert.ok(!overview.includes('role="progressbar"'));
});
test('módulo real mantém entradas por perfil e operações administrativas condicionais',()=>{
 const render=user=>renderToStaticMarkup(h(Modulo,{user,rotaAtual:'/lista-compras',onNavigate:()=>{}}));
 assert.match(render({uid:'u1',role:'admin'}),/Importar cupom fiscal/);
 assert.ok(!render({uid:'u1',role:'funcionario'}).includes('Importar cupom fiscal'));
 assert.match(render(null),/Entre para acessar as compras/);
});
test('operações, listeners, cálculos e handlers preservam o AST da base',()=>{
 const norm=node=>JSON.stringify(node,(key,value)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(key)?undefined:value);
 function collect(source){const funcs=new Map(),handlers=[],calls=[];const walk=node=>{if(!node||typeof node!=='object')return;if(node.type==='FunctionDeclaration'&&!['ComprasModulo','Campo'].includes(node.id.name))funcs.set(node.id.name,norm(node));if(node.type==='JSXAttribute'&&/^on[A-Z]/.test(node.name.name||''))handlers.push(norm(node.value));if(node.type==='CallExpression'&&['onSnapshot','operarCompras','consultarPrecos','consultarEstimativa','calcularEstimativa','useCatalogoContexto','useCategoriasCompras'].includes(node.callee?.name))calls.push(norm(node));for(const [k,v]of Object.entries(node))if(k!=='loc')Array.isArray(v)?v.forEach(walk):walk(v);};walk(parse(source,{sourceType:'module',plugins:['jsx']}));return {funcs,handlers,calls};}
 const file='src/components/ComprasModulo.jsx',before=collect(execFileSync('git',['show',`742c891:${file}`],{encoding:'utf8'})),now=collect(fs.readFileSync(file,'utf8'));
 for(const [name,body]of before.funcs)assert.equal(now.funcs.get(name),body,name);for(const handler of before.handlers)assert.ok(now.handlers.includes(handler),'handler alterado');assert.deepEqual(now.calls.sort(),before.calls.sort(),'consultas/operações alteradas');
});
