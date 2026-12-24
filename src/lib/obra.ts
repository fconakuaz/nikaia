// Los títeres de mano de la portada. Todo sale de una pose, así que el servidor y la animación dibujan lo mismo.
// Un títere de guante no tiene piernas ni hilos: gira desde la muñeca, asienta la cabeza con un dedo y mueve los brazos con otros dos.

export type Guante = {
  x: number;
  /** 0 es de pie sobre la baranda; hacia abajo se esconde. */
  y: number;
  giro: number;
  estira: number;
  cabeza: number;
  /** A dónde voltea la cara, de -1 a 1. */
  mira: number;
  alza: number;
  /** 1 sonríe, -1 se pone triste. */
  gesto: number;
  /** Grados que levanta cada brazo hacia afuera; en negativo junta las manos al frente. */
  brazoI: number;
  brazoD: number;
  /** Orejas o cuernos: 0 paradas, 1 caídas. */
  orejas: number;
  ojos: number;
};
export type Luna = { x: number; y: number; giro: number; luz: number; hilo: number; mano: number };

export const BARANDA = 412;
/** Altura del cuello de cada títere, desde la muñeca. */
export const CUELLO = { conejo: -112, monstruo: -138 };
export const COLGADA = { x: 320, y: 108 };

export const base: Guante = { x: 0, y: 0, giro: 0, estira: 1, cabeza: 0, mira: 0, alza: 0, gesto: 1, brazoI: 28, brazoD: 28, orejas: 0, ojos: 1 };

/** Escena fija: es la que se ve sin animación o con menos movimiento. */
export const escenaFija = {
  conejo: { ...base, x: 226, giro: 3, cabeza: 4, mira: 0.7, brazoI: 30, brazoD: 62 } as Guante,
  monstruo: { ...base, x: 420, giro: -4, cabeza: -5, mira: -0.8, brazoI: 60, brazoD: 34 } as Guante,
  luna: { ...COLGADA, giro: 0, luz: 1, hilo: 0, mano: 1 } as Luna,
};
/** Así empieza la función: la luna cuelga apagada y los títeres esperan abajo. */
export const escenaInicial = {
  conejo: { ...base, x: 158, y: 320, mira: 0.3 } as Guante,
  monstruo: { ...base, x: 476, y: 340, mira: -0.4 } as Guante,
  luna: { ...COLGADA, giro: 0, luz: 0.22, hilo: 1, mano: 0 } as Luna,
};

const n = (v: number) => Math.round(v * 100) / 100;
const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;

/** Boca del títere: de triste a sonrisa. */
export const bocaGuante = (gesto: number, ancho: number, y: number) => `M${-ancho} ${n(y - gesto * 3)}Q0 ${n(y + gesto * 13)} ${ancho} ${n(y - gesto * 3)}`;

export function guante(p: Guante, cuello: number) {
  return {
    raiz: `translate(${n(p.x)} ${n(BARANDA + p.y)}) rotate(${n(p.giro)} 0 70) scale(${n(2 - p.estira)} ${n(p.estira)})`,
    cabeza: `translate(0 ${cuello}) rotate(${n(p.cabeza)})`,
    cara: `translate(${n(p.mira * 11)} ${n(-p.alza * 9)})`,
    pupilas: `translate(${n(p.mira * 3)} ${n(-p.alza * 3)})`,
    ojos: `scale(1 ${n(Math.max(0.16, p.ojos))})`,
    brazoI: `rotate(${n(p.brazoI)})`,
    brazoD: `rotate(${n(-p.brazoD)})`,
    orejaI: `rotate(${n(-9 - p.orejas * 74)})`,
    orejaD: `rotate(${n(9 + p.orejas * 82)})`,
  };
}

/** La luna cuelga de su hilo o descansa en las manos del conejo, según `mano`. */
export function luna(l: Luna, c: Guante, vaiven = 0) {
  // En las manos del conejo queda a su lado, hacia el monstruo, y gira con él.
  const r = (c.giro * Math.PI) / 180;
  const [px, py] = [80, -96 * c.estira - 70];
  const [mx, my] = [c.x + px * Math.cos(r) - py * Math.sin(r), BARANDA + c.y + 70 + px * Math.sin(r) + py * Math.cos(r)];
  const v = (vaiven * (1 - l.mano) * Math.PI) / 180;
  const cx = l.x - Math.sin(v) * l.y;
  const cy = Math.cos(v) * l.y;
  const x = n(mezcla(cx, mx, l.mano));
  const y = n(mezcla(cy, my, l.mano));
  return {
    luna: `translate(${x} ${y}) rotate(${n(l.giro + vaiven * (1 - l.mano))})`,
    brillo: `translate(${x} ${y})`,
    luz: `${n(l.luz)}`,
    hilo: `M320 0L${n(mezcla(320, cx, l.hilo))} ${n((cy - 30) * l.hilo)}`,
  };
}

/** Los mismos títeres se asoman detrás del formulario, con el sobre entre los dos. */
export const escenaCarta = {
  conejo: { ...base, x: 118, y: 66, giro: 2, cabeza: 3, brazoI: 24, brazoD: 100 } as Guante,
  monstruo: { ...base, x: 366, y: 74, giro: -2, cabeza: -3, brazoI: 82, brazoD: 26 } as Guante,
};

type Titere = 'conejo' | 'monstruo';
/** Todo lo que hay que escribir en el SVG para dejar a un títere en su pose. */
export const piezasGuante = (p: Guante, quien: Titere) =>
  Object.entries({ ...guante(p, CUELLO[quien]), boca: quien === 'conejo' ? bocaGuante(p.gesto, 11, -20) : bocaGuante(p.gesto, 30, -22) });
