import type { APIRoute } from 'astro';
import { RETO_CLAVE, SMTP_PASS } from 'astro:env/server';
import { crearLimite } from '../../lib/contacto.ts';
import { claveDelReto, crearReto } from '../../lib/reto.ts';

export const prerender = false;

const permitir = crearLimite(40, 10 * 60_000);
const clave = claveDelReto(RETO_CLAVE, SMTP_PASS);

export const GET: APIRoute = async ({ clientAddress }) => {
  const headers = { 'Cache-Control': 'no-store' };
  if (!permitir(clientAddress)) return Response.json({ motivo: 'limite' }, { status: 429, headers });
  return Response.json(await crearReto(clave), { headers });
};
