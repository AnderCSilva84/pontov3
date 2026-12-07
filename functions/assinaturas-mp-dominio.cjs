const { preco } = require('./assinaturas-mp-adaptador.cjs');
const DIA = 86400000;
function atualizarVigencia(d, agora) {
  if (!Number.isSafeInteger(agora) || agora <= 0) throw new Error('Relógio inválido.');
  if (!d || d.provedor !== 'mercado_pago' || d.verificado !== true || !Number.isSafeInteger(d.pagoAte)) return d;
  if (agora < d.pagoAte) return d;
  const cancelada = d.estado === 'cancelamento_agendado' || d.contratoRenovavel === false;
  if (!cancelada && (d.contratoRenovavel === true || d.renovacaoAutomatica === true || d.estado === 'carencia')
    && agora < d.pagoAte + 3 * DIA) return { ...d, estado: 'carencia', validoAte: d.pagoAte + 3 * DIA, renovacaoAutomatica: false };
  return { ...d, estado: 'expirado', validoAte: d.pagoAte, renovacaoAutomatica: false };
}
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
  if (!prova) return atualizarVigencia({ ...base, resultadoFinanceiro: 'incerto' }, agora);
  if (['refunded', 'charged_back'].includes(prova.statusPagamento)) return { ...base,
    estado: 'revogado', verificado: false, renovacaoAutomatica: false, resultadoFinanceiro: prova.statusPagamento };
  if (prova.statusPagamento === 'approved') {
    if (prova.valorCentavos !== preco(prova.plano) || prova.moeda !== 'BRL'
      || !Number.isSafeInteger(prova.inicioEm) || !Number.isSafeInteger(prova.fimEm)
      || prova.inicioEm > agora || prova.fimEm <= prova.inicioEm) throw new Error('Período ou valor financeiro inválido.');
    if (pago && prova.fimEm < anterior.pagoAte) return atualizarVigencia(base, agora);
    if (pago && prova.plano !== anterior.plano && (anterior.proximoPlano !== prova.plano
      || anterior.trocaEm !== prova.inicioEm || agora < anterior.trocaEm)) throw new Error('Troca de plano fora do ciclo.');
    return atualizarVigencia({ ...base, versao: 1, provedor: 'mercado_pago', verificado: true, plano: prova.plano,
      estado: ['cancelled', 'canceled', 'paused'].includes(prova.statusAssinatura) ? 'cancelamento_agendado' : 'ativo',
      inicioEm: prova.inicioEm, validoAte: prova.fimEm, pagoAte: prova.fimEm,
      renovacaoAutomatica: prova.statusAssinatura === 'authorized', contratoRenovavel: prova.statusAssinatura === 'authorized', resultadoFinanceiro: 'confirmado' }, agora);
  }
  if (!pago) return { ...base, estado: prova.statusPagamento === 'rejected' ? 'recusado' : 'pendente' };
  const cancelada = ['cancelled', 'canceled', 'paused'].includes(prova.statusAssinatura);
  return atualizarVigencia({ ...base, estado: cancelada ? 'cancelamento_agendado' : base.estado,
    contratoRenovavel: !cancelada, renovacaoAutomatica: !cancelada && base.renovacaoAutomatica }, agora);
}
module.exports = { projetar, atualizarVigencia, DIA };
