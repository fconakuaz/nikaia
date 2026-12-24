// Corre antes de pintar la página: aplica el tema guardado y cierra el telón si habrá animación.
// Si el código de las animaciones no llega en 4 segundos, el telón se abre solo.
// astro.config.mjs calcula su huella para la política de seguridad (CSP).
export const temaInicial = `(function(d){try{var t=localStorage.getItem('tema');if(t==='claro'||t==='oscuro')d.dataset.tema=t}catch(e){}if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.telon='cerrado';setTimeout(function(){if(d.dataset.telon==='cerrado')delete d.dataset.telon},4000)}})(document.documentElement)`;
