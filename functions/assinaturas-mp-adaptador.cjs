const { catalogo } = require('./assinaturas-dominio.cjs');
const { exigirLocal, exigirGate } = require('./assinaturas-mp-config.cjs');
const { criarTransporteHttp } = require('./assinaturas-mp-transporte.cjs');
function preco(plano) {
  if (!['prata', 'ouro', 'diamante'].includes(plano)) throw new Error('Plano pago inválido.');
  return catalogo.planos[plano].precoCentavos;
}
function centavosApi(valor) {
  if ((typeof valor !== 'number' && typeof valor !== 'string')
    || (typeof valor === 'string' && !/^\d{1,10}(?:\.\d{1,2})?$/.test(valor))) throw new Error('Valor financeiro inválido.');
  const numero = Number(valor), centavos = Math.round(numero * 100);
  if (!Number.isSafeInteger(centavos) || centavos < 0 || Math.abs(numero * 100 - centavos) > 0.000001) throw new Error('Valor financeiro inválido.');
  return centavos;
}
function identificador(id) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) throw new Error('Identificador inválido.');
  return id;
}
function criarAdaptador({ config, env, transporteMock, accessToken, fetchImpl, timeoutMs }) {
  exigirLocal(config, env);
  if (transporteMock !== undefined && typeof transporteMock !== 'function') throw new Error('Transporte simulado inválido.');
  const transporte = transporteMock || criarTransporteHttp({ config, env, accessToken, fetchImpl, timeoutMs });
  async function consultar(caminho) {
    try { return await transporte({ method: 'GET', caminho }); }
    catch { throw new Error('Consulta financeira inconclusiva.'); }
  }
  const cliente = {
    async validarIdentidade() {
      const usuario = await consultar('/users/me');
      if (String(usuario.id) !== config.vendedorId || usuario.site_id !== 'MLB'
        || !usuario.tags?.includes('test_user')) throw new Error('Vendedor de teste não confirmado.');
      return true;
    },
    consultarAssinatura: id => consultar(`/preapproval/${identificador(id)}`),
    consultarFatura: id => consultar(`/authorized_payments/${identificador(id)}`),
    consultarPagamento: id => consultar(`/v1/payments/${identificador(id)}`),
    consultarReclamacao: id => consultar(`/post-purchase/v1/claims/${identificador(id)}`),
    consultarContestacao: id => consultar(`/v1/chargebacks/${identificador(id)}`),
    buscarAssinaturas: (referencia, offset = 0) => {
      identificador(referencia);
      if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('Página inválida.');
      // Filtro payer_id documentado; referência exata é conferida localmente.
      return consultar(`/preapproval/search?payer_id=${config.compradorId}&limit=100&offset=${offset}`);
    },
    buscarFaturas: (id, offset = 0) => {
      identificador(id);
      if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('Página inválida.');
      return consultar(`/authorized_payments/search?preapproval_id=${id}&limit=100&offset=${offset}`);
    },
    // Não recebe preço, dados de cartão ou campos arbitrários do navegador.
    contratoCheckout({ plano, referencia, email, retorno }) {
      identificador(referencia);
      if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        || new URL(retorno).protocol !== 'https:') throw new Error('Checkout inválido.');
      return { reason: `Tá no Ponto ${plano}`, external_reference: referencia, payer_email: email,
        back_url: retorno, status: 'pending', auto_recurring: { frequency: 1, frequency_type: 'months',
          transaction_amount: preco(plano) / 100, currency_id: 'BRL' } };
    },
    async criarAssinatura(parametros) {
      exigirGate(config, 'criacaoTeste');
      const corpo = cliente.contratoCheckout(parametros);
      await cliente.validarIdentidade();
      return transporte({ method: 'POST', caminho: '/preapproval', corpo });
    },
    async atualizarContrato(id, alteracoes) {
      identificador(id); exigirGate(config, 'alteracaoTeste');
      if (!alteracoes || Object.keys(alteracoes).length !== 1 || !['reason', 'status'].includes(Object.keys(alteracoes)[0])
        || (alteracoes.reason !== undefined && (typeof alteracoes.reason !== 'string' || !alteracoes.reason || alteracoes.reason.length > 100))
        || (alteracoes.status !== undefined && !['cancelled', 'paused'].includes(alteracoes.status))) throw new Error('Alteração contratual não permitida.');
      await cliente.validarIdentidade();
      const anterior = await cliente.consultarAssinatura(id);
      if (String(anterior.collector_id) !== config.vendedorId || String(anterior.application_id) !== config.applicationId) throw new Error('Contrato de outra conta.');
      return transporte({ method: 'PUT', caminho: `/preapproval/${id}`, corpo: alteracoes });
    },
    cancelarAssinatura: id => cliente.atualizarContrato(id, { status: 'cancelled' }),
  };
  return cliente;
}
module.exports = { preco, centavosApi, identificador, criarAdaptador };
