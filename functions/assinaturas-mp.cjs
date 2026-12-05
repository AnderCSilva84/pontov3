const { HttpsError } = require('firebase-functions/v2/https');
const { bancoDoUsuario } = require('./grupos-contexto.cjs');
const { exigirLocal } = require('./assinaturas-mp-config.cjs');
const { preco } = require('./assinaturas-mp-adaptador.cjs');
const { hash, reservaRef, exigirReservaLivre } = require('./assinaturas-reserva.cjs');

async function reservarContratacao(db, request, opcoes = {}) {
  exigirLocal(opcoes.config, opcoes.env);
  const d = request.data;
  if (!d || Object.keys(d).sort().join(',') !== 'idempotencia,plano'
    || !/^[a-zA-Z0-9_-]{16,100}$/.test(d.idempotencia || '')) throw new HttpsError('invalid-argument', 'Solicitação inválida.');
  const valorCentavos = preco(d.plano), uid = request.auth?.uid;
  const banco = await bancoDoUsuario(db, uid), grupoId = banco.grupoId;
  if (!grupoId) throw new HttpsError('failed-precondition', 'Grupo necessário.');
  const ref = reservaRef(db, grupoId), agora = opcoes.agora || Date.now();
  return db.runTransaction(async tx => {
    const docs = await tx.getAll(db.doc(`grupos/${grupoId}`), db.doc(`vinculosUsuarios/${uid}`),
      banco.doc(`users/${uid}`), db.doc(`contaSolicitacoes/${uid}`), db.doc(`assinaturasGrupos/${grupoId}`), ref,
      db.doc(`assinaturasEventos/inicio_play_${hash(grupoId)}`), db.doc('assinaturasConfiguracao/mercado_pago'));
    const [g, v, p, e, assinatura, reserva, play, gate] = docs.map(s => s.data());
    if (g?.ativo !== true || g.titularUid !== uid || v?.ativo !== true || v.grupoId !== grupoId
      || p?.role !== 'admin' || p.ativo === false || e?.etapa != null) throw new HttpsError('permission-denied', 'Titular ativo necessário.');
    if (g.assinaturasAtivas !== true || gate?.testeLocalAtivo !== true) throw new HttpsError('failed-precondition', 'Mercado Pago desabilitado.');
    const chave = hash(`${uid}:${d.idempotencia}`);
    if (reserva?.chave === chave) {
      if (reserva.plano !== d.plano || reserva.provedor !== 'mercado_pago') throw new HttpsError('already-exists', 'Chave já utilizada.');
      return { reservaId: ref.id, valorCentavos: reserva.valorCentavos, estado: reserva.estado };
    }
    // Conservador: documento anterior ou autorização Play legada exige reconciliação.
    if (assinatura || play) throw new HttpsError('failed-precondition', 'Assinatura anterior aguarda reconciliação.');
    exigirReservaLivre(reserva);
    const registro = { versao: 1, provedor: 'mercado_pago', grupoId, uid, chave, plano: d.plano,
      valorCentavos, moeda: 'BRL', estado: 'reservada', criadoEm: agora };
    tx.set(ref, registro);
    return { reservaId: ref.id, valorCentavos, estado: registro.estado };
  });
}
module.exports = { reservarContratacao };
