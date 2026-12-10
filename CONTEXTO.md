# Contexto del proyecto y traspaso — Invitación Carlos & Valentina

> Documento para retomar el proyecto en otro equipo, con otra persona o con otro asistente de IA.
> Contiene el mensaje de commit, la historia de decisiones, la arquitectura, los contratos de datos y los pendientes.
> Fecha del traspaso: 10 de diciembre de 2026.

---

## 0. Estado actual (leer primero)

**El repositorio de GitHub es la única copia del proyecto.** La copia local de trabajo se eliminó el 10/12/2026; para continuar, clona o descarga el repositorio.

Repositorio en GitHub: **`Carlos-Valen`**. Contenido verificado el 10/12/2026:

```
admin/         admin.js, index.html                     ✅
apps-script/   Code.gs                                  ✅
assets/css/    admin.css, style.css                     ✅
assets/img/    divisor.svg, flores-esquina.svg          ✅
README.md, app.js, config.js, index.html                ✅
```
Ya se borraron el .zip y el `Code.gs` duplicado que se habían subido por error.

Falta subir, y se guarda en la carpeta **CLS** del escritorio:
- [ ] `CONTEXTO.md` (este documento) → a la **raíz** del repositorio.
- [ ] `.nojekyll` (archivo vacío) → a la **raíz** del repositorio. Sin él, GitHub Pages pasa los archivos por Jekyll. Hoy funcionaría igual, pero es la configuración recomendada.

Configuración que sigue pendiente (no depende de GitHub):
- [ ] Crear el Apps Script en Google, cambiar `ADMIN_KEY` y pegar la URL `/exec` en `config.js` (ver sección 8).
- [ ] Activar GitHub Pages (Settings → Pages → main / root) si aún no se hizo.
- [ ] Completar los datos pendientes (ver sección 9).

---

## 1. Mensaje de commit (listo para copiar)

```
feat: invitación digital estática (GitHub Pages) + backend Google Apps Script/Sheets

Invitación web de boda para Carlos & Valentina (21 nov 2027), mobile-first,
estética editorial blanco crema / azul cielo con flores SVG, y panel /admin.
100% estática: sin PHP, sin base de datos propia, sin servidor.

Invitación (index.html + app.js)
- Hero con nombres, frase, fecha "21 . 11 . 2027" y contador regresivo en
  tiempo real hasta 2027-11-21 09:00 (UTC-05:00, configurable).
- Itinerario generado desde config.js: Ceremonia 9:00 AM y Recepción
  11:00 AM, con lugar, dirección y botón "Cómo llegar" (Google Maps).
- Detalles: código de vestimenta y lluvia de sobres (textos pendientes).
- RSVP: nombre, asistencia (si/no), personas (1..maxPersonas), alergias,
  mensaje; oculta personas/alergias si responde "no".
- Sugerencia de música: canción, artista, quién la sugiere.
- Ambos formularios: honeypot anti-spam, validación, estados
  Enviando…/éxito/error, limpieza al guardar y POST JSON a Apps Script
  como text/plain (evita el preflight CORS que Apps Script no soporta).
- Extras opcionales: galería, música de fondo y hashtag (ocultos si vacíos).
- Aparición suave al hacer scroll, respeta prefers-reduced-motion.

Configuración (config.js)
- Único archivo editable: APPS_SCRIPT_URL, ADMIN_KEY, SHEET_URL y todos los
  datos de la boda. Lo leen la invitación y el panel.

Panel (admin/index.html + admin/admin.js)
- Acceso con clave validada en el servidor (GET ?action=datos&key=…);
  clave guardada solo en sessionStorage.
- Métricas: confirmados, declinados, personas que asisten, canciones.
- Pestañas Asistencia y Canciones con búsqueda y filtro por estado.
- Eliminar registros, eliminar canciones repetidas (sin distinguir
  mayúsculas ni tildes), refresco automático cada 30 s.
- Exportación .xlsx real con SheetJS: asistencia (respeta el filtro, con
  fila de total de personas) y playlist para el DJ.

Backend (apps-script/Code.gs, se pega en Google Apps Script)
- Hojas "Asistencia" y "Canciones" creadas automáticamente por configurar().
- doPost: rsvp, musica, eliminar*, deduplicar*  (*requieren clave).
- doGet: datos (requiere clave).
- Seguridad: clave en Propiedades del script, comparación en tiempo
  constante, bloqueo 10 min tras 10 fallos, límite global de 40
  escrituras/min, LockService, limpieza de HTML y caracteres de control,
  límites de longitud y protección contra inyección de fórmulas.

Se elimina por completo la versión anterior en PHP + SQLite/MySQL.

Probado en local con un simulador que ejecuta el Code.gs real con una hoja
simulada en otro origen: envíos, honeypot, XSS, fórmulas, clave incorrecta,
métricas, borrado, deduplicado, .xlsx y error sin conexión.
```

