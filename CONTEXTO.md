# Contexto completo del proyecto — Invitación Carlos & Valentina

> Documento único de traspaso. Contiene **toda** la información necesaria para continuar el proyecto sin la conversación original: requisitos, historial, estado, configuración, código, mensajes, pasos pendientes y guía técnica.
> Última actualización: 10 de diciembre de 2026.

## Índice
0. Estado actual y próximos pasos (leer primero)
1. Mensaje de commit
2. Requisitos originales del cliente
3. Cronología del trabajo
4. Decisiones técnicas
5. Estructura de archivos
6. `config.js`: claves y valores actuales
7. La invitación: secciones y comportamiento
8. El panel admin: funciones y exportación a Excel
9. Backend en Google Apps Script
10. Contratos de datos
11. Mensajes que ve el usuario (catálogo completo)
12. Seguridad y limitaciones
13. Guía de GitHub (subir, editar, borrar, Pages)
14. Guía de Google (Apps Script paso a paso)
15. Solución de problemas
16. Pendientes e ideas de mejora
17. Guía técnica para continuar el desarrollo
18. Cómo se probó y cómo volver a probar en local

---

## 0. Estado actual y próximos pasos (leer primero)

**El repositorio de GitHub es la única copia del proyecto.** La copia local de trabajo se eliminó el 10/12/2026 a pedido del usuario, sin dejar rastro. Para continuar, clona o descarga el repositorio.

- Repositorio: **`samuelmatallana0-wq/Carlos-Valen`**, rama `main`. Todos los commits se hicieron con "Add files via upload" desde la web de GitHub.
- Invitación (cuando Pages esté activo): `https://samuelmatallana0-wq.github.io/Carlos-Valen/`
- Panel admin: `https://samuelmatallana0-wq.github.io/Carlos-Valen/admin/`. No hay enlace al panel desde la invitación (es a propósito); guárdalo en favoritos.
- Carpeta **`CLS`** en el escritorio del usuario (`C:\Users\USUARIO\Desktop\CLS`): contiene solo una copia de este `CONTEXTO.md` y de `.nojekyll`. Era el lugar para guardar lo que faltaba subir; ya todo está en GitHub, así que se puede borrar o conservar como respaldo.

Contenido del repositorio, verificado con capturas el 10/12/2026 y **completo**:
```
.nojekyll                                               ✅
CONTEXTO.md, README.md, app.js, config.js, index.html   ✅
admin/         admin.js, index.html                     ✅
apps-script/   Code.gs                                  ✅
assets/css/    admin.css, style.css                     ✅
assets/img/    divisor.svg, flores-esquina.svg          ✅
```
- [x] Todos los archivos subidos a la raíz (no dentro de una subcarpeta).
- [x] Borrados el `boda-carlos-valentina-repo.zip` y el `Code.gs` duplicado que se habían subido por error a la raíz.
- [ ] **Subir esta versión de `CONTEXTO.md`** para reemplazar la anterior que está en GitHub: Add file → Upload files → Commit changes.

### Lo que falta, en este orden
1. [ ] **Activar GitHub Pages** (sección 13.4).
2. [ ] **Conectar Google Apps Script + Sheets** (sección 14). Mientras no se haga, la invitación se ve bien, pero los formularios muestran "El formulario aún no está conectado. Falta configurar APPS_SCRIPT_URL en config.js." y el panel no deja entrar.
3. [ ] **Completar los datos pendientes en `config.js`** (sección 16.1).
4. [ ] Probar en el celular: enviar un RSVP y una canción y verlos en el panel y en la hoja.

### Entrar al panel admin
- La clave **no** es la de GitHub ni la de Google: es el valor de `ADMIN_KEY` en *Propiedades del script* del Apps Script. Distingue mayúsculas y minúsculas. La clave inicial que crea `configurar()` es `CambiaEstaClave-2027` y **hay que cambiarla**.
- `ADMIN_KEY` en `config.js` debe quedar **vacío** (`''`), porque ese archivo es público.
- La sesión dura mientras la pestaña esté abierta (sessionStorage). Para salir, usa **Cerrar sesión**, arriba a la derecha.

---

## 1. Mensaje de commit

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

Para usarlo: en la web de GitHub, pega la primera línea como título del commit y el resto en la descripción. Con git: guarda el bloque en `mensaje.txt` y ejecuta `git commit -F mensaje.txt`.

---

## 2. Requisitos originales del cliente

### 2.1 Primer encargo: invitación + panel (resumen fiel)
Rol pedido: desarrollador full-stack senior y diseñador UI/UX. Landing page responsiva (mobile-first) para invitación de boda digital y panel de administración privado.

