import { ofertaMensalPlay } from './playBilling.js';

// Um dono da ponte por tela. Tokens só em memória; eventos nunca concedem acesso.
export function criarFluxoCompraTeste({ criarSessao, conferir, autorizar, entregar, aoEstado, aoAcessoConfirmado = () => {}, relogio = Date.now, teste = true, permitirHomologacaoPrivada = false }) {
  let encerrado = false, ocupado = false, aberta = false, nativo = false, loja, pagamentoPendente = false, mensagem = '', eventos = 0, processando = 0;
  let fila = Promise.resolve();
  const entregues = new Set();
  const compraCompativel = r => r?.teste === teste || (permitirHomologacaoPrivada && r?.teste === true && r?.homologacaoPrivada === true);
  const validar = () => { if (encerrado) throw Error('Sessão encerrada.'); conferir(); };
  const informar = texto => { if (!encerrado) { conferir(); if (texto) mensagem = texto; aoEstado({ mensagem, ocupado: ocupado || aberta || processando > 0, loja, nativo, pagamentoPendente }); } };
  async function processar(r) {
    validar();
    if (r.cancelada) { aberta = false; informar('Compra cancelada na loja.'); return; }
    if (r.codigo != null && r.codigo !== 0) { aberta = false; informar('A loja não concluiu a operação. Consulte novamente.'); return; }
    pagamentoPendente = (r.compras || []).some(compra => compra.pendente === true);
    let confirmadas = 0, pendentes = 0;
    for (const compra of r.compras || []) {
      validar();
      if (compra.pendente) { pendentes++; continue; }
      if (compra.suspensa || !compra.token || entregues.has(compra.token)) continue;
      const resultado = await entregar(compra.token); validar();
      if (resultado?.direitosConcedidos === true && compraCompativel(resultado)) { entregues.add(compra.token); confirmadas++; }
    }
    aberta = false;
    informar(confirmadas ? (teste ? 'Acesso de teste confirmado pelo servidor. Atualize o plano.' : 'Acesso confirmado pelo servidor. Atualize o plano.')
      : pendentes ? 'Pagamento pendente na loja. Nenhum acesso liberado; consulte após a confirmação.'
        : 'Consulta concluída. Nenhum novo acesso confirmado.');
    if (confirmadas) aoAcessoConfirmado();
  }
  function enfileirar(r) {
    eventos++; processando++;
    const atual = fila.then(() => processar(r)).finally(() => { processando--; if (!encerrado) { try { informar(); } catch { /* sessão trocada */ } } });
    fila = atual.catch(() => { if (!encerrado) { aberta = false; try { informar('Não foi possível confirmar o acesso. Consulte novamente com a mesma conta.'); } catch { /* sessão trocada */ } } });
    return atual;
  }
  const sessao = criarSessao({ podeComprar: () => nativo && aberta, aoCompras: r => { enfileirar(r).catch(() => {}); } });
  return {
    async carregar() {
      validar(); const c = await sessao.conectar(); validar(); nativo = c?.comprasHabilitadas === true;
      loja = await sessao.consultarProdutos(); validar(); informar(nativo
        ? (teste ? 'Confira o meio de pagamento fictício na janela da Play antes de confirmar.' : 'Confira o preço e as condições na janela da Play antes de confirmar.')
        : 'Compras desativadas nesta versão. Você pode consultar compras existentes.');
      if (!teste && nativo) {
        const r = await sessao.consultarCompras(); validar();
        pagamentoPendente = (r.compras || []).some(compra => compra.pendente === true);
        if (pagamentoPendente) informar('Pagamento em processamento na Google Play. Aguarde a confirmação.');
      }
      return loja;
    },
    async consultar() {
      validar(); if (ocupado || processando) return;
      ocupado = true;
      try { const r = await sessao.consultarCompras(); validar(); await enfileirar(r); }
      finally { ocupado = false; if (!encerrado) informar(); }
    },
    async comprar(produtoId) {
      validar(); if (ocupado || aberta || processando) throw Error('Há uma operação em andamento.');
      if (!nativo || !ofertaMensalPlay(loja, produtoId)) throw Error('Compra de teste indisponível nesta versão.');
      ocupado = true;
      try {
        const compras = await sessao.consultarCompras(); validar();
        if (!Array.isArray(compras?.compras) || !Number.isSafeInteger(compras.outrasContas) || compras.outrasContas < 0) throw Error('Consulta da loja incompleta. Consulte novamente.');
        if (!teste && compras.compras.some(compra => compra.pendente === true)) {
          pagamentoPendente = true; informar('Pagamento em processamento na Google Play. Aguarde a confirmação.'); return;
        }
        // Inclui pendentes, suspensas e compras de outra conta: recuperar antes de contratar.
        if (compras.outrasContas > 0 || compras.compras?.length) throw Error('Já há uma compra na loja. Consulte o acesso antes de contratar.');
        const rodada = eventos;
        const a = await autorizar(produtoId); validar();
        if (rodada !== eventos) throw Error('A loja mudou durante a autorização. Consulte novamente.');
        if (a?.autorizada !== true || !compraCompativel(a) || a.produtoId !== produtoId || !(a.validoAte > relogio())) throw Error('Autorização indisponível.');
        aberta = true;
        const abertura = await sessao.comprar(produtoId); validar();
        // Falhas imediatas de launchBillingFlow não geram necessariamente callback.
        if (abertura && (abertura.codigo !== 0 || abertura.aberta !== true)) {
          aberta = false;
          informar('A Google Play não abriu a contratação. Consulte as compras antes de tentar novamente.');
          return;
        }
        if (aberta) informar(teste ? 'Janela da Play aberta. Confirme somente com meio de pagamento de teste.' : 'Janela da Play aberta. Confira o preço e as condições antes de confirmar.');
      } catch (e) { aberta = false; throw e; }
      finally { ocupado = false; if (!encerrado) informar(); }
    },
    async encerrar() { encerrado = true; await sessao.encerrar(); },
  };
}
