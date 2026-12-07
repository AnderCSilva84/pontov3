// Política selecionada pelo servidor, nunca pelo payload do comprador.
// Metadados emitidos por criarGrupo; nunca aceitar elegibilidade no payload do comprador.
function grupoNovoComercial(c, grupoId, grupo) {
  if(grupo?.ativo!==true || grupo.assinaturasAtivas!==true || grupo.schemaVersion!==1
    || typeof grupo.titularUid!=='string' || !/^[A-Za-z0-9_-]{1,128}$/.test(grupo.titularUid)
    || grupoId!=='g_'+grupo.titularUid) return false;
  const desde=c?.comercialNovosGruposDesde;
  let criado;try{criado=grupo.criadoEm?.toMillis?.();}catch{return false;}
  return Number.isSafeInteger(desde)&&desde>0&&Number.isSafeInteger(criado)&&criado>=desde;
}
function politicaPlay(c, grupoId, teste = true, grupo = null) {
  const permitido = lista => Array.isArray(lista) && lista.includes(grupoId);
  if (teste) return {
    habilitada: c?.homologacaoAtiva === true && permitido(c.gruposPermitidos),
    inicio: c?.inicioCompraTesteAtivo === true, entrega: c?.entregaTesteAtiva === true,
    direitos: c?.direitosHomologados === true, reconhecimento: c?.reconhecimentoTesteAtivo === true,
  };
  const piloto=permitido(c?.comercialGruposPermitidos), novo=grupoNovoComercial(c,grupoId,grupo);
  // Fechar novos inicios nao interrompe restauracao, entrega, ACK ou RTDN.
  // O corte temporal permanece fixo no rollback; pagamentos sempre exigem prova Play.
  return {
    habilitada: c?.comercialAtivo === true && (piloto || novo) && !permitido(c?.gruposPermitidos),
    inicio: c?.inicioCompraComercialAtivo === true && (piloto || novo && c?.comercialNovosGruposAtivo === true), entrega: c?.entregaComercialAtiva === true,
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
module.exports = { politicaPlay, homologacaoComercialPrivada, grupoNovoComercial };