**Identidad visual**
- Concepto: scroll vertical suave, elegante, editorial y moderno. **Sin** animaciones de sobres abriéndose ni efectos 3D pesados: limpia, directa y envolvente desde el primer segundo.
- Paleta:
  - Fondo blanco crema muy suave: `#FAF9F6` / `#F7F9FA`.
  - Primario: azul cielo muy pálido y etéreo, `#DCEBF7` / `#B8D8F0`, que reemplaza cualquier tono tierra o verde oliva.
  - Textos: azul pizarra `#2C3E50`. Botones y bordes: azul acero `#5D8AA8`.
- Motivos botánicos: flores silvestres delicadas en azul cielo, blanco y gris perla, en esquinas y divisores de sección.
- Tipografía: serif editorial para nombres y títulos (Cormorant Garamond o Playfair Display) y sans-serif limpia para textos (Montserrat o Plus Jakarta Sans).

**Contenido**: configuración editable al inicio. Novios: Carlos & Valentina. Fecha: 21 de noviembre de 2027.
1. Hero: "Carlos & Valentina", frase de bienvenida, "21 . 11 . 2027" y contador regresivo hasta el 21/11/2027 a las 9:00 AM.
2. Itinerario (mismo día):
   - Ceremonia 9:00 AM — `[PENDIENTE: Nombre de la Iglesia/Lugar]` + botón "Cómo llegar" (Google Maps editable).
   - Recepción/Celebración 11:00 AM — `[PENDIENTE: Nombre del Salón/Hacienda]` + "Cómo llegar".
3. Detalles adicionales:
   - Dress code: icono minimalista + `[PENDIENTE: Ej. Formal / Guayabera / Tonos claros]`.
   - Lluvia de sobres / mesa de regalos: `[PENDIENTE: Datos bancarios o mensaje de lluvia de sobres]`.
4. RSVP: nombre completo, ¿asistirá? (sí/no), número de acompañantes o cupos (configurable), alergias (opcional), mensaje para los novios.
5. Música: canción, artista, quién la sugiere (opcional), con el texto "¿Qué canción no puede faltar en la pista?".
6. Extras del Reel (opcional): `[INSERTAR AQUÍ SI EL VIDEO TIENE SECCIÓN DE GALERÍA DE FOTOS O REPRODUCTOR DE MÚSICA DE FONDO]`. **Sigue sin definirse**; la galería y la música están preparadas pero ocultas.

**Panel admin** (`/admin`, protegido)
- Inicio de sesión.
- Métricas: total confirmados, total declinados, total de personas que asisten, total de canciones.
- Pestaña RSVP: tabla con buscador y filtro (Todos / Asisten / No asisten); columnas Fecha de registro, Nombre, Estado, Cantidad de personas, Alergias/Notas, Mensaje; eliminar o editar registros de prueba; botón "Descargar Excel" con la lista filtrada o completa, con UTF-8 correcto (tildes y eñes).
- Pestaña Canciones: Fecha, Canción, Artista, Sugerida por; eliminar sugerencias repetidas; botón "Descargar Playlist en Excel".

**Técnico**: HTML5, CSS3, JS vanilla; backend ligero; Excel real (SheetJS o librería nativa); sanitización (XSS e inyección SQL); protección de sesión; estructura de carpetas, script SQL (`invitados`, `canciones`) y código listo para subir.

### 2.2 Segundo encargo: migración a GitHub Pages + Google
1. Frontend 100% estático para GitHub Pages: sin PHP, sin base de datos local, sin backend propio; rutas relativas que funcionen en `https://<usuario>.github.io/<repo>/`; todo centralizado en `config.js`: `APPS_SCRIPT_URL`, `ADMIN_KEY` y todos los datos de la boda.
2. Formularios con `POST` a `APPS_SCRIPT_URL`:
   - RSVP: `action: "rsvp"` con `nombre`, `asistencia`, `acompanantes`, `alergias`, `mensaje`.
   - Música: `action: "musica"` con `cancion`, `artista`, `sugerida_por`.
   - Estados de envío (cargando, éxito, error), limpieza del formulario al guardar y campo oculto `honeypot`.
3. Panel admin: al ingresar la clave hace `GET APPS_SCRIPT_URL?action=datos&key=...` y carga las pestañas Asistencia y Canciones; conserva las métricas y las descargas `.xlsx` con SheetJS, por separado para asistencia y canciones.
4. Entrega: `index.html`, `config.js`, `app.js` y estilos, explicando qué va en cada archivo.

Instrucción adicional durante la migración: **"no quiero que conserves nada de PHP"**.

---

## 3. Cronología del trabajo (10/12/2026)

