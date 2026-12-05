import {calcularFolha} from '../../functions/folha-calculos.mjs';

const adiantamento = p => ['vale','adiantamento'].includes(p.tipo);

// A programação simples acompanha a competência padrão; uma data explicitamente
// programada para outra competência, ou parcelamento, permanece preservada.
export function atualizarCompetenciaPagamento(pagamento, competenciaMes) {
  const acompanhar = adiantamento(pagamento) && Number(pagamento.quantidadeParcelas) === 1
    && (!pagamento.primeiraCompetencia || pagamento.primeiraCompetencia === pagamento.competenciaMes);
  return {...pagamento,competenciaMes,...(acompanhar?{primeiraCompetencia:competenciaMes}:{})};
}
export function atualizarDataPagamento(pagamento, dataPagamento) {
  const novo = {...pagamento,dataPagamento};
  return adiantamento(pagamento) && pagamento.competenciaMes === pagamento.dataPagamento?.slice(0,7)
    ? atualizarCompetenciaPagamento(novo,dataPagamento.slice(0,7)) : novo;
}

// Folhas fechadas são fotografias, inclusive as anteriores a calculoVersao 2.
export function totaisFolhaExibida(folha, bloqueada, transporte, adiantamentos) {
  return bloqueada ? {...folha,erroCalculo:''} : calcularFolha(folha,transporte,adiantamentos);
}
export const referenciaAdiantamento = p => Number(p.quantidade) === 1 ? 'Integral' : `Parcela ${p.numero}/${p.quantidade}`;
export function rubricasAdiantamentosRecibo(item) {
  const parcelas = item.parcelasAdiantamentos || [];
  if (parcelas.length) return parcelas.map(p=>({descricao:p.descricao||'Vale / adiantamento',referencia:referenciaAdiantamento(p),valor:p.valor}));
  // Não reconstruir parcelas ausentes de documentos históricos: discriminar
  // somente o total automático que já está congelado no próprio recibo.
  return Number(item.adiantamentosAutomaticos)>0
    ? [{descricao:'Adiantamentos automáticos',referencia:'Total registrado',valor:Number(item.adiantamentosAutomaticos)}] : [];
}
