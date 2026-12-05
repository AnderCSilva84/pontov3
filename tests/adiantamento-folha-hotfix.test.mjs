import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {adiantamentosDaCompetencia} from '../functions/adiantamentos-calculos.mjs';
import {atualizarCompetenciaPagamento,atualizarDataPagamento,totaisFolhaExibida,rubricasAdiantamentosRecibo} from '../src/utils/adiantamentosFolha.js';

const folha={competencia:'2026-11',salarioBase:2000,divisorHoras:220,inssAutomatico:false,inss:0,adiantamentos:0};
const simples={id:'simples-ficticio',funcionarioId:'ficticia',tipo:'adiantamento',valor:200,descricao:'Adiantamento fictício',parcelamento:{versao:1,quantidade:1,primeiraCompetencia:'2026-11',intervaloMeses:1}};
const registros=[simples,{...simples,id:'parcelado-a',valor:375,descricao:'Parcelado fictício A',parcelamento:{versao:1,quantidade:5,primeiraCompetencia:'2026-10',intervaloMeses:1}},{...simples,id:'parcelado-b',valor:100,descricao:'Parcelado fictício B',parcelamento:{versao:1,quantidade:4,primeiraCompetencia:'2026-10',intervaloMeses:1}}];
const automaticos=itens=>adiantamentosDaCompetencia(itens,'ficticia','2026-11');
const total=itens=>totaisFolhaExibida(folha,false,undefined,automaticos(itens));

test('R$200 já compõem o desconto: múltiplos, repetição, outros meses e funcionárias',()=>{
 const antes=JSON.stringify(registros),com=total([...registros,simples]),sem=total(registros.slice(1));
 assert.equal(com.adiantamentosAutomaticos,300);assert.equal(com.parcelasAdiantamentos.length,3);
 assert.equal(Math.round((sem.liquido-com.liquido)*100),20000);
 assert.equal(total([{...simples,funcionarioId:'outra'}]).adiantamentosAutomaticos,0);
 assert.equal(adiantamentosDaCompetencia([simples],'ficticia','2026-12').total,0);
 assert.equal(JSON.stringify(registros),antes);
});
test('folha aberta acompanha inclusão, alteração e retirada do adiantamento',()=>{
 assert.equal(total(registros.slice(1)).adiantamentosAutomaticos,100);
 assert.equal(total(registros).adiantamentosAutomaticos,300);
 assert.equal(total([{...simples,valor:250},...registros.slice(1)]).adiantamentosAutomaticos,350);
 assert.equal(total(registros.slice(1)).adiantamentosAutomaticos,100);
});
test('folhas fechadas de qualquer versão preservam exatamente seus valores',()=>{
 for(const calculoVersao of [undefined,1,2,3]){
  const fechada={...folha,calculoVersao,status:'paga',proventos:2000,descontos:150,liquido:1850,adiantamentosAutomaticos:0,parcelasAdiantamentos:[]};
  const r=totaisFolhaExibida(fechada,true,{total:500,itens:[]},automaticos(registros));
  assert.equal(r.liquido,1850);assert.equal(r.descontos,150);assert.deepEqual(r.parcelasAdiantamentos,[]);
 }
});
test('cadastro simples acompanha mês/data retroativos e preserva programação explícita',()=>{
 const p={tipo:'adiantamento',quantidadeParcelas:1,dataPagamento:'2026-12-03',competenciaMes:'2026-12',primeiraCompetencia:'2026-12'};
 const mes=atualizarCompetenciaPagamento(p,'2026-11');assert.equal(mes.primeiraCompetencia,'2026-11');
 const data=atualizarDataPagamento(p,'2026-11-13');assert.equal(data.competenciaMes,'2026-11');assert.equal(data.primeiraCompetencia,'2026-11');
 assert.equal(atualizarCompetenciaPagamento({...p,primeiraCompetencia:'2027-01'},'2026-11').primeiraCompetencia,'2027-01');
 assert.equal(atualizarCompetenciaPagamento({...p,quantidadeParcelas:5},'2026-11').primeiraCompetencia,'2026-12');
 assert.equal(atualizarDataPagamento({...p,competenciaMes:'2027-01'},'2026-11-13').competenciaMes,'2027-01');
 assert.equal(atualizarDataPagamento({...p,tipo:'salario'},'2026-11-13').competenciaMes,'2026-12');
 assert.equal(p.primeiraCompetencia,'2026-12');
});
test('recibo discrimina cada lançamento uma vez e não reconstrói detalhes históricos',()=>{
 const rubricas=rubricasAdiantamentosRecibo(total(registros));assert.equal(rubricas.length,3);
 assert.equal(rubricas.reduce((s,r)=>s+r.valor,0),300);assert.equal(rubricas.filter(r=>r.valor===200).length,1);
 assert.equal(rubricas.find(r=>r.valor===200).referencia,'Integral');
 assert.deepEqual(rubricasAdiantamentosRecibo({adiantamentosAutomaticos:200}),[{descricao:'Adiantamentos automáticos',referencia:'Total registrado',valor:200}]);
});

