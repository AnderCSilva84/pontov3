// Procedimento preparado para execução pessoal futura. Não é iniciado automaticamente.
const { createServer } = require('node:http');
const { configuracaoAmbiente, exigirLocal, lerSegredos } = require('../functions/assinaturas-mp-config.cjs');
const { criarAdaptador } = require('../functions/assinaturas-mp-adaptador.cjs');
const { criarEndpoint } = require('../functions/assinaturas-mp-http.cjs');
const { reservarContratacao } = require('../functions/assinaturas-mp.cjs');
const { criarCheckout, cancelarContrato, liberarReserva, reconciliarCriacao } = require('../functions/assinaturas-mp-operacoes.cjs');
const { retomarNotificacoes } = require('../functions/assinaturas-mp-worker.cjs');
const { varrerVigencias } = require('../functions/assinaturas-mp-ciclos.cjs');
async function main() {
  const env = process.env, config = configuracaoAmbiente(env);
  exigirLocal(config, env);
  if (process.argv[2] === 'identidade') {
    const { accessToken } = lerSegredos(env, { webhook: false });
    const c = criarAdaptador({ config, env, accessToken });
    await c.validarIdentidade();
    process.stdout.write('Vendedor fictício configurado confirmado por consulta autenticada.\n');
    return;
  }
  const comando = process.argv[2];
  if (!['webhook', 'preparar-fixture', 'reservar', 'checkout', 'reconciliar', 'cancelar', 'liberar', 'processar', 'relogio'].includes(comando)) throw new Error('Comando inválido.');
  const admin = require('../functions/node_modules/firebase-admin');
  const app = admin.initializeApp({ projectId: env.GCLOUD_PROJECT });
  const db = app.firestore(), opcoes = { config, env, agora: Date.now(), uidAutorizado: env.MP_TITULAR_UID };
  if (comando !== 'webhook') {
    try {
      let resultado;
      if (comando === 'preparar-fixture') {
        if (env.MP_TITULAR_UID !== 'com02_titular_fixture') throw new Error('Use somente o titular fictício da COM02.');
        resultado = await db.runTransaction(async tx => {
          const refs = [db.doc('grupos/com02_grupo_fixture'), db.doc('vinculosUsuarios/com02_titular_fixture'),
            db.doc('grupos/com02_grupo_fixture/users/com02_titular_fixture'), db.doc('assinaturasConfiguracao/mercado_pago')];
          if ((await tx.getAll(...refs)).some(s => s.exists)) throw new Error('Fixture já existe; não sobrescrever.');
          tx.create(refs[0], { ativo: true, titularUid: 'com02_titular_fixture', assinaturasAtivas: true });
          tx.create(refs[1], { ativo: true, grupoId: 'com02_grupo_fixture' });
          tx.create(refs[2], { ativo: true, role: 'admin' });
          tx.create(refs[3], { testeLocalAtivo: true });
          return { fixtureLocalCriada: true };
        });
      }
      else if (comando === 'reservar') resultado = await reservarContratacao(db, { auth: { uid: env.MP_TITULAR_UID }, data: { plano: env.MP_PLANO, idempotencia: env.MP_IDEMPOTENCIA } }, opcoes);
      else if (comando === 'relogio') resultado = await varrerVigencias(db, opcoes);
      else {
        const { accessToken } = lerSegredos(env, { webhook: false });
        opcoes.cliente = criarAdaptador({ config, env, accessToken });
        if (comando === 'checkout') resultado = await criarCheckout(db, process.argv[3], { email: env.MP_COMPRADOR_EMAIL, retorno: env.MP_RETORNO_URL }, opcoes);
        if (comando === 'cancelar') resultado = await cancelarContrato(db, process.argv[3], opcoes);
        if (comando === 'liberar') resultado = await liberarReserva(db, process.argv[3], opcoes);
        if (comando === 'reconciliar') resultado = await reconciliarCriacao(db, process.argv[3], opcoes);
        if (comando === 'processar') { resultado = { processados: (await retomarNotificacoes(db, opcoes)).length }; await varrerVigencias(db, opcoes); }
      }
      process.stdout.write(JSON.stringify(resultado) + '\n');
    } finally { await app.delete(); }
    return;
  }
  // Pode preparar a rota antes da chave do painel; sem segredo o endpoint retorna 503.
  const webhookSecret = env.MP_WEBHOOK_SECRET_TEST;
  const server = createServer(criarEndpoint({ db, segredo: webhookSecret,
    opcoes: { config, env, relogio: Date.now }, log: evento => process.stdout.write(JSON.stringify(evento) + '\n') }));
  server.listen(5319, '127.0.0.1', () => process.stdout.write('Receptor somente local em 127.0.0.1:5319; não processa fila nem abre túnel.\n'));
  server.on('error', async () => { await app.delete(); process.stderr.write('Receptor local indisponível.\n'); process.exitCode = 1; });
}
main().catch(() => { process.stderr.write('Operação bloqueada ou não concluída; confira configuração privada e autorização.\n'); process.exitCode = 1; });
