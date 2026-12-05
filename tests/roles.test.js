import test from "node:test";
import assert from "node:assert/strict";
import { canAccessPonto, canCreateTasks, canManageUsers, normalizeRole } from "../src/utils/roles.js";
import { resolverRotaUsuario } from '../src/utils/rotas.js';

test('alimentação é uma rota da própria conta sem exigir vínculo de ponto',()=>{
 for(const role of ['admin','funcionario','consulta'])assert.equal(resolverRotaUsuario({role,uid:'pessoa-sem-vinculo'},'/alimentacao'),'/alimentacao');
 assert.equal(resolverRotaUsuario(null,'/alimentacao'),'/ponto');
});
test('funcionária sem perfil de cuidadora acessa receitas, sem habilitar cuidados',()=>{
 assert.equal(resolverRotaUsuario({role:'funcionario',babaCuidadora:false},'/lembretes'),'/lembretes');
 assert.equal(resolverRotaUsuario({role:'consulta'},'/lembretes'),'/ponto');
});

test('comprovantes pessoais exigem funcionário vinculado a grupo', () => {
  assert.equal(resolverRotaUsuario({ role: 'funcionario', grupoId: 'casa-a' }, '/meus-comprovantes'), '/meus-comprovantes');
  assert.equal(resolverRotaUsuario({ role: 'funcionario' }, '/meus-comprovantes'), '/ponto');
  assert.equal(resolverRotaUsuario({ role: 'consulta', grupoId: 'casa-a' }, '/meus-comprovantes'), '/ponto');
});

test("normaliza nomes alternativos de perfil", () => {
  assert.equal(normalizeRole("Funcionária"), "funcionario");
  assert.equal(normalizeRole("Administrador"), "admin");
});

test("mantém privilégios obrigatórios do administrador", () => {
  const admin = { role: "admin", permissions: { manageUsers: false, createTasks: false } };
  assert.equal(canManageUsers(admin), true);
  assert.equal(canCreateTasks(admin), true);
});

test("funcionária acessa ponto mas não cria tarefas por padrão", () => {
  const funcionaria = { role: "funcionario" };
  assert.equal(canAccessPonto(funcionaria), true);
  assert.equal(canCreateTasks(funcionaria), false);
});

test('administrador controla módulos sem delegar gestão de usuários ao funcionário',()=>{
 const user={role:'funcionario',permissions:{accessPonto:false,accessCompras:false,accessTarefas:true,accessAdmin:true,manageUsers:true,createTasks:true}};
 assert.equal(canAccessPonto(user),false);assert.equal(canManageUsers(user),false);assert.equal(canCreateTasks(user),false);
 assert.equal(resolverRotaUsuario(user,'/ponto'),'/conta');assert.equal(resolverRotaUsuario(user,'/lista-compras'),'/conta');assert.equal(resolverRotaUsuario(user,'/tarefas'),'/tarefas');
});
