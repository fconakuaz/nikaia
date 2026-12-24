import { animate } from 'animejs/animation';
import { createTimeline } from 'animejs/timeline';
import { createTimer } from 'animejs/timer';
import { createDrawable, createMotionPath } from 'animejs/svg';
import { stagger } from 'animejs/utils';
import { boca, cuentas, enHilo, marioneta, poseBase } from '../lib/figuras.ts';
import { mecer, quieto } from '../lib/pendulo.ts';
import { alInclinar, tactil } from './sensor.ts';

type Figura = { tocar: () => void; seguir?: (x: number, y: number) => void; inclinar?: (x: number, y: number) => void };
const partes = (svg: Element, nombre: string) => [...svg.querySelectorAll<SVGElement>(`[data-p="${nombre}"]`)];

/** El telón se abre pliegue por pliegue y deja ver la función. */
export function abrirTelon() {
  const raiz = document.documentElement;
  const hojas = document.querySelectorAll<SVGElement>('[data-telon-hoja]');
  if (raiz.dataset.telon !== 'cerrado' || !hojas.length) return;
  raiz.dataset.telon = 'abriendo';
  animate(hojas, {
    scaleX: [1, 0.1],
    skewX: (_: unknown, i = 0) => [0, i ? -3 : 3, 0],
    duration: 1900,
    delay: 250,
    ease: 'inOut(3)',
    onComplete: () => {
      delete raiz.dataset.telon;
      for (const h of hojas) h.removeAttribute('style');
    },
  });
}

