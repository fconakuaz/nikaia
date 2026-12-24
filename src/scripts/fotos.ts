import 'img-auto-parallax/define';

/**
 * Pone encima de cada foto su versión con profundidad. La foto normal se queda debajo:
 * si el navegador no puede con el efecto, no se nota nada.
 */
export function darProfundidad() {
  const poner = (marco: HTMLElement) => {
    const foto = marco.querySelector('img');
    if (!foto) return;
    const listo = () => {
      const capa = document.createElement('img-auto-parallax');
      const atributos = {
        src: foto.currentSrc || foto.src,
        'src-depth': marco.dataset.profundidad!,
        alt: '',
        renderer: 'webgl',
        trigger: 'hover scroll',
        strength: '0.028',
        'focus-depth': '0.45',
        smoothing: '220',
      };
      for (const [k, v] of Object.entries(atributos)) capa.setAttribute(k, v);
      capa.setAttribute('aria-hidden', 'true');
      capa.addEventListener('parallax-error', () => capa.remove(), { once: true });
      marco.append(capa);
    };
    if (foto.complete && foto.naturalWidth) listo();
    else foto.addEventListener('load', listo, { once: true });
  };
  const ojo = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        ojo.unobserve(e.target);
        poner(e.target as HTMLElement);
      }
    },
    { rootMargin: '150px' },
  );
  document.querySelectorAll<HTMLElement>('[data-profundidad]').forEach((m) => ojo.observe(m));
}