---

## 2. Qué es el proyecto

Invitación de boda digital con:
- **Landing pública** de desplazamiento vertical, elegante y minimalista, sin sobres animados ni efectos 3D.
- **Formulario RSVP** y **formulario de sugerencias de canciones**.
- **Panel privado `/admin/`** con métricas, tablas y descarga a Excel.

| Dato | Valor |
|---|---|
| Novios | Carlos & Valentina |
| Fecha | Domingo, 21 de noviembre de 2027 |
| Ceremonia | 9:00 AM — lugar pendiente |
| Recepción | 11:00 AM — lugar pendiente |
| Hosting | GitHub Pages (`https://<usuario>.github.io/<repo>/`) |
| Datos | Google Sheets vía Google Apps Script (Aplicación web) |

---

## 3. Historia de cambios y decisiones

### Versión 1 (descartada y eliminada)
- PHP 8 + SQLite (con opción MySQL), panel `/admin` con sesiones PHP, CSRF y exportación CSV/XLSX.
- **Se eliminó por completo a pedido del usuario** ("no quiero que conserves nada de PHP"). No queda ningún archivo PHP ni SQL.
- Del diseño se conservaron los estilos (`style.css`, `admin.css`) y las ilustraciones SVG.

### Versión 2 (actual): estática + Google
Motivo: alojarla gratis en GitHub Pages sin servidor.

Decisiones clave:
1. **Contenido desde `config.js`.** `index.html` es solo el esqueleto; `app.js` lo rellena con `textContent` (sin riesgo de XSS) mediante atributos `data-cfg="ruta.del.dato"`. El itinerario y la galería se generan desde arreglos.
2. **POST como `text/plain;charset=utf-8`** con el JSON en el cuerpo. Es una "petición simple" de CORS (sin preflight OPTIONS, que Apps Script no admite) y aun así se puede leer la respuesta JSON. Apps Script lo lee en `e.postData.contents`.
3. **`ADMIN_KEY` no es secreta en el cliente.** GitHub Pages es público, así que la clave real vive en *Propiedades del script* del Apps Script. `CONFIG.ADMIN_KEY` solo autocompleta la casilla y se recomienda dejarlo vacío.
4. **La edición de registros se quitó del panel.** Se edita directamente en la hoja de Google. En el panel quedan eliminar y deduplicar.
5. **Honeypot.** Si viene lleno, el servidor responde `ok: true` sin guardar, para no darle pistas al bot.
6. **Rutas relativas en todo** (`assets/...`, `../config.js`), por lo que funciona dentro del subdirectorio `/<repo>/` de GitHub Pages. Se incluye `.nojekyll`.

---

## 4. Estructura de archivos

```
/ (raíz del repositorio)
├── .nojekyll             GitHub Pages: servir sin Jekyll (archivo vacío)
├── index.html            Esqueleto de la invitación (no editar textos aquí)
├── config.js             ✏️ ÚNICO archivo de configuración
├── app.js                Lógica de la invitación
├── README.md             Guía de instalación para el usuario
├── CONTEXTO.md           Este documento
├── admin/
│   ├── index.html        Pantalla de clave + panel
│   └── admin.js          Lógica del panel + exportación SheetJS
├── assets/
│   ├── css/style.css     Estilos de la invitación (mobile-first)
│   ├── css/admin.css     Estilos del panel
│   └── img/
│       ├── flores-esquina.svg   Ramillete para esquinas (se rota/refleja por CSS)
│       └── divisor.svg          Rama horizontal para separar secciones (también favicon)
└── apps-script/
    └── Code.gs           Backend. NO lo ejecuta GitHub: se pega en Apps Script
```

