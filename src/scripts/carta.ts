import { animate } from 'animejs/animation';
import { createTimer } from 'animejs/timer';
import { stagger } from 'animejs/utils';
import { escenaCarta, piezasGuante, type Guante } from '../lib/obra.ts';
import { mecer } from '../lib/pendulo.ts';
import { alInclinar } from './sensor.ts';

/** Los títeres del formulario: se asoman, miran el campo que se llena y despiden el sobre cuando sale. */
export function montarCarta() {
  const escena = document.querySelector<HTMLElement>('[data-carta]');
  const formulario = document.querySelector<HTMLFormElement>('[data-contacto]');
  const papel = escena?.querySelector<SVGElement>('[data-o="sobre"]');
  if (!escena || !formulario || !papel) return;
  const c: Guante = { ...escenaCarta.conejo, y: 300, brazoD: 28 };
  const m: Guante = { ...escenaCarta.monstruo, y: 320, brazoI: 28 };
  const sobre = { x: 236, y: 480, giro: -4, escala: 1 };
  const piezas = new Map<string, SVGElement[]>();
  for (const [q] of [['c'], ['m']]) {
    for (const [k] of piezasGuante(c, 'conejo')) piezas.set(`${q}.${k}`, [...escena.querySelectorAll<SVGElement>(`[data-o="${q}.${k}"]`)]);
  }

  let reloj = 0;
  let despierto = 0;
  let visible = false;
  const meta = { x: 0 };
  const cuerpo = { p: 0, v: 0 };
  const dibujar = (ms: number) => {
    reloj += ms;
    mecer(cuerpo, meta.x, ms, 60, 7);
    const cierra = (cada: number, fase: number) => Math.min(1, Math.abs(((reloj + fase) % cada) - 90) / 80);
    const conejo = { ...c, giro: c.giro + cuerpo.p * 7 + Math.sin(reloj / 620), ojos: c.ojos * cierra(3700, 0) };
    const monstruo = { ...m, giro: m.giro + cuerpo.p * 6 + Math.sin(reloj / 780), ojos: m.ojos * cierra(4600, 1500) };
    for (const [q, t] of [['c', piezasGuante(conejo, 'conejo')], ['m', piezasGuante(monstruo, 'monstruo')]] as const) {
      for (const [k, v] of t) for (const el of piezas.get(`${q}.${k}`)!) el.setAttribute(k === 'boca' ? 'd' : 'transform', v);
    }
    papel.setAttribute('transform', `translate(${sobre.x + cuerpo.p * 6} ${sobre.y}) rotate(${sobre.giro + cuerpo.p * 5}) scale(${sobre.escala})`);
  };
  // Solo se mueven cuando algo pasa: a los pocos segundos se quedan quietos.
  const cuadro = createTimer({
    autoplay: false,
    onUpdate: ({ deltaTime }) => {
      dibujar(deltaTime);
      if (reloj > despierto) cuadro.pause();
    },
  });
  const despertar = (ms = 4500) => {
    despierto = Math.max(despierto, reloj + ms);
    if (visible) cuadro.play();
  };
  const ir = (quien: Guante, a: Parameters<typeof animate>[1], duration = 420, ease = 'out(3)', delay = 0) => animate(quien, { ...a, duration, ease, delay });

  const sostener = () => {
    ir(c, { ...escenaCarta.conejo }, 520);
    ir(m, { ...escenaCarta.monstruo }, 520);
    animate(sobre, { x: 236, y: 372, giro: -4, escala: 1, duration: 520, ease: 'outBack(1.4)' });
  };
  const mirar = (el: Element) => {
    const r = el.getBoundingClientRect();
    const e = escena.getBoundingClientRect();
    const lado = Math.max(-1, Math.min(1, ((r.left + r.width / 2 - e.left) / e.width) * 2 - 1));
    ir(c, { mira: 0.25 + lado * 0.6, alza: -1, cabeza: 6 });
    ir(m, { mira: -0.25 + lado * 0.6, alza: -1, cabeza: -6 });
    despertar();
  };
  let salio = false;
  const reacciones: Record<string, () => void> = {
    escribe: () => {
      ir(c, { cabeza: [{ to: 10, duration: 110 }, { to: 5, duration: 190 }] });
      ir(m, { cabeza: [{ to: -10, duration: 140 }, { to: -5, duration: 220 }] });
    },
    elige: () => {
      for (const [q, y, d] of [[c, escenaCarta.conejo.y, 0], [m, escenaCarta.monstruo.y, 90]] as const) {
        ir(q, { y: [{ to: y - 26, duration: 170, ease: 'out(2)' }, { to: y, duration: 330, ease: 'outBack(2)' }] }, 500, 'out(2)', d);
      }
      animate(sobre, { y: [{ to: 346, duration: 190 }, { to: 372, duration: 330, ease: 'outBack(2)' }], giro: [{ to: 6, duration: 190 }, { to: -4, duration: 330 }] });
    },
    falta: () => {
      ir(c, { gesto: -0.8, orejas: 0.7, cabeza: [{ to: -9 }, { to: 9 }, { to: -5 }, { to: 3 }] }, 150);
      ir(m, { gesto: -0.3, cabeza: [{ to: 7 }, { to: -7 }, { to: 4 }, { to: -3 }] }, 160);
      setTimeout(() => {
        ir(c, { gesto: 1, orejas: 0 }, 600);
        ir(m, { gesto: 1 }, 600);
      }, 1900);
    },
    envia: () => {
      ir(c, { alza: 0.2, mira: 0.8 });
      ir(m, { alza: 0.2, mira: -0.8 });
      animate(sobre, { giro: [{ to: 5 }, { to: -9 }, { to: 5 }, { to: -4 }], duration: 280, ease: 'inOut(2)' });
    },
    bien: () => {
      salio = true;
      animate(sobre, { y: [{ to: 384, duration: 220 }, { to: 60, duration: 1000, ease: 'inOut(2)' }], x: { to: 244, duration: 1220 }, giro: { to: 18, duration: 1220 }, escala: { to: 0.5, duration: 1220 } });
      ir(c, { alza: 1, gesto: 1, brazoI: 138, brazoD: 142, y: [{ to: 80, duration: 200 }, { to: 34, duration: 300 }, { to: 66, duration: 420 }] }, 480, 'outBack(1.6)', 180);
      ir(m, { alza: 1, gesto: 1, brazoI: 132, brazoD: 128, y: [{ to: 90, duration: 200 }, { to: 48, duration: 300 }, { to: 74, duration: 420 }] }, 480, 'outBack(1.6)', 240);
    },
    mal: () => {
      animate(sobre, { y: [{ to: 300, duration: 380, ease: 'out(2)' }, { to: 372, duration: 520, ease: 'outBounce' }], giro: [{ to: 14, duration: 380 }, { to: -4, duration: 520 }] });
      ir(c, { gesto: -0.7, orejas: 0.6, alza: -0.6 }, 600, 'out(3)', 500);
      ir(m, { gesto: -0.4, alza: -0.6 }, 600, 'out(3)', 500);
    },
  };

  formulario.addEventListener('focusin', (e) => {
    if (salio && !(e.target as Element).closest('[data-aviso]')) {
      salio = false;
      sobre.y = 500;
      Object.assign(sobre, { x: 236, escala: 1, giro: -4 });
      sostener();
    }
    if (!(e.target as Element).closest('[data-aviso]')) mirar(e.target as Element);
  });
  formulario.addEventListener('focusout', () => {
    if (salio) return;
    ir(c, { mira: 0, alza: 0, cabeza: 3 });
    ir(m, { mira: 0, alza: 0, cabeza: -3 });
    despertar(2500);
  });
  formulario.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).name === 'interes') reacciones.elige();
  });
  formulario.addEventListener('carta', (e) => {
    const que = (e as CustomEvent<string>).detail;
    // El resultado espera a que la página suba hasta los títeres.
    setTimeout(() => {
      reacciones[que]?.();
      despertar();
    }, que === 'bien' || que === 'mal' ? 550 : 0);
  });
  alInclinar((x) => {
    if (Math.abs(x - meta.x) > 0.03) despertar(1500);
    meta.x = x;
  });

  // Entran la primera vez que se ven y saludan.
  let entraron = false;
  dibujar(0);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) return void cuadro.pause();
    despertar(entraron ? 2500 : 5000);
    if (entraron || e.intersectionRatio < 0.3) return;
    entraron = true;
    ir(c, { y: escenaCarta.conejo.y }, 760, 'outBack(1.6)', 150);
    ir(m, { y: escenaCarta.monstruo.y }, 860, 'outBack(1.3)', 380);
    ir(c, { brazoI: [{ to: 140, duration: 300 }, { to: 108, duration: 180 }, { to: 142, duration: 180 }, { to: 108, duration: 180 }, { to: escenaCarta.conejo.brazoI, duration: 380 }] }, 300, 'inOut(2)', 1000);
    ir(c, { brazoD: escenaCarta.conejo.brazoD }, 520, 'outBack(1.5)', 1250);
    ir(m, { brazoI: escenaCarta.monstruo.brazoI }, 520, 'outBack(1.5)', 1250);
    animate(sobre, { y: 372, duration: 700, delay: 1250, ease: 'outBack(1.8)' });
  }, { threshold: [0, 0.35] }).observe(escena);

  // La luz del faro barre la tarjeta una vez cuando aparece y otra al tocarla.
  const faro = document.querySelector<SVGElement>('.faro [data-p="luz"]');
  const tarjeta = faro?.closest('.via');
  if (faro && tarjeta) {
    faro.style.transformOrigin = '75px 44px';
    let hasta = 0;
    const barrer = () => {
      if (performance.now() < hasta) return;
      hasta = performance.now() + 3400;
      animate(faro, { scaleX: [{ to: 0.05, duration: 700, ease: 'in(2)' }, { to: -1, duration: 700, ease: 'out(2)' }, { to: -0.05, duration: 700, ease: 'in(2)' }, { to: 1, duration: 700, ease: 'out(2)' }] });
    };
    new IntersectionObserver(([e]) => e.isIntersecting && barrer(), { threshold: 0.6 }).observe(tarjeta);
    tarjeta.addEventListener('pointerenter', barrer);
  }

  // Las tarjetas llegan una tras otra.
  const vias = document.querySelector('.vias');
  if (vias && vias.getBoundingClientRect().top > innerHeight) {
    const hijas = [...vias.children] as HTMLElement[];
    for (const v of hijas) v.style.opacity = '0';
    const ojo = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ojo.disconnect();
      animate(hijas, { opacity: [0, 1], translateY: [28, 0], duration: 620, ease: 'out(3)', delay: stagger(90), onComplete: () => hijas.forEach((v) => v.removeAttribute('style')) });
    }, { rootMargin: '0px 0px -8% 0px' });
    ojo.observe(vias);
  }
}
