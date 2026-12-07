import { ofertaMensalPlay } from './playBilling.js';
// Apenas apresentacao Android. Nunca muda elegibilidade nem concede direitos.
export function mensagemPlanosAndroid({ consulta, loja, pagamentoPendente = false }) {
  const dados = consulta.dados;
  if (pagamentoPendente) return 'Pagamento em processamento na Google Play. Aguarde a confirmação; os benefícios dependem da validação do pagamento.';
  if (consulta.estado === 'carregando') return 'Consultando seu plano…';
  if (consulta.estado === 'erro' || !dados) return 'Não foi possível consultar seu plano. Tente novamente.';
  if (['prata', 'ouro', 'diamante'].includes(dados.assinatura?.plano)) return 'Seu plano está ativo. Consulte abaixo a validade e gerencie a assinatura pela Google Play.';
  if (dados.modo !== 'ativo') return 'A contratação não está disponível para este grupo.';
  if (!dados.titular) return 'Somente o titular do grupo pode contratar uma assinatura.';
  if (loja?.estado === 'indisponivel') return 'Não foi possível conectar à Google Play. Abra os planos novamente.';
  if (dados.contratacaoDisponivel) {
    if (!loja) return 'Consultando os planos disponíveis na Google Play…';
    if (!['prata', 'ouro', 'diamante'].some(p => ofertaMensalPlay(loja, 'ta_no_ponto_' + p))) return 'Os planos não estão disponíveis para esta conta na Google Play neste momento.';
    return 'Contratação pela Google Play, conforme preço e condições da loja.';
  }
  return 'A contratação não está disponível para este grupo no momento. Consulte seu plano ou restaure suas compras.';
}
