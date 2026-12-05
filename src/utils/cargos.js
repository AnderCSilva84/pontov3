export const CARGOS_PADRAO = ['Babá', 'Diarista', 'Doméstica'];
export const chaveCargo = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().replace(/\s+/g, ' ').toLowerCase();
export function opcoesCargos(cargos = [], atual = '') {
  const nomes = [...CARGOS_PADRAO, ...cargos.map(c => c.nome), atual].filter(n => typeof n === 'string' && n.trim());
  const unicos = new Map();
  for (const nome of nomes) if (!unicos.has(chaveCargo(nome))) unicos.set(chaveCargo(nome), nome);
  // Preservar o texto já salvo, mesmo se tiver grafia anterior diferente.
  if (atual) unicos.set(chaveCargo(atual), atual);
  return [...unicos.values()].sort((a,b) => a.localeCompare(b, 'pt-BR'));
}