1. **Versión 1 (PHP).** Se construyó con PHP 8 + SQLite (con opción MySQL): `config.php`, `index.php`, `api/rsvp.php`, `api/cancion.php`, `admin/` con sesión, CSRF, bloqueo por intentos fallidos, exportación CSV (UTF-8 con BOM) y .xlsx. Se probó en local. Usuario del panel: `admin`.
2. **Migración a estático.** El usuario pidió GitHub Pages + Apps Script. Se reescribió todo. A mitad del trabajo pidió no conservar nada de PHP: **la versión PHP se borró por completo**. Del diseño solo se reutilizaron los CSS y las SVG.
3. **Pruebas** con un simulador local que ejecuta el `Code.gs` real (sección 18). Se corrigió que el botón de música aparecía aunque debía estar oculto (`[hidden]` forzado con `display:none !important`).
4. **Entrega en .zip.** Primero se generó con rutas `\` de Windows; se rehízo con rutas `/` para que la estructura de carpetas no se rompa en GitHub ni en Mac.
5. **Subida a GitHub por el usuario.** Se explicó que GitHub no descomprime archivos: hay que descomprimir en el PC y arrastrar el **contenido**.
6. **Primer estado del repo:** se habían subido de más el `.zip` y una copia de `Code.gs` en la raíz, y faltaban `.nojekyll` y `CONTEXTO.md`. El usuario borró los sobrantes y subió los faltantes.
7. **Limpieza local:** se eliminaron el proyecto, el .zip, las copias, la configuración de vista previa y el simulador. Solo quedó la carpeta `CLS` en el escritorio.
8. **Documento de contexto:** el usuario exigió que **toda** la información quedara en este archivo. Esta es la versión completa.

---

## 4. Decisiones técnicas

1. **Contenido desde `config.js`.** `index.html` es el esqueleto; `app.js` rellena los textos con `textContent` (sin riesgo de XSS) usando atributos `data-cfg="ruta.del.dato"` (admite rutas como `dressCode.titulo`). El itinerario y la galería se generan desde arreglos.
2. **POST como `text/plain;charset=utf-8`** con JSON en el cuerpo. Es una "petición simple" de CORS (sin preflight OPTIONS, que Apps Script no admite) y aun así se puede leer la respuesta. Apps Script lo lee en `e.postData.contents`; también acepta form-urlencoded como respaldo.
3. **La clave real vive en el servidor.** GitHub Pages es público; `ADMIN_KEY` de `config.js` solo autocompleta la casilla.
4. **La edición de registros se quitó del panel** (existía en la versión PHP). Ahora se edita directamente en la hoja de Google y el panel se actualiza solo. En el panel quedan eliminar y quitar repetidas.
5. **Honeypot:** si viene lleno, el servidor responde `ok: true` sin guardar.
6. **Rutas relativas** (`assets/...`, `../config.js`) para funcionar dentro de `/<repo>/`. Se incluye `.nojekyll`.
7. **Excel en el navegador** con SheetJS `xlsx-0.20.3` desde `https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js`. No hay exportación CSV en esta versión.
8. **Sin compilación ni npm:** HTML, CSS y JS planos.

---

## 5. Estructura de archivos

```
/ (raíz del repositorio)
├── .nojekyll             Vacío. GitHub Pages sirve los archivos sin pasar por Jekyll
├── index.html            Esqueleto de la invitación (no se editan textos aquí)
├── config.js             ✏️ ÚNICO archivo de configuración
├── app.js                Lógica de la invitación
├── README.md             Guía de instalación (resumen)
├── CONTEXTO.md           Este documento
├── admin/
│   ├── index.html        Pantalla de clave + panel (noindex, no-referrer)
│   └── admin.js          Lógica del panel + exportación SheetJS
├── assets/
│   ├── css/style.css     Estilos de la invitación (mobile-first)
│   ├── css/admin.css     Estilos del panel
│   └── img/
│       ├── flores-esquina.svg   Ramillete para esquinas (CSS lo rota o refleja)
│       └── divisor.svg          Rama horizontal entre secciones; también es el favicon
└── apps-script/
    └── Code.gs           Backend. GitHub NO lo ejecuta: se pega en Google Apps Script
