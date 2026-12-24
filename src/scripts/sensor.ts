// Un solo sensor para todo lo que se mueve con el celular: las fotos y el títere.
import { crearInclinacion, lecturaUtil } from '../lib/inclinacion.ts';

type ConPermiso = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
type AlMover = (x: number, y: number) => void;

export const tactil = matchMedia('(any-pointer: coarse)').matches && navigator.maxTouchPoints > 0;
const oyentes = new Set<AlMover>();
let conLecturas = false;
let encendido = false;

/** Avisa con un punto de -1 a 1 cada vez que se inclina el celular. En computadora no hace nada. */
export function alInclinar(aviso: AlMover) {
  if (!tactil || !('DeviceOrientationEvent' in window)) return;
  oyentes.add(aviso);
  if (encendido) return;
  encendido = true;
  escuchar();
  prepararPermiso();
}

function escuchar() {
  const inclinar = crearInclinacion();
  addEventListener('deviceorientation', (e) => {
    if (!lecturaUtil(e)) return;
    if (!conLecturas) {
      conLecturas = true;
      document.querySelector<HTMLElement>('[data-inclinar]')?.setAttribute('hidden', '');
    }
    const [x, y] = inclinar(e, screen.orientation?.angle ?? 0, performance.now());
    for (const aviso of oyentes) aviso(x, y);
  });
}

function prepararPermiso() {
  const { requestPermission } = DeviceOrientationEvent as ConPermiso;
  const boton = document.querySelector<HTMLButtonElement>('[data-inclinar]');
  if (typeof requestPermission !== 'function' || !boton) return;
  // Algunos navegadores mandan lecturas sin pedir nada. iPhone, y Chrome cuando está en "Preguntar",
  // solo después de un toque: si no llega ninguna, se ofrece un botón en lugar de pedirlo de golpe.
  setTimeout(() => {
    boton.hidden = conLecturas;
  }, 1500);
  boton.addEventListener('click', async () => {
    const respuesta = await requestPermission.call(DeviceOrientationEvent).catch(() => 'denied');
    // Si cerró la pregunta sin contestar, el botón se queda por si quiere intentarlo de nuevo.
    boton.hidden = respuesta !== 'prompt' && respuesta !== 'default';
  });
}
