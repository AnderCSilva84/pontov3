const configuracaoPadrao = Object.freeze({ habilitado: false, ambiente: 'teste',
  vendedorId: '3845624826', applicationId: '4454308396319280', compradorId: '3845972436',
  comunicacaoTeste: false, criacaoTeste: false, alteracaoTeste: false,
  notificacoesTeste: false, webProducao: false });

function exigirLocal(config = configuracaoPadrao, env = process.env) {
  if (config.habilitado !== true || config.ambiente !== 'teste'
    || config.vendedorId !== configuracaoPadrao.vendedorId || config.applicationId !== configuracaoPadrao.applicationId
    || config.compradorId !== configuracaoPadrao.compradorId || config.webProducao !== false
    || env.FUNCTIONS_EMULATOR !== 'true' || !/^demo-/.test(env.GCLOUD_PROJECT || '')
    || !/^(127\.0\.0\.1|localhost):\d+$/.test(env.FIRESTORE_EMULATOR_HOST || '')) {
    throw new Error('Mercado Pago indisponível: somente teste local isolado.');
  }
}
function lerSegredos(env = process.env, { webhook = true } = {}) {
  if (!env.MP_ACCESS_TOKEN_TEST || (webhook && !env.MP_WEBHOOK_SECRET_TEST)) throw new Error('Segredos de teste ausentes.');
  return { accessToken: env.MP_ACCESS_TOKEN_TEST, webhookSecret: env.MP_WEBHOOK_SECRET_TEST };
}
function configuracaoAmbiente(env = process.env) {
  return { ...configuracaoPadrao, habilitado: env.MP_LOCAL_HABILITADO === 'true',
    vendedorId: env.MP_VENDEDOR_ID || configuracaoPadrao.vendedorId,
    applicationId: env.MP_APPLICATION_ID || configuracaoPadrao.applicationId,
    compradorId: env.MP_COMPRADOR_ID || configuracaoPadrao.compradorId,
    comunicacaoTeste: env.MP_COMUNICACAO_TESTE === 'true', criacaoTeste: env.MP_CRIACAO_TESTE === 'true',
    alteracaoTeste: env.MP_ALTERACAO_TESTE === 'true', notificacoesTeste: env.MP_NOTIFICACOES_TESTE === 'true' };
}
function exigirGate(config, nome) {
  if (config?.[nome] !== true) throw new Error('Operação Mercado Pago desabilitada.');
}
module.exports = { configuracaoPadrao, configuracaoAmbiente, exigirLocal, lerSegredos, exigirGate };