```
Orden de carga: `index.html` carga `config.js` (normal) y luego `app.js` (`defer`). `admin/index.html` carga SheetJS (`defer`), `../config.js` y `admin.js` (`defer`).

---

## 6. `config.js`: claves y valores actuales

Se declara como `const CONFIG = { ... }`. Los scripts lo leen con `window.CONFIG || CONFIG`.

| Clave | Valor actual | Uso |
|---|---|---|
| `APPS_SCRIPT_URL` | `'https://script.google.com/macros/s/PEGA_AQUI_TU_ID/exec'` | **Pendiente.** Mientras contenga `PEGA_AQUI`, los formularios y el panel avisan que falta configurarla |
| `ADMIN_KEY` | `''` | Solo autocompleta la casilla del panel. Dejar vacío |
| `SHEET_URL` | `''` | Opcional: muestra el enlace "Abrir Google Sheet" en el panel |
| `novio` / `novia` | `'Carlos'` / `'Valentina'` | Nombres |
| `fraseBienvenida` | "Con la bendición de Dios y de nuestras familias, queremos compartir contigo el día más especial de nuestras vidas." | Frase del hero (redactada como propuesta; se puede cambiar) |
| `fechaTexto` | `'21 . 11 . 2027'` | Hero y pie |
| `fechaLarga` | `'Domingo, 21 de noviembre de 2027'` | Encabezado del itinerario |
| `fechaEventoISO` | `'2027-11-21T09:00:00-05:00'` | Objetivo del contador. Offsets: `-05:00` Colombia/Perú/Ecuador, `-06:00` México/Centroamérica, `-04:00` Venezuela/R. Dominicana |
| `itinerario[0]` | `{titulo:'Ceremonia', hora:'9:00 AM', icono:'anillos', lugar:'[PENDIENTE: Nombre de la Iglesia/Lugar]', direccion:'[PENDIENTE: Dirección]', mapsUrl:'https://maps.google.com/?q=Iglesia'}` | Tarjeta 1 |
| `itinerario[1]` | `{titulo:'Recepción', hora:'11:00 AM', icono:'copas', lugar:'[PENDIENTE: Nombre del Salón/Hacienda]', direccion:'[PENDIENTE: Dirección]', mapsUrl:'https://maps.google.com/?q=Hacienda'}` | Tarjeta 2 |
| `dressCode` | `{titulo:'Formal', texto:'[PENDIENTE: Ej. Formal / Guayabera / Tonos claros]'}` | `texto` admite saltos de línea (`\n`) |
| `regalos` | `{titulo:'Lluvia de sobres', texto:'[PENDIENTE: Datos bancarios o mensaje de lluvia de sobres]'}` | Ídem |
| `maxPersonas` | `4` | Opciones del selector "Número de personas (incluyéndote)" |
| `fechaLimiteRSVP` | `'1 de octubre de 2027'` | Texto "confírmanos antes del…" (propuesta; confirmar) |
| `rsvpAbierto` | `true` | `false` oculta el formulario y muestra "El registro de asistencia ya está cerrado. ¡Gracias!" |
| `galeria` | `[]` | Rutas relativas de fotos (p. ej. `'assets/img/galeria/1.jpg'`); vacío = sección "Nuestra historia" oculta |
| `musicaFondo` | `''` | Ruta relativa a un .mp3 (p. ej. `'assets/audio/cancion.mp3'`); vacío = sin botón flotante |
| `hashtag` | `''` | Se muestra en el pie si tiene valor |

Íconos disponibles para el itinerario: `anillos` y `copas` (SVG fijos en `app.js`).

---

## 7. La invitación: secciones y comportamiento

Orden (`id` de cada sección):
1. **Hero (`#inicio`)**: "Nos casamos", los nombres con "&" en cursiva, la frase, la fecha, el contador (Días / Horas / Minutos / Segundos; al llegar la fecha muestra "¡Hoy es el gran día!"), el botón "Confirmar asistencia" (va a `#rsvp`) y el indicador animado para bajar. Flores en las esquinas superior izquierda e inferior derecha.
2. **Itinerario (`#itinerario`)**: tarjetas con ícono, hora, título, lugar, dirección y botón "Cómo llegar" (se abre en una pestaña nueva).
3. **Detalles (`#detalles`)**, con fondo azul muy tenue: tarjetas "Código de vestimenta" (ícono de gancho) y "Mesa de regalos" (ícono de sobre).
4. **Galería (`#galeria`)**: "Nuestra historia". Oculta si `galeria` está vacía.
5. **RSVP (`#rsvp`)**: "Confirma tu asistencia".
   - Campos: Nombre completo · ¿Asistirás? ("Sí, ahí estaré" / "No podré asistir"; por defecto Sí) · Número de personas (incluyéndote) · Restricciones alimentarias/alergias (opcional) · Mensaje para los novios (opcional) · botón "Enviar confirmación".
   - Si responde "No", se ocultan personas y alergias, y se envían `acompanantes: 0` y `alergias: ''`.
   - Al guardar se limpia el formulario. Si hay error, se conserva lo escrito para reintentar.
6. **Música (`#musica`)**: "¿Qué canción no puede faltar en la pista?". Campos Canción, Artista y ¿Quién la sugiere? (opcional); botón "Agregar a la playlist". Al guardar, conserva el nombre de quien sugiere para sugerir varias seguidas.
7. **Pie**: divisor, nombres, fecha, hashtag (si existe) y "Gracias por ser parte de nuestra historia".

Otros comportamientos:
- **Botón flotante de música** (abajo a la derecha) solo si existe `musicaFondo`. El ícono gira mientras suena.
- **Aparición suave al hacer scroll** (clase `.reveal` con IntersectionObserver). Sin JS o con `prefers-reduced-motion`, todo se muestra sin animación.
- **Puntos de quiebre (breakpoints):** 600 px (dos columnas en los formularios, galería de 3 columnas) y 900 px (itinerario y detalles en 2 columnas, nombres en una sola línea).
- Mientras se envía, el botón dice "Enviando…" con un indicador giratorio y los campos se atenúan. Tiempo máximo de espera: 20 s.

---

## 8. El panel admin: funciones y exportación a Excel