---

## 5. `config.js`: claves disponibles

Se declara como `const CONFIG = { ... }` (global léxico; los scripts lo leen con `window.CONFIG || CONFIG`).

| Clave | Tipo | Uso |
|---|---|---|
| `APPS_SCRIPT_URL` | string | URL `/exec` de la implementación. Si contiene `PEGA_AQUI`, los formularios muestran "falta configurar" |
| `ADMIN_KEY` | string | Solo autocompleta la clave del panel. **Dejar vacío** |
| `SHEET_URL` | string | Opcional: enlace "Abrir Google Sheet" en el panel |
| `novio`, `novia` | string | Nombres |
| `fraseBienvenida` | string | Frase del hero |
| `fechaTexto` | string | `21 . 11 . 2027` |
| `fechaLarga` | string | `Domingo, 21 de noviembre de 2027` |
| `fechaEventoISO` | string ISO | Objetivo del contador: `2027-11-21T09:00:00-05:00` |
| `itinerario[]` | `{titulo, hora, icono: 'anillos'\|'copas', lugar, direccion, mapsUrl}` | Tarjetas del itinerario |
| `dressCode` | `{titulo, texto}` | Código de vestimenta (`texto` admite saltos de línea) |
| `regalos` | `{titulo, texto}` | Lluvia de sobres / datos bancarios |
| `maxPersonas` | number | Opciones del selector de personas (por defecto 4) |
| `fechaLimiteRSVP` | string | Texto de la fecha límite |
| `rsvpAbierto` | boolean | `false` oculta el formulario y muestra "registro cerrado" |
| `galeria[]` | string[] | Rutas de fotos; vacío = sección oculta |
| `musicaFondo` | string | Ruta a un .mp3; vacío = sin botón de música |
| `hashtag` | string | Se muestra en el pie si tiene valor |

---

## 6. Contratos de datos (frontend ↔ Apps Script)

Todas las respuestas son JSON: `{ ok: true, ... }` o `{ ok: false, error: "mensaje", code?: "auth" }`.

### POST (cuerpo JSON enviado como `text/plain;charset=utf-8`)
```js
// RSVP
{ action: "rsvp", nombre, asistencia: "si"|"no", acompanantes: Number, alergias, mensaje, honeypot }
// Música
{ action: "musica", cancion, artista, sugerida_por, honeypot }
// Panel (requieren key)
{ action: "eliminar", tipo: "rsvp"|"musica", id, key }   → { ok, borrados }
{ action: "deduplicar", key }                            → { ok, borrados }
```
`acompanantes` = **total de personas incluyendo al invitado** (0 si no asiste).

### GET
```
?action=datos&key=CLAVE&t=<timestamp anti-caché>
→ { ok, invitados: [{id, fecha(ISO), nombre, asistencia, acompanantes, alergias, mensaje}],
        canciones: [{id, fecha(ISO), cancion, artista, sugerida_por}],
        stats: {confirmados, declinados, personas, canciones} }
```
Las listas vienen de la más reciente a la más antigua. Sin `action`, el GET devuelve un ping de estado.

### Hojas de Google
| Hoja | Columnas |
|---|---|
| `Asistencia` | ID · Fecha · Nombre · Asistencia (si/no) · Personas · Alergias · Mensaje |
| `Canciones` | ID · Fecha · Canción · Artista · Sugerida por |

- `ID` = primeros 8 caracteres de un UUID. Es lo que usa "eliminar"; **no lo borres ni lo edites a mano**.
- Si editas a mano, respeta los valores `si` / `no` en *Asistencia*.

---

## 7. Seguridad implementada

| Capa | Medida |
|---|---|
| Cliente | Todo se pinta con `textContent` o escapado (`esc()`); `safeUrl()` para enlaces e imágenes; honeypot; panel con `noindex` y `no-referrer` |
| Apps Script | Clave en Propiedades del script; comparación en tiempo constante; bloqueo de 10 min tras 10 fallos (CacheService); máximo 40 escrituras por minuto en total; `LockService` en escrituras y borrados |
| Datos | Se eliminan etiquetas HTML y caracteres de control; límites de longitud (nombre 150, alergias 500, mensaje 1000, canción y artista 200, sugerida por 150); máximo 10 personas en el servidor; prefijo `'` contra inyección de fórmulas (`= + - @`) |

