const test = require('node:test'), assert = require('node:assert/strict'), { randomUUID } = require('node:crypto');
test('início QA Play: autorização e reserva transacional', { skip: !process.env.FIRESTORE_EMULATOR_HOST }, async t => {
  assert.match(process.env.GCLOUD_PROJECT, /^demo-/);
  const admin = require('../functions/node_modules/firebase-admin');
  const app = admin.initializeApp({ projectId: 'demo-inicio-' + Date.now() }, randomUUID()), db = app.firestore();
  const { autorizarInicioCompraPlayTeste: iniciar } = require('../functions/assinaturas-play-inicio.cjs');
  const { consultarAssinatura } = require('../functions/assinaturas.cjs');
  t.after(() => app.delete());
  async function fixture() {
    const uid = randomUUID(), grupoId = 'g_' + uid;
    await db.doc(`grupos/${grupoId}`).set({ ativo: true, titularUid: uid, assinaturasAtivas: true });
    await db.doc(`vinculosUsuarios/${uid}`).set({ ativo: true, grupoId });
    await db.doc(`grupos/${grupoId}/users/${uid}`).set({ ativo: true, role: 'admin' });
    await db.doc('assinaturasConfiguracao/google_play').set({ homologacaoAtiva: true, inicioCompraTesteAtivo: true, entregaTesteAtiva: true, direitosHomologados: true, reconhecimentoTesteAtivo: true, gruposPermitidos: [grupoId] });
    return { uid, grupoId, request: { auth: { uid }, data: { produtoId: 'ta_no_ponto_prata' } } };
  }
  await t.test('nega anônimo, produto e campos forjados', async () => {
    const f = await fixture();
    await assert.rejects(iniciar(db, { data: f.request.data }), { code: 'unauthenticated' });
    for (const data of [[], { produtoId: 'forjado' }, { ...f.request.data, grupoId: f.grupoId }]) await assert.rejects(iniciar(db, { ...f.request, data }), { code: 'invalid-argument' });
  });
  await t.test('cada gate desligado impede início e não oferece botão', async () => {
    for (const gate of ['homologacaoAtiva', 'inicioCompraTesteAtivo', 'entregaTesteAtiva', 'direitosHomologados', 'reconhecimentoTesteAtivo']) {
      const f = await fixture(); await db.doc('assinaturasConfiguracao/google_play').update({ [gate]: false });
      await assert.rejects(iniciar(db, f.request), { code: 'failed-precondition' });
      assert.equal((await consultarAssinatura(db, { auth: f.request.auth, data: {} })).inicioCompraPlayDisponivel, false);
    }
  });
  await t.test('titularidade, exclusão, vínculo e perfil são revalidados', async () => {
    for (const caso of ['titular', 'exclusao', 'vinculo', 'perfil']) {
      const f = await fixture();
      if (caso === 'titular') await db.doc(`grupos/${f.grupoId}`).update({ titularUid: 'outro' });
      if (caso === 'exclusao') await db.doc(`contaSolicitacoes/${f.uid}`).set({ etapa: 'solicitada' });
      if (caso === 'vinculo') await db.doc(`vinculosUsuarios/${f.uid}`).update({ ativo: false });
      if (caso === 'perfil') await db.doc(`grupos/${f.grupoId}/users/${f.uid}`).update({ role: 'funcionario' });
      await assert.rejects(iniciar(db, f.request), { code: 'permission-denied' });
    }
  });
  await t.test('assinatura anterior de qualquer canal impede primeira compra QA', async () => {
    const f = await fixture(); await db.doc(`assinaturasGrupos/${f.grupoId}`).set({ provedor: 'mercado_pago', estado: 'expirado' });
    await assert.rejects(iniciar(db, f.request), { code: 'failed-precondition' });
    assert.equal((await consultarAssinatura(db, { auth: f.request.auth, data: {} })).inicioCompraPlayDisponivel, false);
  });
  await t.test('duas tentativas concorrentes só autorizam uma; timeout exige reconciliação sem conceder direito', async () => {
    const f = await fixture(), agora = 1000000;
    assert.equal((await consultarAssinatura(db, { auth: f.request.auth, data: {} })).inicioCompraPlayDisponivel, true);
    const rs = await Promise.allSettled([iniciar(db, f.request, agora), iniciar(db, f.request, agora)]);
    assert.equal(rs.filter(r => r.status === 'fulfilled').length, 1);
    assert.equal(rs.find(r => r.status === 'rejected').reason.code, 'resource-exhausted');
    assert.equal((await db.doc(`assinaturasGrupos/${f.grupoId}`).get()).exists, false);
    await assert.rejects(iniciar(db, f.request, agora + 900000), { code: 'resource-exhausted' });
  });
});
