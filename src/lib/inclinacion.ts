// Convierte la orientación del celular en un punto de -1 a 1 para mover las fotos.
// Compara hacia dónde mira la pantalla contra una postura de reposo, así responde igual
// con el celular acostado, inclinado o vertical, y al girarlo hacia los lados.
type Vector = [number, number, number];
export type Lectura = { alpha: number | null; beta: number | null; gamma: number | null };

/** Grados que hay que inclinar para llegar al movimiento completo. */
const RANGO = Math.sin((12 * Math.PI) / 180);
/** Segundos que tarda la postura actual en volverse el nuevo reposo. */
const REPOSO_S = 6;

const punto = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unir = (a: Vector, b: Vector, k: number): Vector => {
  const v = a.map((n, i) => n + (b[i] - n) * k) as Vector;
  const largo = Math.hypot(...v) || 1;
  return v.map((n) => n / largo) as Vector;
};
const tope = (v: number) => Math.max(-1, Math.min(1, v));

/** Ejes de la pantalla en el espacio (matriz Z-X'-Y'' de la norma DeviceOrientation). */
function ejes({ alpha, beta, gamma }: Lectura) {
  const [a, b, g] = [alpha ?? 0, beta ?? 0, gamma ?? 0].map((v) => (v * Math.PI) / 180);
  const [cA, sA, cB, sB, cG, sG] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(g), Math.sin(g)];
  return {
    x: [cA * cG - sA * sB * sG, cG * sA + cA * sB * sG, -cB * sG] as Vector,
    y: [-cB * sA, cA * cB, sB] as Vector,
    frente: [cG * sA * sB + cA * sG, sA * sG - cA * cG * sB, cB * cG] as Vector,
  };
}

export const lecturaUtil = (l: Lectura) => Number.isFinite(l.beta) && Number.isFinite(l.gamma) && l.beta !== null && l.gamma !== null;

export function crearInclinacion() {
  let reposo: { x: Vector; y: Vector } | undefined;
  let antes = 0;
  /** `giro` es el ángulo de la pantalla (0, 90, 180 o 270) y `ahora` va en milisegundos. */
  return (lectura: Lectura, giro: number, ahora: number): [number, number] => {
    const e = ejes(lectura);
    if (!reposo) {
      reposo = { x: e.x, y: e.y };
      antes = ahora;
    }
    const k = 1 - Math.exp(-Math.max(0, Math.min(1000, ahora - antes)) / 1000 / REPOSO_S);
    antes = ahora;
    reposo = { x: unir(reposo.x, e.x, k), y: unir(reposo.y, e.y, k) };
    const x = tope(punto(e.frente, reposo.x) / RANGO);
    const y = tope(-punto(e.frente, reposo.y) / RANGO);
    if (giro === 90) return [y, -x];
    if (giro === 270) return [-y, x];
    if (giro === 180) return [-x, -y];
    return [x, y];
  };
}
