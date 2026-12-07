const { HttpsError } = require('firebase-functions/v2/https');
const { bancoDoUsuario } = require('./grupos-contexto.cjs');
const { politicaPlay, homologacaoComercialPrivada } = require('./assinaturas-play-politica.cjs');
const { podeRecontratar } = require('./assinaturas-play-recontratacao.cjs');
const { config, hash, criarClientePlay } = require('./assinaturas-play.cjs');
const { reservaRef, exigirReservaLivre } = require('./assinaturas-reserva.cjs');

// Apenas primeira compra QA. Não concede direitos, ativa grupo ou reconhece compra.
async function autorizarInicioCompraPlay(raiz, request, agora = Date.now(), teste = true, opcoes = {}) {
  // Coordenação COM01 preservada apenas para ensaios isolados; não exportada no index.
  require('./assinaturas-mp-config.cjs').exigirLocal(
    { ...require('./assinaturas-mp-config.cjs').configuracaoPadrao, habilitado: true }, process.env);
  const d = request.data;
  if (!d || typeof d !== 'object' || Array.isArray(d) || Object.keys(d).length !== 1 || !Object.hasOwn(config.produtos, d.produtoId)) {
    throw new HttpsError('invalid-argument', 'Selecione um produto de teste válido.');
  }
  const uid = request.auth?.uid, banco = await bancoDoUsuario(raiz, uid);
  if (!banco.grupoId) throw new HttpsError('failed-precondition', 'Grupo não preparado para homologação.');
  const grupoId = banco.grupoId;
  const [configInicial,grupoInicial]=await Promise.all([raiz.doc('assinaturasConfiguracao/google_play').get(),raiz.doc(`grupos/${grupoId}`).get()]);
  const cInicial=configInicial.data();
  const tipoInicial = teste || homologacaoComercialPrivada(cInicial,grupoId,uid,agora);
  const politicaInicial = politicaPlay(cInicial,grupoId,tipoInicial,grupoInicial.data());
  if (!politicaInicial.habilitada || !politicaInicial.inicio || !politicaInicial.entrega || !politicaInicial.direitos || !politicaInicial.reconhecimento) throw new HttpsError('failed-precondition','Início de compra desabilitado.');
  const anteriorConferido = await require('./assinaturas-play-recontratacao.cjs').conferirAnterior(raiz,grupoId,uid,'inicio',tipoInicial,opcoes.cliente || criarClientePlay(),agora);
  const reserva = raiz.doc(`assinaturasEventos/inicio_play_${hash(grupoId)}`);
  return raiz.runTransaction(async tx => {
    const docs = await tx.getAll(raiz.doc('assinaturasConfiguracao/google_play'), raiz.doc(`grupos/${grupoId}`),
      raiz.doc(`vinculosUsuarios/${uid}`), banco.doc(`users/${uid}`), raiz.doc(`contaSolicitacoes/${uid}`),
      raiz.doc(`assinaturasGrupos/${grupoId}`), reserva, reservaRef(raiz, grupoId));
    const [c, g, v, p, e, direito, anterior, compartilhada] = docs.map(s => s.data());
    if (g?.ativo !== true || g.titularUid !== uid || v?.ativo !== true || v.grupoId !== grupoId
      || p?.role !== 'admin' || p.ativo === false || e?.etapa != null) {
      throw new HttpsError('permission-denied', 'Somente o titular ativo pode iniciar este teste.');
    }
    const homologacaoPrivada = !teste && homologacaoComercialPrivada(c, grupoId, uid, agora);
    const testeEfetivo = teste || homologacaoPrivada;
    const politica = politicaPlay(c, grupoId, testeEfetivo, g);
    if (g.assinaturasAtivas !== true || !politica.habilitada || !politica.inicio || !politica.entrega || !politica.direitos || !politica.reconhecimento) {
      throw new HttpsError('failed-precondition', 'Início de compra desabilitado.');
    }
    if (direito && (!anteriorConferido || !require('node:util').isDeepStrictEqual(direito,anteriorConferido.direito))) throw new HttpsError('aborted','A assinatura mudou. Consulte novamente.');
    if (!podeRecontratar(direito, agora, testeEfetivo)) throw new HttpsError('failed-precondition', 'Consulte a assinatura existente antes de outra compra.');
    if (anterior?.ate > agora) throw new HttpsError('resource-exhausted', 'Há uma tentativa recente. Consulte as compras antes de tentar novamente.');
    exigirReservaLivre(compartilhada);
    // Reserva entre aparelhos; inclusive cancelamento/erro mantém a pausa conservadora.
    const ate = agora + 15 * 60000;
    tx.set(reserva, { versao: 1, uid, grupoId, produtoId: d.produtoId, criadoEm: agora, ate });
    tx.set(reservaRef(raiz, grupoId), { versao: 1, provedor: 'google_play', grupoId, uid,
      produtoId: d.produtoId, estado: 'aguardando_reconciliacao', criadoEm: agora });
    return { autorizada: true, teste:testeEfetivo, homologacaoPrivada, produtoId: d.produtoId, validoAte: ate };
  });
}
const autorizarInicioCompraPlayTeste = (raiz, request, agora, opcoes) => autorizarInicioCompraPlay(raiz, request, agora, true, opcoes);
const autorizarInicioCompraPlayComercial = (raiz, request, agora, opcoes) => autorizarInicioCompraPlay(raiz, request, agora, false, opcoes);
module.exports = { autorizarInicioCompraPlayTeste, autorizarInicioCompraPlayComercial };
