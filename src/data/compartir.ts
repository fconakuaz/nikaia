// Lo que se ve al compartir cada liga en WhatsApp, Facebook y otras redes.
// Las redes guardan la imagen por su dirección: si cambias una, ponle otro nombre de archivo.
export interface Tarjeta { titulo: string; descripcion: string; imagen: string; alt: string }

export const general: Tarjeta = {
  titulo: 'Nikaia Producciones | Títeres, teatro y talleres de arte en Xalapa',
  descripcion:
    'Espectáculos de títeres y teatro, clases de pintura y dibujo, taller de teatro y cuentacuentos, talleres en familia y títeres a la medida en Xalapa, Veracruz.',
  imagen: '/compartir/nikaia-2.png',
  alt: 'Dos marionetas bajo un telón dorado junto al logo de Nikaia Producciones: títeres, teatro y talleres de arte en Xalapa, Veracruz',
};

export const porSeccion: Record<string, Tarjeta> = {
  espectaculos: {
    titulo: 'Funciones de títeres y teatro | Nikaia Producciones',
    descripcion: 'Llevamos títeres, telón y sonido a escuelas, fiestas y espacios culturales en Xalapa.',
    imagen: '/compartir/espectaculos.jpg',
    alt: 'Funciones de títeres y teatro para escuelas, fiestas y espacios culturales',
  },
  talleres: {
    titulo: 'Talleres de pintura, teatro y manualidades | Nikaia Producciones',
    descripcion: 'Días, horarios y edades de los talleres en Xalapa. Puedes agendar una clase muestra.',
    imagen: '/compartir/talleres.jpg',
    alt: 'Talleres para pintar, actuar y crear, para niñas, niños y familias en Xalapa',
  },
  'a-la-medida': {
    titulo: 'Títeres a la medida | Nikaia Producciones',
    descripcion: 'Hacemos títeres sobre pedido a partir de una foto, un dibujo o la idea de tu personaje.',
    imagen: '/compartir/a-la-medida.jpg',
    alt: 'Títeres a la medida, hechos sobre pedido a partir de tu idea',
  },
};
