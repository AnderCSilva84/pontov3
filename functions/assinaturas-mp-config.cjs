const configuracaoPadrao = Object.freeze({ habilitado: false, ambiente: 'teste',
  vendedorId: '3845624826', applicationId: '4454308396319280' });

function exigirLocal(config = configuracaoPadrao, env = process.env) {
  if (config.habilitado !== true || config.ambiente !== 'teste'
    || config.vendedorId !== configuracaoPadrao.vendedorId || config.applicationId !== configuracaoPadrao.applicationId
    || env.FUNCTIONS_EMULATOR !== 'true' || !/^demo-/.test(env.GCLOUD_PROJECT || '')
    || !/^(127\.0\.0\.1|localhost):\d+$/.test(env.FIRESTORE_EMULATOR_HOST || '')) {
    throw new Error('Mercado Pago indisponível: somente teste local isolado.');
  }
}
function lerSegredos(env = process.env) {
  if (!env.MP_ACCESS_TOKEN_TEST || !env.MP_WEBHOOK_SECRET_TEST) throw new Error('Segredos de teste ausentes.');
  return { accessToken: env.MP_ACCESS_TOKEN_TEST, webhookSecret: env.MP_WEBHOOK_SECRET_TEST };
}
module.exports = { configuracaoPadrao, exigirLocal, lerSegredos };
