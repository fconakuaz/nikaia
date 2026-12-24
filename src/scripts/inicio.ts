// Las ligas para compartir (/talleres, por ejemplo) abren la página en su sección.
const { seccion } = document.documentElement.dataset;
const entrada = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
if (seccion && !location.hash && entrada?.type === 'navigate') {
  document.getElementById(seccion)?.scrollIntoView({ behavior: 'instant' });
}

// Las animaciones se descargan aparte y solo si la persona no pidió menos movimiento.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  void import('./animaciones.ts').then(({ animarFiguras, empezarFuncion, moverFoco }) => {
    empezarFuncion();
    moverFoco();
    animarFiguras();
  }).catch(() => {});
  void import('./carta.ts').then(({ montarCarta }) => montarCarta()).catch(() => {});
  const fotos = () => void import('./fotos.ts').then(({ darProfundidad }) => darProfundidad()).catch(() => {});
  if ('requestIdleCallback' in window) requestIdleCallback(fotos, { timeout: 2500 });
  else setTimeout(fotos, 1200);
}

// Los carteles de talleres se apilan: al llegar con el teclado a uno tapado, se trae al frente.
for (const cartel of document.querySelectorAll<HTMLElement>('.taller')) {
  cartel.addEventListener('focusin', (e) => {
    if ((e.target as HTMLElement).matches(':focus-visible')) cartel.previousElementSibling?.scrollIntoView();
  });
}
