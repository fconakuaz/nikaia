// Las ligas para compartir (/talleres, por ejemplo) abren la página en su sección.
const { seccion } = document.documentElement.dataset;
const entrada = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
if (seccion && !location.hash && entrada?.type === 'navigate') {
  document.getElementById(seccion)?.scrollIntoView({ behavior: 'instant' });
}

// Las animaciones se descargan aparte y solo si la persona no pidió menos movimiento.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  void import('./animaciones.ts').then(({ abrirTelon, animarFiguras, moverFoco }) => {
    abrirTelon();
    moverFoco();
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

// Lo mismo con los personajes, que se cubren uno a otro a pantalla completa.
const actos = [...document.querySelectorAll<HTMLElement>('.acto')];
actos.forEach((acto, i) => {
  acto.addEventListener('focusin', (e) => {
    if (!(e.target as HTMLElement).matches(':focus-visible') || getComputedStyle(acto).position !== 'sticky') return;
    const paso = acto.offsetHeight + parseFloat(getComputedStyle(actos[0]).marginBottom);
    scrollTo({ top: acto.parentElement!.getBoundingClientRect().top + scrollY + i * paso });
  });
});

// En la escena de títeres a la medida, el botón queda libre cuando las fotos ya se abrieron.
document.querySelector('.medida')?.addEventListener('focusin', (e) => {
  if ((e.target as HTMLElement).matches(':focus-visible')) (e.currentTarget as HTMLElement).scrollIntoView({ block: 'end' });
});

// Flechas de la galería: solo en computadora, donde no hay dedo para recorrerla.
const galeria = document.querySelector<HTMLElement>('[data-galeria]');
const botones = document.querySelector<HTMLElement>('[data-galeria-botones]');
if (galeria && botones && matchMedia('(hover: hover)').matches) {
  const [antes, despues] = botones.querySelectorAll('button');
  const revisar = () => {
    antes.disabled = galeria.scrollLeft < 8;
    despues.disabled = galeria.scrollLeft > galeria.scrollWidth - galeria.clientWidth - 8;
  };
  botones.hidden = false;
  botones.addEventListener('click', (e) => {
    const paso = Number((e.target as Element).closest('button')?.dataset.paso);
    if (paso) galeria.scrollBy({ left: paso * galeria.clientWidth * 0.7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  galeria.addEventListener('scroll', revisar, { passive: true });
  revisar();
}
