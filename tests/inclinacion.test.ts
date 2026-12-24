import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearInclinacion, lecturaUtil } from '../src/lib/inclinacion.ts';

const casi = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.06, `${a} no es casi ${b}`);

test('el reposo es la postura en la que se abre la página', () => {
  for (const beta of [0, 45, 90]) {
    const [x, y] = crearInclinacion()({ alpha: 120, beta, gamma: 3 }, 0, 0);
    casi(x, 0);
    casi(y, 0);
  }
});

test('inclinar 12 grados llega al movimiento completo en cada eje', () => {
  const lado = crearInclinacion();
  lado({ alpha: 0, beta: 0, gamma: 0 }, 0, 0);
  casi(lado({ alpha: 0, beta: 0, gamma: 12 }, 0, 16)[0], 1);
  const arriba = crearInclinacion();
  arriba({ alpha: 0, beta: 45, gamma: 0 }, 0, 0);
  casi(arriba({ alpha: 0, beta: 57, gamma: 0 }, 0, 16)[1], 1);
});

test('con el celular vertical, girarlo hacia un lado también mueve y no hay saltos', () => {
  const f = crearInclinacion();
  f({ alpha: 0, beta: 90, gamma: 0 }, 0, 0);
  assert.ok(Math.abs(f({ alpha: 10, beta: 90, gamma: 0 }, 0, 16)[0]) > 0.7);
  // En vertical el sensor puede repartir el mismo giro entre alpha y gamma.
  const a = crearInclinacion();
  a({ alpha: 0, beta: 89.9, gamma: 0 }, 0, 0);
  casi(a({ alpha: 180, beta: 90.1, gamma: -180 }, 0, 16)[0], 0);
});

test('una postura sostenida se vuelve el nuevo reposo', () => {
  const f = crearInclinacion();
  f({ alpha: 0, beta: 0, gamma: 0 }, 0, 0);
  let x = 1;
  for (let t = 16; t < 30_000; t += 16) [x] = f({ alpha: 0, beta: 0, gamma: 10 }, 0, t);
  casi(x, 0);
});

test('ignora sensores sin lectura', () => {
  assert.equal(lecturaUtil({ alpha: null, beta: null, gamma: null }), false);
  assert.equal(lecturaUtil({ alpha: null, beta: 1, gamma: 2 }), true);
});
