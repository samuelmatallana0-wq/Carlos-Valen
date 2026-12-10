/* ============================================================
   admin.js — Panel de administración (estático)
   Lee los datos del Apps Script con la clave y exporta a Excel
   con SheetJS directamente en el navegador.
   ============================================================ */
(() => {
  'use strict';
  const C = window.CONFIG || (typeof CONFIG !== 'undefined' ? CONFIG : {});
  const $ = id => document.getElementById(id);
  const KEY_STORE = 'boda_admin_key';
  const state = { key: '', invitados: [], canciones: [], timer: null };

  /* ---------- Textos desde config.js ---------- */
  document.querySelectorAll('[data-cfg]').forEach(n => { if (C[n.dataset.cfg]) n.textContent = C[n.dataset.cfg]; });
  if (C.SHEET_URL) { $('sheetLink').href = C.SHEET_URL; $('sheetLink').hidden = false; }

  /* ---------- Utilidades ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '');
  const fmtDate = s => {
    const d = new Date(s);
    return isNaN(d) ? String(s || '') : d.toLocaleString('es', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  const toast = (msg, err = false) => {
    const t = $('toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : '');
    clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = 'toast'), 3000);
  };

  class AuthError extends Error {}

  /* ---------- Comunicación con Apps Script ---------- */
  async function getData(key) {
    if (!C.APPS_SCRIPT_URL || /PEGA_AQUI/.test(C.APPS_SCRIPT_URL)) throw new Error('Falta configurar APPS_SCRIPT_URL en config.js.');
    const url = `${C.APPS_SCRIPT_URL}?action=datos&key=${encodeURIComponent(key)}&t=${Date.now()}`;
    const res = await fetch(url, { redirect: 'follow', cache: 'no-store' });
    const json = await res.json().catch(() => null);
    if (!json) throw new Error('Respuesta inválida del Apps Script. Revisa que esté implementado como "Cualquier persona".');
    if (!json.ok) throw (json.code === 'auth' ? new AuthError(json.error) : new Error(json.error || 'Error al leer los datos.'));
    return json;
  }
  async function postAdmin(payload) {
    const res = await fetch(C.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // sin preflight CORS
      body: JSON.stringify({ ...payload, key: state.key }),
      redirect: 'follow',
    });
    const json = await res.json().catch(() => null);
    if (!json || !json.ok) throw new Error(json?.error || 'No se pudo completar la acción.');
    return json;
  }

  /* ---------- Login ---------- */
  const showApp = on => {
    $('loginView').hidden = on; $('appView').hidden = !on;
    document.body.className = on ? 'app' : 'login-page';
  };
  async function login(key, silent = false) {
    const btn = $('loginBtn');
    btn.disabled = true; btn.textContent = 'Verificando…'; $('loginError').hidden = true;
    try {
      const data = await getData(key);
      state.key = key;
      sessionStorage.setItem(KEY_STORE, key); // solo dura mientras la pestaña esté abierta
      showApp(true); apply(data);
      clearInterval(state.timer);
      state.timer = setInterval(() => { if (!document.hidden) refresh(true); }, 30000); // casi en tiempo real
    } catch (e) {
      sessionStorage.removeItem(KEY_STORE);
      if (!silent) { $('loginError').textContent = e.message; $('loginError').hidden = false; }
    } finally { btn.disabled = false; btn.textContent = 'Ingresar'; }
  }
  $('loginForm').addEventListener('submit', ev => { ev.preventDefault(); login($('adminKey').value.trim()); });
  $('logout').addEventListener('click', () => {
    sessionStorage.removeItem(KEY_STORE); clearInterval(state.timer);
    state.key = ''; state.invitados = []; state.canciones = []; $('adminKey').value = '';
    showApp(false);
  });
  if (C.ADMIN_KEY) $('adminKey').value = C.ADMIN_KEY;
  const saved = sessionStorage.getItem(KEY_STORE);
  if (saved) login(saved, true);

  /* ---------- Datos ---------- */
  function apply(d) {
    state.invitados = d.invitados || [];
    state.canciones = d.canciones || [];
    const s = d.stats || {};
    $('stConfirmados').textContent = s.confirmados ?? 0;
    $('stDeclinados').textContent = s.declinados ?? 0;
    $('stPersonas').textContent = s.personas ?? 0;
    $('stCanciones').textContent = s.canciones ?? 0;
    $('sync').textContent = 'Actualizado ' + new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
    renderRsvp(); renderSongs();
  }
  async function refresh(quiet = false) {
    $('sync').textContent = 'Sincronizando…';
    try { apply(await getData(state.key)); if (!quiet) toast('Datos actualizados'); }
    catch (e) {
      if (e instanceof AuthError) { toast('La clave ya no es válida', true); $('logout').click(); return; }
      $('sync').textContent = 'Sin conexión'; if (!quiet) toast(e.message, true);
    }
  }
  $('refresh').addEventListener('click', () => refresh());

  /* ---------- Tabla RSVP ---------- */
  const filteredRsvp = () => {
    const q = norm($('qRsvp').value), f = $('fEstado').value;
    return state.invitados.filter(r =>
      (f === 'todos' || r.asistencia === f) &&
      (!q || norm(`${r.nombre} ${r.alergias} ${r.mensaje}`).includes(q)));
  };
  const TRASH = '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';

  function renderRsvp() {
    const rows = filteredRsvp();
    const personas = rows.reduce((a, r) => a + (r.asistencia === 'si' ? +r.acompanantes || 0 : 0), 0);
    $('countRsvp').textContent = `${rows.length} registro(s) · ${personas} persona(s) que asisten en esta vista`;
    $('tbRsvp').innerHTML = rows.length ? rows.map(r => {
      const si = r.asistencia === 'si';
      return `<tr>
        <td data-label="Fecha" class="nowrap">${esc(fmtDate(r.fecha))}</td>
        <td data-label="Nombre"><strong>${esc(r.nombre)}</strong></td>
        <td data-label="Estado"><span class="badge ${si ? 'badge--yes' : 'badge--no'}">${si ? 'Asiste' : 'No asiste'}</span></td>
        <td data-label="Personas" class="num">${si ? esc(r.acompanantes) : '–'}</td>
        <td data-label="Alergias">${esc(r.alergias) || '<span class="muted">—</span>'}</td>
        <td data-label="Mensaje" class="msg">${esc(r.mensaje) || '<span class="muted">—</span>'}</td>
        <td class="act"><button class="icon-btn danger" data-del="rsvp" data-id="${esc(r.id)}" title="Eliminar" aria-label="Eliminar ${esc(r.nombre)}">${TRASH}</button></td>
      </tr>`;
    }).join('') : `<tr class="empty"><td colspan="7">Aún no hay registros${$('qRsvp').value || $('fEstado').value !== 'todos' ? ' con ese filtro' : ''}.</td></tr>`;
  }

  /* ---------- Tabla Canciones ---------- */
  const songKey = s => norm(s.cancion) + '|' + norm(s.artista);
  function renderSongs() {
    const q = norm($('qSongs').value);
    const counts = {};
    state.canciones.forEach(s => (counts[songKey(s)] = (counts[songKey(s)] || 0) + 1));
    const dups = Object.values(counts).reduce((a, n) => a + Math.max(0, n - 1), 0);
    const rows = state.canciones.filter(s => !q || norm(`${s.cancion} ${s.artista} ${s.sugerida_por}`).includes(q));
    $('countSongs').textContent = `${rows.length} canción(es)` + (dups ? ` · ${dups} repetida(s)` : '');
    $('dedupe').disabled = !dups;
    $('tbSongs').innerHTML = rows.length ? rows.map(s => {
      const rep = counts[songKey(s)] > 1;
      return `<tr class="${rep ? 'dup' : ''}">
        <td data-label="Fecha" class="nowrap">${esc(fmtDate(s.fecha))}</td>
        <td data-label="Canción"><strong>${esc(s.cancion)}</strong>${rep ? ' <span class="badge badge--dup">Repetida</span>' : ''}</td>
        <td data-label="Artista">${esc(s.artista)}</td>
        <td data-label="Sugerida por">${esc(s.sugerida_por) || '<span class="muted">Anónimo</span>'}</td>
        <td class="act"><button class="icon-btn danger" data-del="musica" data-id="${esc(s.id)}" title="Eliminar" aria-label="Eliminar ${esc(s.cancion)}">${TRASH}</button></td>
      </tr>`;
    }).join('') : `<tr class="empty"><td colspan="5">Aún no hay canciones sugeridas.</td></tr>`;
  }

  /* ---------- Eventos ---------- */
  $('qRsvp').addEventListener('input', renderRsvp);
  $('fEstado').addEventListener('change', renderRsvp);
  $('qSongs').addEventListener('input', renderSongs);
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(x => { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', x === t); });
    document.querySelectorAll('.panel').forEach(p => (p.hidden = p.id !== t.dataset.tab));
  }));

  document.addEventListener('click', async ev => {
    const b = ev.target.closest('button[data-del]');
    if (!b) return;
    const isRsvp = b.dataset.del === 'rsvp';
    const item = (isRsvp ? state.invitados : state.canciones).find(x => String(x.id) === b.dataset.id);
    const name = item ? (isRsvp ? item.nombre : item.cancion) : '';
    if (!confirm(`¿Eliminar "${name}"? También se borrará de la hoja de Google y no se puede deshacer.`)) return;
    b.disabled = true;
    try { await postAdmin({ action: 'eliminar', tipo: b.dataset.del, id: b.dataset.id }); toast('Eliminado'); refresh(true); }
    catch (e) { toast(e.message, true); b.disabled = false; }
  });

  $('dedupe').addEventListener('click', async () => {
    if (!confirm('Se eliminarán de la hoja las canciones repetidas (misma canción y artista), conservando la primera sugerencia. ¿Continuar?')) return;
    $('dedupe').disabled = true;
    try { const r = await postAdmin({ action: 'deduplicar' }); toast(`${r.borrados} repetida(s) eliminada(s)`); refresh(true); }
    catch (e) { toast(e.message, true); $('dedupe').disabled = false; }
  });

  /* ---------- Exportar a Excel (.xlsx) con SheetJS ---------- */
  const stamp = () => new Date().toISOString().slice(0, 10);
  const asDate = s => { const d = new Date(s); return isNaN(d) ? s : d; };
  function exportXlsx(rows, headers, widths, sheet, file) {
    if (!window.XLSX) { toast('No se pudo cargar la librería de Excel. Revisa tu conexión.', true); return; }
    if (!rows.length) { toast('No hay datos para exportar', true); return; }
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows], { cellDates: true, dateNF: 'dd/mm/yyyy hh:mm' });
    ws['!cols'] = widths.map(w => ({ wch: w }));
    ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: rows.length, c: headers.length - 1 } }) };
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheet);
    XLSX.writeFile(wb, `${file}-${stamp()}.xlsx`, { compression: true });
  }

  $('xlsxRsvp').addEventListener('click', () => {
    const f = $('fEstado').value;
    const rows = filteredRsvp().slice().reverse().map(r => [
      asDate(r.fecha), r.nombre, r.asistencia === 'si' ? 'Asiste' : 'No asiste',
      r.asistencia === 'si' ? +r.acompanantes || 0 : 0, r.alergias || '', r.mensaje || '',
    ]);
    if (rows.length) rows.push([], ['', 'TOTAL PERSONAS', '', rows.reduce((a, r) => a + (+r[3] || 0), 0), '', '']);
    exportXlsx(rows, ['Fecha de registro', 'Nombre', 'Estado', 'Personas', 'Alergias / Notas', 'Mensaje'],
      [18, 32, 12, 10, 34, 60], 'Asistencia',
      'asistencia-' + (f === 'si' ? 'confirmados' : f === 'no' ? 'no-asisten' : 'todos'));
  });

  $('xlsxSongs').addEventListener('click', () => {
    const rows = state.canciones.slice().reverse().map(s => [asDate(s.fecha), s.cancion, s.artista, s.sugerida_por || '']);
    exportXlsx(rows, ['Fecha', 'Canción', 'Artista', 'Sugerida por'], [18, 40, 32, 26], 'Playlist', 'playlist-dj');
  });
})();
