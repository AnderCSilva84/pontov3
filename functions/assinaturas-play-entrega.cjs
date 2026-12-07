const { politicaPlay, homologacaoComercialPrivada } = require('./assinaturas-play-politica.cjs');
const { randomUUID } = require('node:crypto');
const { HttpsError } = require('firebase-functions/v2/https');
const { interpretarCompraPlay, criarClientePlay, hash, config } = require('./assinaturas-play.cjs');
const { verificarCompraPlayTeste, verificarCompraPlayComercial } = require('./assinaturas-play-verificacao.cjs');
const { resolverAssinatura } = require('./assinaturas-dominio.cjs');
const falha = (codigo, mensagem) => { throw new HttpsError(codigo, mensagem); };

// Produtor interno: circuito fixado pelo servidor e vinculado pelo verificador autenticado.
// Não ativa grupos, produtos da loja nem contratação no aplicativo.
async function entregarCompraPlay(raiz, compraId, { cliente = criarClientePlay(), relogio = Date.now, novoId = randomUUID } = {}, teste = true) {
  if (!/^google_play_[a-f0-9]{64}$/.test(compraId)) falha('invalid-argument', 'Compra inválida.');
  const ref = raiz.doc(`assinaturasCompras/${compraId}`), r = (await ref.get()).data();
  if (!r || r.versao !== 1 || r.teste !== teste || r.provedor !== 'google_play' || r.pacote !== config.pacote
    || !/^[\w-]{1,128}$/.test(r.grupoId || '') || typeof r.uid !== 'string' || !r.uid || r.uid.includes('/')
    || typeof r.token !== 'string' || compraId !== `google_play_${hash(r.token)}`) falha('failed-precondition', 'Compra não vinculada.');
  if(r.substituidaPor) return {direitosConcedidos:false,repetida:true,teste,compraSubstituida:true};
  const direitoRef = raiz.doc(`assinaturasGrupos/${r.grupoId}`), entregaRef = raiz.doc(`assinaturasEntregas/${compraId}`);
  const refs = [raiz.doc('assinaturasConfiguracao/google_play'), ref, raiz.doc(`grupos/${r.grupoId}`),
    raiz.doc(`vinculosUsuarios/${r.uid}`), raiz.doc(`grupos/${r.grupoId}/users/${r.uid}`), raiz.doc(`contaSolicitacoes/${r.uid}`), direitoRef, entregaRef];
  const anterior = await require('./assinaturas-play-recontratacao.cjs').conferirAnterior(raiz,r.grupoId,r.uid,compraId,teste,cliente,relogio());
  function conferir(docs) {
    const [c, recibo, grupo, vinculo, perfil, exclusao, direito, entrega] = docs.map(s => s.data());
    if (r.homologacaoComercialPrivada === true && !homologacaoComercialPrivada(c, r.grupoId, r.uid, relogio())) falha('failed-precondition', 'Janela comercial privada encerrada.');
    const politica = politicaPlay(c, r.grupoId, teste, grupo);
    if (!politica.habilitada || !politica.entrega || !politica.direitos || !politica.reconhecimento
      || grupo?.ativo !== true || grupo.assinaturasAtivas !== true) falha('failed-precondition', 'Entrega não habilitada para este grupo.');
    if (grupo.titularUid !== r.uid || vinculo?.ativo !== true || vinculo.grupoId !== r.grupoId
      || perfil?.role !== 'admin' || perfil.ativo === false || exclusao?.etapa != null
      || recibo?.uid !== r.uid || recibo.grupoId !== r.grupoId || recibo.token !== r.token || recibo.teste !== teste
      || recibo.provedor !== r.provedor || recibo.pacote !== r.pacote || recibo.versao !== 1) falha('permission-denied', 'O vínculo da compra mudou.');
    // Sucessão exige prova recente da loja; callbacks antigos nunca recuperam o vínculo.
    const substituindo = !!anterior && direito?.compraId === anterior.compraId;
    if (substituindo && !require('node:util').isDeepStrictEqual(direito,anterior.direito)) falha('aborted','Assinatura anterior mudou. Consulte novamente.');
    if (direito && !substituindo && (direito.compraId !== compraId || direito.provedor !== 'google_play' || direito.verificado !== true
      || direito.teste !== teste)) falha('failed-precondition', 'Há outro vínculo comercial a revisar.');
    if (entrega && (entrega.versao !== 1 || entrega.confirmada !== true || entrega.teste !== teste || entrega.uid !== r.uid
      || entrega.grupoId !== r.grupoId || entrega.compraId !== compraId || !direito || entrega.planoBase !== config.planoBase
      || !Object.hasOwn(config.produtos,entrega.produtoId) || direito.plano !== config.produtos[entrega.produtoId])) falha('failed-precondition', 'Entrega inconsistente.');
    if (direito && !substituindo && !entrega) falha('failed-precondition', 'Direito anterior sem entrega comprovada.');
    return { recibo, entrega, direito, substituindo };
  }
  const rodada = novoId();
  const iniciar = await raiz.runTransaction(async tx => {
    const { recibo, entrega, direito } = conferir(await tx.getAll(...refs));
    if (entrega) return { direitosConcedidos:resolverAssinatura(direito,relogio()).plano !== 'free',repetida:true,teste }; // Não renova com resposta antiga.
    if (recibo.reconciliacaoLease?.ate > relogio()) falha('aborted', 'Compra em reconciliação. Tente novamente.');
    tx.update(ref, { reconciliacaoLease: { rodada, ate: relogio() + 90000 } });
    return true;
  });
  if (iniciar !== true) return iniciar;
  try {
    const prova = interpretarCompraPlay(await cliente.consultar(r.token), { uid: r.uid, grupoId: r.grupoId, agora: relogio(), tokenAnteriorPermitido:anterior?.token || r.tokenAnteriorPermitido || null });
    if (prova.teste !== teste || !prova.vigente || !['ativo','cancelamento_agendado'].includes(prova.estado)) falha('failed-precondition', 'A compra ainda não está ativa.');
    await raiz.runTransaction(async tx => {
      const { recibo, substituindo, direito } = conferir(await tx.getAll(...refs));
      if (recibo.reconciliacaoLease?.rodada !== rodada || recibo.reconciliacaoLease.ate <= relogio()
        || prova.validoAte <= relogio()) falha('aborted', 'Entrega precisa ser consultada novamente.');
      if (substituindo) {
        tx.create(direitoRef.collection('historico').doc(anterior.compraId),{...direito,substituidaEm:relogio(),substituidaPor:compraId});
        tx.update(raiz.doc(`assinaturasCompras/${anterior.compraId}`),{substituidaPor:compraId,substituidaEm:relogio()});
      }
      const novoDireito = { versao: 1, verificado: true, teste, provedor: 'google_play', compraId,
        plano: prova.plano, estado: prova.estado, inicioEm: prova.inicioEm, validoAte: prova.validoAte,
        renovacaoAutomatica: prova.renovacaoAutomatica, entregueEm: relogio() };
      if(substituindo)tx.set(direitoRef,novoDireito);else tx.create(direitoRef,novoDireito);
      tx.create(entregaRef, { versao: 1, confirmada: true, teste, compraId, uid: r.uid, grupoId: r.grupoId,
        produtoId: prova.produtoId, planoBase: prova.planoBase, criadoEm: relogio() });
      tx.update(ref, { reconciliacaoLease: null, ...(anterior?{tokenAnteriorPermitido:anterior.token}: {}) });
    });
    return { direitosConcedidos: true, repetida: false, teste };
  } catch (e) {
    await raiz.runTransaction(async tx => {
      const s = await tx.get(ref);
      if (s.data()?.reconciliacaoLease?.rodada === rodada) tx.update(ref, { reconciliacaoLease: null });
    }).catch(() => {});
    const codigo = ['failed-precondition','permission-denied','aborted'].includes(e?.code) ? e.code : 'unavailable';
    falha(codigo, 'A entrega precisa ser retomada ou revisada.');
  }
}