const figuras: Record<string, (svg: SVGSVGElement) => Figura> = {
  marioneta(svg) {
    const pose = { ...poseBase };
    const de = { x: 0, giro: 0 };
    // En el celular, al terminar el baile, cuelga de sus hilos y se mece según se incline el teléfono.
    const meta = { x: 0, y: 0 };
    const cuerpo = { p: 0, v: 0 };
    const pies = { p: 0, v: 0 };
    const alto = { p: 0, v: 0 };
    let bailando = false;
    const pieza = Object.fromEntries(Object.keys(marioneta(pose)).map((k) => [k, partes(svg, k)[0]]));
    const dibujar = () => {
      const sube = Math.max(0, alto.p);
      const dobla = Math.max(0, -alto.p);
      const m = marioneta({
        ...pose,
        x: pose.x + de.x,
        giro: pose.giro + de.giro + cuerpo.p * 5,
        balanceo: cuerpo.p * 30,
        arrastre: (pies.p - cuerpo.p) * 46 + cuerpo.p * 14,
        manoI: pose.manoI + sube * 54 + Math.max(0, -cuerpo.p) * 26,
        manoD: pose.manoD + sube * 54 + Math.max(0, cuerpo.p) * 26,
        pieI: pose.pieI + dobla * 34,
        pieD: pose.pieD + dobla * 26,
      });
      for (const [k, valor] of Object.entries(m)) {
        pieza[k]?.setAttribute(/^(hilos|brazo|pierna)/.test(k) ? 'd' : 'transform', valor);
      }
    };
    const mece = createTimer({
      autoplay: false,
      onUpdate: ({ deltaTime }) => {
        // Mientras baila, la inclinación se retira poco a poco para no estorbarle.
        const [x, y] = bailando ? [0, 0] : [meta.x, meta.y];
        mecer(cuerpo, x, deltaTime, 60, 6);
        mecer(pies, cuerpo.p, deltaTime, 90, 5);
        mecer(alto, y, deltaTime, 70, 9);
        dibujar();
        if (quieto(cuerpo, x) && quieto(pies, x) && quieto(alto, y)) mece.pause();
      },
    });
    const baile = createTimeline({ autoplay: false, onUpdate: dibujar, onComplete: () => { bailando = false; mece.play(); }, defaults: { ease: 'inOut(2)', duration: 260 } });
    if (tactil) {
      // En el celular la entrada dura 2 segundos: cae, saluda y queda lista para seguir al teléfono.
      baile
        .add(pose, { y: [-430, 0], duration: 850, ease: 'outBounce' }, 0)
        .add(pose, { pieI: [{ to: 32 }, { to: 0 }], pieD: [{ to: 28 }, { to: 0 }], duration: 190 }, 420)
        .add(pose, { manoD: [{ to: 120, duration: 270 }, { to: 78, duration: 190 }, { to: 120, duration: 190 }, { to: 0, duration: 450 }] }, 900)
        .add(pose, { giro: [{ to: -8, duration: 320 }, { to: 4, duration: 330 }, { to: 0, duration: 450 }], x: [{ to: -16, duration: 320 }, { to: 12, duration: 330 }, { to: 0, duration: 450 }] }, 900);
    } else {
      baile
        .add(pose, { y: [-430, 0], duration: 1300, ease: 'outBounce' }, 0)
        .add(pose, { pieI: [{ to: 34 }, { to: 0 }], pieD: [{ to: 30, delay: 120 }, { to: 0 }] }, 520)
        .add(pose, { giro: [{ to: -9 }, { to: 4 }, { to: -7 }, { to: 0, duration: 500 }], manoD: [{ to: 120 }, { to: 74 }, { to: 124 }, { to: 80 }, { to: 122 }, { to: 0, duration: 520 }] }, 1350)
        .add(pose, { x: [{ to: -26 }, { to: 26, duration: 420 }, { to: -18, duration: 380 }, { to: 0, duration: 420 }], pieI: [{ to: 58 }, { to: 0 }, { to: 52 }, { to: 0 }], pieD: [{ to: 0 }, { to: 58 }, { to: 0 }, { to: 46 }, { to: 0 }], manoI: [{ to: 60 }, { to: 10 }, { to: 64 }, { to: 0 }] }, 3050);
    }
    return {
      tocar: () => {
        bailando = true;
        baile.restart();
      },
      inclinar: (x, y) => {
        meta.x = x;
        meta.y = y;
        if (!bailando) mece.play();
      },
      seguir: (x, y) => animate(de, { x: x * 34, giro: x * 13 + y * 4, duration: 700, ease: 'out(3)', onUpdate: dibujar }),
    };
  },

  mascaras(svg) {
    const [luz] = partes(svg, 'luz');
    const caras = partes(svg, 'mascara');
    const bocas = partes(svg, 'boca');
    const gesto = { a: 1, b: -1 };
    luz.style.transformOrigin = '160px -30px';
    const obra = createTimeline({ autoplay: false, defaults: { ease: 'inOut(2)' } })
      .add(luz, { rotate: [{ from: -34, to: 20, duration: 900 }, { to: -12, duration: 700 }, { to: 0, duration: 600 }], opacity: [{ from: 0, to: 1, duration: 300 }] }, 0)
      .add(caras, { translateY: [{ from: 190, to: 0, duration: 900, ease: 'outBack(1.6)' }], delay: stagger(180) }, 150)
      .add(gesto, {
        a: [{ to: -1, duration: 420 }, { to: 1, duration: 420, delay: 700 }],
        b: [{ to: 1, duration: 420 }, { to: -1, duration: 420, delay: 700 }],
        onUpdate: () => {
          bocas[0].setAttribute('d', boca(gesto.a));
          bocas[1].setAttribute('d', boca(gesto.b));
        },
      }, 1500)
      .add(caras, { rotate: [{ to: (_: unknown, i = 0) => (i ? 9 : -9) }, { to: 0 }], duration: 420, delay: stagger(90) }, 1500);
    return { tocar: () => void obra.restart() };
  },

  pincel(svg) {
    const [trazo] = partes(svg, 'trazo');
    const [pincel] = partes(svg, 'pincel');
    const { translateX, translateY } = createMotionPath(trazo as unknown as SVGPathElement);
    pincel.removeAttribute('transform');
    pincel.style.transform = 'translate(236px, 102px)';
    const manchas = partes(svg, 'mancha');
    for (const m of manchas) m.style.cssText = 'transform-box:fill-box;transform-origin:50% 50%';
    const cuadro = createTimeline({ autoplay: false, defaults: { ease: 'inOut(2)' } })
      .add(createDrawable(trazo as unknown as SVGPathElement), { draw: ['0 0', '0 1'], duration: 2400 }, 0)
      .add(pincel, { translateX, translateY, duration: 2400 }, 0)
      .add(createDrawable(partes(svg, 'fino') as unknown as SVGPathElement[]), { draw: ['0 0', '0 1'], duration: 520, delay: stagger(220) }, 1900)
      .add(manchas, { scale: [0, 1], duration: 620, ease: 'outBack(2.4)', delay: stagger(110) }, 2300);
    return { tocar: () => void cuadro.restart() };
  },

  libro(svg) {
    const [hoja] = partes(svg, 'hoja');
    const cuentos = partes(svg, 'cuento');
    hoja.style.transformOrigin = '160px 180px';
    for (const c of cuentos) c.style.transformOrigin = '160px 170px';
    const lectura = createTimeline({ autoplay: false })
      .add(hoja, { scaleX: [1, -1], skewY: [{ to: -9 }, { to: 0 }], duration: 900, ease: 'inOut(2)', loop: 1, loopDelay: 80 }, 0)
      .add(cuentos, { scale: [0, 1], translateY: [70, 0], rotate: [() => -24, 0], opacity: [{ from: 0, to: 1, duration: 180 }], duration: 1300, ease: 'outElastic(1, .65)', delay: stagger(210) }, 420);
    return { tocar: () => void lectura.restart() };
  },

  cuentas(svg) {
    const [collar] = partes(svg, 'collar');
    const lista = partes(svg, 'cuenta').map((el, i) => ({ el, t: cuentas[i], fin: cuentas[i] }));
    collar.style.transformOrigin = '160px 0px';
    const hilo = createTimeline({ autoplay: false })
      .add(lista, {
        t: [() => 1.02, (c: unknown) => (c as { fin: number }).fin],
        duration: 1100,
        ease: 'out(3)',
        delay: stagger(130),
        onUpdate: () => lista.forEach(({ el, t }) => el.setAttribute('transform', enHilo(t))),
      }, 0)
      .add(collar, { rotate: [{ to: 7 }, { to: -5 }, { to: 3 }, { to: 0 }], duration: 420, ease: 'inOut(2)' }, 2100);
    return { tocar: () => void hilo.restart() };
  },
};

