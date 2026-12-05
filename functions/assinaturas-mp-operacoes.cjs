const { isDeepStrictEqual } = require('node:util');
const { exigirLocal, exigirGate } = require('./assinaturas-mp-config.cjs');
const { identificador, centavosApi } = require('./assinaturas-mp-adaptador.cjs');
const { hash, reservaRef } = require('./assinaturas-reserva.cjs');
const { atualizarVigencia } = require('./assinaturas-mp-dominio.cjs');

const operacaoRef = (db, id) => {
  if (!/^mp_operacao_[a-f0-9]{64}$/.test(id)) throw new Error('Operação inválida.');
  return db.doc(`assinaturasEventos/${id}`);
};
function validarContrato(s, op, config) {
  identificador(String(s?.id));
  if (String(s.collector_id) !== config.vendedorId || String(s.application_id) !== config.applicationId
    || s.external_reference !== op.referencia || (s.payer_id != null && String(s.payer_id) !== config.compradorId)) throw new Error('Contrato não corresponde ao teste autorizado.');
  return String(s.id);
}
async function lerOperacao(db, id, opcoes) {
  exigirLocal(opcoes.config, opcoes.env);
  const ref = operacaoRef(db, id), op = (await ref.get()).data();
  if (!op || op.provedor !== 'mercado_pago' || op.ambiente !== 'teste') throw new Error('Operação não encontrada.');
  return { ref, op };
}
async function criarCheckout(db, id, parametros, opcoes = {}) {
  exigirLocal(opcoes.config, opcoes.env); exigirGate(opcoes.config, 'criacaoTeste');
  const { ref, op } = await lerOperacao(db, id, opcoes), cliente = opcoes.cliente;
  // Validação pura e identidade antes de marcar possível envio externo.
  const pedido = { ...parametros, plano: op.plano, referencia: op.referencia };
  cliente.contratoCheckout(pedido);
  await cliente.validarIdentidade();
  const lockRef = reservaRef(db, op.grupoId);
  const iniciar = await db.runTransaction(async tx => {
    const docs = await tx.getAll(ref, lockRef, db.doc(`grupos/${op.grupoId}`), db.doc(`vinculosUsuarios/${op.uid}`),
      db.doc(`grupos/${op.grupoId}/users/${op.uid}`), db.doc(`contaSolicitacoes/${op.uid}`), db.doc('assinaturasConfiguracao/mercado_pago'));
    const [atual, lock, g, v, p, e, gate] = docs.map(s => s.data());
    if (atual?.assinaturaId) return false;
    if (lock?.operacaoId !== id || atual?.externoIniciado || atual?.estado !== 'reservada'
      || opcoes.agora >= atual.expiraEm || g?.titularUid !== op.uid || g.ativo !== true || g.assinaturasAtivas !== true
      || v?.ativo !== true || v.grupoId !== op.grupoId || p?.role !== 'admin' || p.ativo === false || e?.etapa != null
      || gate?.testeLocalAtivo !== true) throw new Error('Criação bloqueada; reconcilie a operação existente.');
    const mudanca = { externoIniciado: true, estado: 'criacao_em_andamento', envioEm: opcoes.agora };
    tx.update(ref, mudanca); tx.update(lockRef, mudanca); return true;
  });
  if (!iniciar) return { assinaturaId: (await ref.get()).data().assinaturaId, repetida: true };
  try {
    const s = await cliente.criarAssinatura(pedido), assinaturaId = validarContrato(s, op, opcoes.config);
    const url = new URL(s.init_point);
    if (url.protocol !== 'https:' || url.hostname !== 'www.mercadopago.com.br' || url.username || url.password
      || !url.pathname.startsWith('/subscriptions/')) throw new Error('Checkout hospedado inválido.');
    await vincularContrato(db, id, s, opcoes);
    return { assinaturaId, checkoutUrl: url.href };
  } catch {
    await db.runTransaction(async tx => {
      const docs = await tx.getAll(ref, lockRef);
      if (docs[1].data()?.operacaoId !== id) throw new Error('Reserva mudou durante a criação.');
      tx.update(ref, { estado: 'resultado_incerto' }); tx.update(lockRef, { estado: 'resultado_incerto' });
    });
    throw new Error('Resultado de criação incerto. Não repetir; reconciliar.');
  }
}
async function vincularContrato(db, id, assinatura, opcoes) {
  const { ref, op } = await lerOperacao(db, id, opcoes), assinaturaId = validarContrato(assinatura, op, opcoes.config);
  const lockRef = reservaRef(db, op.grupoId), vinculo = db.doc(`assinaturasEventos/mp_vinculo_${hash(assinaturaId)}`);
  await db.runTransaction(async tx => {
    const docs = await tx.getAll(ref, lockRef, vinculo);
    const [atual, lock, anterior] = docs.map(s => s.data());
    if (lock?.operacaoId !== id || !atual?.externoIniciado || (atual.assinaturaId && atual.assinaturaId !== assinaturaId)
      || (anterior && anterior.operacaoId !== id)) throw new Error('Vínculo de contrato conflitante.');
    tx.update(ref, { assinaturaId, estado: 'checkout_pendente' });
    tx.update(lockRef, { assinaturaId, estado: 'checkout_pendente' });
    tx.set(vinculo, { operacaoId: id, grupoId: op.grupoId, uid: op.uid, provedor: 'mercado_pago', ambiente: 'teste' });
  });
  return assinaturaId;
}
async function buscarTodos(buscar) {
  const todos = [];
  for (let offset = 0; offset < 1000; offset += 100) {
    const pagina = await buscar(offset);
    if (!Array.isArray(pagina?.results) || !Number.isSafeInteger(pagina.paging?.total) || pagina.paging.total < 0
      || pagina.paging.offset !== offset || pagina.paging.limit !== 100 || pagina.results.length > 100) throw new Error('Paginação financeira incompleta.');
    todos.push(...pagina.results);
    if (todos.length === pagina.paging.total) return todos;
    if (!pagina.results.length || todos.length > pagina.paging.total) throw new Error('Paginação financeira inconsistente.');
  }
  throw new Error('Volume financeiro exige revisão.');
}
async function reconciliarCriacao(db, id, opcoes = {}) {
  const { op } = await lerOperacao(db, id, opcoes);
  if (!op.externoIniciado) return { semEnvio: true };
  await opcoes.cliente.validarIdentidade();
  const resultados = await buscarTodos(offset => opcoes.cliente.buscarAssinaturas(op.referencia, offset));
  const exatas = resultados.filter(s => s.external_reference === op.referencia);
  if (exatas.length !== 1) return { incerto: true }; // ausência em busca não comprova ausência de contrato
  const s = await opcoes.cliente.consultarAssinatura(String(exatas[0].id));
  return { assinaturaId: await vincularContrato(db, id, s, opcoes) };
}
async function liberarReserva(db, id, opcoes = {}) {
  const { ref, op } = await lerOperacao(db, id, opcoes), lockRef = reservaRef(db, op.grupoId);
  if (op.riscoFinanceiro) throw new Error('Exceção financeira exige revisão antes de liberar.');
  let confirmacao = null;
  if (op.externoIniciado) {
    if (!op.assinaturaId) throw new Error('Resultado externo desconhecido; reserva mantida.');
    await opcoes.cliente.validarIdentidade();
    const assinatura = await opcoes.cliente.consultarAssinatura(op.assinaturaId);
    validarContrato(assinatura, op, opcoes.config);
    if (!['cancelled', 'canceled'].includes(assinatura.status)) throw new Error('Contrato ainda pode renovar.');
    const resumo = assinatura.summarized;
    if (!Number.isSafeInteger(resumo?.charged_quantity) || resumo.charged_quantity < 0
      || resumo.pending_charge_quantity !== 0 || centavosApi(resumo.pending_charge_amount) !== 0) throw new Error('Resumo financeiro não confirma encerramento.');
    const totalResumoCentavos = centavosApi(resumo.charged_amount);
    const faturas = await buscarTodos(offset => opcoes.cliente.buscarFaturas(op.assinaturaId, offset));
    let quantidadePaga = 0, valorPagoCentavos = 0;
    for (const f of faturas) {
      if (f.preapproval_id !== op.assinaturaId || !f.payment?.id) throw new Error('Fatura não conciliada.');
      const p = await opcoes.cliente.consultarPagamento(String(f.payment.id));
      if (String(p.collector_id) !== opcoes.config.vendedorId || p.external_reference !== op.referencia
        || String(p.id) !== String(f.payment.id) || !['approved', 'rejected', 'cancelled'].includes(p.status)
        || p.transaction_amount_refunded > 0) throw new Error('Resultado financeiro impede liberação.');
      if (p.status === 'approved') {
        quantidadePaga++; valorPagoCentavos += centavosApi(p.transaction_amount);
        const ciclo = (await db.doc(`assinaturasEventos/mp_ciclo_${hash(`${f.id}:${f.payment.id}`)}`).get()).data();
        if (!ciclo || ciclo.operacaoId !== id || ciclo.fimEm > opcoes.agora) throw new Error('Período pago não encerrado ou não conciliado.');
      }
    }
    if (quantidadePaga !== resumo.charged_quantity || valorPagoCentavos !== totalResumoCentavos) throw new Error('Histórico e resumo financeiro divergem.');
    const revalidada = await opcoes.cliente.consultarAssinatura(op.assinaturaId);
    validarContrato(revalidada, op, opcoes.config);
    if (revalidada.status !== assinatura.status || revalidada.last_modified !== assinatura.last_modified
      || !isDeepStrictEqual(revalidada.summarized, resumo)) throw new Error('Contrato mudou durante conferência financeira.');
    confirmacao = { assinaturaId: op.assinaturaId, consultadoEm: opcoes.agora };
  } else if (opcoes.agora < op.expiraEm) throw new Error('Reserva local ainda vigente.');
  return db.runTransaction(async tx => {
    const direitoRef = db.doc(`assinaturasGrupos/${op.grupoId}`), playRef = db.doc(`assinaturasEventos/inicio_play_${hash(op.grupoId)}`);
    const docs = await tx.getAll(ref, lockRef, direitoRef, playRef);
    const [atual, lock, direito, play] = docs.map(s => s.data());
    if (!isDeepStrictEqual(atual, op) || lock?.operacaoId !== id || play) throw new Error('Concorrência ou canal Play exige reconciliação.');
    const semPagamento = direito && direito.verificado !== true && !direito.pagoAte && ['pendente', 'recusado'].includes(direito.estado);
    const expirado = semPagamento ? { ...direito, estado: 'expirado', validoAte: opcoes.agora }
      : atualizarVigencia(direito, opcoes.agora);
    if (direito && (direito.provedor !== 'mercado_pago' || expirado.estado !== 'expirado'
      || direito.resultadoFinanceiro === 'incerto')) throw new Error('Direitos ou exceção financeira impedem liberação.');
    const encerrada = { estado: 'liberada_confirmada', liberadaEm: opcoes.agora,
      assinaturaEncerradaHash: expirado ? hash(JSON.stringify(expirado)) : null };
    if (expirado) tx.set(direitoRef, expirado);
    tx.update(ref, encerrada); tx.update(lockRef, encerrada);
    tx.set(db.doc(`assinaturasEventos/mp_encerramento_${hash(id)}`), { operacaoId: id, grupoId: op.grupoId,
      motivo: confirmacao ? 'contrato_cancelado_financas_encerradas' : 'reserva_sem_envio_expirada',
      direitoAnterior: expirado || null, confirmadoEm: opcoes.agora });
    return { liberada: true };
  });
}
async function exigirTitular(db, op, uid) {
  if (!uid || uid !== op.uid) throw new Error('Titular autenticado necessário.');
  const docs = await db.getAll(db.doc(`grupos/${op.grupoId}`), db.doc(`vinculosUsuarios/${uid}`),
    db.doc(`grupos/${op.grupoId}/users/${uid}`), db.doc(`contaSolicitacoes/${uid}`));
  const [g, v, p, e] = docs.map(s => s.data());
  if (g?.ativo !== true || g.titularUid !== uid || v?.ativo !== true || v.grupoId !== op.grupoId
    || p?.role !== 'admin' || p.ativo === false || e?.etapa != null) throw new Error('Titular ativo necessário.');
}
async function cancelarContrato(db, id, opcoes) {
  const { ref, op } = await lerOperacao(db, id, opcoes);
  await exigirTitular(db, op, opcoes.uidAutorizado);
  exigirGate(opcoes.config, 'alteracaoTeste');
  const c = opcoes.cliente;
  await c.validarIdentidade();
  let contrato = await c.consultarAssinatura(op.assinaturaId);
  validarContrato(contrato, op, opcoes.config);
  // PUT de cancelamento converge para estado; timeout é reconciliado por GET antes de repetir.
  if (!['cancelled', 'canceled'].includes(contrato.status)) {
    try { await c.cancelarAssinatura(op.assinaturaId); }
    catch { throw new Error('Cancelamento incerto; consultar contrato antes de repetir.'); }
    contrato = await c.consultarAssinatura(op.assinaturaId);
    validarContrato(contrato, op, opcoes.config);
  }
  if (!['cancelled', 'canceled'].includes(contrato.status)) throw new Error('Cancelamento ainda não confirmado.');
  const lockRef = reservaRef(db, op.grupoId), direitoRef = db.doc(`assinaturasGrupos/${op.grupoId}`);
  await db.runTransaction(async tx => {
    const docs = await tx.getAll(ref, lockRef, direitoRef);
    const [atual, lock, direito] = docs.map(s => s.data());
    if (lock?.operacaoId !== id || atual?.assinaturaId !== op.assinaturaId) throw new Error('Reserva mudou durante cancelamento.');
    tx.update(ref, { cancelamentoConfirmadoEm: opcoes.agora });
    tx.update(lockRef, { cancelamentoConfirmadoEm: opcoes.agora });
    if (direito?.provedor === 'mercado_pago' && direito.verificado === true) {
      tx.set(direitoRef, atualizarVigencia({ ...direito, estado: 'cancelamento_agendado', contratoRenovavel: false, renovacaoAutomatica: false }, opcoes.agora));
    }
  });
  return { cancelamentoConfirmado: true };
}
async function programarTroca(db, id, plano, opcoes) {
  require('./assinaturas-mp-adaptador.cjs').preco(plano);
  const { ref, op } = await lerOperacao(db, id, opcoes);
  await exigirTitular(db, op, opcoes.uidAutorizado);
  // Cancelar renovação vigente é pré-condição. Não altera preço nem cria nova cobrança.
  await cancelarContrato(db, id, opcoes);
  const direitoRef = db.doc(`assinaturasGrupos/${op.grupoId}`);
  return db.runTransaction(async tx => {
    const docs = await tx.getAll(ref, direitoRef, reservaRef(db, op.grupoId));
    const [atual, direito, lock] = docs.map(s => s.data());
    if (lock?.operacaoId !== id || !atual.cancelamentoConfirmadoEm || direito?.verificado !== true
      || direito.provedor !== 'mercado_pago' || direito.pagoAte <= opcoes.agora || plano === direito.plano) throw new Error('Troca não elegível.');
    tx.update(direitoRef, { estado: 'mudanca_agendada', proximoPlano: plano, trocaEm: direito.pagoAte });
    tx.update(ref, { proximoPlano: plano, trocaEm: direito.pagoAte });
    return { planoAtual: direito.plano, proximoPlano: plano, trocaEm: direito.pagoAte, exigeNovoCheckout: true };
  });
}
module.exports = { criarCheckout, vincularContrato, buscarTodos, reconciliarCriacao, liberarReserva,
  lerOperacao, validarContrato, cancelarContrato, programarTroca };
