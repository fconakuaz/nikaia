import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import { abrirArriba } from './src/lib/entrada.mjs';
import { temaInicial } from './src/lib/tema.mjs';

const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'nikaia-eosin.vercel.app';
const huella = (texto) => `sha256-${createHash('sha256').update(texto).digest('base64')}`;

// img-auto-parallax inserta una hoja de estilo propia. Se permite por su huella, no con 'unsafe-inline'.
const paralaje = new URL('./node_modules/img-auto-parallax/dist/', import.meta.url);
const estiloParalaje = readdirSync(paralaje)
  .filter((f) => f.endsWith('.mjs'))
  .map((f) => readFileSync(new URL(f, paralaje), 'utf8').match(/const STYLE = `([^`]*)`;/)?.[1])
  .find(Boolean);
if (!estiloParalaje) throw new Error('img-auto-parallax cambió por dentro: revisa la huella de su hoja de estilo.');

// Los mapas de profundidad ya están calculados en src/assets/profundidad, así que ni el modelo
// de 19 MB ni su motor hacen falta en el sitio.
const sinModelo = {
  name: 'paralaje-sin-modelo',
  enforce: 'pre',
  resolveId: (id) => (id.startsWith('onnxruntime-web') ? '\0sin-motor' : undefined),
  load: (id) => (id === '\0sin-motor' ? 'export default {}; export const env = {}; export const InferenceSession = {}; export const Tensor = {};' : undefined),
  transform: (codigo, id) =>
    id.includes('img-auto-parallax/dist')
      ? { code: codigo.replace(/new URL\("\.\.\/models\/[^"]+", import\.meta\.url\)/g, '""'), map: null }
      : undefined,
};

export default defineConfig({
  site: `https://${dominio}`,
  output: 'static',
  adapter: vercel({ staticHeaders: true, maxDuration: 20 }),
  build: { inlineStylesheets: 'always' },
  security: {
    checkOrigin: true,
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "form-action 'self'",
        "base-uri 'none'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        'upgrade-insecure-requests',
      ],
      scriptDirective: { hashes: [huella(temaInicial), huella(abrirArriba)] },
      styleDirective: { hashes: [huella(estiloParalaje)] },
    },
  },
  // El minificador junta animation-timeline dentro de animation, y los navegadores descartan esa forma.
  vite: { build: { cssMinify: false }, plugins: [sinModelo], optimizeDeps: { exclude: ['img-auto-parallax'] } },
  env: {
    schema: {
      SMTP_HOST: envField.string({ context: 'server', access: 'secret', default: 'smtp.gmail.com' }),
      SMTP_PORT: envField.number({ context: 'server', access: 'secret', default: 465 }),
      SMTP_USER: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PASS: envField.string({ context: 'server', access: 'secret', optional: true }),
      RETO_CLAVE: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
