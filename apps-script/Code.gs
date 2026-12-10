/**
 * ============================================================
 *  Google Apps Script — Backend de la invitación
 *  Carlos & Valentina · 21.11.2027
 *
 *  Pega TODO este archivo en Extensiones → Apps Script de tu
 *  Google Sheet. Instrucciones completas en el README.md.
 *
 *  Endpoints (implementar como "Aplicación web"):
 *   POST {action:"rsvp", nombre, asistencia, acompanantes, alergias, mensaje, honeypot}
 *   POST {action:"musica", cancion, artista, sugerida_por, honeypot}
 *   GET  ?action=datos&key=CLAVE                     → datos para el panel
 *   POST {action:"eliminar", tipo:"rsvp"|"musica", id, key}
 *   POST {action:"deduplicar", key}
 * ============================================================
 */

const HOJA_RSVP = 'Asistencia';
const HOJA_MUSICA = 'Canciones';
const ENC_RSVP = ['ID', 'Fecha', 'Nombre', 'Asistencia', 'Personas', 'Alergias', 'Mensaje'];
const ENC_MUSICA = ['ID', 'Fecha', 'Canción', 'Artista', 'Sugerida por'];
const MAX_PERSONAS = 10;          // tope de seguridad en el servidor
const MAX_ESCRITURAS_MIN = 40;    // anti-spam global por minuto
const MAX_FALLOS_CLAVE = 10;      // intentos fallidos antes de bloquear 10 min

/* ---------------- Ejecuta esto UNA vez desde el editor ---------------- */
function configurar() {
  hoja_(HOJA_RSVP, ENC_RSVP);
  hoja_(HOJA_MUSICA, ENC_MUSICA);
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADMIN_KEY')) {
    props.setProperty('ADMIN_KEY', 'CambiaEstaClave-2027');
  }
  Logger.log('Hojas listas. Clave actual del panel: ' + props.getProperty('ADMIN_KEY') +
    '\nCámbiala en Configuración del proyecto → Propiedades del script → ADMIN_KEY.');
}

/* ---------------- GET ---------------- */
function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.action === 'datos') {
      verificarClave_(p.key);
      return json_(Object.assign({ ok: true }, leerDatos_()));
    }
    return json_({ ok: true, servicio: 'Invitación Carlos & Valentina', estado: 'activo' });
  } catch (err) {
    return error_(err);
  }
}

/* ---------------- POST ---------------- */
function doPost(e) {
  try {
    let d = {};
    try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
    catch (_) { d = (e && e.parameter) || {}; } // también acepta form-urlencoded

    switch (d.action) {
      case 'rsvp': return json_(guardarRsvp_(d));
      case 'musica': return json_(guardarCancion_(d));
      case 'eliminar': verificarClave_(d.key); return json_(eliminar_(d.tipo, d.id));
      case 'deduplicar': verificarClave_(d.key); return json_(deduplicar_());
      default: throw new Error('Acción no válida.');
    }
  } catch (err) {
    return error_(err);
  }
}

/* ---------------- Escrituras públicas ---------------- */
function guardarRsvp_(d) {
  if (d.honeypot) return { ok: true }; // bot: fingimos éxito y no guardamos
  limitarEscrituras_();
  const nombre = limpiar_(d.nombre, 150);
  const asistencia = d.asistencia === 'si' ? 'si' : d.asistencia === 'no' ? 'no' : '';
  if (nombre.length < 3) throw new Error('Escribe tu nombre completo.');
  if (!asistencia) throw new Error('Indica si asistirás.');
  let personas = parseInt(d.acompanantes, 10);
  personas = asistencia === 'si' ? Math.min(Math.max(isNaN(personas) ? 1 : personas, 1), MAX_PERSONAS) : 0;

  conBloqueo_(() => hoja_(HOJA_RSVP, ENC_RSVP).appendRow([
    id_(), new Date(), seguro_(nombre), asistencia, personas,
    seguro_(limpiar_(d.alergias, 500)), seguro_(limpiar_(d.mensaje, 1000)),
  ]));
  return { ok: true };
}

function guardarCancion_(d) {
  if (d.honeypot) return { ok: true };
  limitarEscrituras_();
  const cancion = limpiar_(d.cancion, 200);
  const artista = limpiar_(d.artista, 200);
  if (!cancion || !artista) throw new Error('Escribe la canción y el artista.');
  conBloqueo_(() => hoja_(HOJA_MUSICA, ENC_MUSICA).appendRow([
    id_(), new Date(), seguro_(cancion), seguro_(artista), seguro_(limpiar_(d.sugerida_por, 150)),
  ]));
  return { ok: true };
}

