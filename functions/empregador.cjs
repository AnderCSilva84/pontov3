const { HttpsError } = require('firebase-functions/v2/https');
function validarEmpregador(dados) {
  if (!dados || typeof dados !== 'object' || Array.isArray(dados) || Object.keys(dados).some(k => !['nome','documento','endereco'].includes(k))) throw new HttpsError('invalid-argument', 'Dados do empregador inválidos.');
  const resultado = {};
  for (const [campo, limite] of [['nome',160],['documento',30],['endereco',300]]) {
    const valor = dados[campo] ?? '';
    if (typeof valor !== 'string' || valor.length > limite || /[\u0000-\u001f\u007f]/.test(valor)) throw new HttpsError('invalid-argument', 'Confira os campos do empregador.');
    resultado[campo] = valor.trim().replace(/\s+/g, ' ');
  }
  if (!resultado.nome) throw new HttpsError('invalid-argument', 'Informe o nome do empregador.');
  if (resultado.documento) {
    // Campo declaratório: não presume validade fiscal ou titularidade.
    if (!/^[A-Za-z0-9.\-/\s]+$/.test(resultado.documento)) throw new HttpsError('invalid-argument', 'Confira o documento informado.');
  }
  return resultado;
}
async function fotografarEmpregador(tx, db) {
  const dados = (await tx.get(db.doc('escritorioConfiguracoes/empregador'))).data();
  return dados ? { versao: 1, ...validarEmpregador({ nome: dados.nome, documento: dados.documento, endereco: dados.endereco }) } : null;
}
module.exports = { validarEmpregador, fotografarEmpregador };
