import assert from 'node:assert/strict';
import { test } from 'node:test';
import { marioneta, poseBase } from '../src/lib/figuras.ts';
import { mecer, quieto } from '../src/lib/pendulo.ts';

test('el títere se mece, se pasa un poco y se calma en la inclinación del celular', () => {
  const r = { p: 0, v: 0 };
  let mayor = 0;
  for (let t = 0; t < 4000; t += 16) mayor = Math.max(mayor, mecer(r, 1, 16, 60, 6));
  assert.ok(mayor > 1.1 && mayor < 1.5, `se pasó a ${mayor}`);
  assert.ok(quieto(r, 1));
});

test('un cuadro muy atrasado no lo saca de su lugar', () => {
  const r = { p: 0, v: 0 };
  for (let i = 0; i < 50; i++) assert.ok(Math.abs(mecer(r, i % 2 ? 1 : -1, 5000, 90, 5)) < 2);
});

test('en reposo la marioneta queda igual, y al mecerse la cruz no se mueve', () => {
  const quieta = marioneta(poseBase);
  assert.equal(quieta.cuerpo, 'translate(160 262) rotate(0)');
  const mecida = marioneta({ ...poseBase, balanceo: 20, arrastre: 10 });
  assert.equal(mecida.cruz, quieta.cruz);
  assert.match(mecida.cuerpo, /^translate\(180 262\)/);
});
