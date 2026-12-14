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
import {pontoFixturePlugin} from '../docs/design-system/ponto-preview.config.mjs';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';
const server=await createServer({configFile:false,cacheDir:'output/.vite-ponto-test',plugins:[pontoFixturePlugin(),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
const {PontoTimeline,PontoSincronia}=await server.ssrLoadModule('/src/components/PontoJornadaVisual.jsx');
const {default:Modulo}=await server.ssrLoadModule('/src/pages/Ponto.jsx');
test('timeline indica somente a próxima ação fornecida e mantém horários registrados',()=>{
 const etapas=['ENTRADA','SAIDA_INTERVALO','ENTRADA_INTERVALO','SAIDA'];
 for(const proximaAcao of etapas){const html=renderToStaticMarkup(h(PontoTimeline,{dia:null,proximaAcao}));assert.equal((html.match(/aria-current="step"/g)||[]).length,1);}
 const html=renderToStaticMarkup(h(PontoTimeline,{dia:{entrada:'08:00',saidaIntervalo:'12:00'},proximaAcao:'ENTRADA_INTERVALO'}));
 assert.equal((html.match(/class="registrado"/g)||[]).length,2);assert.match(html,/08:00/);assert.match(html,/12:00/);
 assert.ok(!renderToStaticMarkup(h(PontoTimeline,{proximaAcao:'ENTRADA',indisponivel:true})).includes('aria-current'));
 assert.ok(!renderToStaticMarkup(h(PontoTimeline,{dia:{entrada:'08:00',saida:'12:00'},proximaAcao:'ENCERRADO'})).includes('aria-current'));
 const semIntervalo=renderToStaticMarkup(h(PontoTimeline,{dia:{entrada:'08:00'},proximaAcao:'SAIDA'}));assert.equal((semIntervalo.match(/Próxima ação/g)||[]).length,1);assert.match(semIntervalo,/Sem registro/);
});
test('sincronia distingue conexão, armazenamento e pendências sem declarar confirmação',()=>{
 const render=fila=>renderToStaticMarkup(h(PontoSincronia,{fila}));
 const fila={pronta:true,erro:'',operacoes:[{status:'confirmado'},{status:'pendente'},{status:'recebida'}]};
 const html=render(fila);assert.match(html,/2 tentativas exigem acompanhamento/);assert.match(html,/Capturas pendentes não confirmam a jornada/);
 assert.match(render({...fila,operacoes:[]}),/Nenhuma tentativa local em aberto/);
 assert.match(render({...fila,pronta:false}),/Preparando armazenamento/);
 assert.match(render({...fila,erro:'falha'}),/Consulte o erro/);
});
test('página real preserva gates e botão de registro enquanto carrega',()=>{
 const render=user=>renderToStaticMarkup(h(Modulo,{user,rotaAtual:'/ponto',onNavigate:()=>{}}));
 assert.match(render(null),/Entrar no Tá no Ponto/);
 assert.match(render({uid:'u1',role:'consulta'}),/Acesso restrito/);
 assert.match(render({uid:'u1',role:'admin'}),/Acompanhamento de ponto/);
 const funcionario=render({uid:'u1',role:'funcionario',funcionarioId:'f1'});assert.match(funcionario,/ponto-action[^>]*|disabled/);assert.match(funcionario,/Aguardando consulta/);
});
test('AST preserva handlers, efeitos, cálculos e operações da base',()=>{
 const norm=node=>JSON.stringify(node,(key,value)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(key)?undefined:value);
 function collect(source){const funcs=new Map(),handlers=[],calls=[],calculos=[];const walk=node=>{if(!node||typeof node!=='object')return;if(node.type==='FunctionDeclaration'&&!['Ponto','PontoAcompanhamento','PontoOperacoes','formatarDataBr'].includes(node.id.name))funcs.set(node.id.name,norm(node));if(node.type==='JSXAttribute'&&/^on[A-Z]/.test(node.name.name||''))handlers.push(norm(node.value));if(node.type==='CallExpression'&&['useEffect','useResumoPonto','usePontoOperacoes','onSnapshot','query','where','collection','doc','getProximaAcao','criarOperacaoPonto','carregarDiaPorData','obterPosicaoAtual','setDoc','updateDoc'].includes(node.callee?.name))calls.push(norm(node));if(node.type==='VariableDeclarator'&&['proximaAcao','tentativaBloqueando','horasTrabalhadasMin','metaMin','progressoPct','podeRegistrar'].includes(node.id?.name))calculos.push(norm(node));for(const [k,v]of Object.entries(node))if(k!=='loc')Array.isArray(v)?v.forEach(walk):walk(v);};walk(parse(source,{sourceType:'module',plugins:['jsx']}));return {funcs,handlers,calls,calculos};}
 for(const file of ['src/pages/Ponto.jsx','src/components/PontoAcompanhamento.jsx','src/components/PontoOperacoes.jsx']){
  // Apenas os metadados de foto foram adicionados à projeção existente.
  // A cadeia snapshot -> avatar -> consulta tem regressão específica própria.
  const semMetadadosFoto=fs.readFileSync(file,'utf8').replace(/,\s*fotoPerfilUid: d\.id, temFotoPerfil: perfil\.temFotoPerfil, fotoPerfilVersao: perfil\.fotoPerfilVersao,\s*/,'');
  function semEntrada(source){if(file!=='src/pages/Ponto.jsx')return source;const ast=parse(source,{sourceType:'module',plugins:['jsx']});const fn=ast.program.body.find(n=>n.declaration?.id?.name==='Ponto').declaration;const ramo=fn.body.body.find(n=>n.type==='IfStatement'&&n.test.type==='UnaryExpression'&&n.test.operator==='!'&&n.test.argument?.name==='user');assert.ok(ramo);return source.slice(0,ramo.start)+'if(!user){return null;}'+source.slice(ramo.end);}
  // A renderização da entrada aprovada tem cobertura própria; ponto autenticado/handlers permanecem congelados.
  const before=collect(semEntrada(execFileSync('git',['show',`1b848b0:${file}`],{encoding:'utf8'}))),now=collect(semEntrada(semMetadadosFoto));
  for(const [name,body]of before.funcs)assert.equal(now.funcs.get(name),body,name);
  assert.deepEqual(now.handlers,before.handlers,`${file}: handlers`);assert.deepEqual(now.calls,before.calls,`${file}: consultas/efeitos`);assert.deepEqual(now.calculos,before.calculos,`${file}: cálculos`);
 }
});
