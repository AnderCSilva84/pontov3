const { createHmac, timingSafeEqual } = require('node:crypto');
const { exigirLocal } = require('./assinaturas-mp-config.cjs');
const { identificador } = require('./assinaturas-mp-adaptador.cjs');
const { hash } = require('./assinaturas-reserva.cjs');
const topicos = Object.freeze(['payment', 'subscription_preapproval', 'subscription_authorized_payment',
  'subscription_preapproval_plan', 'topic_claims_integration_wh', 'topic_chargebacks_wh']);

function validarNotificacao(req, segredo, agora = Date.now()) {
  if (typeof segredo !== 'string' || !segredo) throw new Error('Segredo de webhook ausente.');
  if (req.method !== 'POST') throw new Error('Método inválido.');
  const id = identificador(req.query?.['data.id']);
  const requestId = req.headers?.['x-request-id'], assinatura = req.headers?.['x-signature'];
  if (typeof requestId !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(requestId)
    || typeof assinatura !== 'string' || assinatura.length > 512) throw new Error('Assinatura inválida.');
  const partes = assinatura.split(',').map(v => v.trim().split('='));
  if (partes.length !== 2 || partes.some(p => p.length !== 2) || new Set(partes.map(p => p[0])).size !== 2) throw new Error('Assinatura inválida.');
  const { ts, v1 } = Object.fromEntries(partes);
  if (!/^\d{10,13}$/.test(ts || '') || !/^[a-fA-F0-9]{64}$/.test(v1 || '')) throw new Error('Assinatura inválida.');
  const tempo = Number(ts) * (ts.length === 10 ? 1000 : 1);
  if (!Number.isSafeInteger(agora) || Math.abs(agora - tempo) > 300000) throw new Error('Notificação fora da tolerância.');
  const esperado = createHmac('sha256', segredo).update(`id:${id.toLowerCase()};request-id:${requestId};ts:${ts};`).digest();
  if (!timingSafeEqual(esperado, Buffer.from(v1, 'hex'))) throw new Error('Assinatura inválida.');
  if (!topicos.includes(req.body?.type) || String(req.body?.data?.id).toLowerCase() !== id.toLowerCase()) throw new Error('Recurso inconsistente.');
  // O corpo não é coberto pelo HMAC: tipo é só uma pista, nunca prova financeira.
  return { recursoId: id, topico: req.body.type, entregaId: hash(`${id.toLowerCase()}:${requestId}:${ts}:${v1}`) };
}
async function receberNotificacao(db, req, opcoes = {}) {
  exigirLocal(opcoes.config, opcoes.env);
  const evento = validarNotificacao(req, opcoes.segredo, opcoes.agora);
  const ref = db.doc(`assinaturasEventos/mp_inbox_${evento.entregaId}`);
  return db.runTransaction(async tx => {
    const s = await tx.get(ref);
    if (s.exists) return { status: 200, duplicado: true, eventoId: ref.id };
    tx.create(ref, { ...evento, provedor: 'mercado_pago', ambiente: 'teste', fila: 'mp_webhook', estado: 'recebido', recebidoEm: opcoes.agora || Date.now() });
    return { status: 201, duplicado: false, eventoId: ref.id };
  });
}
module.exports = { topicos, validarNotificacao, receberNotificacao };
