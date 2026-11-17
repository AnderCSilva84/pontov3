// Executar da raiz: node scripts/gerar-recibo-qa.cjs. Apenas fixture fictícia de androidTest.
const fs=require('node:fs'),vm=require('node:vm');
const {jsPDF}=require('jspdf'),{autoTable}=require('jspdf-autotable');
const fonte=fs.readFileSync('src/utils/exportarReciboFinanceiro.js','utf8').replace(/^import .*;\r?\n/gm,'').replace(/export function /g,'function ');
const c=vm.createContext({jsPDF,autoTable,logoUrl:''});vm.runInContext(fonte+';globalThis.gerar=gerarReciboFinanceiro;',c);
c.logoDados='data:image/png;base64,'+fs.readFileSync('src/assets/ta-no-ponto.png').toString('base64');
vm.runInContext('adicionarLogo=async pdf=>pdf.addImage(logoDados,"PNG",14,10,28,28);',c);
(async()=>{
 const base={valor:120,valorLiquido:120,funcionarioNome:'Ana fictícia',empregador:{versao:1,nome:'Empresa QA',documento:'12345678901',endereco:'Rua QA 123'},dataPagamento:'2026-11-16',competenciaMes:'2026-11',descricao:'Teste fictício de PDF'};
 const longo={...base,empregador:{...base.empregador,nome:'Empresa fictícia de teste com identificação extensa '.repeat(3).slice(0,160),endereco:'Endereço fictício para testar quebra de linha e margem. '.repeat(6).slice(0,300)},funcionarioNome:'Pessoa fictícia com nome extenso para conferir assinatura '.repeat(2),descricao:'Descrição fictícia longa para validar margens e quebra de linha. '.repeat(4)};
 const casos=[['recibo-qa',{...base,tipo:'vale'}],['recibo-longo-qa',{...longo,tipo:'vale'}],['contracheque-qa',{...longo,tipo:'salario',salarioBase:2000,valor:2000,valorLiquido:2000,proventos:2000,parcelasAdiantamentos:Array.from({length:24},(_,i)=>({descricao:'Parcela fictícia para testar paginação '+i,numero:1,quantidade:2,valor:10}))}],['especial-qa',{...longo,tipo:'ferias',tipoLabel:'Férias',detalhamento:Array.from({length:28},(_,i)=>({descricao:'Verba fictícia extensa de teste '+i,valor:10}))}]];
 fs.mkdirSync('android/app/src/androidTest/assets',{recursive:true});
 for(const [nome,dados]of casos){const r=await c.gerar(dados);fs.writeFileSync('android/app/src/androidTest/assets/'+nome+'.pdf',Buffer.from(await r.blob.arrayBuffer()));}
})().catch(e=>{console.error(e);process.exitCode=1;});
