const { HttpsError } = require('firebase-functions/v2/https');
const { bancoDoUsuario } = require('./grupos-contexto.cjs');
const { config, hash } = require('./assinaturas-play.cjs');

// Apenas primeira compra QA. Não concede direitos, ativa grupo ou reconhece compra.
async function autorizarInicioCompraPlayTeste(raiz, request, agora = Date.now()) {
  const d = request.data;
  if (!d || typeof d !== 'object' || Array.isArray(d) || Object.keys(d).length !== 1 || !Object.hasOwn(config.produtos, d.produtoId)) {
    throw new HttpsError('invalid-argument', 'Selecione um produto de teste válido.');
  }
  const uid = request.auth?.uid, banco = await bancoDoUsuario(raiz, uid);
  if (!banco.grupoId) throw new HttpsError('failed-precondition', 'Grupo não preparado para homologação.');
  const grupoId = banco.grupoId;
  const reserva = raiz.doc(`assinaturasEventos/inicio_play_${hash(grupoId)}`);
  return raiz.runTransaction(async tx => {
    const docs = await tx.getAll(raiz.doc('assinaturasConfiguracao/google_play'), raiz.doc(`grupos/${grupoId}`),
      raiz.doc(`vinculosUsuarios/${uid}`), banco.doc(`users/${uid}`), raiz.doc(`contaSolicitacoes/${uid}`),
      raiz.doc(`assinaturasGrupos/${grupoId}`), reserva);
    const [c, g, v, p, e, direito, anterior] = docs.map(s => s.data());
    if (g?.ativo !== true || g.titularUid !== uid || v?.ativo !== true || v.grupoId !== grupoId
      || p?.role !== 'admin' || p.ativo === false || e?.etapa != null) {
      throw new HttpsError('permission-denied', 'Somente o titular ativo pode iniciar este teste.');
    }
    if (g.assinaturasAtivas !== true || c?.homologacaoAtiva !== true || c.inicioCompraTesteAtivo !== true
      || c.entregaTesteAtiva !== true || c.direitosHomologados !== true || c.reconhecimentoTesteAtivo !== true
      || !Array.isArray(c.gruposPermitidos) || !c.gruposPermitidos.includes(grupoId)) {
      throw new HttpsError('failed-precondition', 'Início de compra de teste desabilitado.');
    }
    if (direito) throw new HttpsError('failed-precondition', 'Consulte a assinatura existente antes de outra compra.');
    if (anterior?.ate > agora) throw new HttpsError('resource-exhausted', 'Há uma tentativa recente. Consulte as compras antes de tentar novamente.');
    // Reserva entre aparelhos; inclusive cancelamento/erro mantém a pausa conservadora.
    const ate = agora + 15 * 60000;
    tx.set(reserva, { versao: 1, uid, grupoId, produtoId: d.produtoId, criadoEm: agora, ate });
    return { autorizada: true, teste: true, produtoId: d.produtoId, validoAte: ate };
  });
}
module.exports = { autorizarInicioCompraPlayTeste };
