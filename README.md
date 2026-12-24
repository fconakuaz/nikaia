# nikaia

Sitio web de Nikaia Producciones: espectáculos de títeres y teatro, talleres de pintura y de teatro, y títeres sobre pedido.

Está hecho con [Astro](https://astro.build) y se publica en Vercel. Las páginas son estáticas y solo el formulario de contacto usa una función de servidor.

## Cambiar el contenido

- **Horarios, edades, dirección, WhatsApp y redes:** `src/data/nikaia.ts`
- **Textos de la página:** `src/components/Inicio.astro`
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
| `RETO_CLAVE` | Opcional. Clave de la revisión contra bots. Sin ella se deriva de `SMTP_PASS` |
| `SMTP_HOST`, `SMTP_PORT` | Opcionales. Sin ellas se usa Gmail |

Mientras falte alguna de las tres primeras, el formulario avisa que el mensaje no se envió y ofrece mandarlo por WhatsApp. Después de cambiar una variable hay que volver a desplegar.

### Contra bots y spam

Sin cuentas ni servicios de terceros:

- **Prueba de trabajo** ([ALTCHA](https://altcha.org)): el navegador resuelve un cálculo corto que el servidor firma. Vence a los 30 minutos, sirve para un solo envío y exige al menos 3 segundos entre abrir el formulario y mandarlo.
- **Campo trampa, código y exceso de ligas:** se rechazan.
- **Límites:** 5 envíos cada 10 minutos por visitante, 3 por hora por correo y 40 por hora en total. Viven en la memoria de cada instancia.
- **Origen:** solo se aceptan envíos desde el propio sitio.

## Animaciones

- `src/scripts/animaciones.ts` mueve el telón y las figuras con anime.js. Cada figura dura menos de 5 segundos y repite cuando alguien se acerca.
- `src/scripts/fotos.ts` da profundidad a las fotos con img-auto-parallax. Los mapas de profundidad ya están calculados en `src/assets/profundidad`, uno por foto y con el mismo nombre, así el visitante no descarga el modelo de 19 MB. En el celular se mueven al inclinarlo (`src/lib/inclinacion.ts`); si no hay sensor, al deslizar la página. Si el navegador pide permiso para el sensor (iPhone y algunas versiones de Chrome), aparece un botón debajo de la portada. Si cambias una foto, borra su mapa: se verá normal, sin el efecto, hasta tener uno nuevo.
- Quien pide menos movimiento en su dispositivo ve la página quieta y completa.

## Trabajar en tu computadora

Necesitas Node 22.23.4 o más reciente.

```sh
npm install
cp .env.example .env
npm run dev
```

Antes de subir un cambio: `npm test`, `npm run check` y `npm run build`.

## Imágenes para compartir

`public/compartir` tiene la imagen que muestran WhatsApp y las redes (1200 × 630). Los textos y la imagen de cada liga están en `src/data/compartir.ts`: la portada, `/espectaculos`, `/talleres` y `/a-la-medida`. Si cambias una imagen, ponle otro nombre de archivo, porque las redes guardan la anterior.

## Visitas

`@vercel/analytics` está en `src/layouts/Base.astro` y manda las visitas al panel Analytics del proyecto en Vercel. En local no hay datos: el script solo existe en el sitio publicado.
