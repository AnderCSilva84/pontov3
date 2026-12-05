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
  const chave = hash(`${uid}:${d.idempotencia}`), operacaoId = `mp_operacao_${hash(`${grupoId}:${chave}`)}`;
  const operacaoRef = db.doc(`assinaturasEventos/${operacaoId}`);
  return db.runTransaction(async tx => {
    const docs = await tx.getAll(db.doc(`grupos/${grupoId}`), db.doc(`vinculosUsuarios/${uid}`),
      banco.doc(`users/${uid}`), db.doc(`contaSolicitacoes/${uid}`), db.doc(`assinaturasGrupos/${grupoId}`), ref,
      db.doc(`assinaturasEventos/inicio_play_${hash(grupoId)}`), db.doc('assinaturasConfiguracao/mercado_pago'), operacaoRef);
    const [g, v, p, e, assinatura, reserva, play, gate, historico] = docs.map(s => s.data());
    if (g?.ativo !== true || g.titularUid !== uid || v?.ativo !== true || v.grupoId !== grupoId
      || p?.role !== 'admin' || p.ativo === false || e?.etapa != null) throw new HttpsError('permission-denied', 'Titular ativo necessário.');
    if (g.assinaturasAtivas !== true || gate?.testeLocalAtivo !== true) throw new HttpsError('failed-precondition', 'Mercado Pago desabilitado.');
    if (historico) {
      if (historico.plano !== d.plano || historico.uid !== uid) throw new HttpsError('already-exists', 'Chave já utilizada.');
      return { reservaId: ref.id, operacaoId, valorCentavos: historico.valorCentavos, estado: historico.estado };
    }
    const encerrada = assinatura?.provedor === 'mercado_pago' && assinatura.estado === 'expirado'
      && reserva?.estado === 'liberada_confirmada' && reserva.assinaturaEncerradaHash === hash(JSON.stringify(assinatura))
      && assinatura.validoAte <= agora;
    if ((assinatura && !encerrada) || play) throw new HttpsError('failed-precondition', 'Assinatura anterior aguarda reconciliação.');
    exigirReservaLivre(reserva);
    const registro = { versao: 1, provedor: 'mercado_pago', grupoId, uid, chave, plano: d.plano,
      valorCentavos, moeda: 'BRL', estado: 'reservada', criadoEm: agora, expiraEm: agora + 900000,
      operacaoId, referencia: operacaoId, externoIniciado: false, ambiente: 'teste', recontratacaoConfirmada: !!encerrada };
    tx.set(ref, registro);
    tx.create(operacaoRef, registro);
    return { reservaId: ref.id, operacaoId, valorCentavos, estado: registro.estado };
  });
}
module.exports = { reservarContratacao };
