// Resorte con peso para el títere: persigue un punto, se pasa un poco y se va calmando.
export type Resorte = { p: number; v: number };

/** Avanza `ms` milisegundos hacia `meta`. `k` es la fuerza del hilo y `c` el freno. */
export function mecer(r: Resorte, meta: number, ms: number, k: number, c: number) {
  // Pasos cortos: si el celular se atrasa en un cuadro, el títere no sale volando.
  let resta = Math.max(0, Math.min(100, ms)) / 1000;
  while (resta > 0) {
    const s = Math.min(resta, 1 / 120);
    r.v += (k * (meta - r.p) - c * r.v) * s;
    r.p += r.v * s;
    resta -= s;
  }
  return r.p;
}
export const quieto = (r: Resorte, meta: number) => Math.abs(meta - r.p) < 0.002 && Math.abs(r.v) < 0.01;
