// Executar da raiz: node scripts/gerar-recibo-qa.cjs. Apenas fixture fictícia de androidTest.
const fs=require('node:fs'),vm=require('node:vm');
const {jsPDF}=require('jspdf'),{autoTable}=require('jspdf-autotable');
const fonte=fs.readFileSync('src/utils/exportarReciboFinanceiro.js','utf8').replace(/^import .*;\r?\n/gm,'').replace(/export function /g,'function ');
const c=vm.createContext({jsPDF,autoTable,logoUrl:''});vm.runInContext(fonte+';globalThis.gerar=gerarReciboFinanceiro;',c);
(async()=>{const r=await c.gerar({tipo:'vale',valor:120,valorLiquido:120,funcionarioNome:'Ana fictícia',empregadorNome:'Empresa QA',endereco:'Rua QA 123',dataPagamento:'2026-11-16',competenciaMes:'2026-11',descricao:'Teste fictício de PDF'});fs.mkdirSync('android/app/src/androidTest/assets',{recursive:true});fs.writeFileSync('android/app/src/androidTest/assets/recibo-qa.pdf',Buffer.from(await r.blob.arrayBuffer()));})();
