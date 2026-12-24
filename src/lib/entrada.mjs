// Quien llega desde un enlace compartido ve la página desde arriba, aunque la dirección traiga
// una sección (#contacto). Los enlaces internos del sitio sí llevan a su sección.
export const abrirArriba =
  "if(location.hash&&performance.getEntriesByType('navigation')[0]?.type==='navigate'&&!document.referrer.startsWith(location.origin+'/'))history.replaceState(null,'',location.pathname+location.search)";
