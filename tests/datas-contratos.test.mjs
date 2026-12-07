import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {parse} from '@babel/parser';

test('migração de apresentação não altera campos nativos, consultas, cálculos e operações',()=>{
 const files=execFileSync('git',['diff','92c4280','a6f1318','--name-only','--diff-filter=M','--','src'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
 const norm=n=>JSON.stringify(n,(k,v)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(k)?undefined:v);
 function collect(source){const operations=[],fields=[];const visit=n=>{if(!n||typeof n!=='object')return;
  if(n.type==='CallExpression'&&/^(collection|doc|query|where|onSnapshot|getDoc|getDocs|setDoc|updateDoc|deleteDoc|addDoc|runTransaction|operar\w*|calcular\w*|criarLancamentoFinanceiro|salvarFolhaPagamento|registrarPdf|validarPdf|autoTable|transportesDaCompetencia|adiantamentosDaCompetencia)$/.test(n.callee?.name||''))operations.push(norm(n));
  if(n.type==='JSXOpeningElement'&&['input','select','SenhaInput','Input','Campo'].includes(n.name?.name))fields.push(norm(n.attributes));
  for(const [k,v]of Object.entries(n))if(k!=='loc')Array.isArray(v)?v.forEach(visit):visit(v);
 };visit(parse(source,{sourceType:'module',plugins:['jsx']}));return {operations,fields};}
 for(const file of files){
  for(const ref of ['92c4280','a6f1318'])execFileSync('git',['cat-file','-e',`${ref}:${file}`]);
  assert.deepEqual(collect(execFileSync('git',['show',`a6f1318:${file}`],{encoding:'utf8'})),collect(execFileSync('git',['show',`92c4280:${file}`],{encoding:'utf8'})),file);
 }
});
