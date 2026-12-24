import { z } from 'zod';

export const intereses = [
  'Función de títeres o teatro',
  'Clases de pintura y dibujo',
  'Taller de teatro y cuentacuentos',
  'Talleres en familia',
  'Títeres a la medida',
  'Otro',
] as const;

const linea = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Usa ${max} caracteres o menos.`)
    .refine((v) => !/[\r\n\u0000]/.test(v), 'Escribe en una sola línea.');

export const esquema = z.object({
  nombre: linea(80).refine((v) => v.length >= 2, 'Escribe tu nombre.'),
  correo: linea(160).pipe(z.email('Revisa el correo, por ejemplo ana@correo.com.')),
  telefono: linea(25)
    .refine((v) => v === '' || /^[+()\d\s.-]{8,25}$/.test(v), 'Escribe solo números, con lada.')
    .optional()
    .default(''),
  interes: z.enum(intereses, 'Elige una opción.'),
  mensaje: z
    .string()
    .trim()
    .min(10, 'Cuéntanos un poco más, en 10 caracteres o más.')
    .max(2000, 'Usa 2000 caracteres o menos.'),
});

export type Mensaje = z.infer<typeof esquema>;
export type Errores = Partial<Record<keyof Mensaje, string>>;

export function validar(datos: Record<string, unknown>) {
  const r = esquema.safeParse(datos);
  if (r.success) return { ok: true as const, mensaje: r.data };
  const errores: Errores = {};
  for (const e of r.error.issues) {
    const campo = e.path[0] as keyof Mensaje;
    errores[campo] ??= e.message.startsWith('Invalid') ? 'Completa este campo.' : e.message;
  }
  return { ok: false as const, errores };
}

const LIGA = /https?:\/\/|www\./gi;

/** Señales de envío automático: campo trampa lleno, código o ligas donde nadie las pone, o demasiadas ligas. */
export function pareceSpam(datos: Record<string, unknown>) {
  const texto = (campo: string) => (typeof datos[campo] === 'string' ? datos[campo] : '');
  if (texto('sitio').trim() !== '') return true;
  if (/https?:|www\.|[<>]/i.test(texto('nombre') + texto('telefono'))) return true;
  if (/<\s*(a|script|iframe|img)\b|\[(url|link)\b/i.test(texto('mensaje'))) return true;
  return (texto('mensaje').match(LIGA)?.length ?? 0) > 2;
}

/** Límite por visitante. Vive en la memoria de cada instancia, así que frena ráfagas, no ataques distribuidos. */
export function crearLimite(max: number, ventanaMs: number, ahora: () => number = Date.now) {
  const golpes = new Map<string, number[]>();
  return (clave: string) => {
    const t = ahora();
    if (golpes.size > 5000) golpes.clear();
    const previos = (golpes.get(clave) ?? []).filter((g) => t - g < ventanaMs);
    if (previos.length >= max) return false;
    golpes.set(clave, [...previos, t]);
    return true;
  };
}

export function redactar(m: Mensaje) {
  return {
    subject: `Sitio web: ${m.interes} (${m.nombre})`,
    text: [
      `Nombre: ${m.nombre}`,
      `Correo: ${m.correo}`,
      `Teléfono: ${m.telefono || 'No lo dejó'}`,
      `Le interesa: ${m.interes}`,
      '',
      m.mensaje,
      '',
      'Responde a este correo para contestarle directamente.',
    ].join('\n'),
  };
}