- **Acceso:** pantalla con flores, nombres y "Panel de administración", campo "Clave de acceso" y botón "Ingresar" (dice "Verificando…" mientras comprueba). Debajo, "← Volver a la invitación".
- **Barra superior:**
  - Nombres y fecha.
  - Estado de sincronización: "Sincronizando…", "Actualizado HH:MM" o "Sin conexión".
  - Botón "Actualizar" y enlace "Abrir Google Sheet" (solo si se configuró `SHEET_URL`).
  - "Ver invitación" y "Cerrar sesión".
- **Métricas:** Confirmados (registros que asisten) · Declinados · Personas que asisten (suma de cupos) · Canciones.
- **Pestaña Asistencia (RSVP):**
  - Buscador (nombre, notas o mensaje; sin distinguir tildes ni mayúsculas) y filtro Todos / Asisten / No asisten.
  - Contador "N registro(s) · M persona(s) que asisten en esta vista".
  - Columnas: Fecha de registro, Nombre, Estado (etiqueta verde "Asiste" o roja "No asiste"), Personas, Alergias / Notas, Mensaje.
  - Botón de papelera con confirmación.
- **Pestaña Canciones sugeridas:**
  - Buscador y columnas Fecha, Canción, Artista, Sugerida por ("Anónimo" si está vacío).
  - Las repetidas se resaltan con la etiqueta "Repetida".
  - Botón **"Eliminar repetidas"**: conserva la primera sugerencia de cada canción + artista, sin distinguir mayúsculas, tildes ni espacios. Se desactiva si no hay repetidas.
- **Actualización automática** cada 30 s si la pestaña está visible. Si la clave deja de ser válida, cierra la sesión.
- **En móvil** las tablas se muestran como tarjetas; desde 760 px, como tabla.

**Exportación .xlsx (SheetJS):**

| Botón | Archivo | Hoja | Columnas | Notas |
|---|---|---|---|---|
| Descargar Excel (.xlsx) | `asistencia-todos-AAAA-MM-DD.xlsx` (o `-confirmados-` / `-no-asisten-` según el filtro) | `Asistencia` | Fecha de registro · Nombre · Estado · Personas · Alergias / Notas · Mensaje | Respeta el filtro **y** la búsqueda; ordena de más antiguo a más reciente; agrega al final una fila "TOTAL PERSONAS"; incluye filtros automáticos y anchos de columna |
| Descargar Playlist (.xlsx) | `playlist-dj-AAAA-MM-DD.xlsx` | `Playlist` | Fecha · Canción · Artista · Sugerida por | Todas las canciones, de más antigua a más reciente |

Las fechas se exportan como fechas reales de Excel. Requiere internet para cargar SheetJS.

---

## 9. Backend en Google Apps Script (`apps-script/Code.gs`)

**Constantes:**
- `HOJA_RSVP = 'Asistencia'` y `HOJA_MUSICA = 'Canciones'`.
- `MAX_PERSONAS = 10` (tope en el servidor; el formulario ofrece hasta `maxPersonas`).
- `MAX_ESCRITURAS_MIN = 40` y `MAX_FALLOS_CLAVE = 10`.

**Funciones principales:**
- `configurar()`: se ejecuta **una vez** desde el editor. Crea las hojas con encabezados (negrita, fondo `#DCEBF7`, primera fila fija, columna B con formato `dd/mm/yyyy hh:mm`), crea `ADMIN_KEY = 'CambiaEstaClave-2027'` si no existe y escribe la clave en el registro de ejecución.
- `doGet(e)`: `action=datos` (con clave) devuelve los datos; sin `action` responde un estado ("activo").
- `doPost(e)`: `rsvp`, `musica`, `eliminar` (clave), `deduplicar` (clave).
- `eliminar_`: busca el `ID` desde abajo y borra la fila.
- `deduplicar_`: borra de abajo hacia arriba las repeticiones y conserva la primera aparición.
- `conBloqueo_`: `LockService`, con espera máxima de 15 s.

**Funciones auxiliares:** `limpiar_`, `seguro_`, `hoja_`, `filas_`, `id_`, `fechaIso_`, `clave_`, `errorAuth_`, `error_`, `json_`.

**Hojas:**

| Hoja | Columnas |
|---|---|
| `Asistencia` | ID · Fecha · Nombre · Asistencia (`si`/`no`) · Personas · Alergias · Mensaje |
| `Canciones` | ID · Fecha · Canción · Artista · Sugerida por |

- `ID` = 8 primeros caracteres de un UUID. **No lo borres ni lo edites a mano**: "eliminar" depende de él.
- Si editas a mano, usa `si` / `no` en *Asistencia*. Las filas con ID vacío se ignoran.
- Las fechas se guardan como fecha de Google, en la **zona horaria del proyecto de Apps Script**. Configúrala en Configuración del proyecto → Zona horaria (p. ej. Bogotá) para que coincida con la de la hoja.

---

## 10. Contratos de datos

