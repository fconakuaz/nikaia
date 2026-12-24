# nikaia

Sitio web de Nikaia Producciones: espectáculos de títeres y teatro, talleres de pintura y de teatro, y títeres sobre pedido.

Está hecho con [Astro](https://astro.build) y se publica en Vercel. Las páginas son estáticas y solo el formulario de contacto usa una función de servidor.

## Cambiar el contenido

- **Horarios, edades, dirección, WhatsApp y redes:** `src/data/nikaia.ts`
- **Textos de la página:** `src/pages/index.astro`
- **Fotos:** `src/assets/fotos`. Reemplaza el archivo con el mismo nombre y el sitio genera los tamaños que necesita.
- **Colores de los temas claro y oscuro:** al inicio de `src/styles/global.css`

Cada cambio en una rama genera una vista previa en Vercel. Lo que entra a `main` se publica.

## Formulario de contacto

El correo sale por SMTP. Estas variables van en Vercel, en Settings > Environment Variables, nunca en el repositorio:

| Variable | Qué lleva |
| --- | --- |
| `SMTP_USER` | Cuenta de correo que envía |
| `SMTP_PASS` | Contraseña de aplicación de esa cuenta (no la contraseña normal) |
| `CONTACT_TO` | Correos que reciben los mensajes, separados por coma |
| `SMTP_HOST`, `SMTP_PORT` | Opcionales. Sin ellas se usa Gmail |

Mientras falte alguna, el formulario avisa que el mensaje no se envió y ofrece mandarlo por WhatsApp. Después de cambiar una variable hay que volver a desplegar.

## Trabajar en tu computadora

Necesitas Node 22.23.4 o más reciente.

```sh
npm install
cp .env.example .env
npm run dev
```

Antes de subir un cambio: `npm test`, `npm run check` y `npm run build`.