Limitaciones conocidas:
- La clave viaja en la URL del GET (por HTTPS). Puede quedar en el historial del navegador de quien administra.
- El límite de escrituras es global, no por IP (Apps Script no expone la IP del visitante).
- Cuotas de Apps Script en cuentas gratuitas: unas 20 000 llamadas a URL al día y 6 min por ejecución. Sobra para una boda.

---

## 8. Puesta en marcha (resumen)

1. Google Sheets → **Extensiones → Apps Script** → pegar `Code.gs`.
2. Ejecutar `configurar()` una vez y aceptar los permisos. La clave inicial es `CambiaEstaClave-2027`.
3. **Configuración del proyecto → Propiedades del script → `ADMIN_KEY`**: poner una clave propia.
4. **Implementar → Nueva implementación → Aplicación web**, con "Ejecutar como: Yo" y "Acceso: Cualquier persona". Copiar la URL `/exec`.
5. Pegar la URL en `config.js` → `APPS_SCRIPT_URL`.
6. Subir al repositorio (descomprimido; `index.html` en la raíz) → **Settings → Pages → main / (root)**.
7. Panel: `https://<usuario>.github.io/<repo>/admin/`.

Al modificar `Code.gs`: **Administrar implementaciones → lápiz → Versión: Nueva** (así la URL no cambia).

---

## 9. Pendientes

### Datos que faltan (en `config.js`)
- [ ] Nombre y dirección de la iglesia o lugar de la ceremonia, y su enlace de Google Maps
- [ ] Nombre y dirección del salón o hacienda, y su enlace de Google Maps
- [ ] Texto del código de vestimenta (ej. Formal / Guayabera / Tonos claros)
- [ ] Texto de lluvia de sobres o datos bancarios
- [ ] Confirmar la zona horaria del contador (UTC-05:00 por defecto) y la fecha límite del RSVP
- [ ] Definir `maxPersonas` (4 por defecto)
- [ ] Extras del Reel: fotos de la galería, música de fondo, hashtag

### Configuración
- [ ] Crear el Apps Script, cambiar `ADMIN_KEY` y pegar `APPS_SCRIPT_URL`
- [ ] Verificar que `.nojekyll` se haya subido al repositorio

### Ideas de mejora (no solicitadas aún)
- Invitaciones personalizadas por enlace (`?inv=CODIGO`) con cupos asignados por invitado, leídos desde una hoja "Invitados".
- Evitar registros duplicados del mismo invitado (actualizar en lugar de agregar).
- Notificación por correo a los novios con cada RSVP (`MailApp` en Apps Script).
- Imagen para compartir en WhatsApp (`og:image`).
- Ilustraciones florales profesionales en lugar de las SVG hechas a mano.
- Dominio propio en GitHub Pages.

---

## 10. Guía para quien continúe

- **Cambiar textos o datos:** solo `config.js`.
- **Agregar una sección a la invitación:** marcado en `index.html` (usar `data-cfg` para textos), datos en `config.js` y, si es dinámica, lógica en `app.js`. Añadir la clase `reveal` para la animación de aparición.
- **Agregar un campo al RSVP:** (1) `index.html`, (2) el `payload` en `app.js`, (3) `ENC_RSVP` y `guardarRsvp_` en `Code.gs`, (4) `leerDatos_` en `Code.gs`, (5) tabla y exportación en `admin.js`. Ojo: si la hoja ya existe, agrega la columna a mano en la hoja, porque los encabezados solo se crean cuando la hoja es nueva.
- **Paleta:** variables CSS en `:root` de `style.css`: `--cream #FAF9F6`, `--sky #DCEBF7`, `--sky-2 #B8D8F0`, `--slate #2C3E50`, `--steel #5D8AA8`.
- **Tipografías:** Cormorant Garamond (títulos) y Montserrat (texto), desde Google Fonts.
- **Dependencias externas:** Google Fonts y SheetJS `xlsx-0.20.3` desde `cdn.sheetjs.com` (solo en el panel). No hay paso de compilación ni `npm`.
- **Probar en local:** cualquier servidor estático (`npx serve .`). Sin un Apps Script real, los formularios mostrarán el error "falta configurar".