Todas las respuestas son JSON: `{ ok: true, ... }` o `{ ok: false, error: "mensaje", code?: "auth" }`.

```js
// POST — cuerpo JSON enviado con Content-Type: text/plain;charset=utf-8
{ action: "rsvp", nombre, asistencia: "si"|"no", acompanantes: Number, alergias, mensaje, honeypot }
{ action: "musica", cancion, artista, sugerida_por, honeypot }
{ action: "eliminar", tipo: "rsvp"|"musica", id, key }   → { ok, borrados }
{ action: "deduplicar", key }                            → { ok, borrados }

// GET
?action=datos&key=CLAVE&t=<timestamp anti-caché>
→ { ok,
    invitados: [{ id, fecha (ISO), nombre, asistencia, acompanantes, alergias, mensaje }],
    canciones: [{ id, fecha (ISO), cancion, artista, sugerida_por }],
    stats: { confirmados, declinados, personas, canciones } }
```
- `acompanantes` = **total de personas incluyendo al invitado** (0 si no asiste).
- Las listas vienen de la más reciente a la más antigua.

---

## 11. Mensajes que ve el usuario (catálogo completo)

**Invitación (`app.js`)**

| Situación | Mensaje |
|---|---|
| RSVP guardado, asiste | ¡Gracias, {nombre}! Tu asistencia quedó confirmada. Te esperamos. |
| RSVP guardado, no asiste | Gracias por avisarnos, {nombre}. Te echaremos de menos. |
| Canción guardada | ¡Anotada! «{canción}» ya está en la lista del DJ. |
| Nombre de menos de 3 caracteres | Escribe tu nombre completo. |
| Falta la canción / el artista | Escribe el nombre de la canción. / Escribe el artista. |
| `APPS_SCRIPT_URL` sin configurar | El formulario aún no está conectado. Falta configurar APPS_SCRIPT_URL en config.js. |
| Más de 20 s sin respuesta | La conexión tardó demasiado. Revisa tu internet e inténtalo de nuevo. |
| Sin red o servidor caído | No hay conexión con el servidor. Inténtalo de nuevo en un momento. |
| La respuesta no es JSON | Respuesta inválida del servidor. Inténtalo de nuevo. |

**Apps Script (`Code.gs`)**, que se muestra tal cual en el formulario o el panel:
- Escribe tu nombre completo.
- Indica si asistirás.
- Escribe la canción y el artista.
- Hay muchos envíos en este momento. Intenta de nuevo en un minuto.
- Acción no válida.
- Datos inválidos.
- Clave incorrecta.
- Demasiados intentos fallidos. Espera 10 minutos.
- ADMIN_KEY no está configurada en el Apps Script. Ejecuta configurar().
- Error inesperado.

**Panel (`admin.js`):**
- Falta configurar APPS_SCRIPT_URL en config.js.
- Respuesta inválida del Apps Script. Revisa que esté implementado como "Cualquier persona".
- Datos actualizados.
- La clave ya no es válida.
- Eliminado.
- N repetida(s) eliminada(s).
- No se pudo completar la acción.
- No hay datos para exportar.
- No se pudo cargar la librería de Excel. Revisa tu conexión.

Confirmaciones antes de borrar:
- **Un registro o canción:** "¿Eliminar "{nombre}"? También se borrará de la hoja de Google y no se puede deshacer."
- **Repetidas:** "Se eliminarán de la hoja las canciones repetidas (misma canción y artista), conservando la primera sugerencia. ¿Continuar?"

---

## 12. Seguridad y limitaciones

| Capa | Medida |
|---|---|
| Cliente | Todo se pinta con `textContent` o escapado (`esc()`); `safeUrl()` para enlaces e imágenes; honeypot; panel con `noindex, nofollow` y `no-referrer`; clave solo en sessionStorage (`boda_admin_key`) |
| Apps Script | Clave en Propiedades del script; comparación en tiempo constante; bloqueo de 10 min tras 10 fallos (CacheService) más 0,5 s de espera por fallo; 40 escrituras por minuto en total; LockService |
| Datos | Se eliminan etiquetas HTML y caracteres de control; límites de longitud (nombre 150, alergias 500, mensaje 1000, canción y artista 200, sugerida por 150); máximo 10 personas; prefijo `'` contra fórmulas (`= + - @`) |

**Limitaciones:**
- La clave viaja en la URL del GET (por HTTPS) y puede quedar en el historial del navegador de quien administra.
- El límite de escrituras es global, no por persona: Apps Script no da la IP del visitante.
- Nada impide que una misma persona confirme dos veces: aparece como dos registros y hay que borrar uno.
- Cuotas de una cuenta gratuita de Google: unas 20 000 llamadas al día y 6 min por ejecución. Sobra para una boda.
- El panel y la descarga de Excel necesitan internet (SheetJS por CDN). Las fuentes vienen de Google Fonts.

---

## 13. Guía de GitHub (sin usar la terminal)

