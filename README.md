# Invitación digital — Carlos & Valentina · 21.11.2027

Sitio **100% estático** para GitHub Pages. Los datos se guardan en **Google Sheets** a través de un **Google Apps Script** (Aplicación web). Sin PHP, sin base de datos propia y sin servidor.

```
boda-carlos-valentina/
├── index.html            ← Estructura de la invitación (no hace falta tocarlo)
├── config.js             ← ✏️ TODOS los datos editables + URL del Apps Script
├── app.js                ← Lógica de la invitación: pinta config.js, contador, envío de formularios
├── .nojekyll             ← Indica a GitHub Pages que sirva los archivos tal cual
├── admin/
│   ├── index.html        ← Panel privado (https://<usuario>.github.io/<repo>/admin/)
│   └── admin.js          ← Login con clave, tablas, métricas, borrar, exportar Excel (SheetJS)
├── apps-script/
│   └── Code.gs           ← Código que se pega en Google Apps Script (NO se ejecuta en GitHub)
└── assets/
    ├── css/style.css     ← Estilos de la invitación
    ├── css/admin.css     ← Estilos del panel
    └── img/              ← Flores SVG (esquinas y divisores)
```

## Qué va en cada archivo

| Archivo | Qué contiene | ¿Lo editas? |
|---|---|---|
| `config.js` | `APPS_SCRIPT_URL`, `ADMIN_KEY`, `SHEET_URL`, novios, fecha, contador, itinerario (9:00 AM / 11:00 AM, lugares, mapas), dress code, lluvia de sobres, cupos máximos, fecha límite, galería, música de fondo, hashtag | **Sí, solo este** |
| `index.html` | El esqueleto HTML con las secciones. Los textos se llenan solos desde `config.js` | No |
| `app.js` | Contador, animaciones, itinerario y galería generados desde `config.js`, validación y `POST` de los formularios con estados *Enviando… / éxito / error* | No |
| `admin/index.html` + `admin/admin.js` | Pantalla de clave → `GET ?action=datos&key=…`, métricas, pestañas Asistencia y Canciones, búsqueda y filtros, borrar, quitar repetidas, actualización automática cada 30 s, descarga `.xlsx` | No |
| `apps-script/Code.gs` | Recibe los formularios, valida y guarda en las hojas *Asistencia* y *Canciones*, entrega los datos al panel solo con la clave correcta | Solo se pega en Google |

## 1. Conectar Google Sheets + Apps Script (10 minutos)

1. Crea una hoja nueva en Google Sheets (p. ej. "Boda Carlos & Valentina").
2. Menú **Extensiones → Apps Script**. Borra el contenido de `Código.gs` y pega todo `apps-script/Code.gs`. Guarda.
3. En la barra superior elige la función **`configurar`** y pulsa **Ejecutar**. Acepta los permisos.
   Se crean las hojas *Asistencia* y *Canciones* y una clave inicial.
4. **Cambia la clave del panel:** ⚙️ *Configuración del proyecto* → *Propiedades del script* → edita `ADMIN_KEY` con una clave larga.
5. **Implementar → Nueva implementación → tipo "Aplicación web"**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
6. Copia la URL que termina en `/exec` y pégala en `config.js` → `APPS_SCRIPT_URL`.

> Si cambias `Code.gs` después, usa **Implementar → Administrar implementaciones → editar (lápiz) → Versión: Nueva**, así la URL no cambia.

## 2. Publicar en GitHub Pages

1. Crea un repositorio y sube **el contenido** de esta carpeta (que `index.html` quede en la raíz).
2. *Settings → Pages → Source: Deploy from a branch → `main` / `(root)`*.
3. Listo: `https://<usuario>.github.io/<repo>/` (invitación) y `https://<usuario>.github.io/<repo>/admin/` (panel).
   Todas las rutas son relativas, así que funciona dentro de la subcarpeta del repositorio.

## Datos que viajan al Apps Script

- RSVP → `POST { action: "rsvp", nombre, asistencia: "si"|"no", acompanantes, alergias, mensaje, honeypot }`
- Música → `POST { action: "musica", cancion, artista, sugerida_por, honeypot }`
- Panel → `GET ?action=datos&key=CLAVE`; además `POST { action: "eliminar" | "deduplicar", key }`

Los `POST` se envían como `text/plain` con JSON dentro: así el navegador no hace la petición previa de CORS (que Apps Script no admite) y aun así se puede leer la respuesta.

## Seguridad (importante con un sitio público)

- **`ADMIN_KEY` en `config.js` es pública** (cualquiera puede ver los archivos en GitHub Pages). Déjala vacía y escribe la clave en la pantalla del panel; la clave real se comprueba en el Apps Script (Propiedades del script). La sesión del panel se guarda solo mientras la pestaña esté abierta.
- Bloqueo de 10 minutos tras 10 claves incorrectas; límite global de envíos por minuto.
- Campo oculto *honeypot*: si un bot lo llena, se responde "éxito" pero no se guarda nada.
- Se quitan etiquetas HTML y caracteres de control, se recortan longitudes y se evita la inyección de fórmulas (`=`, `+`, `-`, `@`) en Sheets/Excel. Todo se muestra con `textContent`/escapado (sin XSS).
- Para editar un registro, hazlo directamente en la hoja de Google; el panel se actualiza solo.

## Probar en tu computadora

Cualquier servidor estático sirve, por ejemplo:
```
npx serve .
```
(Abrir `index.html` con doble clic también funciona, pero los envíos necesitan la URL real del Apps Script.)
