const { exigirLocal, exigirGate } = require('./assinaturas-mp-config.cjs');

class ErroMercadoPago extends Error {
  constructor(codigo, incerto = false) {
    super('Comunicação Mercado Pago não concluída.');
    this.codigo = codigo; this.incerto = incerto;
  }
}
// URL fixa, sem redirect, retry automático ou propagação de erro/corpo externo.
function criarTransporteHttp({ config, env = process.env, accessToken, fetchImpl = globalThis.fetch, timeoutMs = 8000 }) {
  exigirLocal(config, env);
  if (typeof accessToken !== 'string' || !accessToken || /[\r\n]/.test(accessToken)) throw new Error('Access Token de teste ausente ou inválido.');
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 20000) throw new Error('Timeout inválido.');
  return async ({ method, caminho, corpo }) => {
    exigirLocal(config, env); exigirGate(config, 'comunicacaoTeste');
    const escrita = method !== 'GET';
    if (!['GET', 'POST', 'PUT'].includes(method) || !/^\/(users\/me|preapproval(?:\/[a-zA-Z0-9_-]+)?|authorized_payments\/[a-zA-Z0-9_-]+|v1\/payments\/[a-zA-Z0-9_-]+|post-purchase\/v1\/claims\/[a-zA-Z0-9_-]+|v1\/chargebacks\/[a-zA-Z0-9_-]+)(?:\?[^#\r\n]*)?$/.test(caminho)) throw new Error('Recurso HTTP não permitido.');
    if (method === 'POST') { exigirGate(config, 'criacaoTeste'); if (caminho !== '/preapproval') throw new Error('Criação não permitida.'); }
    if (method === 'PUT') { exigirGate(config, 'alteracaoTeste'); if (!/^\/preapproval\/[a-zA-Z0-9_-]+$/.test(caminho)) throw new Error('Alteração não permitida.'); }
    const controle = new AbortController(), timer = setTimeout(() => controle.abort(), timeoutMs);
    try {
      const r = await fetchImpl(`https://api.mercadopago.com${caminho}`, { method, redirect: 'error', signal: controle.signal,
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json',
          ...(caminho.startsWith('/v1/chargebacks/') ? { 'X-Caller-Id': config.vendedorId } : {}),
          ...(escrita ? { 'Content-Type': 'application/json' } : {}) },
        ...(escrita ? { body: JSON.stringify(corpo) } : {}) });
      if (!r.ok) throw new ErroMercadoPago(`http_${r.status}`, escrita);
      // Limite incremental evita carregar respostas externas sem limite em memória.
      const leitor = r.body?.getReader();
      if (!leitor) throw new ErroMercadoPago('resposta_invalida', escrita);
      const partes = []; let tamanho = 0;
      for (;;) {
        const { done, value } = await leitor.read(); if (done) break;
        tamanho += value.byteLength;
        if (tamanho > 1048576) { await leitor.cancel(); throw new ErroMercadoPago('resposta_grande', escrita); }
        partes.push(Buffer.from(value));
      }
      const resposta = JSON.parse(Buffer.concat(partes).toString('utf8'));
      if (!resposta || typeof resposta !== 'object' || Array.isArray(resposta)) throw new ErroMercadoPago('resposta_invalida', escrita);
      return resposta;
    } catch (e) {
      if (e instanceof ErroMercadoPago) throw e;
      throw new ErroMercadoPago('comunicacao_incerta', escrita);
    } finally { clearTimeout(timer); }
  };
}
module.exports = { criarTransporteHttp, ErroMercadoPago };
