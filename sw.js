// 観たログ Service Worker
// 電波がないときでもアプリを開けるように、アプリ本体を端末に控えておく。
// ・アプリ本体（index.html）：ネットにつながるときは毎回最新を読み込み、つながらない・遅いときだけ控えを使う
// ・Firebaseの部品・フォント：バージョン付きで中身が変わらないので、控えを優先して使う
// ・TMDBの作品データ、Firebaseとの通信（記録の同期・ログイン）：ここでは一切扱わない
const CACHE = 'mitalog-v1';
const SHELL = ['./', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
const TIMEOUT = 4000; // これ以上ネットの返事が遅ければ控えを使う（ミリ秒）

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// ネット優先：成功したら控えを新しくする。失敗・時間切れなら控えを返す
async function networkFirst(req, key) {
  // 電波がないと分かっているときは、ネットに行かずに控えを使う
  if (self.navigator && self.navigator.onLine === false) { const hit = await caches.match(key, { ignoreSearch: true }); if (hit) return hit; }
  const cache = await caches.open(CACHE);
  const net = fetch(req).then(res => {
    if (res.ok) cache.put(key, res.clone());
    return res;
  });
  net.catch(() => {});
  const timer = new Promise(r => setTimeout(r, TIMEOUT));
  try {
    const res = await Promise.race([net, timer]);
    if (res) return res;
  } catch (_) { /* オフライン */ }
  const hit = await cache.match(key, { ignoreSearch: true });
  if (hit) return hit;
  return net; // 控えもなければ、ネットの結果を待つ
}

// 控え優先：なければネットから取って控える
async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === location.origin) {
    if (req.mode === 'navigate') { e.respondWith(networkFirst(req, './')); return; }
    if (url.pathname.endsWith('/sw.js')) return;
    e.respondWith(networkFirst(req, req));
    return;
  }
  if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) { e.respondWith(cacheFirst(req)); return; }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { e.respondWith(cacheFirst(req)); return; }
  // それ以外（TMDB、Firebaseとの通信、ポスター画像など）は手を出さない
});
