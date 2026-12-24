import type { APIRoute } from 'astro';
import { CONTACT_TO, RETO_CLAVE, SMTP_HOST, SMTP_PASS, SMTP_PORT, SMTP_USER } from 'astro:env/server';
import nodemailer from 'nodemailer';
import { crearLimite, pareceSpam, redactar, validar } from '../../lib/contacto.ts';
import { claveDelReto, crearRevisor } from '../../lib/reto.ts';

export const prerender = false;

const permitir = crearLimite(5, 10 * 60_000);
const permitirCorreo = crearLimite(3, 60 * 60_000);
// Tope por instancia, para que una ola de envíos no agote la cuenta de correo.
const permitirTotal = crearLimite(40, 60 * 60_000);
const revisarReto = crearRevisor(claveDelReto(RETO_CLAVE, SMTP_PASS));
const MAX_BYTES = 16_000;

export const POST: APIRoute = async ({ request, clientAddress, redirect }) => {
  const quiereJson = request.headers.get('accept')?.includes('application/json') ?? false;
  const responder = (status: number, cuerpo: Record<string, unknown>) =>
    quiereJson
      ? Response.json(cuerpo, { status, headers: { 'Cache-Control': 'no-store' } })
      : redirect(status === 200 ? '/mensaje/enviado' : '/mensaje/no-enviado', 303);

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES) {
    return responder(413, { motivo: 'grande' });
  }

  let datos: Record<string, unknown>;
  try {
    datos = Object.fromEntries(await request.formData());
  } catch {
    return responder(400, { motivo: 'formato' });
  }

  const revision = validar(datos);
  if (!revision.ok) return responder(422, { motivo: 'campos', errores: revision.errores });
  if (pareceSpam(datos)) return responder(422, { motivo: 'filtro' });
  if (!permitir(clientAddress)) return responder(429, { motivo: 'limite' });

  // Sin cuenta de envío no hay correo, y el visitante debe saberlo.
  if (!SMTP_USER || !SMTP_PASS || !CONTACT_TO) return responder(503, { motivo: 'sin-configurar' });

  const reto = await revisarReto(datos.reto);
  if (reto !== 'bien') return responder(422, { motivo: 'reto', detalle: reto });
  if (!permitirCorreo(revision.mensaje.correo.toLowerCase()) || !permitirTotal('todos')) {
    return responder(429, { motivo: 'limite' });
  }

  try {
    const correo = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      requireTLS: SMTP_PORT !== 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 8000,
      socketTimeout: 10_000,
    });
    const envio = await correo.sendMail({
      from: { name: 'Sitio web de Nikaia', address: SMTP_USER },
      to: CONTACT_TO.split(',').map((d) => d.trim()).filter(Boolean),
      replyTo: { name: revision.mensaje.nombre, address: revision.mensaje.correo },
      ...redactar(revision.mensaje),
    });
    if (envio.accepted.length === 0) throw new Error('Ningún destinatario aceptado');
    return responder(200, { ok: true });
  } catch (error) {
    // Solo el tipo de falla: el registro no guarda datos del visitante.
    console.error('contacto: falló el envío', (error as { code?: string }).code ?? 'desconocido');
    return responder(502, { motivo: 'envio' });
  }
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { Allow: 'POST' } });
