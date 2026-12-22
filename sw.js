// 설치형 웹앱용 서비스워커
// - 화면 파일·장소 자료(/data/): 항상 새로 받고, 받은 것은 저장해 둔다. 인터넷이 끊기면 저장해 둔 것을 보여 준다(12/22, 데이터 없는 여행자용)
// - 지도 프로그램(MapLibre, jsDelivr): 버전이 고정된 파일이라 저장해 둔 것을 먼저 쓴다
// - 장소 자료 저장은 최근 400개 파일까지만(오래된 것부터 지움)
const CACHE = "knm-v3";
const DATA = "knm-data-v1";
const DATA_MAX = 400;
self.addEventListener("install", () => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== DATA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
async function trim() {
  const c = await caches.open(DATA);
  const ks = await c.keys();
  for (let i = 0; i < ks.length - DATA_MAX; i++) await c.delete(ks[i]);
}
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.hostname === "cdn.jsdelivr.net" && u.pathname.includes("/maplibre-gl@")) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return r;
    })));
    return;
  }
  if (u.origin !== location.origin) return;
  const isData = u.pathname.includes("/data/");
  // 자료는 ?v= 같은 꼬리 없이 같은 주소로 저장
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) {
      const copy = r.clone();
      caches.open(isData ? DATA : CACHE).then((c) => c.put(e.request, copy)).then(() => (isData ? trim() : null)).catch(() => {});
    }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: isData })));
});
