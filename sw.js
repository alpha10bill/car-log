// 차계부 서비스 워커
// - 같은 출처 파일: 네트워크 우선(최신 반영) + 오프라인이면 캐시
// - Pretendard 폰트(cdn.jsdelivr.net): 캐시 우선(오프라인에서도 같은 서체)
// - GitHub API 등 그 밖의 요청은 건드리지 않는다
const VERSION = 'carlog-v1.1.0';
const FONTS = 'carlog-fonts-v1';
const FONT_CSS = 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })));
    try { const f = await caches.open(FONTS); if (!(await f.match(FONT_CSS))) await f.add(new Request(FONT_CSS, { mode: 'cors' })); } catch (err) { /* 폰트는 없어도 동작 */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const timeout = (p, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('timeout')), ms); p.then(v => { clearTimeout(t); res(v); }, er => { clearTimeout(t); rej(er); }); });

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET') return;

  if (url.origin === 'https://cdn.jsdelivr.net' && url.pathname.startsWith('/gh/orioncactus/pretendard@')) {
    e.respondWith((async () => {
      const c = await caches.open(FONTS);
      const hit = await c.match(req, { ignoreVary: true });
      if (hit) return hit;
      try { const res = await fetch(req); if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }
      catch (err) { return Response.error(); }
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    try {
      const res = await timeout(fetch(req, { cache: 'no-cache' }), req.mode === 'navigate' ? 4000 : 8000);
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || (await cache.match('./'));
      return Response.error();
    }
  })());
});
