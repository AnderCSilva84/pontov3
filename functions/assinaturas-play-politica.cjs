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
module.exports = { politicaPlay };
