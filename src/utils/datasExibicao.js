// Somente apresentação: nunca usar o resultado em values, queries ou ordenação.
const FUSO_EXIBICAO = 'America/Fortaleza';
const AUSENTE = '—';

export function competenciaExibicao(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(valor)) return AUSENTE;
  const [ano, mes] = valor.split('-');
  return `${mes}-${ano}`;
}

function civilValida(ano, mes, dia) {
  const a = Number(ano), m = Number(mes), d = Number(dia);
  const bissexto = a % 4 === 0 && (a % 100 !== 0 || a % 400 === 0);
  const dias = [31, bissexto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return a > 0 && m >= 1 && m <= 12 && d >= 1 && d <= dias[m - 1];
}

export function dataExibicao(valor, opcoes = {}) {
  if (valor == null || valor === '') return AUSENTE;
  if (typeof valor === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(valor)) {
    return competenciaExibicao(valor);
  }
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const [ano, mes, dia] = valor.split('-');
    return civilValida(ano, mes, dia) ? `${dia}-${mes}-${ano}` : AUSENTE;
  }
  const data = valor?.toDate?.() ?? new Date(valor);
  if (Number.isNaN(data.getTime())) return '—';
  const p = Object.fromEntries(new Intl.DateTimeFormat('pt-BR', { timeZone: opcoes.timeZone ?? FUSO_EXIBICAO, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(data).map(p => [p.type, p.value]));
  return `${p.day}-${p.month}-${p.year}`;
}
export function dataHoraExibicao(valor, opcoes = {}) {
  if (valor == null || valor === '') return '—';
  const data = valor?.toDate?.() ?? new Date(valor);
  if (Number.isNaN(data.getTime())) return '—';
  const timeZone = opcoes.timeZone ?? FUSO_EXIBICAO;
  return `${dataExibicao(data, { timeZone })} ${data.toLocaleTimeString('pt-BR', { timeZone, hour: '2-digit', minute: '2-digit' })}`;
}
