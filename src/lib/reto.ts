import { createHmac, randomBytes } from 'node:crypto';
import { CappedMap, createChallenge, randomInt, verifySolution, type Challenge, type Solution } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';

// Prueba de trabajo: el navegador resuelve un cálculo de un instante antes de enviar.
// A una persona no le cuesta nada; a un bot que manda miles, sí. No usa servicios de terceros.
const MINIMO_MS = 3000;
const VIGENCIA_MS = 30 * 60_000;
const alAzar = randomBytes(32).toString('hex');

export type Veredicto = 'bien' | 'falta' | 'invalido' | 'vencido' | 'rapido' | 'repetido';

/**
 * La clave firma los retos y tiene que ser la misma en todas las instancias. Sin una propia, se deriva
 * de la contraseña del correo; sin ninguna, el formulario tampoco puede enviar y basta una al azar.
 */
export const claveDelReto = (propia?: string, contrasena?: string) =>
  propia || (contrasena ? createHmac('sha256', contrasena).update('nikaia-reto').digest('hex') : alAzar);

export function crearReto(clave: string, ahora = Date.now()) {
  return createChallenge({
    algorithm: 'PBKDF2/SHA-256',
    cost: 1000,
    counter: randomInt(1200, 500),
    deriveKey,
    data: { emitido: ahora },
    expiresAt: new Date(ahora + VIGENCIA_MS),
    hmacSignatureSecret: clave,
    hmacKeySignatureSecret: `${clave}-llave`,
  });
}

export function crearRevisor(clave: string, ahora: () => number = Date.now) {
  const usados = new CappedMap<string, true>({ maxSize: 5000 });
  return async (respuesta: unknown): Promise<Veredicto> => {
    if (typeof respuesta !== 'string' || respuesta === '') return 'falta';
    let dato: { challenge: Challenge; solution: Solution };
    try {
      dato = JSON.parse(Buffer.from(respuesta, 'base64').toString('utf8'));
      const r = await verifySolution({
        challenge: dato.challenge,
        solution: dato.solution,
        deriveKey,
        hmacSignatureSecret: clave,
        hmacKeySignatureSecret: `${clave}-llave`,
      });
      if (r.expired) return 'vencido';
      if (!r.verified) return 'invalido';
    } catch {
      return 'invalido';
    }
    // La firma ya se comprobó, así que la hora de emisión es la que puso el servidor.
    const emitido = Number(dato.challenge.parameters.data?.emitido);
    if (!(ahora() - emitido >= MINIMO_MS)) return 'rapido';
    const { nonce } = dato.challenge.parameters;
    if (usados.has(nonce)) return 'repetido';
    usados.set(nonce, true);
    return 'bien';
  };
}
