export function configurarInteracaoInstalada(janela=window, documento=document) {
  const modo = janela.matchMedia('(display-mode: standalone)');
  const instalada = () => modo.matches || janela.navigator.standalone === true;
  const meta = documento.querySelector('meta[name="viewport"]'), anterior = meta?.content;
  const aplicar = () => {
    documento.documentElement.classList.toggle('ap1303-instalado', instalada());
    if (meta) meta.content = instalada() ? 'width=device-width, initial-scale=1, viewport-fit=cover' : anterior;
  };
  aplicar(); modo.addEventListener('change',aplicar);
  return () => {
    modo.removeEventListener('change',aplicar);
    documento.documentElement.classList.remove('ap1303-instalado');
    if (meta) meta.content = anterior;
  };
}
