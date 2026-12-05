const { preco } = require('./assinaturas-mp-adaptador.cjs');
const DIA = 86400000;
// Prova normalizada EXCLUSIVA do worker servidor. Nunca receber via callable/webhook.
function projetar(prova, anterior, agora) {
  if (!Number.isSafeInteger(agora) || agora <= 0) throw new Error('Relógio inválido.');
  // Uma aprovação de outro ciclo não resolve automaticamente uma exceção financeira.
  if (anterior?.provedor === 'mercado_pago' && anterior.estado === 'revogado') {
    return { ...anterior, resultadoFinanceiro: 'revisao_necessaria' };
  }
  const pago = anterior?.provedor === 'mercado_pago' && anterior.verificado === true
    && Number.isSafeInteger(anterior.pagoAte) && anterior.pagoAte > 0;
  const base = pago ? { ...anterior } : { versao: 1, provedor: 'mercado_pago', verificado: false,
    plano: 'free', estado: 'pendente', inicioEm: null, validoAte: null, renovacaoAutomatica: false };
  if (!prova) return { ...base, resultadoFinanceiro: 'incerto' };
  if (['refunded', 'charged_back'].includes(prova.statusPagamento)) return { ...base,
    estado: 'revogado', verificado: false, renovacaoAutomatica: false, resultadoFinanceiro: prova.statusPagamento };
  if (prova.statusPagamento === 'approved') {
    if (prova.valorCentavos !== preco(prova.plano) || prova.moeda !== 'BRL'
      || !Number.isSafeInteger(prova.inicioEm) || !Number.isSafeInteger(prova.fimEm)
      || prova.inicioEm > agora || prova.fimEm <= prova.inicioEm || prova.fimEm <= agora) throw new Error('Período ou valor financeiro inválido.');
    if (pago && prova.fimEm < anterior.pagoAte) return base;
    if (pago && prova.plano !== anterior.plano && (anterior.proximoPlano !== prova.plano
      || anterior.trocaEm !== prova.inicioEm || agora < anterior.trocaEm)) throw new Error('Troca de plano fora do ciclo.');
    return { versao: 1, provedor: 'mercado_pago', verificado: true, plano: prova.plano,
      estado: ['cancelled', 'canceled', 'paused'].includes(prova.statusAssinatura) ? 'cancelamento_agendado' : 'ativo',
      inicioEm: prova.inicioEm, validoAte: prova.fimEm, pagoAte: prova.fimEm,
      renovacaoAutomatica: prova.statusAssinatura === 'authorized', resultadoFinanceiro: 'confirmado' };
  }
  if (!pago) return { ...base, estado: prova.statusPagamento === 'rejected' ? 'recusado' : 'pendente' };
  const cancelada = ['cancelled', 'canceled', 'paused'].includes(prova.statusAssinatura);
  if (agora < base.pagoAte) return { ...base, estado: cancelada ? 'cancelamento_agendado' : base.estado,
    renovacaoAutomatica: !cancelada && base.renovacaoAutomatica };
  if (!cancelada && agora < base.pagoAte + 3 * DIA) return { ...base, estado: 'carencia',
    validoAte: base.pagoAte + 3 * DIA, renovacaoAutomatica: false };
  return { ...base, estado: 'expirado', validoAte: base.pagoAte, renovacaoAutomatica: false };
}
module.exports = { projetar, DIA };
