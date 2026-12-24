// Lo que hace cada figura con el movimiento del celular cuando termina su animación.
// Todo va en capas aparte, así que las animaciones de entrada no cambian y en computadora no se usa.
import { createTimer } from 'animejs/timer';
import { boca, enHilo } from '../lib/figuras.ts';
import { mecer, quieto, type Resorte } from '../lib/pendulo.ts';

export type Vaiven = {
  /** Punto de -1 a 1 que manda el sensor. */
  inclinar: (x: number, y: number) => void;
  /** Mientras la figura actúa, vuelve al centro para no estorbarle. */
  actuar: () => void;
  seguir: () => void;
};

const SVG = 'http://www.w3.org/2000/svg';
const n = (v: number) => Math.round(v * 100) / 100;

/** Mete el elemento en un grupo propio para moverlo sin tocar su animación. */
const capa = (el: Element) => {
  const g = document.createElementNS(SVG, 'g');
  el.before(g);
  g.append(el);
  return (t: string) => g.setAttribute('transform', t);
};

/** Resortes que persiguen al celular. `pintar` regresa true si todavía tiene algo que terminar. */
function vaiven(pintar: (x: number, y: number, ms: number) => boolean | void, k = 60, c = 7): Vaiven {
  const meta = { x: 0, y: 0 };
  const rx: Resorte = { p: 0, v: 0 };
  const ry: Resorte = { p: 0, v: 0 };
  let libre = false;
  const reloj = createTimer({
    autoplay: false,
    onUpdate: ({ deltaTime }) => {
      const [x, y] = libre ? [meta.x, meta.y] : [0, 0];
      mecer(rx, x, deltaTime, k, c);
      mecer(ry, y, deltaTime, k, c);
      const sigue = pintar(rx.p, ry.p, deltaTime);
      if (!sigue && quieto(rx, x) && quieto(ry, y)) reloj.pause();
    },
  });
  return {
    inclinar: (x, y) => {
      meta.x = x;
      meta.y = y;
      if (libre) reloj.play();
    },
    actuar: () => {
      libre = false;
      reloj.play();
    },
    seguir: () => {
      libre = true;
      reloj.play();
    },
  };
}

/** Teatro: el reflector busca a los actores, y al inclinar hacia la izquierda se cambian el humor. */
export function teatro(luz: Element, caras: Element[], bocas: Element[], gesto: { a: number; b: number }) {
  const foco = capa(luz);
  const [risa, llanto] = caras.map(capa);
  return vaiven((x, y) => {
    foco(`rotate(${n(-x * 15)} 160 -30)`);
    risa(`translate(${n(x * 11)} ${n(-y * 9)}) rotate(${n(x * 9)})`);
    llanto(`translate(${n(x * 5)} ${n(y * 9)}) rotate(${n(x * 5)})`);
    const cambio = 2 * Math.min(1, Math.max(0, -x));
    bocas[0].setAttribute('d', boca(gesto.a * (1 - cambio)));
    bocas[1].setAttribute('d', boca(gesto.b * (1 - cambio)));
  });
}

