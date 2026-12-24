// Corre antes de pintar la página para evitar el parpadeo de color.
// astro.config.mjs calcula su huella para la política de seguridad (CSP).
export const temaInicial = `try{var t=localStorage.getItem('tema');if(t==='claro'||t==='oscuro')document.documentElement.dataset.tema=t}catch(e){}`;
