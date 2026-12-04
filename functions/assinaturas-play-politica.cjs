// Política selecionada pelo servidor, nunca pelo payload do comprador.
function politicaPlay(c, grupoId, teste = true) {
  const permitido = lista => Array.isArray(lista) && lista.includes(grupoId);
  if (teste) return {
    habilitada: c?.homologacaoAtiva === true && permitido(c.gruposPermitidos),
    inicio: c?.inicioCompraTesteAtivo === true, entrega: c?.entregaTesteAtiva === true,
    direitos: c?.direitosHomologados === true, reconhecimento: c?.reconhecimentoTesteAtivo === true,
  };
  return {
    habilitada: c?.comercialAtivo === true && permitido(c.comercialGruposPermitidos)
      && !permitido(c.gruposPermitidos),
    inicio: c?.inicioCompraComercialAtivo === true, entrega: c?.entregaComercialAtiva === true,
    direitos: c?.direitosComerciaisHomologados === true, reconhecimento: c?.reconhecimentoComercialAtivo === true,
  };
}
function homologacaoComercialPrivada(c, grupoId, uid, agora = Date.now()) {
  return c?.homologacaoComercialPrivadaAtiva === true
    && c.homologacaoComercialPrivadaUid === uid
    && c.gruposPermitidos?.length === 1 && c.gruposPermitidos[0] === grupoId
    && typeof c.janelaPrivadaACS?.id === 'string' && c.janelaPrivadaACS.id.length > 0
    && Number.isSafeInteger(c.janelaPrivadaACS.fecharAte) && c.janelaPrivadaACS.fecharAte > agora
    && ['homologacaoAtiva','inicioCompraTesteAtivo','entregaTesteAtiva','direitosHomologados','reconhecimentoTesteAtivo'].every(k=>c[k]===true)
    && ['comercialAtivo','inicioCompraComercialAtivo','entregaComercialAtiva','direitosComerciaisHomologados','reconhecimentoComercialAtivo'].every(k=>c[k]!==true);
}
module.exports = { politicaPlay, homologacaoComercialPrivada };
