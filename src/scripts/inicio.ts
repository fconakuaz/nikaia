// Las animaciones se descargan aparte y solo si la persona no pidió menos movimiento.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  void import('./animaciones.ts').then(({ abrirTelon, animarFiguras }) => {
    abrirTelon();
    animarFiguras();
  }).catch(() => {});
  const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (!ahorro) {
    const fotos = () => void import('./fotos.ts').then(({ darProfundidad }) => darProfundidad()).catch(() => {});
    if ('requestIdleCallback' in window) requestIdleCallback(fotos, { timeout: 2500 });
    else setTimeout(fotos, 1200);
  }
}

// Los carteles de talleres se apilan: al llegar con el teclado a uno tapado, se trae al frente.
for (const cartel of document.querySelectorAll<HTMLElement>('.taller')) {
  cartel.addEventListener('focusin', (e) => {
    if ((e.target as HTMLElement).matches(':focus-visible')) cartel.previousElementSibling?.scrollIntoView();
  });
}