/** Cada figura actúa al entrar en pantalla y repite cuando alguien se acerca. Ninguna pasa de 5 segundos. */
export function animarFiguras() {
  const vistas = new Map<Element, Figura & { hasta: number; visible: boolean }>();
  const actuar = (f: Figura & { hasta: number }) => {
    if (performance.now() < f.hasta) return;
    f.hasta = performance.now() + 4900;
    f.tocar();
  };
  const ojo = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        const f = vistas.get(e.target);
        if (!f) continue;
        f.visible = e.isIntersecting;
        if (e.isIntersecting) actuar(f);
      }
    },
    { threshold: 0.55 },
  );
  for (const svg of document.querySelectorAll<SVGSVGElement>('[data-figura]')) {
    const f = { ...figuras[svg.dataset.figura!](svg), hasta: 0, visible: false };
    vistas.set(svg, f);
    ojo.observe(svg);
    const zona = svg.closest<HTMLElement>('[data-acto]') ?? svg.parentElement!;
    zona.addEventListener('pointerenter', () => actuar(f));
    zona.addEventListener('focusin', () => actuar(f));
    if (f.inclinar) alInclinar((x, y) => f.visible && f.inclinar!(x, y));
    if (f.seguir && matchMedia('(hover: hover)').matches) {
      zona.addEventListener('pointermove', (e) => {
        const r = zona.getBoundingClientRect();
        f.seguir!(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      });
      zona.addEventListener('pointerleave', () => f.seguir!(0, 0));
    }
  }
}