const server=await createServer({configFile:false,plugins:[react()],cacheDir:'output/issue30/.vite-tests',optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
test('painel de Descontos explicita valor já incluído e cada adiantamento',async()=>{
 const {ParcelasNaFolha}=await server.ssrLoadModule('/src/components/Adiantamentos.jsx');
 const html=renderToStaticMarkup(h(ParcelasNaFolha,{totais:total(registros),compacto:true}));
 assert.match(html,/Já incluídos nos descontos da folha/);assert.match(html,/200,00/);assert.match(html,/300,00/);assert.match(html,/Integral/);assert.match(html,/Não repita os valores/);
});
test('PDF novo contém a rubrica integral de R$200 e mantém totais congelados',async()=>{
 const {gerarReciboFinanceiro}=await server.ssrLoadModule('/src/utils/exportarReciboFinanceiro.js');
 const item={...folha,...total(registros),tipo:'salario',funcionarioNome:'Pessoa Fictícia',competenciaMes:'2026-11',dataPagamento:'2026-12-03',valorLiquido:1700,empregador:{nome:'Empregador Fictício'}};
 const antes=JSON.stringify(item),arquivo=await gerarReciboFinanceiro(item),bytes=Buffer.from(await arquivo.blob.arrayBuffer()),texto=bytes.toString('latin1');
 assert.match(texto,/Integral/);assert.match(texto,/200,00/);assert.equal(JSON.stringify(item),antes);
 fs.mkdirSync('output/issue30',{recursive:true});fs.writeFileSync('output/issue30/contracheque-ficticio.pdf',bytes);
});

test('PDF reemitido restaura identificação sem alterar descontos, empregado ou histórico',async()=>{
 const {identificarContracheque}=await import('../src/utils/identificacaoContracheque.js');
 const {gerarReciboFinanceiro}=await server.ssrLoadModule('/src/utils/exportarReciboFinanceiro.js');
 const item={...folha,...total(registros),tipo:'salario',funcionarioNome:'Pessoa Ficticia',cpf:'CPF ficticio',competenciaMes:'2026-11',dataPagamento:'2026-12-03',valorLiquido:1700,empregador:null};
 const antes=JSON.stringify(item);
 const novo=identificarContracheque(item,{nome:'Responsavel Ficticio '+ 'Sobrenome '.repeat(10),documento:'Documento ficticio',endereco:'Endereco ficticio '.repeat(15)},true);
 const arquivo=await gerarReciboFinanceiro(novo),bytes=Buffer.from(await arquivo.blob.arrayBuffer()),texto=bytes.toString('latin1');
 for(const t of ['Responsavel Ficticio','Documento ficticio','Pessoa Ficticia','CPF ficticio','Integral','200,00','1.700,00'])assert.ok(texto.includes(t),t);
 assert.equal(JSON.stringify(item),antes);fs.writeFileSync('output/issue30/contracheque-reemitido-ficticio.pdf',bytes);
});
