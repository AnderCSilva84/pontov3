const formas = {
  free: <><path d="M4 9h16v4H4zM6 13v8h12v-8M12 9v12"/><path d="M12 9H8a3 3 0 1 1 3-3l1 3Zm0 0h4a3 3 0 1 0-3-3l-1 3Z"/></>,
  prata: <><path d="m8 3 4 5 4-5M7 3h10"/><circle cx="12" cy="14" r="7"/><path d="m12 10 1.2 2.5 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4Z"/></>,
  ouro: <><path d="m3 7 5 4 4-7 4 7 5-4-3 12H6L3 7ZM6 22h12"/><circle cx="3" cy="6" r="1"/><circle cx="12" cy="3" r="1"/><circle cx="21" cy="6" r="1"/></>,
  diamante: <><path d="m3 8 4-5h10l4 5-9 13L3 8ZM3 8h18M7 3l5 18 5-18M7 3l5 5 5-5"/></>,
};

export default function PlanoIcone({ plano }) {
  return <span className={`plano-icone plano-icone-${plano}`} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{formas[plano] || formas.free}</svg></span>;
}
