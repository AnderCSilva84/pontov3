const test = require('node:test');
const assert = require('node:assert/strict');
const { createHmac } = require('node:crypto');
const { configuracaoPadrao, exigirLocal, lerSegredos } = require('../functions/assinaturas-mp-config.cjs');
const { criarAdaptador, preco } = require('../functions/assinaturas-mp-adaptador.cjs');
const { projetar, DIA } = require('../functions/assinaturas-mp-dominio.cjs');
const { resolverAssinatura } = require('../functions/assinaturas-dominio.cjs');
const { validarNotificacao } = require('../functions/assinaturas-mp-webhook.cjs');
const agora = 1800000000000;
const config = { ...configuracaoPadrao, habilitado: true };
const env = { FUNCTIONS_EMULATOR: 'true', GCLOUD_PROJECT: 'demo-com01', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8893' };
function notificacao(id = 'ABC123', segredo = 'segredo-efemero-unitario') {
  const ts = String(agora / 1000), requestId = 'requisicao-1';
  const v1 = createHmac('sha256', segredo).update(`id:${id.toLowerCase()};request-id:${requestId};ts:${ts};`).digest('hex');
  return { method: 'POST', query: { 'data.id': id }, headers: { 'x-request-id': requestId, 'x-signature': `ts=${ts},v1=${v1}` },
    body: { type: 'payment', data: { id } } };
}
const prova = delta => ({ plano: 'prata', valorCentavos: 1490, moeda: 'BRL', inicioEm: agora - DIA,
  fimEm: agora + 29 * DIA, statusPagamento: 'approved', statusAssinatura: 'authorized', ...delta });
test('COM01: gates fechados, produção e segredos ausentes falham sem expor valores', () => {
  assert.throws(() => exigirLocal(undefined, env));
  for (const c of [{ ...config, ambiente: 'producao' }, { ...config, vendedorId: 'outro' }, { ...config, applicationId: '909885982963145' }]) assert.throws(() => exigirLocal(c, env));
  for (const e of [{ ...env, GCLOUD_PROJECT: 'ponto-app-1c55a' }, { ...env, FIRESTORE_EMULATOR_HOST: 'externo:443' }, {}]) assert.throws(() => exigirLocal(config, e));
  assert.throws(() => lerSegredos({}), /ausentes/);
  assert.throws(() => criarAdaptador({ config, env }), /Access Token/);
});
test('COM01: contrato usa catálogo servidor, mensal BRL e nenhum POST', async () => {
  const chamadas = [];
  const cliente = criarAdaptador({ config, env, transporteMock: async r => { chamadas.push(r); return { id: config.vendedorId, site_id: 'MLB', tags: ['test_user'] }; } });
  for (const [plano, centavos] of [['prata', 1490], ['ouro', 2990], ['diamante', 4990]]) {
    assert.equal(preco(plano), centavos);
    const c = cliente.contratoCheckout({ plano, referencia: 'reserva123', email: 'comprador@example.invalid', retorno: 'https://example.invalid/retorno', valor: 0.01 });
    assert.deepEqual(c.auto_recurring, { frequency: 1, frequency_type: 'months', transaction_amount: centavos / 100, currency_id: 'BRL' });
    assert.equal(c.status, 'pending'); assert.equal('card_token_id' in c, false);
  }
  assert.throws(() => preco('free'));
  assert.equal(chamadas.length, 0);
  await cliente.validarIdentidade(); await cliente.consultarPagamento('123');
  assert.ok(chamadas.every(r => r.method === 'GET'));
  assert.throws(() => cliente.consultarPagamento('../users/me'));
});
test('COM01: vendedor fictício validado pelo recurso, nunca pelo prefixo do token', async () => {
  for (const usuario of [{ id: 'outro', site_id: 'MLB', tags: ['test_user'] }, { id: config.vendedorId, site_id: 'MLB', tags: [] }]) {
    const c = criarAdaptador({ config, env, transporteMock: async () => usuario });
    await assert.rejects(c.validarIdentidade(), /não confirmado/);
  }
  const c = criarAdaptador({ config, env, transporteMock: async () => { throw new Error('conteudo-sigiloso'); } });
  await assert.rejects(c.consultarPagamento('123'), { message: 'Consulta financeira inconclusiva.' });
});
test('COM01: HMAC conhecido, query original, tolerância, duplicidade de headers e corpo divergente', () => {
  const req = notificacao();
  assert.equal(validarNotificacao(req, 'segredo-efemero-unitario', agora).recursoId, 'ABC123');
  for (const alterar of [r => { r.method = 'GET'; }, r => { r.query['data.id'] = ['ABC123']; },
    r => { r.query['data.id'] = 'outra'; }, r => { r.body.data.id = 'outra'; },
    r => { r.headers['x-signature'] += ',ts=1800000000'; }, r => { r.headers['x-request-id'] = ['req']; },
    r => { r.body.type = 'forjado'; }]) {
    const r = structuredClone(req); alterar(r); assert.throws(() => validarNotificacao(r, 'segredo-efemero-unitario', agora));
  }
  assert.throws(() => validarNotificacao(req, 'errado', agora));
  assert.throws(() => validarNotificacao(req, '', agora));
  assert.throws(() => validarNotificacao(req, 'segredo-efemero-unitario', agora + 300001));
});
test('COM01: primeira recusa, pendência e autorização sem captura não concedem direito nem carência', () => {
  for (const statusPagamento of ['pending', 'rejected', 'authorized', 'in_process']) {
    const r = projetar(prova({ statusPagamento }), null, agora);
    assert.equal(resolverAssinatura(r, agora).plano, 'free'); assert.notEqual(r.estado, 'carencia');
  }
  assert.equal(resolverAssinatura(projetar(null, null, agora), agora).plano, 'free');
});
test('COM01: pagamento confirmado, renovação, cancelamento e três dias desde fim pago', () => {
  const ativo = projetar(prova(), null, agora), fim = ativo.pagoAte;
  assert.equal(resolverAssinatura(ativo, agora).plano, 'prata');
  const renovado = projetar(prova({ inicioEm: fim, fimEm: fim + 30 * DIA }), ativo, fim);
  assert.equal(renovado.pagoAte, fim + 30 * DIA);
  const cancelado = projetar(prova({ statusPagamento: 'pending', statusAssinatura: 'cancelled' }), ativo, agora);
  assert.equal(cancelado.estado, 'cancelamento_agendado'); assert.equal(cancelado.validoAte, fim);
  assert.equal(projetar(prova({ statusPagamento: 'pending', statusAssinatura: 'cancelled' }), cancelado, fim).estado, 'expirado');
  for (const delta of [0, 2 * DIA, 3 * DIA - 1]) {
    const r = projetar(prova({ statusPagamento: 'rejected' }), ativo, fim + delta);
    assert.equal(r.estado, 'carencia'); assert.equal(r.validoAte, fim + 3 * DIA);
    assert.equal(resolverAssinatura(r, fim + delta).plano, 'prata');
  }
  const expirado = projetar(prova({ statusPagamento: 'rejected' }), ativo, fim + 3 * DIA);
  assert.equal(resolverAssinatura(expirado, fim + 3 * DIA).plano, 'free');
  assert.equal(expirado.pagoAte, fim);
});
test('COM01: trocas antes do ciclo, valor forjado e período inválido recusados; reembolso/contestação revogam', () => {
  const ativo = projetar(prova(), null, agora);
  for (const delta of [{ plano: 'ouro', valorCentavos: 2990 }, { valorCentavos: 1 }, { moeda: 'USD' }, { inicioEm: agora + 1 }]) {
    assert.throws(() => projetar(prova(delta), ativo, agora));
  }
  for (const statusPagamento of ['refunded', 'charged_back']) assert.equal(resolverAssinatura(projetar(prova({ statusPagamento }), ativo, agora), agora).plano, 'free');
  const revogado = projetar(prova({ statusPagamento: 'refunded' }), ativo, agora);
  assert.equal(resolverAssinatura(projetar(prova(), revogado, agora), agora).plano, 'free');
  const agendada = { ...ativo, estado: 'mudanca_agendada', proximoPlano: 'ouro', trocaEm: ativo.pagoAte };
  const r = projetar(prova({ plano: 'ouro', valorCentavos: 2990, inicioEm: ativo.pagoAte, fimEm: ativo.pagoAte + 30 * DIA }), agendada, ativo.pagoAte);
  assert.equal(r.plano, 'ouro');
});
module.exports = { config, env, notificacao, agora };
