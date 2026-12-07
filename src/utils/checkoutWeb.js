export const mensagensCheckout = {
  disponivel: 'Escolha um plano mensal para seu grupo. O pagamento será concluído no Mercado Pago.',
  indisponivel: 'Contratação web indisponível no momento. Os benefícios são consultados no servidor.',
  processando: 'Estamos processando sua contratação. Aguarde a confirmação do servidor antes de tentar novamente.',
  pendente: 'Pagamento pendente. Seu plano será atualizado após a confirmação financeira pelo servidor.',
  ativo: 'Assinatura ativa, confirmada pelo servidor.',
  recusado: 'Pagamento recusado. Consulte a contratação existente antes de tentar novamente.',
  carencia: 'Seu grupo está na carência de três dias. Regularize o pagamento para manter os benefícios.',
  cancelamento_agendado: 'Renovação cancelada. O acesso continua até o fim do período pago.',
  mudanca_agendada: 'Troca de plano programada para o próximo ciclo. Seu plano atual continua vigente.',
  expirado: 'O período da assinatura terminou. Seu histórico foi preservado.',
  revogado: 'A assinatura precisa de revisão financeira. Seus dados e históricos foram preservados.',
  outro_canal: 'Seu grupo já tem uma assinatura ou contratação pela Google Play. Consulte esse canal antes de contratar pela web.',
  somente_titular: 'Somente o titular do grupo pode contratar um plano.',
  falha: 'Não foi possível confirmar o estado da contratação. Atualize a consulta antes de tentar novamente.',
};
export function mensagemCheckout(web, retorno = false) {
  if (retorno && (!web || ['disponivel', 'indisponivel'].includes(web.estado))) return mensagensCheckout.processando;
  return mensagensCheckout[web?.estado] || mensagensCheckout.indisponivel;
}
export function validarUrlCheckout(resposta, origem, { nativo = false, previaLocal = false } = {}) {
  if (nativo) throw new Error('Contratação web indisponível nesta plataforma.');
  const url = new URL(resposta.checkoutUrl, origem);
  const local = new URL(origem);
  if (resposta.simulacao === true && previaLocal && ['127.0.0.1', 'localhost'].includes(local.hostname)
    && url.origin === local.origin && url.pathname === '/__com03/checkout') return url.href;
  if (resposta.simulacao || url.protocol !== 'https:' || url.hostname !== 'www.mercadopago.com.br'
    || url.username || url.password || url.port || !url.pathname.startsWith('/subscriptions/')) throw new Error('Endereço de checkout inválido.');
  return url.href;
}
export function criarTentativaCheckout({ armazenamento, chave, gerarId = () => crypto.randomUUID() }) {
  let atual;
  try { atual = JSON.parse(armazenamento?.getItem(chave) || 'null'); } catch { /* sem persistência disponível */ }
  const tentativa = plano => {
    if (atual && atual.plano !== plano) throw new Error('Atualize a consulta da contratação iniciada antes de escolher outro plano.');
    if (!atual || !/^[a-zA-Z0-9_-]{16,100}$/.test(atual.idempotencia || '')) atual = { plano, idempotencia: gerarId() };
    try { armazenamento?.setItem(chave, JSON.stringify(atual)); } catch { /* reserva servidor continua obrigatória */ }
    return { ...atual, periodicidade: 'mensal' };
  };
  tentativa.encerrar = () => { atual = null; try { armazenamento?.removeItem(chave); } catch { /* sessão sem armazenamento */ } };
  return tentativa;
}
