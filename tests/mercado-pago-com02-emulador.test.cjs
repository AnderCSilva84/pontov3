const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { fixture } = require('./helpers/mercado-pago-com02.cjs');
const { criarCheckout, reconciliarCriacao, liberarReserva, cancelarContrato, programarTroca } = require('../functions/assinaturas-mp-operacoes.cjs');
const { reservarContratacao } = require('../functions/assinaturas-mp.cjs');
const { processarNotificacao, retomarNotificacoes } = require('../functions/assinaturas-mp-worker.cjs');
const { mesDaAncora, atualizarRelogio } = require('../functions/assinaturas-mp-ciclos.cjs');
const { reservaRef } = require('../functions/assinaturas-reserva.cjs');
const { resolverAssinatura } = require('../functions/assinaturas-dominio.cjs');
const DIA = 86400000;
test('COM02 Firestore: ciclos, reservas e worker', { skip: !process.env.FIRESTORE_EMULATOR_HOST }, async t => {
  assert.match(process.env.GCLOUD_PROJECT, /^demo-/);
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8893');
  const admin = require('../functions/node_modules/firebase-admin');
  const app = admin.initializeApp({ projectId: process.env.GCLOUD_PROJECT }, randomUUID()), db = app.firestore();
  t.after(() => app.delete());
  const direito = async f => (await db.doc(`assinaturasGrupos/${f.grupoId}`).get()).data();
  async function processar(f, p) {
    const id = await f.evento('payment', p.id);
    const r = await processarNotificacao(db, id, f.opcoes());
    assert.equal(r.estado, 'processado'); return id;
  }
  await t.test('primeiras contratações aprovada, pendente e recusada com binding automático autenticado', async () => {
    for (const status of ['approved', 'pending', 'rejected']) {
      const f = await fixture(db); await f.criar(); const { p } = f.fatura({ status });
      await processar(f, p);
      const d = await direito(f);
      assert.equal(resolverAssinatura(d, f.relogio.agora).plano, status === 'approved' ? 'prata' : 'free');
      if (status !== 'approved') assert.notEqual(d.estado, 'carencia');
      assert.equal(f.chamadas.filter(c => c.method === 'POST').length, 1);
    }
  });
  await t.test('renovação recusada, início de carência, recuperação e renovação seguinte aprovada', async () => {
    const f = await fixture(db); await f.criar(); const primeiro = f.fatura(); await processar(f, primeiro.p);
    const inicio = f.relogio.agora, fim = (await direito(f)).pagoAte;
    f.relogio.agora = fim;
    const renovacao = f.fatura({ status: 'rejected' }); await processar(f, renovacao.p);
    assert.equal((await direito(f)).estado, 'carencia');
    assert.equal((await direito(f)).validoAte, fim + 3 * DIA);
    f.relogio.agora = fim + DIA;
    renovacao.p.status = 'approved'; renovacao.p.date_last_updated = new Date(f.relogio.agora).toISOString();
    renovacao.f.payment.status = 'approved'; renovacao.f.last_modified = renovacao.p.date_last_updated;
    await processar(f, renovacao.p);
    assert.equal((await direito(f)).estado, 'ativo');
    assert.equal((await direito(f)).pagoAte, mesDaAncora(inicio, 2));
    f.relogio.agora = mesDaAncora(inicio, 2);
    const proxima = f.fatura(); await processar(f, proxima.p);
    assert.equal((await direito(f)).pagoAte, mesDaAncora(inicio, 3));
  });
  await t.test('fim da carência e expiração definitiva ocorrem pelo relógio sem novos pagamentos', async () => {
    const f = await fixture(db); await f.criar(); const { p } = f.fatura(); await processar(f, p);
    const fim = (await direito(f)).pagoAte;
    f.relogio.agora = fim; await atualizarRelogio(db, f.grupoId, f.opcoes());
    assert.equal((await direito(f)).estado, 'carencia');
    f.relogio.agora = fim + 3 * DIA; await atualizarRelogio(db, f.grupoId, f.opcoes());
    assert.equal((await direito(f)).estado, 'expirado');
    assert.equal(resolverAssinatura(await direito(f), f.relogio.agora).plano, 'free');
    await assert.rejects(liberarReserva(db, f.reserva.operacaoId, f.opcoes()), /renovar/);
  });
  await t.test('nova tentativa de pagamento da mesma fatura mantém o período e recupera sem duplicar ciclo', async () => {
    const f = await fixture(db); await f.criar(); const inicial = f.fatura(); await processar(f, inicial.p);
    const fim = (await direito(f)).pagoAte; f.relogio.agora = fim;
    const renovacao = f.fatura({ status: 'rejected' }); await processar(f, renovacao.p);
    f.relogio.agora += DIA;
    const novo = { ...renovacao.p, id: (BigInt(renovacao.p.id) + 1n).toString(), status: 'approved', date_last_updated: new Date(f.relogio.agora).toISOString() };
    f.recursos[`/v1/payments/${novo.id}`] = novo;
    renovacao.f.payment = { id: novo.id, status: 'approved' }; renovacao.f.last_modified = novo.date_last_updated;
    await processar(f, novo);
    assert.equal((await direito(f)).estado, 'ativo');
    assert.equal((await direito(f)).inicioEm, fim);
  });
  await t.test('cancelamento preserva período pago, encerra reserva e permite recontratação confirmada', async () => {
    const f = await fixture(db); await f.criar(); const { p } = f.fatura(); await processar(f, p);
    const fim = (await direito(f)).pagoAte;
    f.relogio.agora += 1000;
    await cancelarContrato(db, f.reserva.operacaoId, f.opcoes());
    assert.equal((await direito(f)).estado, 'cancelamento_agendado');
    assert.equal((await direito(f)).validoAte, fim);
    await assert.rejects(liberarReserva(db, f.reserva.operacaoId, f.opcoes()), /encerrado/);
    f.relogio.agora = fim; await atualizarRelogio(db, f.grupoId, f.opcoes());
    await liberarReserva(db, f.reserva.operacaoId, f.opcoes());
    const nova = await reservarContratacao(db, { auth: { uid: f.uid }, data: { plano: 'ouro', idempotencia: randomUUID() } }, f.opcoes());
    await criarCheckout(db, nova.operacaoId, { email: 'comprador@example.invalid', retorno: 'https://example.invalid' }, f.opcoes());
    const novo = f.fatura({ assinatura: f.assinaturas[1] }); await processar(f, novo.p);
    assert.equal(resolverAssinatura(await direito(f), f.relogio.agora).plano, 'ouro');
    assert.deepEqual((await db.doc(`grupos/${f.grupoId}/registros/historico`).get()).data(), { preservado: true, valor: 123 });
  });
  await t.test('upgrade e downgrade programados não alteram benefícios nem criam cobrança antes do ciclo', async () => {
    for (const [plano, proximoPlano] of [['prata', 'ouro'], ['ouro', 'prata']]) {
      const f = await fixture(db, { plano }); await f.criar(); const { p } = f.fatura(); await processar(f, p);
      const fim = (await direito(f)).pagoAte; f.relogio.agora += 1000;
      const r = await programarTroca(db, f.reserva.operacaoId, proximoPlano, f.opcoes());
      assert.equal(r.trocaEm, fim); assert.equal(r.exigeNovoCheckout, true);
      assert.equal(resolverAssinatura(await direito(f), f.relogio.agora).plano, plano);
      assert.equal(f.assinaturas[0].auto_recurring.transaction_amount, plano === 'prata' ? 14.9 : 29.9);
      assert.equal(f.chamadas.filter(c => c.method === 'POST').length, 1);
      await assert.rejects(programarTroca(db, f.reserva.operacaoId, proximoPlano, { ...f.opcoes(), uidAutorizado: 'outro' }), /Titular/);
    }
  });
  await t.test('reembolso, estorno parcial e contestação revogam; aprovação tardia não restaura direitos', async () => {
    for (const status of ['refunded', 'charged_back', 'partial']) {
      const f = await fixture(db); await f.criar(); const { p } = f.fatura(); await processar(f, p);
      f.relogio.agora += 1000;
      if (status === 'partial') p.transaction_amount_refunded = 1; else p.status = status;
      p.date_last_updated = new Date(f.relogio.agora).toISOString(); await processar(f, p);
      assert.equal((await direito(f)).estado, 'revogado');
      assert.equal(resolverAssinatura(await direito(f), f.relogio.agora).plano, 'free');
      await assert.rejects(liberarReserva(db, f.reserva.operacaoId, f.opcoes()));
    }
  });
  await t.test('abandono e falha anterior ao envio expiram com segurança; chave antiga não reabre reserva', async () => {
    for (const falha of [false, true]) {
      const f = await fixture(db);
      if (falha) { f.estado.identidadeErrada = true; await assert.rejects(f.criar(), /não confirmado/); }
      assert.equal(f.chamadas.filter(c => c.method === 'POST').length, 0);
      await assert.rejects(liberarReserva(db, f.reserva.operacaoId, f.opcoes()), /vigente/);
      f.relogio.agora += 900000;
      await liberarReserva(db, f.reserva.operacaoId, f.opcoes());
      const repetida = await reservarContratacao(db, f.request, f.opcoes());
      assert.equal(repetida.estado, 'liberada_confirmada');
      await assert.rejects(f.criar(), /bloqueada|confirmado/);
      const nova = await reservarContratacao(db, { auth: f.request.auth, data: { plano: 'prata', idempotencia: randomUUID() } }, f.opcoes());
      assert.notEqual(nova.operacaoId, f.reserva.operacaoId);
    }
  });
  await t.test('timeout após possível criação não repete POST; busca posterior vincula e cancelamento libera', async () => {
    const f = await fixture(db); f.estado.falha = 'timeout_criacao';
    await assert.rejects(f.criar(), /incerto/);
    f.relogio.agora += DIA;
    await assert.rejects(f.criar(), /bloqueada/);
    await assert.rejects(liberarReserva(db, f.reserva.operacaoId, f.opcoes()), /desconhecido/);
    assert.equal(f.chamadas.filter(c => c.method === 'POST').length, 1);
    f.estado.falha = null;
    const r = await reconciliarCriacao(db, f.reserva.operacaoId, f.opcoes());
    assert.equal(r.assinaturaId, f.assinaturas[0].id);
    await cancelarContrato(db, f.reserva.operacaoId, f.opcoes());
    await liberarReserva(db, f.reserva.operacaoId, f.opcoes());
    assert.equal((await reservaRef(db, f.grupoId).get()).data().estado, 'liberada_confirmada');
  });
  await t.test('checkout externo pendente não expira automaticamente e pagamento pendente impede liberação', async () => {
    const f = await fixture(db); await f.criar(); const { p } = f.fatura({ status: 'pending' }); await processar(f, p);
    f.relogio.agora += DIA;
    await assert.rejects(liberarReserva(db, f.reserva.operacaoId, f.opcoes()), /renovar/);
    await cancelarContrato(db, f.reserva.operacaoId, f.opcoes());
    await assert.rejects(liberarReserva(db, f.reserva.operacaoId, f.opcoes()), /financeiro/);
    p.status = 'rejected';
    await liberarReserva(db, f.reserva.operacaoId, f.opcoes());
  });
  await t.test('falha temporária retoma sem perder evento e duplicidade concorrente só processa uma vez', async () => {
    const f = await fixture(db); await f.criar(); const { p } = f.fatura();
    const id = await f.evento('payment', p.id); f.estado.falha = 'consulta';
    assert.equal((await processarNotificacao(db, id, f.opcoes())).estado, 'retentar');
    assert.equal(await direito(f), undefined);
    f.estado.falha = null; f.relogio.agora += 60000;
    await retomarNotificacoes(db, f.opcoes());
    assert.equal((await direito(f)).estado, 'ativo');
    const e = await f.evento('payment', p.id);
    const rs = await Promise.all([processarNotificacao(db, e, f.opcoes()), processarNotificacao(db, e, f.opcoes())]);
    assert.equal(rs.filter(r => r.duplicado).length, 1);
  });
  await t.test('resultado financeiro desconhecido, recurso estranho e titularidade alterada não concedem direitos', async () => {
    const f = await fixture(db); await f.criar(); const { p } = f.fatura({ status: 'desconhecido' });
    const id = await f.evento('payment', p.id);
    assert.equal((await processarNotificacao(db, id, f.opcoes())).estado, 'revisao_necessaria');
    assert.equal((await reservaRef(db, f.grupoId).get()).data().estado, 'resultado_incerto');
    assert.equal(await direito(f), undefined);
    const g = await fixture(db); await g.criar(); const pago = g.fatura();
    await db.doc(`grupos/${g.grupoId}`).update({ titularUid: 'outro' });
    const e = await g.evento('payment', pago.p.id);
    assert.equal((await processarNotificacao(db, e, g.opcoes())).estado, 'retentar');
    assert.equal(await direito(g), undefined);
  });
  await t.test('reclamação e chargeback consultados e associados bloqueiam liberação sem inferir revogação pelo webhook', async () => {
    for (const topico of ['topic_claims_integration_wh', 'topic_chargebacks_wh']) {
      const f = await fixture(db); await f.criar(); const { p } = f.fatura(); await processar(f, p);
      const id = '123456';
      if (topico === 'topic_claims_integration_wh') f.recursos[`/post-purchase/v1/claims/${id}`] = { id, resource: 'payment', resource_id: p.id, players: [{ user_id: f.opcoes().config.vendedorId }] };
      else f.recursos[`/v1/chargebacks/${id}`] = { id, payments: [p.id] };
      const e = await f.evento(topico, id);
      assert.equal((await processarNotificacao(db, e, f.opcoes())).estado, 'revisao_necessaria');
      assert.equal((await reservaRef(db, f.grupoId).get()).data().riscoFinanceiro, true);
      assert.equal(resolverAssinatura(await direito(f), f.relogio.agora).plano, 'prata');
      await assert.rejects(liberarReserva(db, f.reserva.operacaoId, f.opcoes()), /Exceção/);
    }
  });
  await t.test('evento fora de ordem no worker não restaura pagamento após revogação financeira', async () => {
    const f = await fixture(db); await f.criar(); const { p } = f.fatura(); await processar(f, p);
    const revisaoOriginal = p.date_last_updated;
    f.relogio.agora += 1000; p.status = 'refunded'; p.date_last_updated = new Date(f.relogio.agora).toISOString();
    await processar(f, p);
    p.status = 'approved'; p.date_last_updated = revisaoOriginal;
    await processar(f, p);
    assert.equal((await direito(f)).estado, 'revogado');
  });
});
