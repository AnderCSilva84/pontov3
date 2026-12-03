// Reemissão altera somente o arquivo novo; nunca o pagamento ou a folha.
export function identificarContracheque(item, cadastro, atualizar = false) {
  if (!atualizar) return item;
  if (!cadastro?.nome?.trim()) throw new Error('Salve a identificação do empregador antes de reemitir.');
  return { ...item, empregador: { nome: cadastro.nome, documento: cadastro.documento || '', endereco: cadastro.endereco || '' } };
}
