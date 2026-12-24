import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearLimite, pareceSpam, redactar, validar } from '../src/lib/contacto.ts';

const bueno = {
  nombre: 'Ana López',
  correo: 'ana@correo.com',
  telefono: '',
  interes: 'Títeres a la medida',
  mensaje: 'Quiero un títere de dragón para mi hija.',
};

test('acepta un mensaje completo', () => {
  assert.equal(validar(bueno).ok, true);
});

test('señala cada campo con problema y nunca muestra mensajes en inglés', () => {
  const r = validar({ nombre: '', correo: 'ana', interes: 'Algo', mensaje: 'hola', telefono: 'abc' });
  assert.ok(!r.ok);
  assert.deepEqual(Object.keys(r.errores).sort(), ['correo', 'interes', 'mensaje', 'nombre', 'telefono']);
  const vacio = validar({});
  assert.ok(!vacio.ok);
  for (const e of [...Object.values(r.errores), ...Object.values(vacio.errores)]) assert.doesNotMatch(e, /invalid|expected|required/i);
});

test('rechaza saltos de línea en campos que van al encabezado del correo', () => {
  assert.equal(validar({ ...bueno, nombre: 'Ana\r\nBcc: x@y.com' }).ok, false);
  assert.equal(validar({ ...bueno, correo: 'ana@correo.com\nBcc: x@y.com' }).ok, false);
});

test('detecta envíos automáticos sin frenar mensajes normales', () => {
  assert.equal(pareceSpam({ ...bueno, sitio: '' }), false);
  assert.equal(pareceSpam(bueno), false);
  assert.equal(pareceSpam({ ...bueno, sitio: 'http://x.com' }), true);
  assert.equal(pareceSpam({ ...bueno, nombre: 'Gana ya www.x.com' }), true);
  assert.equal(pareceSpam({ ...bueno, mensaje: 'mira <a href=x>esto</a> ahora' }), true);
  assert.equal(pareceSpam({ ...bueno, mensaje: 'compra [url=x]aquí[/url] ahora' }), true);
  assert.equal(pareceSpam({ ...bueno, mensaje: 'Así es el salón: https://a.com y el mapa https://b.com' }), false);
  assert.equal(pareceSpam({ ...bueno, mensaje: 'http://a.com http://b.com http://c.com' }), true);
});

test('limita por visitante y se libera al pasar la ventana', () => {
  let t = 0;
  const permitir = crearLimite(2, 1000, () => t);
  assert.deepEqual([permitir('a'), permitir('a'), permitir('a'), permitir('b')], [true, true, false, true]);
  t = 1001;
  assert.equal(permitir('a'), true);
});

test('el correo lleva los datos de quien escribe', () => {
  const r = validar(bueno);
  assert.ok(r.ok);
  const { subject, text } = redactar(r.mensaje);
  assert.match(subject, /Títeres a la medida \(Ana López\)/);
  assert.match(text, /ana@correo\.com[\s\S]*dragón/);
});
