/* Service worker do EQ Planner.
   Páginas: rede primeiro (sempre a versão mais nova quando há internet), cópia guardada quando offline.
   Arquivos do site com ?v=: guardados na primeira vez (cada publicação muda o ?v=, então nunca fica velho).
   Supabase, IA e APIs: nunca passam pelo cache. */
const VER = '20261211b';
const CACHE = 'eqp-' + VER;
const CORE = ['./', './index.html', './privacidade.html', './manifest.webmanifest', './favicon.png', './apple-touch-icon.png',
  './icons/icon-192.png', './icons/icon-512.png', './claudinei.webp', './cientista-720.webp'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE).catch(() => {});
    try { // guarda também os scripts e o CSS que a página atual usa (com o ?v= desta versão)
      const html = await (await fetch('./index.html', { cache: 'no-store' })).text();
      const urls = [...html.matchAll(/(?:src|href)="([^"]+\?v=[^"]+)"/g)].map(m => './' + m[1]);
      await c.addAll(urls);
    } catch (err) {}
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('eqp-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (/supabase\.co$|groq\.com$/.test(u.hostname)) return;              // dados e IA: sempre ao vivo
  if (r.mode === 'navigate') {                                           // páginas: rede primeiro
    e.respondWith((async () => {
      try { const n = await fetch(r); const c = await caches.open(CACHE); c.put(u.pathname.endsWith('/') ? './index.html' : r, n.clone()); return n; }
      catch (err) { return (await caches.match(r, { ignoreSearch: true })) || (await caches.match('./index.html')) || Response.error(); }
    })());
    return;
  }
  const same = u.origin === self.location.origin;
  const lib = /cdn\.jsdelivr\.net$|fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!same && !lib) return;
  e.respondWith((async () => {                                           // arquivos: cache primeiro, rede para completar
    const hit = await caches.match(r);
    if (hit) return hit;
    try { const n = await fetch(r); if (n.ok || n.type === 'opaque') (await caches.open(CACHE)).put(r, n.clone()); return n; }
    catch (err) { return hit || Response.error(); }
  })());
});