async function processarCompraPlayTeste(raiz, request, opcoes = {}) {
  await verificarCompraPlayTeste(raiz, request, opcoes);
  // O verificador deriva e fixa uid/grupo; o cliente nunca escolhe o destino do direito.
  return entregarCompraPlayTeste(raiz, `google_play_${hash(request.data.token)}`, opcoes);
}
const entregarCompraPlayTeste = (raiz, compraId, opcoes) => entregarCompraPlay(raiz, compraId, opcoes, true);
async function processarCompraPlayComercial(raiz, request, opcoes = {}) {
  const verificacao = await verificarCompraPlayComercial(raiz, request, opcoes);
  const compraId = `google_play_${hash(request.data.token)}`;
  const primeiraEntrega = await entregarCompraPlay(raiz, compraId, opcoes, verificacao.teste);
  // Restauração consulta o estado atual mesmo quando o evento RTDN não chegou.
  // A fila durável retoma falhas de ACK; nunca reconhecer antes da entrega.
  const reconciliacao = await require('./assinaturas-play-reconciliacao.cjs').enfileirarEntregaPlay(raiz, compraId, {...opcoes,reiniciarConcluida:true});
  const entrega = await entregarCompraPlay(raiz, compraId, opcoes, verificacao.teste);
  return {...entrega,homologacaoPrivada:verificacao.homologacaoPrivada,repetida:primeiraEntrega.repetida,reconciliacaoPendente:reconciliacao.estado !== 'concluida'};
}
module.exports = { entregarCompraPlayTeste, processarCompraPlayTeste, processarCompraPlayComercial };
