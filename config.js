/**
 * ============================================================
 *  CONFIGURACIÓN — Invitación Carlos & Valentina
 *  Este es el ÚNICO archivo que necesitas editar.
 *  (Lo usan tanto la invitación como el panel /admin)
 * ============================================================
 */
const CONFIG = {

  /* ---------- CONEXIÓN CON GOOGLE ---------- */
  // URL de la implementación "Aplicación web" del Apps Script (termina en /exec).
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/PEGA_AQUI_TU_ID/exec',

  // ⚠ IMPORTANTE: GitHub Pages es público y cualquiera puede leer este archivo.
  // Recomendado: déjalo VACÍO ('') y escribe la clave en la pantalla del panel.
  // La clave real se valida en el Apps Script (Propiedades del script → ADMIN_KEY).
  // Si pones algo aquí, solo sirve para autocompletar la casilla de la clave.
  ADMIN_KEY: '',

  // (Opcional) Enlace a la hoja de Google para abrirla desde el panel.
  SHEET_URL: '',

  /* ---------- NOVIOS Y EVENTO ---------- */
  novio: 'Carlos',
  novia: 'Valentina',
  fraseBienvenida: 'Con la bendición de Dios y de nuestras familias, queremos compartir contigo el día más especial de nuestras vidas.',
  fechaTexto: '21 . 11 . 2027',
  fechaLarga: 'Domingo, 21 de noviembre de 2027',
  // Fecha/hora exacta del contador (ISO con zona horaria).
  // -05:00 Colombia/Perú/Ecuador · -06:00 México/Centroamérica · -04:00 Venezuela/R. Dominicana
  fechaEventoISO: '2027-11-21T09:00:00-05:00',

  /* ---------- ITINERARIO ---------- */
  itinerario: [
    {
      titulo: 'Ceremonia',
      hora: '9:00 AM',
      icono: 'anillos',          // anillos | copas
      lugar: '[PENDIENTE: Nombre de la Iglesia/Lugar]',
      direccion: '[PENDIENTE: Dirección]',
      mapsUrl: 'https://maps.google.com/?q=Iglesia',
    },
    {
      titulo: 'Recepción',
      hora: '11:00 AM',
      icono: 'copas',
      lugar: '[PENDIENTE: Nombre del Salón/Hacienda]',
      direccion: '[PENDIENTE: Dirección]',
      mapsUrl: 'https://maps.google.com/?q=Hacienda',
    },
  ],

  /* ---------- DETALLES ADICIONALES ---------- */
  dressCode: {
    titulo: 'Formal',
    texto: '[PENDIENTE: Ej. Formal / Guayabera / Tonos claros]',
  },
  regalos: {
    titulo: 'Lluvia de sobres',
    texto: '[PENDIENTE: Datos bancarios o mensaje de lluvia de sobres]',
  },

  /* ---------- RSVP ---------- */
  maxPersonas: 4,                          // Cupos máximos que puede elegir cada invitado (incluido él/ella)
  fechaLimiteRSVP: '1 de octubre de 2027',
  rsvpAbierto: true,                       // false = oculta el formulario

  /* ---------- EXTRAS DEL REEL (opcionales) ---------- */
  // Galería: rutas relativas, p. ej. ['assets/img/galeria/1.jpg', ...]. Vacío = sección oculta.
  galeria: [],
  // Música de fondo: ruta relativa a un .mp3, p. ej. 'assets/audio/cancion.mp3'. Vacío = sin botón.
  musicaFondo: '',
  // Hashtag para redes (opcional). Vacío = no se muestra.
  hashtag: '',
};
