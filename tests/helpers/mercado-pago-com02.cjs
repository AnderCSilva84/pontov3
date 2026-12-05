const { randomUUID, randomBytes, createHmac } = require('node:crypto');
const { configuracaoPadrao } = require('../../functions/assinaturas-mp-config.cjs');
const { criarAdaptador } = require('../../functions/assinaturas-mp-adaptador.cjs');
const { reservarContratacao } = require('../../functions/assinaturas-mp.cjs');
const { criarCheckout } = require('../../functions/assinaturas-mp-operacoes.cjs');
const { receberNotificacao } = require('../../functions/assinaturas-mp-webhook.cjs');
const config = { ...configuracaoPadrao, habilitado: true, criacaoTeste: true, alteracaoTeste: true, notificacoesTeste: true };
const env = () => ({ ...process.env, FUNCTIONS_EMULATOR: 'true' });
const idNumero = () => BigInt(`0x${randomBytes(6).toString('hex')}`).toString();
async function fixture(db, { plano = 'prata', criarReserva = true } = {}) {
  const uid = randomUUID(), grupoId = `g_${uid}`, relogio = { agora: Date.parse('2026-12-05T12:00:00Z') };
  await db.doc(`grupos/${grupoId}`).set({ titularUid: uid, ativo: true, assinaturasAtivas: true });
  await db.doc(`vinculosUsuarios/${uid}`).set({ grupoId, ativo: true });
  await db.doc(`grupos/${grupoId}/users/${uid}`).set({ role: 'admin', ativo: true });
  await db.doc(`grupos/${grupoId}/registros/historico`).set({ preservado: true, valor: 123 });
  await db.doc('assinaturasConfiguracao/mercado_pago').set({ testeLocalAtivo: true });
  const chamadas = [], recursos = {}, faturas = [], assinaturas = [];
  const estado = { falha: null, identidadeErrada: false };
  const opcoes = () => ({ config, env: env(), agora: relogio.agora, cliente, uidAutorizado: uid });
  const paginar = (items, url) => ({ paging: { total: items.length, limit: 100, offset: Number(url.searchParams.get('offset')) },
    results: items.slice(Number(url.searchParams.get('offset')), Number(url.searchParams.get('offset')) + 100) });
  const cliente = criarAdaptador({ config, env: env(), transporteMock: async req => {
    chamadas.push(structuredClone(req));
    if (req.caminho === '/users/me') return { id: estado.identidadeErrada ? 'outro' : config.vendedorId, site_id: 'MLB', tags: ['test_user'] };
    if (req.method === 'POST') {
      const s = { id: randomBytes(16).toString('hex'), external_reference: req.corpo.external_reference,
        collector_id: config.vendedorId, application_id: config.applicationId, payer_id: config.compradorId,
        status: 'pending', auto_recurring: req.corpo.auto_recurring, last_modified: new Date(relogio.agora).toISOString(),
        init_point: 'https://www.mercadopago.com.br/subscriptions/checkout?preapproval_id=ficticio' };
      recursos[`/preapproval/${s.id}`] = s; assinaturas.push(s);
      if (estado.falha === 'timeout_criacao') throw new Error('credencial-nunca-devolver');
      return structuredClone(s);
    }
    if (estado.falha === 'consulta') throw new Error('credencial-nunca-devolver');
    if (req.method === 'PUT') {
      Object.assign(recursos[req.caminho], req.corpo, { last_modified: new Date(relogio.agora).toISOString() });
      return structuredClone(recursos[req.caminho]);
    }
    const url = new URL(req.caminho, 'https://api.mercadopago.com');
    if (url.pathname === '/preapproval/search') return structuredClone(paginar(assinaturas, url));
    if (url.pathname === '/authorized_payments/search') return structuredClone(paginar(faturas.filter(f => f.preapproval_id === url.searchParams.get('preapproval_id')), url));
    if (!recursos[req.caminho]) throw new Error('Recurso fictício ausente.');
    if (req.caminho.startsWith('/preapproval/')) {
      const s = recursos[req.caminho], pagamentos = faturas.filter(f => f.preapproval_id === s.id).map(f => recursos[`/v1/payments/${f.payment.id}`]);
      const aprovados = pagamentos.filter(p => p.status === 'approved'), pendentes = pagamentos.filter(p => ['pending', 'in_process', 'authorized'].includes(p.status));
      s.summarized = { charged_quantity: aprovados.length, charged_amount: aprovados.reduce((total, p) => total + p.transaction_amount, 0),
        pending_charge_quantity: pendentes.length, pending_charge_amount: pendentes.reduce((total, p) => total + p.transaction_amount, 0) };
    }
    return structuredClone(recursos[req.caminho]);
  } });
  const request = { auth: { uid }, data: { plano, idempotencia: randomUUID() } };
  const reserva = criarReserva ? await reservarContratacao(db, request, opcoes()) : null;
  async function criar() { return criarCheckout(db, reserva.operacaoId, { email: 'comprador@example.invalid', retorno: 'https://example.invalid/retorno' }, opcoes()); }
  async function evento(topico, recursoId) {
    const segredo = randomUUID(), ts = String(Math.floor(relogio.agora / 1000)), requestId = randomUUID();
    const v1 = createHmac('sha256', segredo).update(`id:${recursoId.toLowerCase()};request-id:${requestId};ts:${ts};`).digest('hex');
    const req = { method: 'POST', query: { 'data.id': recursoId }, headers: { 'x-request-id': requestId, 'x-signature': `ts=${ts},v1=${v1}` }, body: { type: topico, data: { id: recursoId } } };
    return (await receberNotificacao(db, req, { ...opcoes(), segredo })).eventoId;
  }
  function fatura({ assinatura = assinaturas[0], debito = relogio.agora, status = 'approved', valor = assinatura.auto_recurring.transaction_amount } = {}) {
    assinatura.status = 'authorized'; assinatura.last_modified = new Date(relogio.agora).toISOString();
    const p = { id: idNumero(), external_reference: assinatura.external_reference, collector_id: config.vendedorId,
      payer: { id: config.compradorId }, currency_id: 'BRL', transaction_amount: valor,
      status, date_last_updated: new Date(relogio.agora).toISOString() };
    const f = { id: idNumero(), preapproval_id: assinatura.id, external_reference: assinatura.external_reference,
      currency_id: 'BRL', transaction_amount: valor, debit_date: new Date(debito).toISOString(),
      last_modified: new Date(relogio.agora).toISOString(), payment: { id: p.id, status }, status: 'processed' };
    recursos[`/v1/payments/${p.id}`] = p; recursos[`/authorized_payments/${f.id}`] = f; faturas.push(f);
    return { p, f };
  }
  return { db, uid, grupoId, relogio, opcoes, request, reserva, cliente, chamadas, recursos, faturas, assinaturas, estado, criar, evento, fatura };
}
module.exports = { fixture, config, env };
