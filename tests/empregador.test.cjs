const test=require('node:test'),assert=require('node:assert/strict');
const {validarEmpregador}=require('../functions/empregador.cjs');
test('identificação normaliza espaços/documento sem presumir dados ausentes',()=>{
 assert.deepEqual(validarEmpregador({nome:' Empresa   QA ',documento:'123.456.789-01'}),{nome:'Empresa QA',documento:'123.456.789-01',endereco:''});
 assert.equal(validarEmpregador({nome:'QA',documento:'12.ABC.345/01DE-35'}).documento,'12.ABC.345/01DE-35');
});
test('identificação rejeita campos extras, controles, tipos e limites',()=>{
 for(const d of [null,[],{nome:''},{nome:1},{nome:'x'.repeat(161)},{nome:'QA',documento:'<x>'},{nome:'QA',endereco:'x'.repeat(301)},{nome:'QA\nOutra'},{nome:'QA',grupoId:'outro'}])assert.throws(()=>validarEmpregador(d),{code:'invalid-argument'});
});
