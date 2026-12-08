// Formatadores/saídas PDF intencionalmente migrados: datas-exibicao e datas-contratos cobrem a mudança.
import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parse} from '@babel/parser';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {entradaFixturePlugin} from '../docs/design-system/entrada-preview.config.mjs';
import {pontoFixturePlugin} from '../docs/design-system/ponto-preview.config.mjs';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
const server=await createServer({configFile:false,cacheDir:'output/.vite-entrada-test',plugins:[entradaFixturePlugin(),pontoFixturePlugin(),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
const {default:Catalogo}=await server.ssrLoadModule('/src/components/PlanosCatalogo.jsx');
test('catálogo mantém preços/capacidades e expõe benefícios ausentes sem habilitá-los',()=>{
 const html=renderToStaticMarkup(h(Catalogo,{planoAtual:'prata'}));
 for(const valor of ['Free','Prata','Ouro','Diamante','14,90','29,90','49,90','Não incluído','Seu plano'])assert.ok(html.includes(valor),valor);
 assert.match(html,/planos-prata planos-atual/);assert.ok(!html.includes('<button'));
 const loja={produtos:[{produtoId:'ta_no_ponto_ouro',ofertas:[{planoBase:'mensal',preco:'Preço fictício da loja'}]}]};
 const android=renderToStaticMarkup(h(Catalogo,{android:true,loja}));assert.match(android,/Preço fictício da loja/);assert.match(android,/Indisponível na loja/);
});
test('entradas reais mantêm campos, avisos e rotas; contratação pública continua indisponível',async()=>{
 for(const [path,texto]of [['Ponto','Entrar no Tá no Ponto'],['Admin','Entrar no Tá no Ponto'],['Login','Entrar no Tá no Ponto'],['CadastroGrupo','Criar minha conta e grupo'],['RecuperarSenha','Enviar instruções'],['Planos','Contratação web indisponível']]){
  const {default:Tela}=await server.ssrLoadModule(`/src/pages/${path}.jsx`);const html=renderToStaticMarkup(h(Tela,{user:null,onNavigate:()=>{},rotaAtual:'/ponto'}));assert.ok(html.includes(texto),path);
 }
});
test('AST preserva efeitos, handlers, validadores, disabled, funções internas e condições comerciais',()=>{
 // Contrato aprovado em d1783d0; o efeito nativo isolado tem cobertura web em pwa-planos.
 const norm=node=>JSON.stringify(node,(key,value)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(key)?undefined:value);
 const roots=['Planos','PlanosCatalogo','Ponto','Admin','Login','CadastroGrupo','RecuperarSenha','formatarDataBr'];
 function collect(source){const funcs=new Map(),handlers=[],calls=[],campos=[],comercial=[];const walk=(node,parent)=>{if(!node||typeof node!=='object')return;if(node.type==='FunctionDeclaration'&&!roots.includes(node.id.name))funcs.set(node.id.name,norm(node));if(node.type==='JSXAttribute'&&/^on[A-Z]/.test(node.name.name||''))handlers.push(norm(node.value));if(node.type==='JSXAttribute'&&!['Icon','GoogleAcesso'].includes(parent?.name?.name)&&['disabled','required','minLength','maxLength','min','max','autoComplete','type','name'].includes(node.name.name))campos.push(norm(node));if(node.type==='CallExpression'&&['useEffect','useMemo','consultarAssinatura','playBillingDisponivel','ofertaMensalPlay','login','cadastrarTitular','recuperarSenha','observarCadastroTitular'].includes(node.callee?.name)){ const nativo=node.callee?.name==='useEffect'&&node.arguments[0]?.body?.body?.[0]?.type==='IfStatement'&&JSON.stringify(node.arguments[0].body.body[0]).includes('android'); if(!nativo)calls.push(norm(node)); }if(node.type==='VariableDeclarator'&&['android','dados','oferta','recursos','moeda'].includes(node.id?.name))comercial.push(norm(node));for(const [k,v]of Object.entries(node))if(k!=='loc')Array.isArray(v)?v.forEach(n=>walk(n,node)):walk(v,node);};walk(parse(source,{sourceType:'module',plugins:['jsx']}));return {funcs,handlers,calls,campos,comercial};}
 for(const file of ['src/pages/Planos.jsx','src/components/PlanosCatalogo.jsx','src/pages/Ponto.jsx','src/pages/Admin.jsx','src/pages/Login.jsx','src/pages/CadastroGrupo.jsx','src/pages/RecuperarSenha.jsx']){
  // Checkout COM03 aprovado tem diálogo, consulta e handlers próprios; login/cadastro seguem a base comercial.
  const base=['src/pages/Planos.jsx','src/components/PlanosCatalogo.jsx'].includes(file)?'027012b':'d1783d0';
  const before=collect(execFileSync('git',['show',`${base}:${file}`],{encoding:'utf8'})),now=collect(fs.readFileSync(file,'utf8'));
  if(file==='src/pages/Ponto.jsx'){
   const approved=collect(execFileSync('git',['show',`f1205e1:${file}`],{encoding:'utf8'}));
   assert.equal(approved.calls.length,before.calls.length);let changed=0;
   before.calls=before.calls.map((call,i)=>{if(call===approved.calls[i])return call;
    changed++;const old=JSON.parse(call),next=JSON.parse(approved.calls[i]);assert.equal(old.callee.name,'useEffect');assert.equal(next.callee.name,'useEffect');
    assert.deepEqual(next.arguments[1],old.arguments[1]);assert.match(approved.calls[i],/fotoPerfilUid/);return approved.calls[i];});assert.equal(changed,1);
  }
  for(const [name,body]of before.funcs)assert.equal(now.funcs.get(name),body,name);
  const entradaGoogle=['src/pages/Ponto.jsx','src/pages/Admin.jsx','src/pages/Login.jsx'].includes(file);
  if(entradaGoogle){assert.match(fs.readFileSync(file,'utf8'),/EntradaAcesso[^]*onSubmit=\{handle(?:Admin)?Login\}/);}
  for(const key of entradaGoogle?['calls','comercial']:['handlers','calls','campos','comercial'])assert.deepEqual(now[key],before[key],file+': '+key);
 }
});
