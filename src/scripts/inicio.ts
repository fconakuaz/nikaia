// La dirección se queda sin #seccion, para que al copiarla y compartirla abra la página desde arriba.
const quitarSeccion = () => {
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
};
addEventListener('hashchange', quitarSeccion);
addEventListener('load', () => setTimeout(quitarSeccion, 500));

// Las animaciones se descargan aparte y solo si la persona no pidió menos movimiento.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  void import('./animaciones.ts').then(({ abrirTelon, animarFiguras }) => {
    abrirTelon();
    animarFiguras();
  }).catch(() => {});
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
