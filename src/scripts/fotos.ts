import 'img-auto-parallax/define';
import { crearInclinacion, lecturaUtil } from '../lib/inclinacion.ts';

type Capa = HTMLElement & { setPointer: (x: number | null, y?: number) => void };
type ConPermiso = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };

const capas = new Set<Capa>();
const tactil = matchMedia('(any-pointer: coarse)').matches && navigator.maxTouchPoints > 0;
// Las fotos se ven más chicas en el celular, así que ahí el movimiento es más amplio.
const fuerza = tactil ? '0.05' : '0.028';
let conInclinacion = false;

/**
 * Pone encima de cada foto su versión con profundidad. La foto normal se queda debajo:
 * si el navegador no puede con el efecto, no se nota nada.
 */
export function darProfundidad() {
  const intentos = new WeakMap<Element, number>();
  const poner = (marco: HTMLElement) => {
    const foto = marco.querySelector('img');
    if (!foto) return;
    const listo = () => {
      const capa = document.createElement('img-auto-parallax') as Capa;
      const atributos = {
        src: foto.currentSrc || foto.src,
        'src-depth': marco.dataset.profundidad!,
        alt: '',
        renderer: 'webgl',
        trigger: conInclinacion ? 'manual' : 'hover scroll',
        strength: fuerza,
        'focus-depth': '0.45',
        smoothing: conInclinacion ? '90' : '220',
      };
      for (const [k, v] of Object.entries(atributos)) capa.setAttribute(k, v);
      capa.setAttribute('aria-hidden', 'true');
      capa.addEventListener('parallax-error', () => {
        capas.delete(capa);
        capa.remove();
        // Un celular aguanta pocas fotos a la vez: si cerró esta, se intenta de nuevo más tarde.
        const van = (intentos.get(marco) ?? 0) + 1;
        intentos.set(marco, van);
        if (van < 3) setTimeout(() => ojo.observe(marco), 2000);
      }, { once: true });
      capas.add(capa);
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
  if (tactil && 'DeviceOrientationEvent' in window) prepararInclinacion();
}

/** Mientras no llegue una lectura real del sensor, las fotos siguen moviéndose al deslizar. */
function escuchar() {
  const inclinar = crearInclinacion();
  addEventListener('deviceorientation', (e) => {
    if (!lecturaUtil(e)) return;
    if (!conInclinacion) {
      conInclinacion = true;
      document.querySelector<HTMLElement>('[data-inclinar]')?.setAttribute('hidden', '');
      for (const capa of capas) {
        capa.setAttribute('trigger', 'manual');
        capa.setAttribute('smoothing', '90');
      }
    }
    const [x, y] = inclinar(e, screen.orientation?.angle ?? 0, performance.now());
    for (const capa of capas) capa.setPointer(x, y);
  });
}

function prepararInclinacion() {
  escuchar();
  const { requestPermission } = DeviceOrientationEvent as ConPermiso;
  const boton = document.querySelector<HTMLButtonElement>('[data-inclinar]');
  if (typeof requestPermission !== 'function' || !boton) return;
  // Algunos navegadores mandan lecturas sin pedir nada. iPhone, y Chrome cuando está en "Preguntar",
  // solo después de un toque: si no llega ninguna, se ofrece un botón en lugar de pedirlo de golpe.
  setTimeout(() => {
    boton.hidden = conInclinacion;
  }, 1500);
  boton.addEventListener('click', async () => {
    const respuesta = await requestPermission.call(DeviceOrientationEvent).catch(() => 'denied');
    // Si cerró la pregunta sin contestar, el botón se queda por si quiere intentarlo de nuevo.
    boton.hidden = respuesta !== 'prompt' && respuesta !== 'default';
  });
}
