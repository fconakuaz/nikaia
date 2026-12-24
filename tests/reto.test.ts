import assert from 'node:assert/strict';
import { test } from 'node:test';
import { solveChallenge } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';
import { claveDelReto, crearReto, crearRevisor } from '../src/lib/reto.ts';

const resolver = async (clave: string, emitido: number) => {
  const challenge = await crearReto(clave, emitido);
  const solution = await solveChallenge({ challenge, deriveKey });
  return { challenge, solution };
};
const empacar = (x: unknown) => Buffer.from(JSON.stringify(x)).toString('base64');

test('acepta un reto resuelto una sola vez', async () => {
  const revisar = crearRevisor('clave');
  const r = empacar(await resolver('clave', Date.now() - 5000));
  assert.equal(await revisar(r), 'bien');
  assert.equal(await revisar(r), 'repetido');
});

test('rechaza lo que un bot mandaría', async () => {
  const revisar = crearRevisor('clave');
  assert.equal(await revisar(undefined), 'falta');
  assert.equal(await revisar('basura'), 'invalido');
  assert.equal(await revisar(empacar(await resolver('otra', Date.now() - 5000))), 'invalido');
  const r = await resolver('clave', Date.now());
  assert.equal(await revisar(empacar(r)), 'rapido');
  r.challenge.parameters.data = { emitido: 0 };
  assert.equal(await revisar(empacar(r)), 'invalido');
  assert.equal(await revisar(empacar(await resolver('clave', Date.now() - 31 * 60_000))), 'vencido');
});

test('la clave sale de la configuración y es estable', () => {
  assert.equal(claveDelReto('propia', 'x'), 'propia');
  assert.equal(claveDelReto(undefined, 'x'), claveDelReto(undefined, 'x'));
  assert.notEqual(claveDelReto(undefined, 'x'), 'x');
});
