const { isDeepStrictEqual } = require('node:util');
const { hash, reservaRef } = require('./assinaturas-reserva.cjs');
const { preco, centavosApi } = require('./assinaturas-mp-adaptador.cjs');
const { validarContrato, buscarTodos, lerOperacao } = require('./assinaturas-mp-operacoes.cjs');
const { reconciliar } = require('./assinaturas-mp-reconciliacao.cjs');
const { atualizarVigencia } = require('./assinaturas-mp-dominio.cjs');

// Política de serviço mensal do aplicativo; debit_date é data de débito, não prova de pagamento.
function mesDaAncora(ancora, indice) {
  if (!Number.isSafeInteger(ancora) || !Number.isSafeInteger(indice) || indice < 0 || indice > 1200) throw new Error('Ciclo inválido.');
  const inicio = new Date(ancora), destino = new Date(ancora);
  destino.setUTCDate(1); destino.setUTCMonth(destino.getUTCMonth() + indice);
  const ultimoDia = new Date(Date.UTC(destino.getUTCFullYear(), destino.getUTCMonth() + 1, 0)).getUTCDate();
  destino.setUTCDate(Math.min(inicio.getUTCDate(), ultimoDia));
  return destino.getTime();
}
function periodoMensal(ancora, debito) {
  const a = new Date(ancora), d = new Date(debito);
  const indice = (d.getUTCFullYear() - a.getUTCFullYear()) * 12 + d.getUTCMonth() - a.getUTCMonth();
  if (mesDaAncora(ancora, indice) !== debito) throw new Error('Débito fora do calendário mensal contratado.');
  return { inicioEm: debito, fimEm: mesDaAncora(ancora, indice + 1) };
}
async function prepararCiclo(db, id, faturaId, opcoes) {
  const { ref, op } = await lerOperacao(db, id, opcoes), cliente = opcoes.cliente;
  if (!op.assinaturaId) throw new Error('Contrato ainda não reconciliado.');
  await cliente.validarIdentidade();
  const [s, f] = await Promise.all([cliente.consultarAssinatura(op.assinaturaId), cliente.consultarFatura(faturaId)]);
  validarContrato(s, op, opcoes.config);
  const debito = Date.parse(f.debit_date);
  if (String(f.id) !== faturaId || f.preapproval_id !== op.assinaturaId || f.external_reference !== op.referencia
    || f.currency_id !== 'BRL' || centavosApi(f.transaction_amount) !== preco(op.plano) || !f.payment?.id
    || !Number.isSafeInteger(debito) || debito > opcoes.agora || !Number.isSafeInteger(Date.parse(f.last_modified))
    || !Number.isSafeInteger(Date.parse(s.last_modified))
    || s.auto_recurring?.frequency !== 1 || s.auto_recurring.frequency_type !== 'months') throw new Error('Fatura ou calendário inconsistente.');
  let ancoraEm = op.ancoraEm;
  if (!ancoraEm) {
    const faturas = await buscarTodos(offset => cliente.buscarFaturas(op.assinaturaId, offset));
    if (!faturas.length || !faturas.every(x => x.preapproval_id === op.assinaturaId && Number.isSafeInteger(Date.parse(x.debit_date)))) throw new Error('Histórico de ciclos incompleto.');
    ancoraEm = Math.min(...faturas.map(x => Date.parse(x.debit_date)));
  }
  const periodo = periodoMensal(ancoraEm, debito);
  const cicloId = `mp_ciclo_${hash(`${faturaId}:${f.payment.id}`)}`, cicloRef = db.doc(`assinaturasEventos/${cicloId}`);
  const periodoRef = db.doc(`assinaturasEventos/mp_periodo_${hash(faturaId)}`);
  const periodoPrivado = { ...periodo, operacaoId: id, assinaturaId: op.assinaturaId, faturaId };
  const ciclo = { provedor: 'mercado_pago', ambiente: 'teste', operacaoId: id, grupoId: op.grupoId, uid: op.uid,
    plano: op.plano, referencia: op.referencia, assinaturaId: op.assinaturaId, faturaId,
    pagamentoId: String(f.payment.id), ...periodo, recontratacaoConfirmada: op.recontratacaoConfirmada === true };
  await db.runTransaction(async tx => {
    const docs = await tx.getAll(ref, cicloRef, reservaRef(db, op.grupoId), periodoRef);
    const [atual, existente, lock, periodoAnterior] = docs.map(x => x.data());
    if (!isDeepStrictEqual(atual, op) || lock?.operacaoId !== id) throw new Error('Operação mudou durante consulta de ciclo.');
    if (existente && !isDeepStrictEqual(existente, ciclo)) throw new Error('Ciclo previamente vinculado diverge.');
    if (periodoAnterior && !isDeepStrictEqual(periodoAnterior, periodoPrivado)) throw new Error('Período da fatura mudou entre tentativas.');
    if (!existente) tx.create(cicloRef, ciclo);
    if (!periodoAnterior) tx.create(periodoRef, periodoPrivado);
    if (!atual.ancoraEm) tx.update(ref, { ancoraEm });
  });
  return cicloId;
}
async function processarOperacao(db, id, eventoId, opcoes) {
  const { op } = await lerOperacao(db, id, opcoes);
  const evento = (await db.doc(`assinaturasEventos/${eventoId}`).get()).data();
  const faturas = await buscarTodos(offset => opcoes.cliente.buscarFaturas(op.assinaturaId, offset));
  const relevantes = faturas.filter(f => (evento.topico === 'payment' && String(f.payment?.id) === evento.recursoId)
    || (evento.topico === 'subscription_authorized_payment' && String(f.id) === evento.recursoId)
    || evento.topico === 'subscription_preapproval');
  if (!relevantes.length) throw new Error('Fatura associada ainda não disponível.');
  // Uma entrega contratual pode representar vários ciclos; cada subevento tem dedup próprio.
  relevantes.sort((a, b) => Date.parse(a.debit_date) - Date.parse(b.debit_date));
  for (const f of relevantes) {
    const cicloId = await prepararCiclo(db, id, String(f.id), opcoes);
    const subId = `mp_sub_${hash(`${eventoId}:${f.id}:${f.payment?.id}`)}`, subRef = db.doc(`assinaturasEventos/${subId}`);
    await db.runTransaction(async tx => {
      if (!(await tx.get(subRef)).exists) tx.create(subRef, { topico: evento.topico, recursoId: evento.recursoId,
        estado: 'recebido', ambiente: 'teste', provedor: 'mercado_pago' });
    });
    const resultado = await reconciliar(db, { eventoId: subId, cicloId }, { ...opcoes, exigirRevisoes: true });
    if (resultado.incerto) return { incerto: true };
  }
  return { processado: true };
}
async function atualizarRelogio(db, grupoId, opcoes) {
  // Chamado pelo worker/sweep local; não consulta API nem inventa pagamento.
  require('./assinaturas-mp-config.cjs').exigirLocal(opcoes.config, opcoes.env);
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(grupoId)) throw new Error('Grupo inválido.');
  const ref = db.doc(`assinaturasGrupos/${grupoId}`);
  return db.runTransaction(async tx => {
    const anterior = (await tx.get(ref)).data(), atual = atualizarVigencia(anterior, opcoes.agora);
    if (atual && !isDeepStrictEqual(anterior, atual)) tx.set(ref, atual);
    return { estado: atual?.estado || 'free' };
  });
}
async function varrerVigencias(db, opcoes) {
  require('./assinaturas-mp-config.cjs').exigirLocal(opcoes.config, opcoes.env);
  let ultimo = null, total = 0;
  for (let pagina = 0; pagina < 10; pagina++) {
    let q = db.collection('assinaturasGrupos').where('provedor', '==', 'mercado_pago').orderBy('__name__').limit(100);
    if (ultimo) q = q.startAfter(ultimo);
    const s = await q.get();
    for (const d of s.docs) { await atualizarRelogio(db, d.id, opcoes); total++; }
    if (s.size < 100) return { total };
    ultimo = s.docs.at(-1);
  }
  return { total, limiteAtingido: true };
}
module.exports = { mesDaAncora, periodoMensal, prepararCiclo, processarOperacao, atualizarRelogio, varrerVigencias };
