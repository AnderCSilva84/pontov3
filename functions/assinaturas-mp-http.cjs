const { exigirLocal, exigirGate } = require('./assinaturas-mp-config.cjs');
const { validarNotificacao, receberNotificacao, topicos } = require('./assinaturas-mp-webhook.cjs');
const caminhoWebhook = '/mercado-pago/teste/webhook';

function criarEndpoint({ db, opcoes, segredo, log = () => {} }) {
  return async (req, res) => {
    const responder = (status, codigo) => {
      log({ componente: 'mercado_pago_webhook', resultado: codigo });
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ resultado: codigo }));
    };
    try { exigirLocal(opcoes.config, opcoes.env); exigirGate(opcoes.config, 'notificacoesTeste'); }
    catch { return responder(503, 'desabilitado'); }
    if (req.method !== 'POST') return responder(405, 'metodo_invalido');
    let url;
    try { url = new URL(req.url, 'http://localhost'); } catch { return responder(400, 'requisicao_invalida'); }
    if (url.pathname !== caminhoWebhook) return responder(404, 'rota_invalida');
    if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type'] || '')) return responder(415, 'formato_invalido');
    if (!segredo || typeof segredo !== 'string') return responder(503, 'configuracao_incompleta');
    if (Number(req.headers['content-length']) > 16384) return responder(413, 'corpo_grande');
    let body;
    try {
      const partes = []; let tamanho = 0;
      for await (const parte of req) {
        tamanho += parte.length;
        if (tamanho > 16384) return responder(413, 'corpo_grande');
        partes.push(parte);
      }
      body = JSON.parse(Buffer.concat(partes).toString('utf8'));
      if (!body || typeof body !== 'object' || Array.isArray(body) || !topicos.includes(body.type)
        || !body.data || typeof body.data !== 'object' || Array.isArray(body.data)) return responder(400, 'corpo_invalido');
    } catch { return responder(400, 'corpo_invalido'); }
    if (url.searchParams.getAll('data.id').length !== 1
      || (body.user_id != null && String(body.user_id) !== opcoes.config.vendedorId)) return responder(400, 'recurso_invalido');
    const not = { method: req.method, headers: req.headers, query: { 'data.id': url.searchParams.get('data.id') }, body };
    const instante = typeof opcoes.relogio === 'function' ? opcoes.relogio() : (opcoes.agora || Date.now());
    try { validarNotificacao(not, segredo, instante); }
    catch { return responder(401, 'assinatura_invalida'); }
    try {
      const r = await receberNotificacao(db, not, { ...opcoes, agora: instante, segredo });
      return responder(r.status, 'recebido');
    } catch { return responder(503, 'persistencia_indisponivel'); }
  };
}
module.exports = { criarEndpoint, caminhoWebhook };
