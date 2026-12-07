const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID, createHmac } = require('node:crypto');
const { configuracaoPadrao } = require('../functions/assinaturas-mp-config.cjs');
const { reservarContratacao } = require('../functions/assinaturas-mp.cjs');
const { reservaRef } = require('../functions/assinaturas-reserva.cjs');
const { receberNotificacao } = require('../functions/assinaturas-mp-webhook.cjs');
const { reconciliar } = require('../functions/assinaturas-mp-reconciliacao.cjs');
const { criarAdaptador } = require('../functions/assinaturas-mp-adaptador.cjs');
const { resolverAssinatura } = require('../functions/assinaturas-dominio.cjs');
const agora = 1800000000000;
const config = { ...configuracaoPadrao, habilitado: true };
const env = { ...process.env, FUNCTIONS_EMULATOR: 'true' };
const opcoes = { config, env, agora };
test('COM01 integração Firestore isolado', { skip: !process.env.FIRESTORE_EMULATOR_HOST }, async t => {
  assert.match(process.env.GCLOUD_PROJECT, /^demo-/);
  assert.match(process.env.FIRESTORE_EMULATOR_HOST, /^(localhost|127\.0\.0\.1):8893$/);
  const admin = require('../functions/node_modules/firebase-admin');
  const app = admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT }, randomUUID()), db = app.firestore();
  t.after(() => app.delete());
  async function fixture() {
    const uid = randomUUID(), grupoId = `g_${uid}`;
    await db.doc(`grupos/${grupoId}`).set({ ativo: true, titularUid: uid, assinaturasAtivas: true });
    await db.doc(`vinculosUsuarios/${uid}`).set({ ativo: true, grupoId });
    await db.doc(`grupos/${grupoId}/users/${uid}`).set({ ativo: true, role: 'admin' });
    await db.doc(`grupos/${grupoId}/registros/historico`).set({ entrada: 123, preservado: true });
    await db.doc('assinaturasConfiguracao/mercado_pago').set({ testeLocalAtivo: true });
    return { uid, grupoId, request: { auth: { uid }, data: { plano: 'prata', idempotencia: randomUUID() } } };
  }
  const reservar = f => reservarContratacao(db, f.request, opcoes);
  async function evento(id, requestId = randomUUID()) {
    const segredo = randomUUID(), ts = String(agora / 1000);
    const assinatura = createHmac('sha256', segredo).update(`id:${id};request-id:${requestId};ts:${ts};`).digest('hex');
    const req = { method: 'POST', query: { 'data.id': id }, headers: { 'x-request-id': requestId, 'x-signature': `ts=${ts},v1=${assinatura}` }, body: { type: 'payment', data: { id } } };
    return { req, op: { ...opcoes, segredo }, resultado: await receberNotificacao(db, req, { ...opcoes, segredo }) };
  }
  async function financeiro() {
    const f = await fixture(); await reservar(f);
    const pagamentoId = randomUUID(), assinaturaId = randomUUID(), faturaId = randomUUID(), referencia = randomUUID(), cicloId = `mp_ciclo_${randomUUID()}`;
    const ciclo = { ...f, request: undefined, provedor: 'mercado_pago', ambiente: 'teste', plano: 'prata', pagamentoId, assinaturaId, faturaId, referencia, inicioEm: agora - 1000, fimEm: agora + 30 * 86400000 };
    delete ciclo.request;
    await db.doc(`assinaturasEventos/${cicloId}`).set(ciclo);
    const recursos = {
      '/users/me': { id: config.vendedorId, site_id: 'MLB', tags: ['test_user'] },
      [`/preapproval/${assinaturaId}`]: { id: assinaturaId, collector_id: config.vendedorId, application_id: config.applicationId, external_reference: referencia, status: 'authorized', auto_recurring: { frequency: 1, frequency_type: 'months', currency_id: 'BRL', transaction_amount: 14.9 } },
      [`/authorized_payments/${faturaId}`]: { id: faturaId, preapproval_id: assinaturaId, payment: { id: pagamentoId } },
      [`/v1/payments/${pagamentoId}`]: { id: pagamentoId, collector_id: config.vendedorId, external_reference: referencia, currency_id: 'BRL', transaction_amount: 14.9, status: 'approved', date_last_updated: new Date(agora - 100).toISOString() },
    };
    const cliente = criarAdaptador({ config, env, transporteMock: async ({ caminho }) => structuredClone(recursos[caminho]) });
    const e = await evento(pagamentoId);
    return { ...f, cicloId, ciclo, recursos, cliente, eventoId: e.resultado.eventoId,
      pagamento: recursos[`/v1/payments/${pagamentoId}`], rodar: eventoId => reconciliar(db, { eventoId: eventoId || e.resultado.eventoId, cicloId }, { ...opcoes, cliente }) };
  }
  await t.test('preço do servidor, autenticação, titularidade, campos forjados e gate próprio', async () => {
    const f = await fixture();
    await assert.rejects(reservarContratacao(db, { data: f.request.data }, opcoes), { code: 'unauthenticated' });
    await assert.rejects(reservarContratacao(db, { ...f.request, data: { ...f.request.data, preco: 1 } }, opcoes), { code: 'invalid-argument' });
    await db.doc(`grupos/${f.grupoId}`).update({ titularUid: 'outro' });
    await assert.rejects(reservar(f), { code: 'permission-denied' });
    await db.doc(`grupos/${f.grupoId}`).update({ titularUid: f.uid });
    await db.doc('assinaturasConfiguracao/mercado_pago').set({ testeLocalAtivo: false });
    await assert.rejects(reservar(f), { code: 'failed-precondition' });
    await db.doc('assinaturasConfiguracao/mercado_pago').set({ testeLocalAtivo: true });
    assert.equal((await reservar(f)).valorCentavos, 1490);
    assert.equal((await db.doc(`assinaturasGrupos/${f.grupoId}`).get()).exists, false);
  });
  await t.test('qualquer assinatura Play/MP, cancelamento pago, carência ou resultado incerto bloqueiam', async () => {
    for (const provedor of ['google_play', 'mercado_pago']) for (const estado of ['ativo', 'cancelamento_agendado', 'carencia', 'resultado_incerto', 'expirado']) {
      const f = await fixture(); await db.doc(`assinaturasGrupos/${f.grupoId}`).set({ provedor, estado, validoAte: agora + 10000 });
      await assert.rejects(reservar(f), { code: 'failed-precondition' });
    }
  });
  await t.test('idempotência e tentativas simultâneas têm apenas uma reserva persistida', async () => {
    const f = await fixture();
    const rs = await Promise.all([reservar(f), reservar(f)]);
    assert.deepEqual(rs[0], rs[1]);
    await assert.rejects(reservarContratacao(db, { ...f.request, data: { ...f.request.data, plano: 'ouro' } }, opcoes), { code: 'already-exists' });
    const g = await fixture();
    const concorrentes = await Promise.allSettled([reservar(g), reservarContratacao(db, { ...g.request, data: { plano: 'ouro', idempotencia: randomUUID() } }, opcoes)]);
    assert.equal(concorrentes.filter(r => r.status === 'fulfilled').length, 1);
  });
  await t.test('exclusão mútua Play/web concorrente e reserva Play legada vencida bloqueiam web', async () => {
    const iniciar = require('../functions/assinaturas-play-inicio-mp-local.cjs').autorizarInicioCompraPlayTeste;
    const f = await fixture();
    await db.doc('assinaturasConfiguracao/google_play').set({ homologacaoAtiva: true, inicioCompraTesteAtivo: true, entregaTesteAtiva: true, direitosHomologados: true, reconhecimentoTesteAtivo: true, gruposPermitidos: [f.grupoId] });
    const rs = await Promise.allSettled([reservar(f), iniciar(db, { auth: f.request.auth, data: { produtoId: 'ta_no_ponto_prata' } }, agora)]);
    assert.equal(rs.filter(r => r.status === 'fulfilled').length, 1);
    assert.equal((await reservaRef(db, f.grupoId).get()).exists, true);
    const g = await fixture();
    const { hash } = require('../functions/assinaturas-reserva.cjs');
    await db.doc(`assinaturasEventos/inicio_play_${hash(g.grupoId)}`).set({ ate: agora - 1 });
    await assert.rejects(reservar(g), { code: 'failed-precondition' });
  });
  await t.test('webhook repetido persiste só uma entrega, sem benefícios', async () => {
    const e = await evento(randomUUID());
    const rs = await Promise.all([receberNotificacao(db, e.req, e.op), receberNotificacao(db, e.req, e.op)]);
    assert.ok(rs.every(r => r.duplicado));
    assert.equal((await db.doc(`assinaturasEventos/${e.resultado.eventoId}`).get()).data().estado, 'recebido');
  });
  await t.test('reservas de ambos os canais bloqueiam o outro, inclusive após timeout', async () => {
    const iniciar = require('../functions/assinaturas-play-inicio-mp-local.cjs').autorizarInicioCompraPlayTeste;
    for (const primeiro of ['mercado_pago', 'google_play']) {
      const f = await fixture();
      await db.doc('assinaturasConfiguracao/google_play').set({ homologacaoAtiva: true, inicioCompraTesteAtivo: true, entregaTesteAtiva: true, direitosHomologados: true, reconhecimentoTesteAtivo: true, gruposPermitidos: [f.grupoId] });
      const play = tempo => iniciar(db, { auth: f.request.auth, data: { produtoId: 'ta_no_ponto_prata' } }, tempo);
      if (primeiro === 'mercado_pago') {
        await reservar(f); await assert.rejects(play(agora + 3600000), { code: 'resource-exhausted' });
      } else {
        await play(agora); await assert.rejects(reservar(f), { code: 'failed-precondition' });
      }
    }
  });
  await t.test('pagamento pendente não concede; aprovação concede; reprocessamento é idempotente', async () => {
    const f = await financeiro(); f.pagamento.status = 'pending';
    await f.rodar();
    assert.equal(resolverAssinatura((await db.doc(`assinaturasGrupos/${f.grupoId}`).get()).data(), agora).plano, 'free');
    f.pagamento.status = 'approved'; f.pagamento.date_last_updated = new Date(agora).toISOString();
    const e = await evento(f.ciclo.pagamentoId); await f.rodar(e.resultado.eventoId);
    assert.equal(resolverAssinatura((await db.doc(`assinaturasGrupos/${f.grupoId}`).get()).data(), agora).plano, 'prata');
    assert.deepEqual(await f.rodar(e.resultado.eventoId), { duplicado: true });
  });
  await t.test('eventos atrasados não restauram pagamento reembolsado; mesma revisão conflitante falha', async () => {
    const f = await financeiro(); await f.rodar();
    f.pagamento.status = 'refunded';
    let e = await evento(f.ciclo.pagamentoId);
    await assert.rejects(f.rodar(e.resultado.eventoId), /conflitante/);
    f.pagamento.date_last_updated = new Date(agora).toISOString(); await f.rodar(e.resultado.eventoId);
    f.pagamento.status = 'approved'; f.pagamento.date_last_updated = new Date(agora - 100).toISOString();
    e = await evento(f.ciclo.pagamentoId);
    assert.deepEqual(await f.rodar(e.resultado.eventoId), { obsoleto: true });
    assert.equal(resolverAssinatura((await db.doc(`assinaturasGrupos/${f.grupoId}`).get()).data(), agora).plano, 'free');
    assert.deepEqual((await db.doc(`grupos/${f.grupoId}/registros/historico`).get()).data(), { entrada: 123, preservado: true });
  });
  await t.test('valor, vendedor, vínculo e recurso inconsistentes não concedem direitos', async () => {
    for (const campo of ['transaction_amount', 'collector_id', 'external_reference']) {
      const f = await financeiro(); f.pagamento[campo] = campo === 'transaction_amount' ? 0.01 : 'outro';
      await assert.rejects(f.rodar(), /inconsistente/);
      assert.equal((await db.doc(`assinaturasGrupos/${f.grupoId}`).get()).exists, false);
    }
    const f = await financeiro(), e = await evento(randomUUID());
    await assert.rejects(f.rodar(e.resultado.eventoId), /revisão/);
  });
});
