const { randomUUID } = require('node:crypto');
const { exigirLocal, exigirGate } = require('./assinaturas-mp-config.cjs');
const { processarOperacao } = require('./assinaturas-mp-ciclos.cjs');
const { hash, reservaRef } = require('./assinaturas-reserva.cjs');
const { lerOperacao, buscarTodos } = require('./assinaturas-mp-operacoes.cjs');

async function registrarExcecao(db, evento, opcoes) {
  const c = opcoes.cliente;
  const recurso = evento.topico === 'topic_claims_integration_wh'
    ? await c.consultarReclamacao(evento.recursoId) : await c.consultarContestacao(evento.recursoId);
  if (String(recurso.id) !== evento.recursoId) throw new Error('Exceção de outro recurso.');
  let pagamentos;
  if (evento.topico === 'topic_claims_integration_wh') {
    if (recurso.resource !== 'payment' || !recurso.players?.some(p => String(p.user_id) === opcoes.config.vendedorId)) return;
    pagamentos = [recurso.resource_id];
  } else pagamentos = recurso.payments;
  if (!Array.isArray(pagamentos) || pagamentos.length < 1 || pagamentos.length > 20
    || pagamentos.some(id => !/^\d{1,20}$/.test(String(id)))) return; // formato desconhecido exige revisão, sem inferir associação
  for (const id of pagamentos) {
    const p = await c.consultarPagamento(String(id));
    if (String(p.id) !== String(id) || String(p.collector_id) !== opcoes.config.vendedorId
      || String(p.payer?.id) !== opcoes.config.compradorId) throw new Error('Pagamento de exceção não autorizado.');
    const { ref, op } = await lerOperacao(db, p.external_reference, opcoes);
    const faturas = await buscarTodos(offset => c.buscarFaturas(op.assinaturaId, offset));
    if (!faturas.some(f => f.preapproval_id === op.assinaturaId && String(f.payment?.id) === String(id))) throw new Error('Exceção não associada ao contrato.');
    const lockRef = reservaRef(db, op.grupoId);
    await db.runTransaction(async tx => {
      const docs = await tx.getAll(ref, lockRef);
      if (docs[1].data()?.operacaoId !== op.operacaoId) throw new Error('Exceção de operação anterior exige revisão.');
      tx.update(ref, { riscoFinanceiro: true }); tx.update(lockRef, { riscoFinanceiro: true });
      tx.set(db.doc(`assinaturasEventos/mp_risco_${hash(`${evento.topico}:${evento.recursoId}:${id}`)}`), {
        operacaoId: op.operacaoId, grupoId: op.grupoId, topico: evento.topico, estado: 'revisao_necessaria', confirmadoEm: opcoes.agora });
    });
  }
}

async function processarNotificacao(db, eventoId, opcoes = {}) {
  exigirLocal(opcoes.config, opcoes.env); exigirGate(opcoes.config, 'notificacoesTeste');
  if (!/^mp_inbox_[a-f0-9]{64}$/.test(eventoId)) throw new Error('Evento inválido.');
  const ref = db.doc(`assinaturasEventos/${eventoId}`), lease = randomUUID();
  const evento = await db.runTransaction(async tx => {
    const e = (await tx.get(ref)).data();
    if (!e || e.estado === 'processado' || e.leaseAte > opcoes.agora) return null;
    if (e.ambiente !== 'teste' || e.provedor !== 'mercado_pago') throw new Error('Ambiente do evento não confirmado.');
    tx.update(ref, { lease, leaseAte: opcoes.agora + 60000, tentativas: (e.tentativas || 0) + 1 });
    return e;
  });
  if (!evento) return { duplicado: true };
  let estado = 'processado';
  try {
    const c = opcoes.cliente;
    await c.validarIdentidade();
    let referencia;
    if (evento.topico === 'payment') referencia = (await c.consultarPagamento(evento.recursoId)).external_reference;
    else if (evento.topico === 'subscription_preapproval') referencia = (await c.consultarAssinatura(evento.recursoId)).external_reference;
    else if (evento.topico === 'subscription_authorized_payment') referencia = (await c.consultarFatura(evento.recursoId)).external_reference;
    else {
      // Reclamação/chargeback são pistas de risco. Não revogar por corpo não assinado.
      if (['topic_claims_integration_wh', 'topic_chargebacks_wh'].includes(evento.topico)) await registrarExcecao(db, evento, opcoes);
      estado = 'revisao_necessaria';
    }
    if (referencia) {
      const r = await processarOperacao(db, referencia, eventoId, opcoes);
      if (r.incerto) estado = 'revisao_necessaria';
    }
    else estado = 'revisao_necessaria';
  } catch { estado = (evento.tentativas || 0) >= 7 ? 'revisao_necessaria' : 'retentar'; }
  await db.runTransaction(async tx => {
    if ((await tx.get(ref)).data()?.lease !== lease) return;
    tx.update(ref, { estado, leaseAte: 0, ...(estado === 'retentar' ? { retomarEm: opcoes.agora + 60000 } : { processadoEm: opcoes.agora }) });
  });
  // Somente códigos fixos: sem URL, payload, IDs de cliente ou mensagens do provedor.
  opcoes.log?.({ componente: 'mercado_pago', resultado: estado });
  return { estado };
}
async function retomarNotificacoes(db, opcoes) {
  exigirLocal(opcoes.config, opcoes.env); exigirGate(opcoes.config, 'notificacoesTeste');
  const snapshots = await db.collection('assinaturasEventos').where('fila', '==', 'mp_webhook').where('estado', 'in', ['recebido', 'retentar']).limit(100).get();
  const resultados = [];
  for (const s of snapshots.docs) {
    const e = s.data();
    if (s.id.startsWith('mp_inbox_') && (!e.retomarEm || e.retomarEm <= opcoes.agora)) resultados.push(await processarNotificacao(db, s.id, opcoes));
  }
  return resultados;
}
module.exports = { processarNotificacao, retomarNotificacoes };
