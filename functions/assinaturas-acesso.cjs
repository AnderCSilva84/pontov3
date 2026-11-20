const { HttpsError } = require('firebase-functions/v2/https');
const { FieldValue } = require('firebase-admin/firestore');
const { resolverAssinatura, verificarCota } = require('./assinaturas-dominio.cjs');

// Executar dentro da mesma transação do cadastro, antes de qualquer escrita.
async function validarNovoMembro(tx, raiz, banco, grupo, ator, role, agora = Date.now(), funcionarioExistente = false) {
  if (grupo.assinaturasAtivas !== true) return;
  if (grupo.titularUid !== ator) throw new HttpsError('permission-denied', 'Somente o titular cadastra contas neste grupo.');
  if (role === 'admin') throw new HttpsError('failed-precondition', 'O grupo possui somente um administrador: o titular.');
  const assinatura = await tx.get(raiz.doc(`assinaturasGrupos/${banco.grupoId}`));
  const { plano, direitos } = resolverAssinatura(assinatura.data(), agora);
  if (plano === 'free' && role !== 'funcionario') throw new HttpsError('failed-precondition', 'No Free, cadastre até dois funcionários com login próprio.');
  if (!direitos.compartilhamento) throw new HttpsError('failed-precondition', 'O plano não permite adicionar esta conta.');
  if (role === 'funcionario') {
    // Inclui cadastros antigos sem "ativo"; somente ativo:false libera a vaga.
    const funcionarios = await tx.get(banco.collection('funcionarios'));
    const uso = funcionarios.docs.filter(doc => doc.data().ativo !== false).length;
    const cota = verificarCota(direitos, 'funcionarios', uso, funcionarioExistente ? 0 : 1);
    if (!cota.permitido) throw new HttpsError('resource-exhausted', `Seu plano permite até ${cota.limite} funcionários cadastrados.`, cota);
  }
  // Serializa inclusões concorrentes, inclusive consultas sem nenhum documento.
  tx.update(raiz.doc(`grupos/${banco.grupoId}`), { cotasRevisao: FieldValue.increment(1) });
}

module.exports = { validarNovoMembro };
