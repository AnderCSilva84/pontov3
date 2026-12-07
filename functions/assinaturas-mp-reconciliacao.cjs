const { isDeepStrictEqual } = require('node:util');
const { exigirLocal } = require('./assinaturas-mp-config.cjs');
const { preco, identificador, centavosApi } = require('./assinaturas-mp-adaptador.cjs');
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
  const revisaoAssinatura = Date.parse(assinatura.last_modified), revisaoFatura = Date.parse(fatura.last_modified);
  if (opcoes.exigirRevisoes && (![revisaoAssinatura, revisaoFatura].every(v => Number.isSafeInteger(v) && v <= opcoes.agora)
    || String(assinatura.payer_id) !== config.compradorId || String(pagamento.payer?.id) !== config.compradorId)) throw new Error('Revisão ou comprador inconsistente.');
  if (String(assinatura.id) !== ciclo.assinaturaId || String(assinatura.collector_id) !== config.vendedorId
    || String(assinatura.application_id) !== config.applicationId || assinatura.external_reference !== ciclo.referencia
    || assinatura.auto_recurring?.frequency !== 1 || assinatura.auto_recurring?.frequency_type !== 'months'
    || assinatura.auto_recurring?.currency_id !== 'BRL' || centavosApi(assinatura.auto_recurring?.transaction_amount) !== preco(ciclo.plano)
    || String(fatura.id) !== ciclo.faturaId || fatura.preapproval_id !== ciclo.assinaturaId
    || String(fatura.payment?.id) !== ciclo.pagamentoId || String(pagamento.id) !== ciclo.pagamentoId
    || String(pagamento.collector_id) !== config.vendedorId || pagamento.external_reference !== ciclo.referencia
    || pagamento.currency_id !== 'BRL' || centavosApi(pagamento.transaction_amount) !== preco(ciclo.plano)
    || !Number.isSafeInteger(revisao) || revisao > opcoes.agora
    || !['pending', 'authorized', 'paused', 'cancelled', 'canceled'].includes(assinatura.status)) throw new Error('Prova financeira inconsistente.');
  const status = pagamento.transaction_amount_refunded > 0 ? 'refunded' : pagamento.status;
  const prova = { plano: ciclo.plano, valorCentavos: preco(ciclo.plano), moeda: 'BRL',
    statusPagamento: status, statusAssinatura: assinatura.status, inicioEm: ciclo.inicioEm, fimEm: ciclo.fimEm };
  const direitoRef = db.doc(`assinaturasGrupos/${ciclo.grupoId}`), lockRef = reservaRef(db, ciclo.grupoId);
  const versaoRef = db.doc(`assinaturasEventos/mp_recurso_${hash(ciclo.pagamentoId)}`);
  return db.runTransaction(async tx => {
    const docs = await tx.getAll(eventoRef, cicloRef, direitoRef, lockRef, versaoRef,
      db.doc(`grupos/${ciclo.grupoId}`), db.doc(`vinculosUsuarios/${ciclo.uid}`),
      db.doc(`grupos/${ciclo.grupoId}/users/${ciclo.uid}`), db.doc(`contaSolicitacoes/${ciclo.uid}`));
    const [e, c, anterior, lock, versao, grupo, vinculo, perfil, exclusao] = docs.map(s => s.data());
    if (opcoes.exigirRevisoes && (grupo?.ativo !== true || grupo.titularUid !== ciclo.uid
      || vinculo?.ativo !== true || vinculo.grupoId !== ciclo.grupoId || perfil?.role !== 'admin'
      || perfil.ativo === false || exclusao?.etapa != null || lock.operacaoId !== ciclo.operacaoId)) throw new Error('Titularidade mudou durante conciliação.');
    if (!isDeepStrictEqual(c, ciclo)) throw new Error('Ciclo alterado durante consulta.');
    if (lock?.provedor !== 'mercado_pago' || lock.grupoId !== ciclo.grupoId || lock.uid !== ciclo.uid
      || lock.plano !== ciclo.plano || (anterior && anterior.provedor !== 'mercado_pago')) throw new Error('Canal ou reserva inconsistente.');
    const digest = hash(JSON.stringify(prova));
    if (e.estado === 'processado') return { duplicado: true };
    if (lock.riscoFinanceiro && !['refunded', 'charged_back'].includes(status)) {
      tx.update(eventoRef, { estado: 'revisao_necessaria' }); return { incerto: true };
    }
    const revisoes = { revisao, ...(opcoes.exigirRevisoes ? { revisaoAssinatura, revisaoFatura } : {}) };
    if (versao && Object.keys(revisoes).some(k => Number.isSafeInteger(versao[k]) && revisoes[k] < versao[k])) {
      tx.update(eventoRef, { estado: 'obsoleto' }); return { obsoleto: true };
    }
    if (versao && Object.keys(revisoes).every(k => versao[k] === revisoes[k]) && versao.digest !== digest) throw new Error('Revisão financeira conflitante.');
    const recontratacao = ciclo.recontratacaoConfirmada === true && anterior?.estado === 'expirado'
      && anterior.operacaoId !== ciclo.operacaoId
      && anterior.validoAte <= opcoes.agora;
    const direito = projetar(prova, recontratacao ? null : anterior, opcoes.agora);
    // Campos financeiros não reconhecidos mantêm o bloqueio sem conceder direito.
    if (!['approved', 'pending', 'in_process', 'authorized', 'rejected', 'cancelled', 'refunded', 'charged_back'].includes(status)) {
      tx.update(lockRef, { estado: 'resultado_incerto' });
      tx.update(eventoRef, { estado: 'revisao_necessaria' });
      return { incerto: true };
    }
    tx.set(direitoRef, { ...direito, ...(ciclo.operacaoId ? { operacaoId: ciclo.operacaoId } : {}) });
    tx.set(versaoRef, { ...revisoes, digest, pagamentoId: ciclo.pagamentoId });
    tx.update(eventoRef, { estado: 'processado', processadoEm: opcoes.agora });
    tx.update(lockRef, { estado: 'aguardando_reconciliacao', atualizadoEm: opcoes.agora });
    return { estado: direito.estado };
  });
}
module.exports = { reconciliar };