1. **Subir archivos:** en el repositorio, **Add file → Upload files**, arrastrar y pulsar **Commit changes**. GitHub **no descomprime** archivos .zip: hay que descomprimir en el PC (clic derecho → *Extraer todo*) y arrastrar el **contenido** de la carpeta, no la carpeta, para que `index.html` quede en la raíz. Si al subir aparece una carpeta extra con todo dentro, bórrala y vuelve a subir solo el contenido.
2. **Editar un archivo** (p. ej. `config.js`): ábrelo → lápiz (*Edit this file*) → cambia → **Commit changes**. La página se actualiza en 1–2 min (a veces hace falta recargar con Ctrl+F5).
3. **Borrar un archivo:** ábrelo → **⋯ → Delete file** → **Commit changes**.
4. **Activar Pages:** **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**. La URL aparece arriba en 1–2 min.
5. **Archivos que empiezan con punto** (`.nojekyll`): el Explorador de Windows a veces no los muestra (Vista → Mostrar → Elementos ocultos). Si no se pueden subir, créalos con **Add file → Create new file**, escribiendo el nombre y dejándolo vacío.
6. **Repositorio público:** cualquiera puede ver el código y `config.js`. No pongas claves ni datos bancarios sensibles que no quieras públicos; los datos bancarios de la lluvia de sobres también serán visibles en la invitación.

---

## 14. Guía de Google (Apps Script paso a paso)

1. Crea una hoja nueva en Google Sheets (p. ej. "Boda Carlos & Valentina").
2. **Extensiones → Apps Script.** Borra el contenido de `Código.gs`, pega todo `apps-script/Code.gs` y guarda (ícono de disco).
3. **Configuración del proyecto (⚙️) → Zona horaria:** elige la del país de la boda.
4. Arriba, elige la función **`configurar`** → **Ejecutar**. Google pedirá permisos:
   - "Revisar permisos" → elige tu cuenta.
   - Si aparece **"Google no verificó esta app"**: **Configuración avanzada → Ir a (nombre del proyecto) (no seguro) → Permitir**. Es normal en scripts propios.
5. **⚙️ Configuración del proyecto → Propiedades del script → `ADMIN_KEY` → Editar:** pon una clave larga y propia → Guardar.
6. **Implementar → Nueva implementación →** ícono de engranaje → **Aplicación web**:
   - Descripción: libre.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier persona**.
   - **Implementar** y copiar la **URL de la aplicación web** (termina en `/exec`).
7. En GitHub, edita `config.js` y pega la URL en `APPS_SCRIPT_URL` (entre comillas simples) → Commit changes.
8. (Opcional) Pega la URL de la hoja de Google en `SHEET_URL`.
9. Prueba: abre la invitación, envía un RSVP de prueba, entra al panel con la clave y comprueba que aparece. Luego bórralo desde el panel.

**Si cambias `Code.gs` más adelante:** **Implementar → Administrar implementaciones → lápiz → Versión: Nueva versión → Implementar**. Así la URL no cambia. Si creas una implementación *nueva*, la URL cambia y hay que actualizar `config.js`.

---

## 15. Solución de problemas

| Síntoma | Causa y solución |
|---|---|
| Error 404 en la página | Pages no está activo, o `index.html` no está en la raíz. Revisa la sección 13 |
| La página se ve sin estilos | Las carpetas `assets/` no conservaron la estructura al subir; vuelve a subirlas completas |
| Los formularios dicen "aún no está conectado" | Falta `APPS_SCRIPT_URL` en `config.js` |
| "No hay conexión con el servidor" | URL mal pegada, la implementación se borró, o falta internet |
| Panel: "Respuesta inválida del Apps Script…" | La implementación no tiene acceso **Cualquier persona**, o la URL no termina en `/exec` |
| Panel: "Clave incorrecta." | Revisa `ADMIN_KEY` en Propiedades del script (mayúsculas y espacios) |
| Panel: "ADMIN_KEY no está configurada…" | No se ejecutó `configurar()` |
| Panel: "Demasiados intentos fallidos…" | Espera 10 minutos |
| Los cambios en `Code.gs` no se notan | No se publicó una **nueva versión** de la implementación |
| Los cambios en `config.js` no se notan | Espera 1–2 min y recarga con Ctrl+F5 |
| La hora de los registros está corrida | Zona horaria del proyecto de Apps Script (sección 14, paso 3) |
| El contador marca una hora distinta | Ajusta el offset de `fechaEventoISO` |
| "Descargar Excel" no hace nada | Sin internet para cargar SheetJS, o no hay datos (aparece un aviso) |

---

## 16. Pendientes e ideas de mejora

