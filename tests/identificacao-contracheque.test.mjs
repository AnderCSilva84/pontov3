import test from 'node:test';
import assert from 'node:assert/strict';
import {identificarContracheque} from '../src/utils/identificacaoContracheque.js';
test('abertura comum preserva snapshot histórico vazio ou preenchido',()=>{
 for(const empregador of [null,{nome:'Original'}]){const item={empregador,descontos:200,valorLiquido:1800};assert.equal(identificarContracheque(item,{nome:'Atual'}),item);}
});
test('reemissão explícita usa somente identificação atual sem mutar valores ou histórico',()=>{
 const item={empregador:null,funcionarioNome:'Pessoa fictícia',competenciaMes:'2026-11',descontos:200,valorLiquido:1800};const antes=JSON.stringify(item);
 const r=identificarContracheque(item,{nome:'Responsável fictício',documento:'Documento fictício'},true);
 assert.equal(r.empregador.nome,'Responsável fictício');assert.equal(r.empregador.endereco,'');assert.equal(r.descontos,200);assert.equal(r.valorLiquido,1800);assert.equal(r.funcionarioNome,item.funcionarioNome);assert.equal(r.competenciaMes,item.competenciaMes);assert.equal(JSON.stringify(item),antes);
});
test('cadastro ausente não produz identificação inventada',()=>{for(const d of [null,{}, {nome:' '}])assert.throws(()=>identificarContracheque({},d,true),/Salve/);});
