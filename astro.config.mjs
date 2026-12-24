import { createHash } from 'node:crypto';
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import { temaInicial } from './src/lib/tema.mjs';

const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'nikaia-eosin.vercel.app';
const huellaTema = `sha256-${createHash('sha256').update(temaInicial).digest('base64')}`;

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
      scriptDirective: { hashes: [huellaTema] },
    },
  },
  env: {
    schema: {
      SMTP_HOST: envField.string({ context: 'server', access: 'secret', default: 'smtp.gmail.com' }),
      SMTP_PORT: envField.number({ context: 'server', access: 'secret', default: 465 }),
      SMTP_USER: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PASS: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
});
