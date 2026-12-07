// 업무도우미 서비스 워커 · © 2026 Kang SeongHo
// 앱 파일을 저장해 두어 인터넷이 끊겨도 열리게 한다. 서비스 워커 자체가 바뀌면 '새 버전' 안내를 띄운다.
// 버전을 올릴 때 version.js와 함께 CACHE 이름을 바꾼다.
const CACHE = 'udesk-0.6.10';
// 라이브러리(lib/)와 글꼴 CDN은 파일이 바뀌지 않으므로 판이 바뀌어도 지우지 않는 따로 된 저장소에 둔다.
// (v0.6.8까지는 판을 올릴 때마다 지워져서, 새 판 첫 화면이 큰 라이브러리 1~3MB를 다시 받느라 하얗게 오래 멈췄다. 2026-12-07)
const KEEP = 'udesklib-1';
const FILES = [
  './', 'index.html', 'common.css', 'common.js', 'quickcheck.js', 'version.js', 'manifest.webmanifest', 'icon.svg',
  'tools/seat.html', 'tools/check.html', 'tools/docs.html', 'tools/image.html', 'tools/exam.html', 'tools/qr.html', 'tools/pseudo.html'
];
const WAIT_MS = 1500; // 앱 파일을 인터넷에서 기다리는 시간. 넘으면 저장해 둔 것을 먼저 보여 준다.

// 새 판은 창을 다 닫을 때까지 기다리지 않고 바로 넘겨받는다(엣지는 창을 닫아도 뒤에서 켜져 있어 옛 화면이 오래 남았음, 2026-12-03).
// 열려 있는 화면은 저절로 새로고침하지 않는다. 홈이 '새 판' 안내만 띄운다.
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    const keep = await caches.open(KEEP);
    for (const k of keys.filter(k => k.startsWith('udesk-') && k !== CACHE)) {
      // 옛 판 저장소에 있던 라이브러리·글꼴은 지우기 전에 옮겨 둔다(다시 받지 않게).
      const old = await caches.open(k);
      for (const req of await old.keys()) {
        if (isKeep(new URL(req.url)) && !(await keep.match(req))) { const res = await old.match(req); if (res) await keep.put(req, res); }
      }
      await caches.delete(k);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

function isKeep(url) {
  if (url.origin === location.origin) return url.pathname.includes('/lib/');
  // 글꼴·라이브러리 CDN만. 유콜 같은 다른 요청은 건드리지 않는다.
  return /^(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)$/.test(url.hostname);
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (isKeep(url)) {
    // 라이브러리·글꼴: 저장해 둔 것을 바로 쓴다. 없을 때만 받는다.
    e.respondWith(caches.open(KEEP).then(async c => {
      const hit = await c.match(e.request, { ignoreSearch: url.origin === location.origin });
      if (hit) return hit;
      // 받기에 실패하면(느린 학교 망 등) 주소로 한 번 더 받고, 그래도 안 되면 옛 판 저장소에 남은 것이라도 쓴다.
      let res;
      try { res = await fetch(e.request); } catch (err) {
        try { res = await fetch(url.href, { cache: 'reload' }); } catch (err2) {
          const any = await caches.match(e.request, { ignoreSearch: true });
          if (any) return any;
          throw err2;
        }
      }
      if (res.ok || res.type === 'opaque') c.put(e.request, res.clone());
      return res;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // 앱 파일은 인터넷에서 새로 받되, WAIT_MS 안에 안 오면 저장해 둔 것을 먼저 보여 준다(학교 망·GitHub가 잠깐 느릴 때 오래 기다리지 않게).
  // 늦게라도 받으면 저장해 두어 다음에 열 때 새 판이 나온다.
  // no-cache: 브라우저 HTTP 캐시(GitHub Pages 10분)에 남은 옛 판을 쓰지 않고 서버에 바뀌었는지 묻는다.
  const net = fetch(new Request(e.request, { cache: 'no-cache' })).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  });
  e.waitUntil(net.catch(() => {})); // 화면을 저장본으로 먼저 보여 줘도 늦게 오는 새 판은 끝까지 받아 저장한다
  e.respondWith(new Promise(resolve => {
    let done = false;
    const useCache = () => caches.match(e.request, { ignoreSearch: true }).then(hit => { if (hit && !done) { done = true; resolve(hit); } return hit; });
    const timer = setTimeout(useCache, WAIT_MS);
    net.then(res => { clearTimeout(timer); if (!done) { done = true; resolve(res); } })
       .catch(() => { clearTimeout(timer); useCache().then(hit => { if (!done) { done = true; resolve(hit || Response.error()); } }); });
  }));
});