/* ---------------- Lectura para el panel ---------------- */
function leerDatos_() {
  const inv = filas_(HOJA_RSVP, ENC_RSVP).map(r => ({
    id: String(r[0]), fecha: fechaIso_(r[1]), nombre: String(r[2]),
    asistencia: String(r[3]).toLowerCase() === 'si' ? 'si' : 'no',
    acompanantes: Number(r[4]) || 0, alergias: String(r[5]), mensaje: String(r[6]),
  })).reverse();
  const can = filas_(HOJA_MUSICA, ENC_MUSICA).map(r => ({
    id: String(r[0]), fecha: fechaIso_(r[1]), cancion: String(r[2]), artista: String(r[3]), sugerida_por: String(r[4]),
  })).reverse();
  const si = inv.filter(r => r.asistencia === 'si');
  return {
    invitados: inv,
    canciones: can,
    stats: {
      confirmados: si.length,
      declinados: inv.length - si.length,
      personas: si.reduce((a, r) => a + r.acompanantes, 0),
      canciones: can.length,
    },
  };
}

/* ---------------- Acciones del panel ---------------- */
function eliminar_(tipo, id) {
  const nombre = tipo === 'rsvp' ? HOJA_RSVP : tipo === 'musica' ? HOJA_MUSICA : null;
  if (!nombre || !id) throw new Error('Datos inválidos.');
  return conBloqueo_(() => {
    const sh = hoja_(nombre, tipo === 'rsvp' ? ENC_RSVP : ENC_MUSICA);
    const n = sh.getLastRow() - 1;
    if (n < 1) return { ok: true, borrados: 0 };
    const ids = sh.getRange(2, 1, n, 1).getValues();
    for (let i = ids.length - 1; i >= 0; i--) {
      if (String(ids[i][0]) === String(id)) { sh.deleteRow(i + 2); return { ok: true, borrados: 1 }; }
    }
    return { ok: true, borrados: 0 };
  });
}

function deduplicar_() {
  return conBloqueo_(() => {
    const sh = hoja_(HOJA_MUSICA, ENC_MUSICA);
    const n = sh.getLastRow() - 1;
    if (n < 1) return { ok: true, borrados: 0 };
    const vals = sh.getRange(2, 1, n, 4).getValues();
    const vistos = {}, borrar = [];
    vals.forEach((r, i) => {
      const k = clave_(r[2]) + '|' + clave_(r[3]);
      if (vistos[k]) borrar.push(i + 2); else vistos[k] = true;
    });
    borrar.reverse().forEach(fila => sh.deleteRow(fila)); // de abajo hacia arriba
    return { ok: true, borrados: borrar.length };
  });
}

/* ---------------- Seguridad ---------------- */
function verificarClave_(key) {
  const cache = CacheService.getScriptCache();
  const fallos = Number(cache.get('fallos_clave') || 0);
  if (fallos >= MAX_FALLOS_CLAVE) throw errorAuth_('Demasiados intentos fallidos. Espera 10 minutos.');
  const real = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  if (!real) throw new Error('ADMIN_KEY no está configurada en el Apps Script. Ejecuta configurar().');
  if (typeof key !== 'string' || !igualSeguro_(key, real)) {
    cache.put('fallos_clave', String(fallos + 1), 600);
    Utilities.sleep(500);
    throw errorAuth_('Clave incorrecta.');
  }
}

function igualSeguro_(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function limitarEscrituras_() {
  const cache = CacheService.getScriptCache();
  const k = 'escrituras_' + Math.floor(Date.now() / 60000);
  const n = Number(cache.get(k) || 0);
  if (n >= MAX_ESCRITURAS_MIN) throw new Error('Hay muchos envíos en este momento. Intenta de nuevo en un minuto.');
  cache.put(k, String(n + 1), 120);
}

/** Quita etiquetas HTML, caracteres de control y recorta la longitud. */
function limpiar_(v, max) {
  return String(v == null ? '' : v)
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Evita inyección de fórmulas en Sheets/Excel (=, +, -, @). */
function seguro_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

/* ---------------- Utilidades ---------------- */
function hoja_(nombre, encabezados) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nombre);
  if (!sh) {
    sh = ss.insertSheet(nombre);
    sh.getRange(1, 1, 1, encabezados.length).setValues([encabezados])
      .setFontWeight('bold').setBackground('#DCEBF7').setFontColor('#2C3E50');
    sh.setFrozenRows(1);
    sh.getRange('B:B').setNumberFormat('dd/mm/yyyy hh:mm');
  }
  return sh;
}

function filas_(nombre, encabezados) {
  const sh = hoja_(nombre, encabezados);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, encabezados.length).getValues().filter(r => r[0] !== '');
}

function conBloqueo_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function id_() {
  return Utilities.getUuid().slice(0, 8);
}

function fechaIso_(v) {
  return v instanceof Date ? v.toISOString() : String(v || '');
}

function clave_(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
}

function errorAuth_(msg) {
  const e = new Error(msg); e.code = 'auth'; return e;
}

function error_(err) {
  return json_({ ok: false, error: (err && err.message) || 'Error inesperado.', code: err && err.code });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
