export function partesDataCadastro(valor = '') {
  const m = /^(\d{0,4})-(\d{0,2})-(\d{0,2})$/.exec(valor);
  return m ? { ano: m[1], mes: m[2], dia: m[3] } : { ano: '', mes: '', dia: '' };
}

export function juntarDataCadastro(partes) {
  return partes.ano || partes.mes || partes.dia ? `${partes.ano}-${partes.mes}-${partes.dia}` : '';
}

export function dataCadastroValida(valor) {
  if (!valor) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const { ano, mes, dia } = partesDataCadastro(valor), a = Number(ano), m = Number(mes), d = Number(dia);
  const bissexto = a % 4 === 0 && (a % 100 !== 0 || a % 400 === 0);
  const dias = [31, bissexto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return a >= 1 && m >= 1 && m <= 12 && d >= 1 && d <= dias[m - 1];
}

export function exibirDataCadastro(valor) {
  if (!valor || !dataCadastroValida(valor)) return valor || '';
  const { dia, mes, ano } = partesDataCadastro(valor);
  return `${dia}/${mes}/${ano}`;
}