/** Pintura: el pincel sigue al celular y deja un trazo que se seca y desaparece. */
export function pintura(pincel: Element, manchas: Element[]) {
  const mano = capa(pincel);
  const gotas = manchas.map(capa);
  const trazo = document.createElementNS(SVG, 'path');
  for (const [k, v] of Object.entries({ fill: 'none', stroke: 'var(--ambar)', 'stroke-width': '13', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) trazo.setAttribute(k, v);
  pincel.parentElement!.before(trazo);
  let huella: { x: number; y: number; edad: number }[] = [];
  return vaiven((x, y, ms) => {
    const p = { x: 236 + x * (x > 0 ? 34 : 62), y: 102 - y * 44, edad: 0 };
    mano(`translate(${n(p.x - 236)} ${n(p.y - 102)}) rotate(${n(x * 14)} 236 102)`);
    gotas.forEach((g, i) => g(`translate(${n(x * (6 + i * 4))} ${n(-y * (5 + i * 3))})`));
    for (const h of huella) h.edad += ms;
    huella = huella.filter((h) => h.edad < 1100);
    const ultimo = huella.at(-1);
    if (!ultimo || Math.hypot(p.x - ultimo.x, p.y - ultimo.y) > 2) huella.push(p);
    trazo.setAttribute('d', huella.length > 1 ? `M${huella.map((h) => `${n(h.x)} ${n(h.y)}`).join('L')}` : '');
    return huella.length > 1;
  }, 45, 9);
}

/** Cuentacuentos: los personajes flotan a distinta profundidad, el pez nada y la hoja se pasa sola. */
export function cuentacuentos(hoja: Element, cuentos: Element[]) {
  const pagina = capa(hoja);
  const flotan = cuentos.map(capa);
  // Luna, casa, estrella, pez y puntos: lo que está más lejos se mueve menos.
  const fondo = [16, 7, 22, 34, 12];
  let mira = 1;
  return vaiven((x, y) => {
    flotan.forEach((g, i) => {
      const giro = i === 2 ? ` rotate(${n(x * 26)} 238 50)` : i === 0 ? ` rotate(${n(-x * 12)} 84 50)` : '';
      let pez = '';
      if (i === 3) {
        // El pez voltea hacia donde nada.
        const hacia = x > 0.12 ? -1 : x < -0.12 ? 1 : mira;
        mira += (hacia - mira) * 0.18;
        pez = ` translate(246 104) scale(${n(mira)} 1) translate(-246 -104)`;
      }
      g(`translate(${n(x * fondo[i])} ${n(-y * fondo[i] * 0.7)})${giro}${pez}`);
    });
    // La hoja quedó del lado izquierdo: hacia la derecha se pasa completa y hacia la izquierda solo se levanta.
    const ancho = x > 0 ? 1 - 2 * Math.min(1, x) : 1 - 0.3 * Math.min(1, -x);
    pagina(`translate(160 170) skewY(${n(8 * (1 - Math.abs(ancho)))}) scale(${n(ancho)} 1) translate(-160 -170)`);
    return Math.abs(Math.abs(mira) - 1) > 0.02;
  });
}

/** Manualidades: el collar cuelga y las cuentas se resbalan por el hilo, una tras otra. */
export function manualidades(collar: Element, lista: { el: Element; t: number }[]) {
  const cuelga = capa(collar);
  const corre = lista.map(() => ({ p: 0, v: 0 }));
  return vaiven((x, y, ms) => {
    cuelga(`rotate(${n(-x * 7)} 160 0) translate(0 ${n(-y * 8)})`);
    let falta = false;
    corre.forEach((r, i) => {
      // Las del lado hacia donde se inclina salen primero.
      const turno = x > 0 ? lista.length - 1 - i : i;
      mecer(r, x, ms, 70 - turno * 4.5, 8);
      if (!quieto(r, x)) falta = true;
      lista[i].el.setAttribute('transform', enHilo(lista[i].t + Math.max(-1, Math.min(1, r.p)) * 0.075));
    });
    return falta;
  });
}

/** Telón de la portada: ya abierto, las cortinas y la cenefa se mecen. */
export function telon(hojas: Element[], cenefa: Element) {
  const [izq, der] = hojas.map(capa);
  const olas = capa(cenefa);
  return vaiven((x, y) => {
    // La orilla de cada cortina se queda en el marco: solo el lado de adentro se abre hacia la escena.
    const i = Math.max(0, x);
    const d = Math.max(0, -x);
    izq(`translate(${n(-33 * i)} 0) skewX(${n(3.2 * i)}) scale(${n(1 + 1.1 * i)} 1)`);
    der(`translate(${n(700 + 33 * d)} 0) skewX(${n(-3.2 * d)}) scale(${n(1 + 1.1 * d)} 1) translate(-700 0)`);
    olas(`skewX(${n(x * 9)}) scale(1 ${n(1 + y * 0.12)})`);
  }, 50, 5);
}

/** Logo de la portada: el foco de la A se asoma apenas hacia donde se inclina, sin salirse de la letra. */
export function foco(haz: SVGElement) {
  // Se mueve el propio haz: cambiarlo de grupo volvería a disparar su entrada, que es de CSS.
  return vaiven((x) => {
    haz.style.transform = `skewX(${n(Math.max(-1, Math.min(1, x)) * 5)}deg)`;
  });
}
