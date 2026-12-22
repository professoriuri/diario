/* Service worker do diario.iuri.mat (v64). Abre sem internet.
   index.html: serve o que está guardado na hora e atualiza em segundo plano (a nova versão aparece na abertura seguinte).
   Só mexe em arquivos do próprio site; as chamadas ao Apps Script (outro endereço, método POST) passam direto. */
const CACHE = 'diario-v64';
const ARQ = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('diario-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  const nav = r.mode === 'navigate';
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(nav ? 'index.html' : r, { ignoreSearch: true });
    const rede = fetch(r, { cache: 'no-cache' }).then(res => { if (res && res.ok) c.put(nav ? 'index.html' : r, res.clone()); return res }).catch(() => null);
    if (hit) { e.waitUntil(rede); return hit }
    return (await rede) || (nav ? (await c.match('index.html')) : Response.error());
  })());
});
