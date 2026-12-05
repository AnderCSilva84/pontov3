const { HttpsError } = require('firebase-functions/v2/https');
const { bancoDoUsuario } = require('./grupos-contexto.cjs');
const { catalogo, resolverAssinatura } = require('./assinaturas-dominio.cjs');
const { exigirLocal } = require('./assinaturas-mp-config.cjs');
const { reservaRef, hash } = require('./assinaturas-reserva.cjs');
const { reservarContratacao } = require('./assinaturas-mp.cjs');
const { criarCheckout } = require('./assinaturas-mp-operacoes.cjs');

// As opções são exclusivas do servidor; nenhum gate/cliente/URL vem do navegador.
async function consultarCheckoutWeb(db, request, opcoes = {}) {
  if (!request.data || Array.isArray(request.data) || Object.keys(request.data).length) throw new HttpsError('invalid-argument', 'A consulta não recebe parâmetros de pagamento.');
  const banco = await bancoDoUsuario(db, request.auth?.uid), uid = request.auth.uid;
  if (!banco.grupoId) return { habilitado: false, elegivel: false, estado: 'indisponivel' };
  const grupoId = banco.grupoId, agora = opcoes.agora || Date.now();
  return db.runTransaction(async tx => {
    const docs = await tx.getAll(db.doc(`grupos/${grupoId}`), db.doc(`vinculosUsuarios/${uid}`),
      banco.doc(`users/${uid}`), db.doc(`contaSolicitacoes/${uid}`), db.doc(`assinaturasGrupos/${grupoId}`),
      reservaRef(db, grupoId), db.doc(`assinaturasEventos/inicio_play_${hash(grupoId)}`), db.doc('assinaturasConfiguracao/mercado_pago'));
    const [g, v, p, e, assinatura, reserva, play, gate] = docs.map(s => s.data());
    if (g?.ativo !== true || v?.ativo !== true || v.grupoId !== grupoId || p?.ativo === false) throw new HttpsError('permission-denied', 'O acesso ao grupo mudou.');
    const titular = g.titularUid === uid && p?.role === 'admin' && e?.etapa == null;
    const direito = resolverAssinatura(assinatura, agora);
    let estado = assinatura?.estado || 'disponivel';
    if (['ativo', 'carencia', 'cancelamento_agendado', 'mudanca_agendada'].includes(estado) && direito.plano === 'free') estado = 'expirado';
    if (assinatura?.provedor === 'google_play' || play || reserva?.provedor === 'google_play') estado = 'outro_canal';
    else if (reserva && reserva.estado !== 'liberada_confirmada' && direito.plano === 'free'
      && !['recusado', 'revogado', 'expirado'].includes(estado)) estado = reserva.estado === 'checkout_pendente' ? 'pendente' : 'processando';
    const encerrada = assinatura?.provedor === 'mercado_pago' && assinatura.estado === 'expirado'
      && reserva?.estado === 'liberada_confirmada' && reserva.assinaturaEncerradaHash === hash(JSON.stringify(assinatura))
      && assinatura.validoAte <= agora;
    const livre = (!assinatura || encerrada) && !play && (!reserva || reserva.estado === 'liberada_confirmada');
    let habilitado = false;
    try { exigirLocal(opcoes.config, opcoes.env); habilitado = opcoes.simulacao === true || opcoes.checkoutPwaAutorizado === true; } catch { /* gates ausentes fechados */ }
    if (!titular) estado = 'somente_titular';
    else if (!habilitado && estado === 'disponivel') estado = 'indisponivel';
    return { habilitado, elegivel: habilitado && titular && g.assinaturasAtivas === true && gate?.testeLocalAtivo === true && livre,
      titular, estado, provedor: assinatura?.provedor || reserva?.provedor || null,
      plano: direito.plano, validoAte: direito.validoAte, proximoPlano: assinatura?.proximoPlano || null,
      trocaEm: assinatura?.trocaEm || null, periodicidade: 'mensal', catalogo,
      tentativaEncerrada: reserva?.estado === 'liberada_confirmada' };
  });
}
async function iniciarCheckoutWeb(db, request, opcoes = {}) {
  exigirLocal(opcoes.config, opcoes.env);
  if (!opcoes.simulacao && opcoes.checkoutPwaAutorizado !== true) throw new HttpsError('failed-precondition', 'Contratação web indisponível.');
  const d = request.data;
  if (!d || Array.isArray(d) || Object.keys(d).sort().join(',') !== 'idempotencia,periodicidade,plano'
    || d.periodicidade !== 'mensal') throw new HttpsError('invalid-argument', 'Confirme um plano mensal.');
  const reserva = await reservarContratacao(db, { auth: request.auth, data: { plano: d.plano, idempotencia: d.idempotencia } }, opcoes);
  const r = await criarCheckout(db, reserva.operacaoId, { email: opcoes.emailCompradorTeste, retorno: opcoes.retornoCheckout }, opcoes);
  if (r.repetida || !r.checkoutUrl) return { estado: 'processando', operacaoId: reserva.operacaoId };
  if (opcoes.simulacao) {
    if (typeof opcoes.urlCheckoutSimulado !== 'function') throw new Error('Checkout simulado indisponível.');
    return { estado: 'pendente', simulacao: true, checkoutUrl: opcoes.urlCheckoutSimulado(reserva.operacaoId), operacaoId: reserva.operacaoId };
  }
  return { estado: 'pendente', checkoutUrl: r.checkoutUrl, operacaoId: reserva.operacaoId };
}
module.exports = { consultarCheckoutWeb, iniciarCheckoutWeb };
