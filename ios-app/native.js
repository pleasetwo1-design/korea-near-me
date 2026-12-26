// 아이폰 앱에서만 들어가는 연결부. 웹·안드로이드에는 들어가지 않는다(build_www.py 가 끼워 넣음).
(() => {
  const cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform()) return;
  const { Geolocation, Share, AppShortcuts } = cap.Plugins;

  // 1) 장소 자료: 인터넷이 되면 최신 자료, 안 되면 앱에 담아 둔 자료(유심 없이도 목록이 나온다)
  const SITE = "https://near.gotganlink.com/";
  const localFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    if (typeof input !== "string" || !input.startsWith("data/")) return localFetch(input, init);
    if (!navigator.onLine) return localFetch(input);
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 4000);
    return localFetch(SITE + input, { cache: "no-cache", signal: ac.signal })
      .then((r) => (r.ok ? r : localFetch(input)), () => localFetch(input))
      .finally(() => clearTimeout(timer));
  };

  // 2) 위치: 아이폰 기본 위치 기능(권한 창은 한 번만)
  Object.defineProperty(navigator, "geolocation", { configurable: true, value: {
    getCurrentPosition(ok, fail, opts) {
      Geolocation.getCurrentPosition(opts || {}).then(ok, (e) => {
        const denied = /denied|permission/i.test((e && e.message) || "");
        if (fail) fail({ code: denied ? 1 : 2, message: e && e.message });
      });
    },
  } });

  // 3) 공유: 아이폰 공유 창
  window.knmShare = (text) => Share.share({ text }).catch(() => {});

  // 4) 홈 화면에서 아이콘을 길게 누르면 화장실·약국·긴급(SOS)으로 바로 가기
  const go = (id) => {
    const el = id === "sos" ? document.getElementById("sosBtn") : document.querySelector(`.chip[data-cat="${id}"]`);
    if (el) el.click(); else setTimeout(() => go(id), 300);
  };
  AppShortcuts.addListener("click", (e) => go(e.shortcutId));
})();
