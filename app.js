/* ============================================================
   app.js — Lógica de la invitación (100% estática)
   Pinta los datos de config.js y envía los formularios al
   Google Apps Script. No requiere servidor propio.
   ============================================================ */
(() => {
  'use strict';
  const C = window.CONFIG || (typeof CONFIG !== 'undefined' ? CONFIG : {});
  const $ = id => document.getElementById(id);
  const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

  /* ---------- 1. Pintar los textos de config.js ---------- */
  document.querySelectorAll('[data-cfg]').forEach(el => {
    const v = get(C, el.dataset.cfg);
    if (v != null && v !== '') { el.textContent = v; el.hidden = false; } // textContent = sin riesgo de XSS
  });
  if (C.novio && C.novia) document.title = `${C.novio} & ${C.novia} · ${C.fechaTexto || ''}`;

  /* ---------- 2. Itinerario ---------- */
  const ICONS = {
    anillos: '<svg viewBox="0 0 24 24"><circle cx="9" cy="14" r="6"/><circle cx="15" cy="14" r="6"/><path d="M10 4h4l-2 3z"/></svg>',
    copas: '<svg viewBox="0 0 24 24"><path d="M6 3h5l-.5 6a2.5 2.5 0 0 1-4 0z"/><path d="M8.5 11v8M6 21h5"/><path d="M13 3h5l-.5 6a2.5 2.5 0 0 1-4 0z"/><path d="M15.5 11v8M13 21h5"/></svg>',
  };
  const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const safeUrl = u => (/^(https?:)?\/\//i.test(u || '') || /^[\w./-]+$/.test(u || '') ? u : '#');

  const timeline = $('timeline');
  (C.itinerario || []).forEach(ev => {
    const card = el('article', 'event card reveal');
    const icon = el('div', 'icon-circle'); icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = ICONS[ev.icono] || ICONS.anillos; // SVG fijo, no viene del usuario
    const btn = el('a', 'btn btn--small');
    btn.href = safeUrl(ev.mapsUrl); btn.target = '_blank'; btn.rel = 'noopener';
    btn.innerHTML = PIN; btn.append(' Cómo llegar');
    card.append(icon, el('p', 'event__time', ev.hora), el('h3', 'event__title', ev.titulo),
      el('p', 'event__place', ev.lugar), el('p', 'event__address', ev.direccion), btn);
    timeline.append(card);
  });

  /* ---------- 3. Extras del Reel: galería y música ---------- */
  if (Array.isArray(C.galeria) && C.galeria.length) {
    const g = $('gallery');
    C.galeria.forEach((src, i) => {
      const fig = el('figure', 'gallery__item reveal');
      const img = el('img'); img.src = safeUrl(src); img.loading = 'lazy'; img.alt = `Foto ${i + 1} de ${C.novio} y ${C.novia}`;
      fig.append(img); g.append(fig);
    });
    $('galeria').hidden = false;
  }
  if (C.musicaFondo) {
    const audio = $('bgMusic'), mt = $('musicToggle');
    audio.src = safeUrl(C.musicaFondo); mt.hidden = false;
    mt.addEventListener('click', () => {
      if (audio.paused) { audio.play().catch(() => {}); mt.setAttribute('aria-pressed', 'true'); }
      else { audio.pause(); mt.setAttribute('aria-pressed', 'false'); }
    });
  }

  /* ---------- 4. Contador regresivo ---------- */
  const cd = $('countdown');
  const target = new Date(C.fechaEventoISO || '2027-11-21T09:00:00-05:00').getTime();
  const units = {}; cd.querySelectorAll('[data-unit]').forEach(n => (units[n.dataset.unit] = n));
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    const diff = target - Date.now();
    if (isNaN(target) || diff <= 0) { cd.hidden = true; $('countdownDone').hidden = false; clearInterval(timer); return; }
    const s = Math.floor(diff / 1000);
    units.d.textContent = pad(Math.floor(s / 86400));
    units.h.textContent = pad(Math.floor((s % 86400) / 3600));
    units.m.textContent = pad(Math.floor((s % 3600) / 60));
    units.s.textContent = pad(s % 60);
  };
  const timer = setInterval(tick, 1000); tick();

  /* ---------- 5. Aparición suave al hacer scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(n => io.observe(n));
  } else reveals.forEach(n => n.classList.add('is-visible'));

  /* ---------- 6. Envío al Google Apps Script ---------- */
  const scriptReady = () => /^https?:\/\//.test(C.APPS_SCRIPT_URL || '') && !/PEGA_AQUI/.test(C.APPS_SCRIPT_URL);

  // Se envía como text/plain para evitar la petición previa (preflight) de CORS,
  // que Apps Script no soporta. El script lee el JSON desde e.postData.contents.
  async function postToScript(payload) {
    if (!scriptReady()) throw new Error('El formulario aún no está conectado. Falta configurar APPS_SCRIPT_URL en config.js.');
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 20000);
    try {
      const res = await fetch(C.APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow',
        signal: ctrl.signal,
      });
      const json = await res.json().catch(() => null);
      if (!json) throw new Error('Respuesta inválida del servidor. Inténtalo de nuevo.');
      if (!json.ok) throw new Error(json.error || 'No pudimos guardar tus datos.');
      return json;
    } catch (err) {
      if (err.name === 'AbortError') throw new Error('La conexión tardó demasiado. Revisa tu internet e inténtalo de nuevo.');
      if (err instanceof TypeError) throw new Error('No hay conexión con el servidor. Inténtalo de nuevo en un momento.');
      throw err;
    } finally { clearTimeout(t); }
  }

  // Estados visuales: cargando → éxito / error
  function setState(form, state, text) {
    const msg = form.querySelector('.form__msg');
    const btn = form.querySelector('button[type="submit"]');
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    form.classList.toggle('is-loading', state === 'loading');
    btn.disabled = state === 'loading';
    btn.textContent = state === 'loading' ? 'Enviando…' : btn.dataset.label;
    msg.className = 'form__msg' + (state === 'ok' ? ' ok' : state === 'error' ? ' err' : '');
    msg.textContent = text || '';
  }
  const invalid = (form, name, text) => { const f = form.elements[name]; f.classList.add('invalid'); f.focus(); setState(form, 'error', text); };
  const clearInvalid = form => form.querySelectorAll('.invalid').forEach(n => n.classList.remove('invalid'));
  const val = (form, name) => (form.elements[name]?.value || '').trim();

  /* ---------- 6a. RSVP ---------- */
  const rsvp = $('rsvpForm');
  if (C.rsvpAbierto === false) { rsvp.hidden = true; $('rsvpClosed').hidden = false; }
  const sel = $('acompanantes');
  for (let i = 1; i <= Math.max(1, +C.maxPersonas || 1); i++) sel.add(new Option(`${i} ${i === 1 ? 'persona' : 'personas'}`, i));

  const toggleRsvp = () => {
    const no = rsvp.elements.asistencia.value === 'no';
    $('fieldPersonas').classList.toggle('is-hidden', no);
    $('fieldAlergias').classList.toggle('is-hidden', no);
  };
  rsvp.querySelectorAll('input[name="asistencia"]').forEach(r => r.addEventListener('change', toggleRsvp));
  toggleRsvp();

  rsvp.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (rsvp.classList.contains('is-loading')) return;
    clearInvalid(rsvp);
    const nombre = val(rsvp, 'nombre');
    if (nombre.length < 3) return invalid(rsvp, 'nombre', 'Escribe tu nombre completo.');
    const asistencia = rsvp.elements.asistencia.value;
    const payload = {
      action: 'rsvp',
      nombre,
      asistencia,
      acompanantes: asistencia === 'si' ? Number(sel.value) : 0,
      alergias: asistencia === 'si' ? val(rsvp, 'alergias') : '',
      mensaje: val(rsvp, 'mensaje'),
      honeypot: rsvp.elements.honeypot.value,
    };
    setState(rsvp, 'loading');
    try {
      await postToScript(payload);
      rsvp.reset(); toggleRsvp();
      setState(rsvp, 'ok', asistencia === 'si'
        ? `¡Gracias, ${nombre}! Tu asistencia quedó confirmada. Te esperamos.`
        : `Gracias por avisarnos, ${nombre}. Te echaremos de menos.`);
    } catch (err) { setState(rsvp, 'error', err.message); }
  });

  /* ---------- 6b. Canciones ---------- */
  const song = $('songForm');
  song.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (song.classList.contains('is-loading')) return;
    clearInvalid(song);
    const cancion = val(song, 'cancion'), artista = val(song, 'artista'), sugerida_por = val(song, 'sugerida_por');
    if (!cancion) return invalid(song, 'cancion', 'Escribe el nombre de la canción.');
    if (!artista) return invalid(song, 'artista', 'Escribe el artista.');
    setState(song, 'loading');
    try {
      await postToScript({ action: 'musica', cancion, artista, sugerida_por, honeypot: song.elements.honeypot.value });
      song.reset();
      song.elements.sugerida_por.value = sugerida_por; // conserva el nombre para sugerir varias seguidas
      setState(song, 'ok', `¡Anotada! «${cancion}» ya está en la lista del DJ.`);
      song.elements.cancion.focus();
    } catch (err) { setState(song, 'error', err.message); }
  });
})();