### 16.1 Datos que faltan (en `config.js`)
- [ ] Ceremonia: nombre de la iglesia o lugar, dirección y enlace de Google Maps (`itinerario[0]`)
- [ ] Recepción: nombre del salón o hacienda, dirección y enlace de Google Maps (`itinerario[1]`)
- [ ] Código de vestimenta (`dressCode.titulo` y `dressCode.texto`)
- [ ] Lluvia de sobres o datos bancarios (`regalos.texto`)
- [ ] Confirmar la frase de bienvenida, la fecha límite del RSVP (`1 de octubre de 2027` es una propuesta) y la zona horaria del contador (`-05:00`)
- [ ] Definir `maxPersonas` (4 por defecto)
- [ ] Extras del Reel, sin definir aún: fotos de la galería (subirlas a `assets/img/galeria/`), música de fondo (.mp3 en `assets/audio/`) y hashtag

### 16.2 Configuración
- [ ] Activar GitHub Pages
- [ ] Crear el Apps Script, cambiar `ADMIN_KEY`, implementar y pegar `APPS_SCRIPT_URL`
- [ ] Subir esta versión de `CONTEXTO.md`
- [x] `.nojekyll` subido
- [x] Repositorio limpio (sin el .zip ni el Code.gs duplicado)

### 16.3 Ideas de mejora (no solicitadas)
- Invitaciones personalizadas por enlace (`?inv=CODIGO`) con cupos asignados por invitado desde una hoja "Invitados".
- Evitar duplicados del mismo invitado (actualizar en lugar de agregar).
- Aviso por correo a los novios con cada RSVP (`MailApp`).
- Volver a permitir editar registros desde el panel (nueva acción `editar` en `Code.gs`).
- Imagen para compartir en WhatsApp (`og:image`).
- Ilustraciones florales profesionales en lugar de las SVG hechas a mano.
- Dominio propio en GitHub Pages.

---

## 17. Guía técnica para continuar el desarrollo

- **Cambiar textos o datos:** solo `config.js`.
- **Agregar una sección:** marcado en `index.html` (con `data-cfg` para los textos y la clase `reveal` para la animación), datos en `config.js` y, si es dinámica, lógica en `app.js`.
- **Agregar un campo al RSVP:**
  1. El campo en `index.html`.
  2. El `payload` en `app.js`.
  3. `ENC_RSVP` y `guardarRsvp_` en `Code.gs`.
  4. `leerDatos_` en `Code.gs`.
  5. La tabla y la exportación en `admin.js`.
  6. Publicar una nueva versión del Apps Script.
  7. Si la hoja ya existe, agregar la columna a mano, porque los encabezados solo se crean con la hoja nueva.
- **Paleta (`:root` de `style.css`):**
  - Fondos: `--cream #FAF9F6`, `--cream-2 #F7F9FA`.
  - Azules: `--sky #DCEBF7`, `--sky-2 #B8D8F0`.
  - Textos y acentos: `--slate #2C3E50`, `--steel #5D8AA8`, `--steel-dark #4A7491`, `--pearl #C9D6E0`, `--muted #6B7C8C`.
- **Tipografías:** Cormorant Garamond (300–600 y cursiva) para títulos y Montserrat (300–600) para texto, desde Google Fonts.
- **SVG botánicas:** colores `#B8D8F0`, `#8FB6D4`, blanco, `#BFCCD6`, `#DCE3E9`, `#C9D6E0`, `#A9BCCB` y `#5D8AA8`. Las esquinas reutilizan un solo archivo, rotado o reflejado con las clases `.corner--tl`, `--br`, `--tr` y `--bl`.
- **No hay paso de compilación.** Cualquier editor de texto sirve.

---

## 18. Cómo se probó y cómo volver a probar en local

**Pruebas realizadas (10/12/2026):** un servidor Node local servía el sitio en el puerto 8000 y, en el puerto 8001 (otro origen, como el Google real), ejecutaba el `Code.gs` **real** dentro de `vm`, con versiones simuladas en memoria de `SpreadsheetApp`, `PropertiesService`, `CacheService`, `LockService`, `Utilities`, `Logger` y `ContentService`. El simulador rechazaba OPTIONS, igual que Apps Script.

Resultados verificados:
- Envíos RSVP y de canciones con tildes y eñes, sin preflight.
- El registro del honeypot no se guardó.
- Las etiquetas HTML se eliminaron.
- `=HYPERLINK(...)` se guardó como texto.
- Clave incorrecta rechazada; métricas correctas; borrado y quitar repetidas funcionando.
- El .xlsx se generó correctamente.
- Mensaje de error sin conexión mostrado, conservando los datos escritos.
- Vista móvil correcta.

El simulador se eliminó con la limpieza. **Para volver a probar:**
- **Diseño:** cualquier servidor estático en la carpeta del repo (`npx serve .` o `python -m http.server`). Abrir `index.html` con doble clic también sirve para ver el diseño.
- **Funcionalidad completa:** lo más simple es usar el Apps Script real con una hoja de pruebas y luego borrar las filas. Para recrear el simulador, hay que reimplementar en Node los objetos de Google indicados arriba y servir `doGet`/`doPost` en `/exec` con `Access-Control-Allow-Origin: *`.
