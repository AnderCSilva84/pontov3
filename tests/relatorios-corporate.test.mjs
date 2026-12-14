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
import {relatoriosFixturePlugin} from '../docs/design-system/relatorios-preview.config.mjs';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
const server=await createServer({configFile:false,cacheDir:'output/.vite-relatorios-test',plugins:[relatoriosFixturePlugin(),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
const {default:Indicadores}=await server.ssrLoadModule('/src/components/RelatoriosIndicadores.jsx');
const {default:Historico}=await server.ssrLoadModule('/src/pages/HistoricoContabil.jsx');
const {default:Admin}=await server.ssrLoadModule('/src/pages/Admin.jsx');
test('contagens são independentes e não somam pagamentos e folhas em um total financeiro',()=>{
 const dados={financeiro:[{valor:500},{valor:900}],folhasPagamento:[{liquido:900}],documentosTrabalhistas:[]},antes=JSON.stringify(dados);
 const html=renderToStaticMarkup(h(Indicadores,{dados}));assert.match(html,/>2<\/strong>/);assert.match(html,/>1<\/strong>/);assert.match(html,/>0<\/strong>/);assert.ok(!html.includes('1400'));assert.equal(JSON.stringify(dados),antes);
});
test('histórico inicia consultando sem habilitar exportação e Gestão mantém gate',()=>{
 const html=renderToStaticMarkup(h(Historico,{user:{uid:'u1',role:'admin'},onNavigate:()=>{}}));assert.match(html,/Consultando registros/);assert.match(html,/<button[^>]*disabled=""[^>]*>Exportar histórico em PDF/);
 const restrito=renderToStaticMarkup(h(Admin,{user:{uid:'u1',role:'funcionario'},onNavigate:()=>{},rotaAtual:'/admin'}));assert.ok(!restrito.includes('id="relatorio-ponto"'));
});
test('AST preserva filtros, cálculos, efeitos, handlers, exportações e disabled',()=>{
 const norm=node=>JSON.stringify(node,(key,value)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(key)?undefined:value);
 function collect(source){const funcs=new Map(),handlers=[],calls=[],disabled=[],calculos=[];const walk=node=>{if(!node||typeof node!=='object')return;if(node.type==='FunctionDeclaration'&&!['Admin','HistoricoContabil','formatarDataBr','exportar'].includes(node.id.name))funcs.set(node.id.name,norm(node));if(node.type==='JSXAttribute'&&/^on[A-Z]/.test(node.name.name||''))handlers.push(norm(node.value));if(node.type==='JSXAttribute'&&node.name.name==='disabled')disabled.push(norm(node.value));if(node.type==='CallExpression'&&['useEffect','useMemo','getDoc','getDocs','buscarDiasPorPeriodo','listarFuncionarios','exportarPdfPonto','autoTable','registrarPdf','validarPdf'].includes(node.callee?.name))calls.push(norm(node));if(node.type==='VariableDeclarator'&&['metaMensalMin','trabalhadoAteMin','saldoPeriodo','ultimaAcao','diasFiltrados','dados','chave','podeGerenciarUsuarios','podeConsultarSistema'].includes(node.id?.name))calculos.push(norm(node));for(const [k,v]of Object.entries(node))if(k!=='loc')Array.isArray(v)?v.forEach(walk):walk(v);};walk(parse(source,{sourceType:'module',plugins:['jsx']}));return {funcs,handlers,calls,disabled,calculos};}
 for(const file of ['src/pages/Admin.jsx','src/pages/HistoricoContabil.jsx']){
  // Admin usa a entrada Google homologada; Histórico mantém a referência anterior.
  const base=file==='src/pages/Admin.jsx'?'058bd85':'a2b949f';
  const before=collect(execFileSync('git',['show',`${base}:${file}`],{encoding:'utf8'})),now=collect(fs.readFileSync(file,'utf8'));
  for(const [name,body]of before.funcs)assert.equal(now.funcs.get(name),body,name);
  for(const key of ['handlers','disabled','calls','calculos'])assert.deepEqual(now[key],before[key],file+': '+key);
 }
});
