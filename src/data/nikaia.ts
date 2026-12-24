// Todo el contenido que cambia seguido vive aquí.
export const whatsapp = {
  numero: '5212281597338',
  visible: '228 159 7338',
  liga: (texto: string) => `https://wa.me/5212281597338?text=${encodeURIComponent(texto)}`,
};

export const contacto = {
  correo: 'nikaiaproducciones@gmail.com',
  facebook: 'https://www.facebook.com/NikaiaProducciones',
  instagram: 'https://www.instagram.com/nikaiaproducciones/',
};

export const lugar = {
  nombre: 'Espacio Cultural El Faro',
  calle: 'Av. Primero de Mayo 37, esquina con Adolfo Ruiz Cortines',
  referencia: 'Frente a la gasolinera, en Xalapa, Veracruz',
  mapa:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Av. Primero de Mayo 37, Xalapa, Veracruz'),
};

export const semana = [
  {
    id: 'pintura',
    dias: 'Martes y viernes',
    nombre: 'Pintura y dibujo',
    horas: '5 a 6 pm y 6 a 7 pm',
    edad: 'Desde los 3 años',
    texto: 'Pincel, cuaderno y frascos de pintura alrededor de una mesa compartida. De ahí han salido noches estrelladas, sandías y campanas de la lotería.',
  },
  {
    id: 'teatro',
    dias: 'Miércoles',
    nombre: 'Teatro y cuentacuentos',
    horas: '5 a 7 pm',
    edad: 'De 5 a 11 años',
    texto: 'Juegos de rol, utilería, disfraces e historias en vivo para que niñas y niños ganen confianza en su propia voz.',
  },
  {
    id: 'familia',
    dias: 'Algunos sábados',
    nombre: 'Talleres en familia',
    horas: 'Por la mañana',
    edad: 'Para todas las edades, con materiales incluidos',
    texto: 'Cada fecha trae una manualidad distinta. La anunciamos en Facebook e Instagram.',
  },
] as const;

export const talleresFamiliares = [
  'Bisutería',
  'Timbre postal en cianotipia',
  'Decoración de galletas',
  'Soldadito decorativo',
  'Calaveritas de dulce',
  'Papel picado y canastas',
  'Diademas de papel crepé',
  'Muñeca artesanal mexicana',
];
