/* Videoteca service worker.
   Sirve el vídeo "dentro de la app": la etiqueta <video> pide ./__stream/<ruta>,
   y aquí se reenvía a WebDAV con la contraseña de aplicación y la cabecera Range. */
const PREFIX = new URL('./__stream/', self.registration.scope).pathname;
const SHELL = 'videoteca-shell-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== SHELL) await caches.delete(k);
  await self.clients.claim();
})()));

function idbGet(key) {
  return new Promise(res => {
    const r = indexedDB.open('videoteca', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onerror = () => res(null);
    r.onsuccess = () => {
      try {
        const g = r.result.transaction('kv', 'readonly').objectStore('kv').get(key);
        g.onsuccess = () => res(g.result || null); g.onerror = () => res(null);
      } catch { res(null); }
    };
  });
}
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const encPath = p => p.split('/').map(encodeURIComponent).join('/');
const TYPES = { mp4: 'video/mp4', m4v: 'video/mp4', mkv: 'video/x-matroska', webm: 'video/webm', mov: 'video/quicktime', ogv: 'video/ogg', avi: 'video/x-msvideo', ts: 'video/mp2t' };

async function stream(req, url) {
  const cfg = await idbGet('cfg');
  if (!cfg) return new Response('Sin configuración', { status: 401 });
  const rel = decodeURIComponent(url.pathname.slice(PREFIX.length));
  const size = +url.searchParams.get('s') || 0;
  const target = cfg.server.replace(/\/+$/, '') + '/remote.php/dav/files/' + encodeURIComponent(cfg.user) + encPath(rel.startsWith('/') ? rel : '/' + rel);
  const headers = { Authorization: 'Basic ' + b64(cfg.user + ':' + cfg.pass) };
  const range = req.headers.get('range');
  if (range) headers.Range = range;
  let r;
  try { r = await fetch(target, { headers, mode: 'cors', credentials: 'omit', cache: 'no-store' }); }
  catch { return new Response('Sin conexión con la nube', { status: 502 }); }
  if (!r.ok) return new Response('', { status: r.status });
  const h = new Headers();
  const e = (rel.match(/\.([^.\/]+)$/) || [])[1]?.toLowerCase();
  h.set('Content-Type', TYPES[e] || r.headers.get('content-type') || 'application/octet-stream');
  h.set('Accept-Ranges', 'bytes');
  h.set('Cache-Control', 'no-store');
  const len = r.headers.get('content-length');
  if (len) h.set('Content-Length', len);
  if (r.status === 206) {
    // WebAppPassword solo expone ETag y DAV, así que Content-Range suele llegar vacío: lo reconstruimos.
    let cr = r.headers.get('content-range');
    if (!cr) {
      const m = /bytes=(\d+)-(\d*)/.exec(range || '');
      const start = m ? +m[1] : 0;
      const end = len ? start + +len - 1 : (m && m[2] ? +m[2] : size - 1);
      cr = `bytes ${start}-${end}/${size || '*'}`;
    }
    h.set('Content-Range', cr);
  }
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin === self.location.origin && url.pathname.startsWith(PREFIX)) {
    e.respondWith(stream(e.request, url));
    return;
  }
  // La propia app: red primero (para recibir siempre la última versión), caché si no hay conexión.
  if (url.origin === self.location.origin && e.request.method === 'GET' && e.request.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const r = await fetch(e.request);
        const c = await caches.open(SHELL); c.put(e.request, r.clone());
        return r;
      } catch {
        return (await caches.match(e.request)) || Response.error();
      }
    })());
  }
});
