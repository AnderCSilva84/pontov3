const { catalogo } = require('./assinaturas-dominio.cjs');
const { exigirLocal } = require('./assinaturas-mp-config.cjs');
function preco(plano) {
  if (!['prata', 'ouro', 'diamante'].includes(plano)) throw new Error('Plano pago inválido.');
  return catalogo.planos[plano].precoCentavos;
}
function identificador(id) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) throw new Error('Identificador inválido.');
  return id;
}
// Transporte obrigatório e injetado por testes. COM01 não possui fetch nem modo externo.
function criarAdaptador({ config, env, transporteMock }) {
  exigirLocal(config, env);
  if (typeof transporteMock !== 'function') throw new Error('Transporte simulado obrigatório.');
  async function consultar(caminho) {
    try { return await transporteMock({ method: 'GET', caminho }); }
    catch { throw new Error('Consulta financeira inconclusiva.'); }
  }
  return {
    async validarIdentidade() {
      const usuario = await consultar('/users/me');
      if (String(usuario.id) !== config.vendedorId || usuario.site_id !== 'MLB'
        || !usuario.tags?.includes('test_user')) throw new Error('Vendedor de teste não confirmado.');
      return true;
    },
    consultarAssinatura: id => consultar(`/preapproval/${identificador(id)}`),
    consultarFatura: id => consultar(`/authorized_payments/${identificador(id)}`),
    consultarPagamento: id => consultar(`/v1/payments/${identificador(id)}`),
    // Contrato de checkout hospedado; não envia POST nem aceita preço do navegador.
    contratoCheckout({ plano, referencia, email, retorno }) {
      identificador(referencia);
      if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        || new URL(retorno).protocol !== 'https:') throw new Error('Checkout inválido.');
      return { reason: `Tá no Ponto ${plano}`, external_reference: referencia, payer_email: email,
        back_url: retorno, status: 'pending', auto_recurring: { frequency: 1, frequency_type: 'months',
          transaction_amount: preco(plano) / 100, currency_id: 'BRL' } };
    },
  };
}
module.exports = { preco, identificador, criarAdaptador };
