import { animate } from 'animejs/animation';
import { createTimeline } from 'animejs/timeline';
import { createTimer } from 'animejs/timer';
import { bocaGuante, escenaInicial, guante, luna } from '../lib/obra.ts';
import { mecer } from '../lib/pendulo.ts';
import type { Vaiven } from './celular.ts';
import { alInclinar } from './sensor.ts';

/**
 * La mini obra: un conejo quiere la luna y no la alcanza; llega un monstruo, lo asusta sin querer,
 * se la baja y juntos la regresan encendida al cielo. Cae el telón y vuelve a empezar.
 */
export function montarObra(svg: SVGSVGElement, hojas: SVGElement[], vaiven?: Vaiven) {
  const raiz = document.documentElement;
  const zona = svg.parentElement!;
  const boton = zona.querySelector<HTMLButtonElement>('[data-obra-boton]');
  const parte = (nombre: string) => [...svg.querySelectorAll<SVGElement>(`[data-o="${nombre}"]`)];
  const c = { ...escenaInicial.conejo };
  const m = { ...escenaInicial.monstruo };
  const l = { ...escenaInicial.luna };

  // Dibujar: cada parte se escribe solo cuando cambia.
  const escritos = new Map<string, string>();
  const poner = (nombre: string, atributo: string, valor: string) => {
    if (escritos.get(nombre) === valor) return;
    escritos.set(nombre, valor);
    for (const el of piezas[nombre]) el.setAttribute(atributo, valor);
  };
  const claves = Object.keys(guante(c, 0));
  const piezas: Record<string, SVGElement[]> = {};
  for (const n of [...['c', 'm'].flatMap((q) => [...claves, 'boca'].map((k) => `${q}.${k}`)), 'luna', 'brillo', 'luz', 'hilo', 'estrellas']) piezas[n] = parte(n);

  // El celular inclina a los títeres y mece la luna encima de lo que estén actuando.
  const meta = { x: 0 };
  const cuerpo = { p: 0, v: 0 };
  const cola = { p: 0, v: 0 };
  const pendulo = { p: 0, v: 0 };
  let reloj = 0;
  const dibujar = (ms: number) => {
    reloj += ms;
    mecer(cuerpo, meta.x, ms, 60, 7);
    mecer(cola, cuerpo.p + (c.giro - 3) / 40, ms, 90, 5);
    mecer(pendulo, meta.x, ms, 30, 2.2);
    // Parpadean y respiran solos, cada quien a su tiempo.
    const cierra = (cada: number, fase: number) => Math.min(1, Math.abs(((reloj + fase) % cada) - 90) / 80);
    const conejo = { ...c, giro: c.giro + cuerpo.p * 7 + Math.sin(reloj / 620) * 1.1, orejas: c.orejas + Math.abs(cola.p) * 0.08, ojos: c.ojos * cierra(3700, 0) };
    const monstruo = { ...m, giro: m.giro + cuerpo.p * 6 + Math.sin(reloj / 780) * 0.9, ojos: m.ojos * cierra(4600, 1500) };
    for (const [q, t] of [['c', guante(conejo, -112)], ['m', guante(monstruo, -138)]] as const) {
      for (const [k, v] of Object.entries(t)) poner(`${q}.${k}`, 'transform', v);
    }
    poner('c.boca', 'd', bocaGuante(c.gesto, 11, -20));
    poner('m.boca', 'd', bocaGuante(m.gesto, 30, -22));
    const t = luna(l, conejo, Math.sin(reloj / 900) * 2.5 - pendulo.p * 10);
    poner('luna', 'transform', t.luna);
    poner('brillo', 'transform', t.brillo);
    poner('luz', 'opacity', t.luz);
    for (const el of piezas.brillo) el.setAttribute('opacity', t.luz);
    for (const el of piezas.estrellas) el.setAttribute('opacity', String(0.35 + 0.65 * l.luz));
    poner('hilo', 'd', t.hilo);
  };
  const cuadro = createTimer({ autoplay: false, onUpdate: ({ deltaTime }) => dibujar(deltaTime) });

  const obra = createTimeline({ autoplay: false, loop: true, loopDelay: 900, defaults: { ease: 'inOut(2)', duration: 420 } });
  // Pasos del títere: avanza dando saltitos de un lado a otro.
  const caminar = (q: typeof c, x: number, en: number, pasos: number, paso = 210) => {
    obra.add(q, { x, duration: paso * pasos * 2, ease: 'inOut(1.4)' }, en);
    const tramos = Array.from({ length: pasos * 2 }, (_, i) => i);
    obra.add(q, {
      y: tramos.map((i) => ({ to: i % 2 ? 0 : -13, duration: paso })),
      giro: tramos.map((i) => ({ to: i === pasos * 2 - 1 ? 0 : i % 4 < 2 ? 5 : -5, duration: paso })),
    }, en);
  };

  const vaivenes = [6, -6, 6, -6, 0].map((to) => ({ to, duration: 520 }));

  // Se abre el telón.
  obra.add(hojas, { scaleX: [1, 0.1], skewX: [{ to: (_: unknown, i = 0) => (i ? 3 : -3), duration: 950 }, { to: 0, duration: 950 }], duration: 1900, ease: 'inOut(3)' }, 250);
  obra.call(() => vaiven?.seguir(), 2200);

  // 1. El conejo se asoma, sale y descubre la luna.
  obra
    .add(c, { y: [320, 150], duration: 480, ease: 'outBack(1.4)' }, 1500)
    .add(c, { mira: [{ to: -0.9, duration: 260 }, { to: 0.9, duration: 340, delay: 160 }], duration: 300 }, 2050)
    .add(c, { y: 0, duration: 620, ease: 'outBack(1.8)' }, 2900)
    .add(c, { brazoD: [{ to: 128, duration: 230 }, { to: 96, duration: 170 }, { to: 130, duration: 170 }, { to: 28, duration: 320 }], mira: 0 }, 3300);
  caminar(c, 232, 4250, 2);
  obra
    .add(c, { alza: 1, mira: 0.5, cabeza: 7, duration: 380 }, 5300)
    .add(c, { brazoI: 60, brazoD: 136, duration: 420, ease: 'outBack(1.6)' }, 5650);
  // 2. Salta y no llega.
  for (const en of [6300, 7080]) {
    obra
      .add(c, { estira: [{ to: 0.9, duration: 170 }, { to: 1.08, duration: 200 }, { to: 1, duration: 260 }], y: [{ to: 14, duration: 170 }, { to: -40, duration: 230, ease: 'out(2)' }, { to: 0, duration: 260, ease: 'in(2)' }], brazoI: [{ to: 108, duration: 380 }, { to: 60, duration: 280 }], brazoD: [{ to: 150, duration: 380 }, { to: 128, duration: 280 }] }, en);
  }
  obra
    .add(c, { orejas: 0.92, gesto: -1, alza: -0.9, cabeza: -4, mira: -0.15, brazoI: 6, brazoD: 6, estira: 0.95, y: 10, duration: 700 }, 7950)
    .add(c, { x: 214, duration: 900 }, 8250)
    // 3. Llega el monstruo. El conejo se asusta y se esconde.
    .add(m, { y: [340, 168], duration: 620, ease: 'outBack(1.3)' }, 8700)
    .add(m, { mira: -1, duration: 260 }, 9250)
    .add(m, { y: 0, duration: 720, ease: 'outBack(1.4)' }, 9700)
    .add(m, { brazoI: 92, brazoD: 92, duration: 420, ease: 'outBack(2)' }, 9950)
    .add(c, { mira: 1, alza: 0.3, orejas: 0, estira: 1.1, y: -34, gesto: -0.6, brazoI: 100, brazoD: 100, duration: 190, ease: 'out(3)' }, 10250)
    .add(c, { y: 172, estira: 1, brazoI: 20, brazoD: 20, x: 214, duration: 380, ease: 'in(2)' }, 10480)
    // El monstruo no quería asustarlo: se agacha y saluda.
    .add(m, { brazoI: 18, brazoD: 30, gesto: -0.4, cabeza: -10, mira: -0.8, alza: -0.6, y: 26, duration: 520 }, 11050)
    .add(m, { gesto: 1, brazoI: [{ to: 122, duration: 300 }, { to: 92, duration: 190 }, { to: 126, duration: 190 }, { to: 94, duration: 190 }, { to: 30, duration: 340 }] }, 11750)
    .add(c, { y: 0, gesto: 0.6, mira: 0.9, alza: 0.2, duration: 800, ease: 'outBack(1.2)' }, 12250)
    // 4. El conejo señala la luna y el monstruo se la baja.
    .add(c, { brazoD: 138, alza: 1, mira: 0.7, duration: 380, ease: 'outBack(1.5)' }, 13150)
    .add(m, { alza: 1, mira: -0.6, cabeza: -4, y: 0, duration: 420 }, 13500);
  caminar(m, 414, 13950, 2);
  obra
    .add(m, { estira: [{ to: 0.93, duration: 220 }, { to: 1.07, duration: 340 }], y: [{ to: 10, duration: 220 }, { to: -44, duration: 340, ease: 'outBack(1.5)' }], brazoI: [{ to: 40, duration: 220 }, { to: 146, duration: 340 }] }, 14900)
    .add(l, { giro: [{ to: 16, duration: 130 }, { to: -10, duration: 170 }, { to: 0, duration: 200 }] }, 15420)
    .add(c, { brazoI: 34, brazoD: 74, alza: 0.9, duration: 420 }, 15450)
    .add(l, { hilo: 0, duration: 420, ease: 'out(2)' }, 15780)
    .add(l, { mano: 1, duration: 620, ease: 'in(2)' }, 15780)
    .add(l, { giro: 360, duration: 760, ease: 'out(2)' }, 15780)
    .add(m, { y: 0, estira: 1, brazoI: 60, brazoD: 34, alza: 0, duration: 520 }, 15900)
    .add(c, { y: [{ to: 22, duration: 130, ease: 'out(2)' }, { to: 0, duration: 420, ease: 'outBack(2)' }], alza: -0.4, brazoD: 62, mira: 0.9 }, 16400)
    .add(l, { luz: 1, duration: 900 }, 16450)
    .add(c, { gesto: 1, x: 226, duration: 520 }, 16700)
    // 5. La disfrutan juntos.
    .add(m, { x: 420, mira: -0.8, duration: 520 }, 16700)
    .add([c, m], { giro: vaivenes, cabeza: vaivenes }, 17300)
    // 6. La regresan al cielo, ahora encendida.
    .add([c, m], { y: 20, alza: 1, estira: 0.94, duration: 380 }, 20000)
    .add([c, m], { y: [{ to: -30, duration: 240, ease: 'out(2)' }, { to: 0, duration: 380 }], estira: [{ to: 1.05, duration: 240 }, { to: 1, duration: 380 }], brazoD: 134, brazoI: 128, duration: 300, ease: 'outBack(1.6)' }, 20380)
    .add(l, { mano: 0, duration: 900, ease: 'out(3)' }, 20460)
    .add(l, { giro: 720, duration: 1000, ease: 'out(2)' }, 20460)
    .add(l, { hilo: 1, duration: 420 }, 21000)
    .add(c, { brazoI: 26, brazoD: 76, mira: 0.8, alza: 0.1, duration: 520 }, 21900)
    .add(m, { brazoI: 74, brazoD: 26, mira: -0.8, alza: -0.1, duration: 520 }, 21900)
    .add(c, { x: 246, giro: 7, cabeza: 8, ojos: 0.16, duration: 620 }, 22000)
    .add(m, { x: 404, giro: -5, cabeza: -8, ojos: 0.16, duration: 620 }, 22000)
    // 7. Agradecen y cae el telón.
    .add(c, { x: 226, giro: 0, cabeza: 0, ojos: 1, mira: 0, alza: 0, brazoI: 84, brazoD: 84, duration: 560 }, 23500)
    .add(m, { x: 420, giro: 0, cabeza: 0, ojos: 1, mira: 0, alza: 0, brazoI: 84, brazoD: 84, duration: 560 }, 23500)
    .add([c, m], { y: [{ to: 58, duration: 420 }, { to: 0, duration: 460, delay: 220 }], alza: [{ to: -1, duration: 420 }, { to: 0, duration: 460, delay: 220 }], brazoI: [{ to: 26, duration: 420 }, { to: 110, duration: 460, delay: 220 }], brazoD: [{ to: 26, duration: 420 }, { to: 110, duration: 460, delay: 220 }] }, 24300)
    .call(() => vaiven?.actuar(), 25500)
    .add(hojas, { scaleX: 1, duration: 1300, ease: 'inOut(3)' }, 25800);

  // Actúa solo mientras se ve, y quien quiera puede pausarla.
  let visible = false;
  let pausada = false;
  let lista = false;
  const correr = () => {
    const va = lista && visible && !pausada;
    if (va) {
      obra.play();
      cuadro.play();
    } else {
      obra.pause();
      cuadro.pause();
    }
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    correr();
  }, { threshold: 0.15 }).observe(svg);
  alInclinar((x) => (meta.x = x));
  boton?.addEventListener('click', () => {
    pausada = !pausada;
    boton.toggleAttribute('data-pausada', pausada);
    boton.setAttribute('aria-label', pausada ? 'Seguir la obra' : 'Pausar la obra');
    correr();
  });

  const empezar = () => {
    for (const h of hojas) h.style.transform = 'scaleX(1)';
    delete raiz.dataset.telon;
    dibujar(0);
    if (boton) boton.hidden = false;
    lista = true;
    correr();
  };
  // Si la página tardó y el telón ya se había abierto solo, primero se cierra.
  if (raiz.dataset.telon === 'cerrado') empezar();
  else animate(hojas, { scaleX: 1, duration: 700, ease: 'inOut(3)', onComplete: empezar });
  return obra;
}
