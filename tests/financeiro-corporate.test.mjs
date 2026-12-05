import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parse} from '@babel/parser';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {financeiroFixturePlugin} from '../docs/design-system/financeiro-preview.config.mjs';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
import {totaisExemplo} from '../docs/design-system/financeiro-fixture.mjs';
const server=await createServer({configFile:false,cacheDir:'output/.vite-financeiro-test',plugins:[financeiroFixturePlugin(),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
const {default:Indicadores}=await server.ssrLoadModule('/src/components/FinanceiroIndicadores.jsx');
const {default:Modulo}=await server.ssrLoadModule('/src/pages/Financeiro.jsx');
test('indicadores exibem exatamente os totais recebidos sem recalcular valores',()=>{
 const usados=[],snapshot=JSON.stringify(totaisExemplo);const html=renderToStaticMarkup(h(Indicadores,{totais:totaisExemplo,moeda:v=>{usados.push(v);return String(v);},disponivel:true}));
 assert.deepEqual(usados,[totaisExemplo.proventos,totaisExemplo.descontos,totaisExemplo.liquido]);assert.equal(JSON.stringify(totaisExemplo),snapshot);assert.match(html,/Líquido da folha/);
 const vazio=renderToStaticMarkup(h(Indicadores,{totais:{},moeda:()=>{throw Error('Valor indisponível não deve ser formatado');},disponivel:false}));assert.equal((vazio.match(/Aguardando dados válidos/g)||[]).length,3);
});
test('página mantém restrição financeira por perfil e estados iniciais seguros',()=>{
 const render=role=>renderToStaticMarkup(h(Modulo,{user:{uid:'u1',role},onNavigate:()=>{},rotaAtual:'/financeiro'}));
 assert.match(render('funcionario'),/Acesso restrito ao administrador/);assert.match(render('consulta'),/Acesso restrito ao administrador/);
 const html=render('admin');assert.match(html,/Áreas do escritório/);assert.match(html,/Carregando folha/);assert.match(html,/Aguardando dados válidos/);
});
test('AST preserva handlers, disabled, funções de pagamento, efeitos e cálculos',()=>{
 // Compara com o PWA publicado que já inclui os dois hotfixes da #30.
 const norm=node=>JSON.stringify(node,(key,value)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(key)?undefined:value);
 function collect(source){const funcs=new Map(),handlers=[],calls=[],disabled=[],calculos=[];const walk=node=>{if(!node||typeof node!=='object')return;if(node.type==='FunctionDeclaration'&&node.id.name!=='Financeiro')funcs.set(node.id.name,norm(node));if(node.type==='JSXAttribute'&&/^on[A-Z]/.test(node.name.name||''))handlers.push(norm(node.value));if(node.type==='JSXAttribute'&&node.name.name==='disabled')disabled.push(norm(node.value));if(node.type==='CallExpression'&&['useEffect','useMemo','onSnapshot','getDoc','observarLancamentosFinanceiros','salvarFolhaPagamento','calcularFolha','calcularEspecial','calcularBancoHorasMes','adiantamentosDaCompetencia','transportesDaCompetencia','agruparComprovantes','criarLancamentoFinanceiro','excluirLancamentoFinanceiro'].includes(node.callee?.name))calls.push(norm(node));if(node.type==='VariableDeclarator'&&['totais','recibos','folhaBloqueada','funcionario','folhasDaEmpregada','docsDaEmpregada','comprovantesPorMes','admin'].includes(node.id?.name))calculos.push(norm(node));for(const [k,v]of Object.entries(node))if(k!=='loc')Array.isArray(v)?v.forEach(walk):walk(v);};walk(parse(source,{sourceType:'module',plugins:['jsx']}));return {funcs,handlers,calls,disabled,calculos};}
 // #30: normalizar somente os quatro deltas aprovados e exercitados nos
 // testes adiantamento-folha-hotfix; os demais contratos continuam idênticos.
 const contratoHotfix=source=>source
  .replace("folhaBloqueada && folha.calculoVersao >= 2 ? { ...folha, erroCalculo: '' } : calcularFolha(folha, folhaBloqueada ? { total: folha.valeTransportePago || 0, itens: folha.transportes || [] } : transporteAtual,adiantamentosAtuais)",'totaisFolhaExibida(folha,folhaBloqueada,transporteAtual,adiantamentosAtuais)')
  .replace('setPagamento({ ...pagamento, dataPagamento: e.target.value })','setPagamento(atualizarDataPagamento(pagamento,e.target.value))')
  .replace('setPagamento({ ...pagamento, competenciaMes: e.target.value })','setPagamento(atualizarCompetenciaPagamento(pagamento,e.target.value))')
  .replace('primeiraCompetencia:mesAtual(), intervaloMeses:1 }); setEspecial','primeiraCompetencia:pagamento.competenciaMes, intervaloMeses:1 }); setEspecial');
 const file='src/pages/Financeiro.jsx',before=collect(contratoHotfix(execFileSync('git',['show',`45e840a:${file}`],{encoding:'utf8'}))),now=collect(fs.readFileSync(file,'utf8'));
 for(const [name,body]of before.funcs)assert.equal(now.funcs.get(name),body,name);
 for(const key of ['handlers','disabled','calls','calculos'])assert.deepEqual(now[key].sort(),before[key].sort(),key);
});
