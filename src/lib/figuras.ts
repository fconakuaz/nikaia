// Geometría de las figuras animadas. El servidor la usa para dibujar la pose inicial
// y el navegador para moverla, así la página se ve completa aunque no haya JavaScript.
const n = (v: number) => Math.round(v * 10) / 10;

export const poseBase = { x: 0, y: 0, giro: 0, manoI: 0, manoD: 0, pieI: 0, pieD: 0, balanceo: 0, arrastre: 0 };
export type Pose = typeof poseBase;

/**
 * Marioneta: la cruz manda y los hilos siguen a manos, cabeza y pies.
 * `balanceo` mece el cuerpo bajo la cruz, y `arrastre` es lo que se atrasan manos y pies.
 */
export function marioneta(p: Pose) {
  const cruz = { x: 160 + p.x, y: 58 + p.y };
  const rad = (p.giro * Math.PI) / 180;
  const punta = (largo: number) => ({ x: cruz.x + largo * Math.cos(rad), y: cruz.y + largo * Math.sin(rad) });
  const cuerpo = { x: 160 + p.x * 0.6 + p.balanceo, y: 262 + p.y };
  const izq = punta(-104);
  const der = punta(104);
  // Al inclinar la cruz, una mano baja y la otra sube.
  const manoI = { x: cuerpo.x - 88 + p.arrastre * 0.5, y: cuerpo.y + 34 + (izq.y - cruz.y) * 0.9 - p.manoI };
  const manoD = { x: cuerpo.x + 88 + p.arrastre * 0.5, y: cuerpo.y + 34 + (der.y - cruz.y) * 0.9 - p.manoD };
  const pieI = { x: cuerpo.x - 30 - p.pieI * 0.35 + p.arrastre, y: cuerpo.y + 160 - p.pieI };
  const pieD = { x: cuerpo.x + 30 + p.pieD * 0.35 + p.arrastre, y: cuerpo.y + 160 - p.pieD };
  const linea = (a: { x: number; y: number }, b: { x: number; y: number }) => `M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`;
  const curva = (x: number, y: number, cx: number, cy: number, b: { x: number; y: number }) =>
    `M${n(x)} ${n(y)}Q${n(cx)} ${n(cy)} ${n(b.x)} ${n(b.y)}`;
  return {
    cruz: `translate(${n(cruz.x)} ${n(cruz.y)}) rotate(${n(p.giro)})`,
    cuerpo: `translate(${n(cuerpo.x)} ${n(cuerpo.y)}) rotate(${n(p.x * 0.12 - p.balanceo * 0.22)})`,
    cabeza: `rotate(${n(p.giro * 0.7 + p.balanceo * 0.3)} 0 -60)`,
    hilos: [
      linea(izq, manoI),
      linea(der, manoD),
      linea(punta(-20), { x: cuerpo.x - 24, y: cuerpo.y - 104 }),
      linea(punta(20), { x: cuerpo.x + 24, y: cuerpo.y - 104 }),
    ].join(''),
    brazoI: curva(cuerpo.x - 18, cuerpo.y - 30, cuerpo.x - 74, cuerpo.y + 10 - p.manoI * 0.2, manoI),
    brazoD: curva(cuerpo.x + 18, cuerpo.y - 30, cuerpo.x + 74, cuerpo.y + 10 - p.manoD * 0.2, manoD),
    piernaI: curva(cuerpo.x - 24, cuerpo.y + 70, cuerpo.x - 30 - p.pieI * 0.8, cuerpo.y + 116 - p.pieI * 0.5, pieI),
    piernaD: curva(cuerpo.x + 24, cuerpo.y + 70, cuerpo.x + 30 + p.pieD * 0.8, cuerpo.y + 116 - p.pieD * 0.5, pieD),
    manoI: `translate(${n(manoI.x)} ${n(manoI.y)})`,
    manoD: `translate(${n(manoD.x)} ${n(manoD.y)})`,
    pieI: `translate(${n(pieI.x)} ${n(pieI.y)})`,
    pieD: `translate(${n(pieD.x)} ${n(pieD.y)})`,
  };
}

/** Boca de las máscaras: 1 ríe, -1 llora. */
export const boca = (k: number) => {
  const y = 22 - 6 * k;
  return `M-24 ${n(y)}Q0 ${n(y + 34 * k)} 24 ${n(y)}Q0 ${n(y + 12 * k)} -24 ${n(y)}Z`;
};

/** Hilo de cuentas: posición sobre una curva que cuelga. t va de 0 a 1. */
export const enHilo = (t: number) => {
  const u = 1 - t;
  const [ax, ay, bx, by, cx, cy] = [22, 34, 160, 262, 298, 34];
  return `translate(${n(u * u * ax + 2 * u * t * bx + t * t * cx)} ${n(u * u * ay + 2 * u * t * by + t * t * cy)})`;
};
export const cuentas = Array.from({ length: 11 }, (_, i) => 0.12 + i * 0.076);
