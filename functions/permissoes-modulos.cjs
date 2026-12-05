// Compartilhado pelo cliente e servidor. Administração nunca é delegada ao funcionário.
const camposModulos = { ponto: 'accessPonto', tarefas: 'accessTarefas', compras: 'accessCompras', alimentacao: 'accessAlimentacao', avisos: 'accessAvisos', cuidados: 'accessCuidados' };
function permiteModulo(perfil, modulo) {
  if (!Object.hasOwn(camposModulos, modulo)) return false;
  if (!perfil || perfil.ativo === false) return false;
  if (perfil.role === 'admin') return true;
  if (perfil.acessoCompartilhado === false) return false;
  return perfil.permissions?.[camposModulos[modulo]] !== false;
}
module.exports = { camposModulos, permiteModulo };
