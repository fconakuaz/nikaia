import assert from 'node:assert/strict';
import test from 'node:test';
import { BARANDA, escenaFija, escenaInicial, guante, luna } from '../src/lib/obra.ts';

const punto = (t: string) => t.match(/translate\((-?[\d.]+) (-?[\d.]+)\)/)!.slice(1).map(Number);

test('la función empieza con los títeres escondidos y la luna colgada', () => {
  for (const q of [escenaInicial.conejo, escenaInicial.monstruo]) assert.ok(punto(guante(q, 0).raiz)[1] > BARANDA + 300);
  assert.deepEqual(punto(luna(escenaInicial.luna, escenaInicial.conejo).luna), [320, 108]);
});

test('en la escena fija la luna queda entre los dos títeres y encima de la baranda', () => {
  const [x, y] = punto(luna(escenaFija.luna, escenaFija.conejo).luna);
  assert.ok(x > escenaFija.conejo.x && x < escenaFija.monstruo.x && y < BARANDA - 32);
});

test('la luna en las manos sigue al conejo y ya no se mece con el hilo', () => {
  const l = { ...escenaFija.luna };
  const quieta = luna(l, escenaFija.conejo).luna;
  assert.equal(luna(l, escenaFija.conejo, 20).luna, quieta);
  assert.notEqual(luna(l, { ...escenaFija.conejo, x: 300 }).luna, quieta);
});
