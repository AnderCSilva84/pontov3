const { isDeepStrictEqual } = require('node:util');
const { exigirLocal } = require('./assinaturas-mp-config.cjs');
const { preco, identificador } = require('./assinaturas-mp-adaptador.cjs');
const { hash, reservaRef } = require('./assinaturas-reserva.cjs');
const { projetar } = require('./assinaturas-mp-dominio.cjs');

// Binding do ciclo é privado, criado futuramente pelo servidor após conciliação.
// COM01 não infere período pago por next_payment_date, navegador ou webhook.
async function reconciliar(db, { eventoId, cicloId }, opcoes = {}) {
  exigirLocal(opcoes.config, opcoes.env);
  identificador(eventoId); identificador(cicloId);
  const eventoRef = db.doc(`assinaturasEventos/${eventoId}`), cicloRef = db.doc(`assinaturasEventos/${cicloId}`);
  const [eventoSnap, cicloSnap] = await Promise.all([eventoRef.get(), cicloRef.get()]);
  const evento = eventoSnap.data(), ciclo = cicloSnap.data(), config = opcoes.config, cliente = opcoes.cliente;
  if (!evento || !ciclo || ciclo.provedor !== 'mercado_pago' || ciclo.ambiente !== 'teste'
    || !/^[a-zA-Z0-9_-]{1,128}$/.test(ciclo.grupoId || '') || !ciclo.uid
    || !Number.isSafeInteger(ciclo.inicioEm) || !Number.isSafeInteger(ciclo.fimEm)) throw new Error('Vínculo financeiro ausente.');
  const esperado = { payment: ciclo.pagamentoId, subscription_preapproval: ciclo.assinaturaId,
    subscription_authorized_payment: ciclo.faturaId }[evento.topico];
  if (esperado !== evento.recursoId) throw new Error('Evento exige revisão financeira específica.');
  await cliente.validarIdentidade();
  const [assinatura, fatura, pagamento] = await Promise.all([cliente.consultarAssinatura(ciclo.assinaturaId),
    cliente.consultarFatura(ciclo.faturaId), cliente.consultarPagamento(ciclo.pagamentoId)]);
  const revisao = Date.parse(pagamento.date_last_updated);
  if (String(assinatura.id) !== ciclo.assinaturaId || String(assinatura.collector_id) !== config.vendedorId
    || String(assinatura.application_id) !== config.applicationId || assinatura.external_reference !== ciclo.referencia
    || assinatura.auto_recurring?.frequency !== 1 || assinatura.auto_recurring?.frequency_type !== 'months'
    || assinatura.auto_recurring?.currency_id !== 'BRL' || assinatura.auto_recurring?.transaction_amount !== preco(ciclo.plano) / 100
    || String(fatura.id) !== ciclo.faturaId || fatura.preapproval_id !== ciclo.assinaturaId
    || String(fatura.payment?.id) !== ciclo.pagamentoId || String(pagamento.id) !== ciclo.pagamentoId
    || String(pagamento.collector_id) !== config.vendedorId || pagamento.external_reference !== ciclo.referencia
    || pagamento.currency_id !== 'BRL' || pagamento.transaction_amount !== preco(ciclo.plano) / 100
    || !Number.isSafeInteger(revisao) || revisao > opcoes.agora
    || !['pending', 'authorized', 'paused', 'cancelled', 'canceled'].includes(assinatura.status)) throw new Error('Prova financeira inconsistente.');
  const status = pagamento.transaction_amount_refunded > 0 ? 'refunded' : pagamento.status;
  const prova = { plano: ciclo.plano, valorCentavos: preco(ciclo.plano), moeda: 'BRL',
    statusPagamento: status, statusAssinatura: assinatura.status, inicioEm: ciclo.inicioEm, fimEm: ciclo.fimEm };
  const direitoRef = db.doc(`assinaturasGrupos/${ciclo.grupoId}`), lockRef = reservaRef(db, ciclo.grupoId);
  const versaoRef = db.doc(`assinaturasEventos/mp_recurso_${hash(ciclo.pagamentoId)}`);
  return db.runTransaction(async tx => {
    const docs = await tx.getAll(eventoRef, cicloRef, direitoRef, lockRef, versaoRef);
    const [e, c, anterior, lock, versao] = docs.map(s => s.data());
    if (!isDeepStrictEqual(c, ciclo)) throw new Error('Ciclo alterado durante consulta.');
    if (lock?.provedor !== 'mercado_pago' || lock.grupoId !== ciclo.grupoId || lock.uid !== ciclo.uid
      || lock.plano !== ciclo.plano || (anterior && anterior.provedor !== 'mercado_pago')) throw new Error('Canal ou reserva inconsistente.');
    const digest = hash(JSON.stringify(prova));
    if (e.estado === 'processado') return { duplicado: true };
    if (versao && revisao < versao.revisao) {
      tx.update(eventoRef, { estado: 'obsoleto' }); return { obsoleto: true };
    }
    if (versao?.revisao === revisao && versao.digest !== digest) throw new Error('Revisão financeira conflitante.');
    const direito = projetar(prova, anterior, opcoes.agora);
    // Campos financeiros não reconhecidos mantêm o bloqueio sem conceder direito.
    if (!['approved', 'pending', 'in_process', 'authorized', 'rejected', 'cancelled', 'refunded', 'charged_back'].includes(status)) {
      tx.update(lockRef, { estado: 'resultado_incerto' });
      tx.update(eventoRef, { estado: 'revisao_necessaria' });
      return { incerto: true };
    }
    tx.set(direitoRef, direito);
    tx.set(versaoRef, { revisao, digest, pagamentoId: ciclo.pagamentoId });
    tx.update(eventoRef, { estado: 'processado', processadoEm: opcoes.agora });
    tx.update(lockRef, { estado: 'aguardando_reconciliacao', atualizadoEm: opcoes.agora });
    return { estado: direito.estado };
  });
}
module.exports = { reconciliar };
