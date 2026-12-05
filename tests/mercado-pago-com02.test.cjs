const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { criarAdaptador, centavosApi } = require('../functions/assinaturas-mp-adaptador.cjs');
const { criarTransporteHttp } = require('../functions/assinaturas-mp-transporte.cjs');
const { configuracaoPadrao, configuracaoAmbiente } = require('../functions/assinaturas-mp-config.cjs');
const { mesDaAncora, periodoMensal } = require('../functions/assinaturas-mp-ciclos.cjs');
const { projetar, atualizarVigencia, DIA } = require('../functions/assinaturas-mp-dominio.cjs');
const config = { ...configuracaoPadrao, habilitado: true };
const env = { GCLOUD_PROJECT: 'demo-com01', FUNCTIONS_EMULATOR: 'true', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8893' };
test('COM02: valores de API numéricos e textuais com centavos, sem coerção de nulos ou frações indevidas', () => {
  for (const valor of [14.9, '14.90', '14.9']) assert.equal(centavosApi(valor), 1490);
  for (const valor of [null, undefined, true, '', '14,90', '14.901', 14.901, Infinity, {}]) assert.throws(() => centavosApi(valor));
});
test('COM02 HTTP: cinco controles separados; configuração padrão não comunica nem cria', async () => {
  const fechada = configuracaoAmbiente({});
  for (const nome of ['habilitado', 'comunicacaoTeste', 'criacaoTeste', 'alteracaoTeste', 'notificacoesTeste', 'webProducao']) assert.equal(fechada[nome], false);
  let chamadas = 0;
  const c = criarAdaptador({ config, env, accessToken: randomUUID(), fetchImpl: async () => { chamadas++; throw new Error('não executar'); } });
  await assert.rejects(c.validarIdentidade(), /inconclusiva/);
  await assert.rejects(c.criarAssinatura({}), /desabilitada/);
  await assert.rejects(c.cancelarAssinatura('123'), /desabilitada/);
  assert.equal(chamadas, 0);
});
test('COM02 HTTP: wire autenticado, identidade antes de POST, payload mensal, sem retry/idempotência presumida', async () => {
  const chamadas = [], aberto = { ...config, comunicacaoTeste: true, criacaoTeste: true, alteracaoTeste: true };
  const c = criarAdaptador({ config: aberto, env, accessToken: randomUUID(), fetchImpl: async (url, op) => {
    chamadas.push({ url, op });
    return new Response(JSON.stringify(url.endsWith('/users/me') ? { id: config.vendedorId, site_id: 'MLB', tags: ['test_user'] }
      : { id: 'assinatura', collector_id: config.vendedorId, application_id: config.applicationId }), { status: 200 });
  } });
  await c.criarAssinatura({ plano: 'ouro', referencia: 'referencia123', email: 'teste@example.invalid', retorno: 'https://example.invalid' });
  assert.equal(chamadas.length, 2);
  assert.ok(chamadas[0].url.endsWith('/users/me')); assert.equal(chamadas[1].op.method, 'POST');
  assert.equal(chamadas[1].url, 'https://api.mercadopago.com/preapproval');
  assert.equal(chamadas[1].op.redirect, 'error');
  assert.match(chamadas[1].op.headers.Authorization, /^Bearer /);
  assert.equal('X-Idempotency-Key' in chamadas[1].op.headers, false);
  assert.equal(JSON.parse(chamadas[1].op.body).auto_recurring.transaction_amount, 29.9);
  await c.cancelarAssinatura('assinatura');
  assert.deepEqual(JSON.parse(chamadas.at(-1).op.body), { status: 'cancelled' });
  await assert.rejects(c.atualizarContrato('assinatura', { auto_recurring: { transaction_amount: 1 } }), /não permitida/);
  await c.consultarContestacao('123');
  assert.equal(chamadas.at(-1).op.headers['X-Caller-Id'], config.vendedorId);
});
test('COM02 HTTP: vendedor incorreto impede POST, erro e corpo remoto não vazam, timeout não repete', async () => {
  const aberto = { ...config, comunicacaoTeste: true, criacaoTeste: true };
  let chamadas = 0;
  const c = criarAdaptador({ config: aberto, env, accessToken: randomUUID(), fetchImpl: async () => { chamadas++; return new Response(JSON.stringify({ id: 'outra-conta' })); } });
  await assert.rejects(c.criarAssinatura({ plano: 'prata', referencia: 'ref123', email: 't@example.invalid', retorno: 'https://example.invalid' }), /não confirmado/);
  assert.equal(chamadas, 1);
  for (const resposta of [() => new Response('segredo-remoto', { status: 500 }), () => new Response('invalido'), () => new Response('{}', { status: 302 })]) {
    const enviar = criarTransporteHttp({ config: aberto, env, accessToken: randomUUID(), fetchImpl: async () => resposta() });
    await assert.rejects(enviar({ method: 'POST', caminho: '/preapproval', corpo: {} }), e => e.incerto && !e.message.includes('segredo-remoto'));
  }
  chamadas = 0;
  const enviar = criarTransporteHttp({ config: aberto, env, accessToken: randomUUID(), timeoutMs: 5,
    fetchImpl: async (_url, op) => { chamadas++; return new Promise((_, reject) => op.signal.addEventListener('abort', () => reject(new Error('conteudo-sigiloso')))); } });
  await assert.rejects(enviar({ method: 'POST', caminho: '/preapproval', corpo: {} }), e => e.incerto === true);
  assert.equal(chamadas, 1);
  await assert.rejects(enviar({ method: 'GET', caminho: '//evil.invalid' }), /não permitido/);
});
test('COM02: calendário mensal preserva âncora dia 31 e ano bissexto; data de retry deslocada falha', () => {
  const ancora = Date.parse('2028-01-31T12:00:00Z');
  assert.equal(new Date(mesDaAncora(ancora, 1)).toISOString(), '2028-02-29T12:00:00.000Z');
  assert.equal(new Date(mesDaAncora(ancora, 2)).toISOString(), '2028-03-31T12:00:00.000Z');
  assert.throws(() => periodoMensal(ancora, Date.parse('2028-02-28T12:00:00Z')));
});
test('COM02: relógio expira aprovação antiga, aplica carência e recupera com pagamento posterior', () => {
  const inicio = Date.parse('2026-12-01T12:00:00Z'), fim = mesDaAncora(inicio, 1);
  const prova = { plano: 'prata', valorCentavos: 1490, moeda: 'BRL', inicioEm: inicio, fimEm: fim, statusPagamento: 'approved', statusAssinatura: 'authorized' };
  const ativo = projetar(prova, null, inicio);
  assert.equal(atualizarVigencia(ativo, fim).estado, 'carencia');
  assert.equal(projetar(prova, ativo, fim + 3 * DIA).estado, 'expirado');
  const recuperada = projetar({ ...prova, inicioEm: fim, fimEm: mesDaAncora(inicio, 2) }, atualizarVigencia(ativo, fim), fim + DIA);
  assert.equal(recuperada.estado, 'ativo'); assert.equal(recuperada.pagoAte, mesDaAncora(inicio, 2));
  assert.equal(projetar({ ...prova, statusPagamento: 'pending' }, null, fim).verificado, false);
});
