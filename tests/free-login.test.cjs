const test=require('node:test'),assert=require('node:assert/strict');
const {permiteCompartilhamento}=require('../functions/compartilhamento.cjs');
const {permiteModulo,camposModulos}=require('../functions/permissoes-modulos.cjs');
const {resolverAssinatura}=require('../functions/assinaturas-dominio.cjs');
test('Free permite funcionário ativo, preserva cota e bloqueios comerciais',()=>{
 const grupo={ativo:true,assinaturasAtivas:true,titularUid:'admin'},perfil={role:'funcionario',ativo:true};
 assert.equal(permiteCompartilhamento(grupo,perfil,null,'f'),true);
 assert.equal(permiteCompartilhamento(grupo,{...perfil,acessoCompartilhado:false},null,'f'),false);
 assert.equal(permiteCompartilhamento(grupo,{...perfil,role:'consulta'},null,'f'),false);
 const d=resolverAssinatura(null).direitos;assert.equal(d.funcionarios,2);assert.equal(d.escritorioContabil,false);assert.equal(d.importacaoQr,false);
});
test('permissões de módulo negam conta inativa, suspensão e revogação explícita',()=>{
 for(const [modulo,campo] of Object.entries(camposModulos)){
  const p={role:'funcionario',ativo:true,permissions:{[campo]:false}};
  assert.equal(permiteModulo(p,modulo),false);
  assert.equal(permiteModulo({...p,permissions:{[campo]:true}},modulo),true);
  assert.equal(permiteModulo({...p,ativo:false,permissions:{}},modulo),false);
  assert.equal(permiteModulo({...p,acessoCompartilhado:false,permissions:{}},modulo),false);
 }
 assert.equal(permiteModulo({role:'admin'},'inexistente'),false);
});
