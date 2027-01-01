// Korea Near Me - 지도 화면
// 한 번에 한 종류만. 지도에 보이는 곳을 모두 표시하고, 겹치면 개수 묶음(예: 5)으로 보여 준다.
(function () {
  "use strict";

  // 숙소 예약 제휴. 아고다 제휴는 CJ를 거쳐 가입한다(12/20 확인). CJ에서 받은 딥링크 앞부분
  // (예: https://www.anrdoezrs.net/click-<PID>-<AID>?url=)을 agodaCj에 넣으면 숙소 화면에 예약 버튼이 나온다.
  // 비어 있으면 버튼 숨김.
  const AFF = { agodaCj: "" };

  const CATS = [
    // 순서: 급할 때 찾는 것부터(12/22 사장님). 첫 번째가 처음 열 때 골라져 있는 분류
    // 근거: 외국인 관광객 조사·소비 자료·비슷한 앱(12/23 사장님 '근거를 가지고 나열'). events부터는 수치가 없는 우리 판단
    { id: "toilet", icon: "🚻", hex: "#0e9aa7" },
    { id: "pharmacy", icon: "💊", hex: "#12a150" },
    { id: "medical", icon: "🏥", hex: "#e5484d" },
    { id: "wifi", icon: "📶", hex: "#0f6fff" },
    { id: "food", icon: "🍽️", hex: "#f08c00" },
    { id: "atm", icon: "🏧", hex: "#5f6b7a" },
    { id: "stay", icon: "🏠", hex: "#8e4ec6" },
    { id: "events", icon: "🎉", hex: "#d6409f" },
    { id: "museum", icon: "🏛️", hex: "#7048e8" },
    { id: "police", icon: "👮", hex: "#1d3b8b" },
    { id: "embassy", icon: "🏳️", hex: "#b7791f" },
    { id: "park", icon: "🌳", hex: "#2f9e44" },
  ];
  // 화면에 보이는 단추(12/27 사장님: 줄이고 순서 바꾸기). 둘을 묶은 단추는 안에서 고른다. 자료 분류(CATS)는 그대로
  const GROUPS = [
    { id: "toilet", m: ["toilet"] },
    { id: "pharmacy", m: ["pharmacy"] },
    { id: "medical", m: ["medical"] },
    { id: "wifi", m: ["wifi"] },
    { id: "atm", m: ["atm"] },
    { id: "stay", m: ["stay"] },
    { id: "see", icon: "🎭", m: ["events", "museum"] },
    { id: "safety", icon: "👮", m: ["police", "embassy"] },
    { id: "park", m: ["park"] },
    { id: "food", m: ["food"] },
  ];
  const FIRST = 4; // 첫 줄에 나오는 단추 수
  const DEPT_ORDER = ["en", "ja", "zh-CN", "zh-TW", "fr", "es", "pt", "de", "ru"];
  const SEOUL = [37.5665, 126.978];
  const MIN_ZOOM = 7;     // 모든 분류 공통: 이보다 멀리 보면 "확대하세요" 안내
  const MAX_TILES = 400;  // 화면 안 구역이 이보다 많으면(아주 넓게 볼 때) 지역별 개수 요약만 보여 줌
  const PAGE = 50;        // 목록에 한 번에 보여 줄 개수

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } },
  };

  // ---------- 언어 ----------
  function pickLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (q && I18N[q]) return q;
    const saved = store.get("knm-lang");
    if (saved && I18N[saved]) return saved;
    const navs = navigator.languages || [navigator.language || "en"];
    for (const raw of navs) {
      const l = String(raw).toLowerCase();
      if (l.startsWith("zh")) return /tw|hk|mo|hant/.test(l) ? "zh-TW" : "zh-CN";
      const s = l.slice(0, 2);
      if (I18N[s]) return s;
    }
    return "en";
  }
  let lang = pickLang();
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  // 진료과목: 원본 표기가 제각각이라 괄호·"추가"·점 등을 지우고 찾는다
  const DEPT_ALIAS = { "정신과": "정신건강의학과", "소아과": "소아청소년과", "마취과": "마취통증의학과", "방사선과": "영상의학과", "진단방사선과": "영상의학과", "일반외과": "외과", "산업의학과": "작업환경의학과", "임상병리과": "진단검사의학과", "통증의학과": "마취통증의학과" };
  const normDept = (ko) => {
    let k = String(ko).replace(/&#8228;/g, "").replace(/\([^)]*\)?/g, "").replace(/[()]/g, "").replace(/추가|외\d+과|등.*$/g, "")
      .replace(/[\s.·．\-]/g, "").replace(/\d+개?과목?/g, "").trim();
    return DEPT_ALIAS[k] || k;
  };
  const dept = (ko) => {
    const k = normDept(ko);
    if (lang === "ko") return k || ko;
    let row = DEPT[k];
    if (!row) {
      const key = Object.keys(DEPT).filter((d) => k.indexOf(d) >= 0).sort((a, b) => b.length - a.length)[0];
      row = key && DEPT[key];
    }
    return row ? row[DEPT_ORDER.indexOf(lang)] || row[0] : ko;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const trLink = (text) => `https://translate.google.com/?sl=ko&tl=${encodeURIComponent(lang === "zh-TW" ? "zh-TW" : lang)}&text=${encodeURIComponent(text)}&op=translate`;

  // ---------- 상태 ----------
  let cat = store.get("knm-cat");
  let stayHome = false; // 숙소에서 가정집 민박까지 볼지
  let meta = null;
  let events = null;
  let me = null;
  const tileCache = {};

  // ---------- 지도 (OpenFreeMap 벡터 지도: 지명을 고른 언어로 표시) ----------
  // 지도는 없어도 되는 부분으로 다룬다(12/23 사장님): 지도 프로그램이나 지도 그림을 못 받아도 SOS·목록·검색은 그대로 된다.
  // mapState: wait(기다리는 중) → ok(지도 준비됨) / fail(못 받음, 늦게라도 오면 ok)
  const MAP_JS = "https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js";
  const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
  const MAP_CREDIT = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">&copy; OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
  let mapState = "wait";
  // 지도 프로그램이 오기 전이나 못 왔을 때 대신 쓰는 것: 가운데 위치만 기억한다
  function blankMap(lat, lng) {
    const go = (o) => { [lng, lat] = Array.isArray(o) ? o : o.center; };
    return {
      blank: true, getCenter: () => ({ lat, lng }), getZoom: () => 14, panTo: go, jumpTo: go, easeTo: go,
      getBounds: () => ({ getSouth: () => lat - 0.015, getNorth: () => lat + 0.015, getWest: () => lng - 0.02, getEast: () => lng + 0.02 }),
      getSource: () => undefined, getLayer: () => undefined, isStyleLoaded: () => false,
    };
  }
  let map = blankMap(SEOUL[0], SEOUL[1]);
  function startMap() {
    if (!map.blank) return;
    let m;
    try {
      const c = map.getCenter();
      m = new maplibregl.Map({
        container: "map", style: MAP_STYLE,
        center: [c.lng, c.lat], zoom: 14, maxZoom: 18.5, attributionControl: false,
      });
    } catch (e) { mapFail(); return; } // 지도를 못 그리는 기기(WebGL 없음)
    map = m;
    // 출처는 오른쪽 위 작은 ⓘ 버튼으로 접어 둔다(내 위치 버튼과 겹치지 않게).
    // 문구는 여기 적은 것만 넣는다: 지도 서버가 주는 글을 화면에 그대로 넣으면 그 서버가 뚫렸을 때 스크립트가 실행될 수 있음(CVE-2026-85061, 4.7.1)
    const credit = new maplibregl.AttributionControl({ compact: true });
    credit._updateAttributions = function () {
      if (this._innerContainer.innerHTML !== MAP_CREDIT) this._innerContainer.innerHTML = MAP_CREDIT;
      this._container.classList.remove("maplibregl-attrib-empty");
      this._updateCompact();
    };
    m.addControl(credit, "top-right");
    m.once("load", () => setTimeout(() => { const a = document.querySelector(".maplibregl-ctrl-attrib"); if (a) { a.classList.remove("maplibregl-compact-show"); a.removeAttribute("open"); } }, 5000)); // 출처를 5초 보인 뒤 접음(법무 12/27)
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
    m.on("moveend", (e) => {
      if (query) return;
      keepList = !!e.pick && (keepList || !moveTimer); // 장소를 눌러 옮긴 것이면 보던 목록은 그대로
      clearTimeout(moveTimer);
      moveTimer = setTimeout(() => { const k = keepList; moveTimer = 0; keepList = false; refresh(k); }, 150);
    });
    m.on("movestart", (e) => { if (e.originalEvent) before = null; }); // 손으로 움직임
    m.on("error", (e) => { if (mapState !== "ok") mapFail(); else console.warn(e && e.error); });
    m.on("style.load", () => {
      mapState = "ok";
      clearTimeout(waitTimer); clearTimeout(noteTimer);
      drawMapNote(false);
      applyMapLang();
      softMap(m);
      setupLayers();
      drawWalkRings();
      refresh();
      if (picked && detailOpen()) { fitCard(); showPicked(picked); } // 지도보다 먼저 장소를 누른 때
    });
    showMe();
  }
  // 지도를 기다리지 않고 목록부터 보여 준다. 지도가 늦게라도 오면 style.load에서 되돌아온다
  function listOnly() { if (mapState === "wait") { mapState = "fail"; refresh(); } }
  function mapFail() { clearTimeout(noteTimer); listOnly(); drawMapNote(true); }
  let moveTimer = 0, keepList = false, waitTimer = 0, noteTimer = 0, mapNote = false;
  function waitMap() {
    clearTimeout(waitTimer); clearTimeout(noteTimer);
    waitTimer = setTimeout(listOnly, 4000);
    noteTimer = setTimeout(mapFail, 10000);
  }
  function retryMap() {
    drawMapNote(false);
    waitMap();
    if (!map.blank) { map.setStyle(MAP_STYLE); return; }
    if (window.maplibregl) { startMap(); return; }
    const s = document.createElement("script");
    s.src = MAP_JS; s.onload = startMap; s.onerror = mapFail;
    document.head.appendChild(s);
  }
  function drawMapNote(on) {
    mapNote = on;
    document.body.classList.toggle("map-off", on); // 빈 지도는 접고 검색과 목록을 위로
    drawFindBtn();
    if (!on && !searchOpen) closeSearch(); // 지도가 다시 뜨면 숨는 검색 칸의 검색어가 목록을 거르지 않게
    const b = document.getElementById("mapNote");
    b.hidden = !on;
    if (!on) return;
    b.innerHTML = `<p>${esc(t("map_fail"))}</p>${me ? "" : `<p class="sub">${esc(t("map_seoul"))}</p>`}<button class="btn" type="button">${esc(t("map_retry"))}</button>`;
    b.querySelector("button").onclick = retryMap;
  }
  let meMarker = null;
  const OSM_LANG = { "zh-CN": ["zh-Hans", "zh"], "zh-TW": ["zh-Hant", "zh"] };
  function labelExpr() {
    if (lang === "ko") return ["coalesce", ["get", "name:ko"], ["get", "name"]];
    const codes = OSM_LANG[lang] || [lang];
    return ["coalesce", ...codes.map((c) => ["get", "name:" + c]), ["get", "name:en"], ["get", "name_en"], ["get", "name:latin"], ["get", "name"]];
  }
  function applyMapLang() {
    // isStyleLoaded()는 지도 조각이나 핀 자료를 받는 동안 false라서, 그때 언어를 바꾸면 지도 글자가 그대로 남았다(12/26)
    if (mapState !== "ok") return; // 지도가 준비되면 style.load에서 다시 불린다
    for (const l of map.getStyle().layers) {
      // 지명(name)을 쓰는 글자만 바꾼다. 도로 번호 표지판(ref)은 그대로 둔다
      if (l.type === "symbol" && l.layout && l.layout["text-field"] && JSON.stringify(l.layout["text-field"]).indexOf("name") >= 0) {
        try { map.setLayoutProperty(l.id, "text-field", labelExpr()); } catch (e) { /* 무시 */ }
      }
    }
  }
  // 위경도 범위 헬퍼
  function viewBox(pad) {
    const b = map.getBounds();
    const dy = (b.getNorth() - b.getSouth()) * pad, dx = (b.getEast() - b.getWest()) * pad;
    return { s: b.getSouth() - dy, n: b.getNorth() + dy, w: b.getWest() - dx, e: b.getEast() + dx };
  }
  const inBox = (bx, lat, lon) => lat >= bx.s && lat <= bx.n && lon >= bx.w && lon <= bx.e;

  const catById = (id) => CATS.find((c) => c.id === id);
  function availableCats() {
    // 자료 목록이 오기 전에도 단추 자리를 채워 둔다(웰컴 화면을 뺀 뒤 첫 화면이 비어 보이지 않게). 숨긴 맛집만 뺀다
    if (!meta) return CATS.filter((c) => c.id !== "food");
    return CATS.filter((c) => c.id === "events" || meta.layers[c.id]);
  }

  // ---------- 화면 문구 ----------
  function renderText() {
    document.documentElement.lang = lang;
    document.getElementById("tagline").textContent = t("tagline");
    document.getElementById("q").placeholder = t("search_short");
    document.getElementById("q").setAttribute("aria-label", t("search_ph"));
    document.getElementById("locate").textContent = t("near_me");
    document.getElementById("helpBtn").textContent = "💬 " + t("help_btn");
    // 긴 말(러시아어 등)은 단추를 그림만 남기고, 읽어 주는 이름은 그대로 둔다
    const hb = document.getElementById("helpBtn");
    hb.setAttribute("aria-label", t("help_btn"));
    if (hb.scrollWidth > hb.clientWidth) hb.textContent = "💬";
    document.getElementById("sosBtn").textContent = "🚨 SOS";
    if (typeof drawWalkRings === "function" && me) drawWalkRings();
    document.getElementById("gnoteText").textContent = t("gmap_note");
    document.getElementById("gnoteOk").textContent = t("ok");
    document.getElementById("gnote").classList.remove("open");
    document.getElementById("gnote").hidden = store.get("knm-gnote") === "1";
    document.getElementById("source").textContent = t("source");
    if (meta) document.getElementById("updated").textContent = " · " + t("updated") + " " + meta.updated;
    document.getElementById("lang").innerHTML = LANGS.map(([c, n]) => `<option value="${c}"${c === lang ? " selected" : ""}>${n}</option>`).join("");
    if (mapNote) drawMapNote(true);
    drawListToggle();
    renderCats();
  }

  function renderCats() {
    const cats = availableCats();
    if (meta && !cats.find((c) => c.id === cat)) cat = cats[0].id; // 기본: 첫 번째(화장실)
    if (!cat) cat = CATS[0].id;
    drawMenu();
  }

  // ---------- 아이콘(12/27 새 디자인) ----------
  const svg = (body) => `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
  const person = (x, skirt) => `<circle cx="${x}" cy="8" r="5"/>` + (skirt
    ? `<path d="M${x - 4} 15h8l5 16h-5v13h-3.5V31h-1v13H${x - 4}V31h-4z"/>`
    : `<path d="M${x - 7} 15h14v16h-3v13h-3.5V31h-1v13H${x - 4}V31h-3z"/>`);
  const ICO = {
    toilet: svg(`<g fill="#2f7df0">${person(14)}${person(34, true)}</g>`),
    pharmacy: svg('<path fill="#1faa53" d="M18 5h12v13h13v12H30v13H18V30H5V18h13z"/>'),
    medical: svg('<path fill="#dfe6f7" d="M5 44V20h10v-6h18v6h10v24z"/><path fill="#b9c6ea" d="M5 24h10v20H5zM33 24h10v20H33z"/><path fill="#5b8def" d="M19 32h10v12H19z"/><circle cx="24" cy="13" r="10" fill="#fff"/><path fill="#e5383b" d="M21 6h6v4h4v6h-4v4h-6v-4h-4v-6h4z"/>'),
    wifi: svg('<g fill="none" stroke="#2f7df0" stroke-width="5.5" stroke-linecap="round"><path d="M5 19a27 27 0 0 1 38 0"/><path d="M12 27a17 17 0 0 1 24 0"/><path d="M19 34a7 7 0 0 1 10 0"/></g><circle cx="24" cy="41" r="4" fill="#2f7df0"/>'),
    more: svg('<g fill="#4a39b8"><circle cx="9" cy="24" r="5"/><circle cx="24" cy="24" r="5"/><circle cx="39" cy="24" r="5"/></g>'),
    atm: svg('<rect x="4" y="10" width="40" height="28" rx="5" fill="#6c5ce7"/><path fill="#fff" d="M4 17h40v6H4z"/><rect x="9" y="28" width="12" height="5" rx="1.5" fill="#ffd166"/>'),
    stay: svg('<path fill="#8e4ec6" d="M5 10h5v17h33a1 1 0 0 1 1 1v14h-5v-6H10v6H5z"/><circle cx="18" cy="20" r="5" fill="#8e4ec6"/><path fill="#b78be0" d="M26 16h11a7 7 0 0 1 7 7v2H26z"/>'),
    see: svg('<path fill="#7048e8" d="M4 13h40v8a4 4 0 0 0 0 8v8H4v-8a4 4 0 0 0 0-8z"/><path fill="#fff" d="m24 17 2.4 5 5.4.7-4 3.7 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.7 5.4-.7z"/>'),
    events: svg('<path fill="#d6409f" d="m6 43 10-28 18 18z"/><g fill="#ffb703"><circle cx="30" cy="10" r="3.5"/><circle cx="41" cy="22" r="3"/><circle cx="39" cy="8" r="2.5"/></g><path fill="none" stroke="#2f7df0" stroke-width="3" stroke-linecap="round" d="M24 19c2-6 8-3 9-9M30 27c5-4 8 1 13-3"/>'),
    museum: svg('<path fill="#7048e8" d="M24 5 44 16v4H4v-4zM8 23h6v15H8zm13 0h6v15h-6zm13 0h6v15h-6zM4 40h40v5H4z"/>'),
    safety: svg('<path fill="#2b5fc7" d="M24 4 42 10v13c0 11-8 18-18 21C14 41 6 34 6 23V10z"/><path fill="#fff" d="m24 14 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'),
    police: svg('<path fill="#2b5fc7" d="M24 4 42 10v13c0 11-8 18-18 21C14 41 6 34 6 23V10z"/><path fill="#fff" d="m24 14 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'),
    embassy: svg('<path fill="#54627a" d="M9 4h4v40H9z"/><path fill="#e5484d" d="M13 7h27l-6 9 6 9H13z"/>'),
    park: svg('<path fill="#1f9d55" d="M24 4 38 23h-6l10 13H6l10-13h-6z"/><path fill="#8a5a2b" d="M21 36h6v9h-6z"/>'),
    food: svg('<g fill="#f08c00"><path d="M11 4h3v13h3V4h3v13h3V4h3v14c0 4-2 6-5 7v19h-5V25c-3-1-5-3-5-7z"/><path d="M38 4v40h-5V30h-4V14c0-6 4-10 9-10z"/></g>'),
  };
  const catIcon = (id) => ICO[id] || catById(id).icon;
  const PIN_SVG = '<svg class="at" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a8 8 0 0 0-8 8c0 6 8 12 8 12s8-6 8-12a8 8 0 0 0-8-8zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/></svg>';

  const groupIcon = (g) => ICO[g.id] || g.icon || catById(g.m[0]).icon;
  const members = (g) => g.m.filter((id) => availableCats().some((c) => c.id === id));
  const groupOf = (id) => GROUPS.find((g) => g.m.includes(id));
  // 묶음 단추는 안에 하나만 있으면 그 이름을 그대로 쓴다
  const groupName = (g) => { const m = members(g); return t("cat_" + (m.length === 1 ? m[0] : g.m.length === 1 ? g.m[0] : g.id)); };
  // 사용자가 바꾼 순서(이 휴대폰에만 저장). 새로 생긴 단추는 뒤에 붙는다
  function groupList() {
    let saved = [];
    try { saved = JSON.parse(store.get("knm-order") || "[]"); } catch (e) { /* 무시 */ }
    const rank = (g) => { const i = saved.indexOf(g.id); return i < 0 ? 100 + GROUPS.indexOf(g) : i; };
    return GROUPS.filter((g) => members(g).length).sort((a, b) => rank(a) - rank(b));
  }
  function chip(g, on, label, icon, hex, attr) {
    return `<button class="chip" type="button" ${attr} aria-selected="${on}" style="--c:${hex}">
        <span aria-hidden="true">${icon}</span><b>${esc(label)}</b></button>`;
  }
  // 긴 말은 글씨를 줄여 한 줄에, 그래도 안 되면 두 줄
  function fitTiles() {
    for (const b of document.querySelectorAll("#cats .chip b")) {
      b.classList.remove("wrap"); b.style.fontSize = "";
      const room = b.parentNode.clientWidth - 4;
      for (let f = 11; f >= 8 && b.scrollWidth > room; f -= 0.5) b.style.fontSize = f + "px";
      if (b.scrollWidth > room) b.classList.add("wrap");
    }
  }
  window.addEventListener("resize", fitTiles);
  // 바깥 첫 줄에 보이는 분류
  function firstRow(list, cur) {
    const first = list.slice(0, FIRST);
    if (cur && !first.includes(cur)) first[FIRST - 1] = cur;
    return first;
  }
  function drawMenu() {
    const list = groupList(), cur = groupOf(cat), hex = catById(cat).hex;
    // 지금 보는 분류가 첫 줄에 없으면 마지막 자리에 그것을 보여 준다
    const first = firstRow(list, cur);
    const short = (g) => (g.id === "wifi" ? t("chip_wifi") : groupName(g)); // 첫 줄은 좁아서 짧게
    const one = (g) => chip(g, g === cur, short(g), groupIcon(g), hex, `role="tab" data-group="${g.id}"${members(g).length === 1 ? ` data-cat="${members(g)[0]}"` : ""}`);
    const more = chip(null, false, t("more"), ICO.more, hex, 'id="moreBtn" aria-haspopup="dialog"');
    document.getElementById("cats").innerHTML = first.map(one).join("") + more;
    fitTiles();
    const sub = document.getElementById("subcats"), m = cur ? members(cur) : [];
    sub.hidden = m.length < 2;
    sub.innerHTML = m.length < 2 ? "" : m.map((id) => chip(null, id === cat, t("cat_" + id), catIcon(id), catById(id).hex, `data-cat="${id}"`)).join("");
  }
  function setCat(id) {
    if (!id || id === cat) return false;
    closeSearch();
    spec = "";
    if (id === "museum" || cat === "museum") openOnly = false; // 박물관은 시간을 모르는 곳이 많아 0곳으로 보임
    cat = id;
    tap("cat:" + cat);
    store.set("knm-cat", cat);
    const g = groupOf(cat);
    if (g.m.length > 1) store.set("knm-in-" + g.id, cat); // 묶음 안에서 마지막에 고른 것
    drawMenu();
    document.getElementById("sheet").scrollTop = 0;
    refresh();
    return true;
  }
  function pickGroup(id) {
    const g = GROUPS.find((x) => x.id === id), m = members(g);
    if (m.includes(cat)) return;
    const last = store.get("knm-in-" + g.id);
    setCat(m.includes(last) ? last : m[0]);
  }
  // 전체 메뉴 창: 고르기 ↔ 순서 바꾸기
  let menuEdit = false;
  function drawMenuSheet() {
    const list = groupList(), cur = groupOf(cat);
    const head = `<div class="menu-head"><h2>${esc(t(menuEdit ? "menu_order" : "more"))}</h2><button type="button" class="menu-link" id="menuMode">${esc(t(menuEdit ? "menu_done" : "menu_order"))}</button></div>`;
    const body = menuEdit
      ? `<p class="menu-note">${esc(t("menu_note").replace("{n}", FIRST))}</p>` + list.map((g, i) => `<div class="menu-row${i === FIRST - 1 ? " cut" : ""}"><span aria-hidden="true">${groupIcon(g)}</span><span class="name">${esc(groupName(g))}</span>
          <button type="button" data-move="${g.id}" data-d="-1" aria-label="${esc(groupName(g))} ▲"${i ? "" : " disabled"}>▲</button><button type="button" data-move="${g.id}" data-d="1" aria-label="${esc(groupName(g))} ▼"${i < list.length - 1 ? "" : " disabled"}>▼</button></div>`).join("") +
        `<button type="button" class="menu-link" id="menuReset">${esc(t("menu_reset"))}</button>`
      : `<div class="menu-grid">${list.filter((g) => !firstRow(list, cur).includes(g)).map((g) => `<button type="button" data-pick="${g.id}"><span aria-hidden="true">${groupIcon(g)}</span>${esc(groupName(g))}</button>`).join("")}</div>`;
    document.getElementById("menuList").innerHTML = head + body + `<button type="button" class="btn" id="menuClose">${esc(t("close"))}</button>`;
  }
  const closeMenu = () => { document.getElementById("menu").hidden = true; menuEdit = false; };
  document.getElementById("menu").addEventListener("click", (e) => {
    if (e.target.id === "menu" || e.target.closest("#menuClose")) { closeMenu(); return; }
    if (e.target.closest("#menuMode")) { menuEdit = !menuEdit; drawMenuSheet(); return; }
    if (e.target.closest("#menuReset")) { store.set("knm-order", "[]"); drawMenuSheet(); drawMenu(); return; }
    const mv = e.target.closest("[data-move]");
    if (mv) {
      const ids = groupList().map((g) => g.id), i = ids.indexOf(mv.dataset.move), j = i + Number(mv.dataset.d);
      if (j < 0 || j >= ids.length) return;
      [ids[i], ids[j]] = [ids[j], ids[i]];
      store.set("knm-order", JSON.stringify(ids));
      drawMenuSheet();
      drawMenu();
      return;
    }
    const pick = e.target.closest("[data-pick]");
    if (pick) { closeMenu(); pickGroup(pick.dataset.pick); }
  });

  // 버튼별 누른 횟수만 센다(12/20 사장님 승인). 날짜·버튼 이름·횟수만 저장, 사람·기기·위치는 보내지 않음
  function tap(k) {
    try { rpc("knm_tap", { k }).catch(() => {}); } catch (e) { /* 무시 */ }
  }
  function rpc(name, body) {
    return fetch("https://klelhueyneigfkmankcn.supabase.co/rest/v1/rpc/" + name, {
      method: "POST", keepalive: true, credentials: "omit",
      headers: { "Content-Type": "application/json", apikey: "sb_publishable_hhkxVSZ6nx06vwa-WFswoQ_6QlCIQ5w" },
      body: JSON.stringify(body),
    });
  }

  document.getElementById("cats").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    if (b.id === "moreBtn") { menuEdit = false; drawMenuSheet(); document.getElementById("menu").hidden = false; return; }
    pickGroup(b.dataset.group);
  });
  document.getElementById("subcats").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (b) setCat(b.dataset.cat);
  });

  document.getElementById("lang").addEventListener("change", (e) => {
    lang = e.target.value;
    tap("lang:" + lang.toLowerCase());
    store.set("knm-lang", lang);
    renderText();
    applyMapLang();
    refresh();
  });

  // ---------- 데이터 ----------
  // 화면 안에 들어오는 구역 파일을 모두 읽는다. 너무 넓으면 null (지역 요약으로 대신)
  const tileSets = {};
  async function rowsInView(layer) {
    const L_ = meta && meta.layers[layer];
    if (!L_) return [];
    const have = tileSets[layer] || (tileSets[layer] = new Set(L_.tiles));
    const size = meta.tile, b = viewBox(0.02);
    const i0 = Math.floor(b.s / size), i1 = Math.floor(b.n / size);
    const j0 = Math.floor(b.w / size), j1 = Math.floor(b.e / size);
    if ((i1 - i0 + 1) * (j1 - j0 + 1) > MAX_TILES * 8) return null;
    const keys = [];
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = i + "_" + j; if (have.has(k)) keys.push(k); }
    if (keys.length > MAX_TILES) return null;
    const lists = await Promise.all(keys.map((k) => loadTile(layer, k)));
    return [].concat(...lists);
  }
  // 넓게 볼 때 목록용: 지도 가운데 구역부터 r칸까지만 읽음
  async function rowsAround(layer, r) {
    const L_ = meta && meta.layers[layer];
    if (!L_) return [];
    const have = tileSets[layer] || (tileSets[layer] = new Set(L_.tiles));
    const c = map.getCenter(), size = meta.tile;
    const ci = Math.floor(c.lat / size), cj = Math.floor(c.lng / size), keys = [];
    for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) { const k = i + "_" + j; if (have.has(k)) keys.push(k); }
    const lists = await Promise.all(keys.map((k) => loadTile(layer, k)));
    return [].concat(...lists);
  }
  // 지도가 없을 때 목록용: 화면 범위가 없으므로 가까운 구역부터 PAGE곳이 모일 때까지 읽음(약 50km 안)
  async function rowsNear(layer, from) {
    const L_ = meta && meta.layers[layer];
    if (!L_) return [];
    const o = from || origin(), size = meta.tile, ci = Math.floor(o[0] / size), cj = Math.floor(o[1] / size);
    const keys = L_.tiles.map((k) => { const [i, j] = k.split("_"); return [k, Math.max(Math.abs(i - ci), Math.abs(j - cj))]; })
      .filter((k) => k[1] <= 25).sort((a, b) => a[1] - b[1]);
    // '지금 문 연 곳만'이나 민박 단추로 걸러질 곳은 빼고 센다. 구역은 200개까지만
    const use = (r) => !(openOnly && hasHours() && openState(r[6] || {}).o !== true) && !(cat === "stay" && layer === "stay" && ((r[6] || {}).t === "homestay") !== stayHome);
    let rows = [];
    for (let i = 0; i < Math.min(keys.length, 200) && rows.filter(use).length < PAGE;) {
      const ring = keys[i][1], part = [];
      while (i < keys.length && (keys[i][1] === ring || part.length < 9)) part.push(keys[i++][0]);
      const f0 = netFail;
      rows = rows.concat(...await Promise.all(part.map((k) => loadTile(layer, k))));
      if (netFail !== f0) break; // 끊겼으면 바깥 구역을 하나씩 더 기다리지 않는다
    }
    return rows;
  }
  // ---------- 못 받은 자료(12/29 점검 1) ----------
  // 인터넷이 끊겨 못 받은 것은 '0곳'으로 기억하지 않는다. 알리고, 연결되면 다시 받는다. 404는 원래 없는 파일
  let netFail = 0, netSeen = 0, netErr = false, netTimer = 0, netTry = 0;
  // 연결이 멈춰 답이 없으면 20초 뒤 실패로 보고 '연결 안 됨'과 다시 시도 단추를 보여 준다
  const limit = (opt) => (window.AbortSignal && AbortSignal.timeout ? Object.assign({ signal: AbortSignal.timeout(20000) }, opt) : opt);
  const getJson = (url, opt, none) => fetch(url, limit(opt)).then((r) => {
    if (r.ok) return r.json();
    if (r.status === 404) return none;
    throw new Error("HTTP " + r.status);
  });
  function checkNet() {
    netErr = netFail !== netSeen;
    clearTimeout(netTimer);
    if (!netErr) { netTry = 0; return; }
    netTimer = setTimeout(() => { if (!document.hidden) retryNet(); else netTry = 0; }, [3, 6, 12, 30][Math.min(netTry++, 3)] * 1000);
  }
  function retryNet() {
    if (!meta) loadMeta();
    else if (query) refresh();
    else if (netErr) refresh();
  }
  window.addEventListener("online", () => { if (netErr || !meta) retryNet(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && (netErr || metaFailed)) retryNet(); });
  function netRow() {
    const li = document.createElement("li");
    li.className = "empty net";
    li.innerHTML = `<p>📡 ${esc(t("net_fail"))}</p><button class="btn" type="button">${esc(t("map_retry"))}</button>`;
    li.querySelector("button").onclick = retryNet;
    return li;
  }
  const gridCache = {};
  function loadGrid(layer) {
    if (!gridCache[layer]) {
      gridCache[layer] = getJson("data/" + layer + "/grid.json", { cache: "no-cache" }, [])
        .then((rows) => (gridCache[layer] = rows), () => { netFail++; delete gridCache[layer]; return []; });
    }
    return Promise.resolve(gridCache[layer]);
  }
  // 경찰청·서울경찰청 누리집 주소와 자리를 맞춰 본 점(12/29). 같은 이름이 10km 안의 다른 자리에 또 찍혀 있으면 틀린 점이라 뺀다.
  // 손으로 적은 목록이라 경찰서가 이사하면 직접 고칠 것(중부·종로·혜화처럼 임시청사인 곳은 석 달에 한 번 확인).
  // 자료는 매일 새로 받으므로 읽을 때마다 거른다(자리가 조금 바뀌어도 150m 안이면 남김). 여기 없는 이름은 건드리지 않는다
  const SURE = {
    강동경찰서: [37.5286, 127.12693], 강북경찰서: [37.63741, 127.02729], 강서경찰서: [37.5514, 126.8501], 광진경찰서: [37.54286, 127.08389],
    구로경찰서: [37.49483, 126.88662], 금천경찰서: [37.45717, 126.89665], 남대문경찰서: [37.55479, 126.97363], 노원경찰서: [37.64238, 127.07141],
    동대문경찰서: [37.58514, 127.04577], 동작경찰서: [37.51312, 126.9428], 마포경찰서: [37.55081, 126.95433], 방배경찰서: [37.49466, 126.98328],
    서부경찰서: [37.60204, 126.92125], 성동경찰서: [37.56172, 127.03621], 성북경찰서: [37.58972, 127.01625], 양천경찰서: [37.51667, 126.86565],
    영등포경찰서: [37.52598, 126.90091], 용산경찰서: [37.54115, 126.96774], 은평경찰서: [37.6284, 126.92847], 종로경찰서: [37.57185, 126.9842],
    중랑경찰서: [37.61854, 127.10449], 중부경찰서: [37.56004, 126.97971], 혜화경찰서: [37.5742, 127.0188], 동천파출소: [35.17098, 126.86439],
  };
  const polName = (r) => r[2].replace(/^서울(특별시)?\s*/, "");
  const apart = (a, b) => Math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 89);
  const wrongPolice = (r) => { const ok = SURE[polName(r)]; if (!ok) return false; const d = apart(r, ok); return d > 0.15 && d < 10; };
  // 혜화경찰서는 신청사 공사(2028년 11월 예정) 동안 종로 375 임시청사(서울경찰청 안내). 자료에 맞는 점이 없어 새로 찍는다.
  // 자리는 공공자료의 종로 365·367번지 좌표에서 어림한 것(오차 50m 안팎)
  const HYEHWA = [37.5742, 127.0188, "서울혜화경찰서", "Seoul Hyehwa Police Station", "서울특별시 종로구 종로 375", "", { t: "station", nm: { en: "Seoul Hyehwa Police Station" } }];
  // 망원로2길 63은 경찰서가 아니라 망원파출소(서울경찰청 안내)인데 자료에 '마포경찰서'로 적혀 있다
  const mangwon = (r) => (r[2] === "마포경찰서" && /망원로2길 63/.test(r[4])
    ? [r[0], r[1], "망원파출소", "Mangwon Police Substation", r[4], r[5], { t: "box" }] : r);
  const fixPolice = (rows, key) => {
    // 없어진 관광경찰(자료에 '관광경철대'로 잘못 적힌 것 포함)도 뺀다
    const out = rows.map(mangwon).filter((r) => !wrongPolice(r) && !/관광경[찰철]/.test(r[2]) && !/Tourist Police/i.test(r[3]));
    if (key === "1878_6350" && !out.some((r) => polName(r) === "혜화경찰서")) out.push(HYEHWA.slice());
    return out;
  };
  // 급할 때 화면: 확인한 곳은 남기고, 그 밖에 같은 이름이 여러 자리(150m~5km)면 어느 것이 맞는지 알 수 없어 뺀다
  function surePolice(rows) {
    const byName = {};
    rows.forEach((r) => (byName[polName(r)] = byName[polName(r)] || []).push(r));
    return rows.filter((r) => {
      const same = byName[polName(r)];
      if (same.some((o) => apart(o, r) > 0.15 && apart(o, r) < 5)) return false;
      return same.find((o) => apart(o, r) <= 0.15) === r; // 같은 곳이 두 번 적힌 것은 하나만
    });
  }
  // 같은 자리에 낱말 순서만 다른 같은 이름(로얄호텔서울·서울로얄호텔)은 하나만: 영어 이름이 띄어 적힌 쪽
  function dedupeStay(rows) {
    // 괄호 속에 영어 이름을 덧붙여 적은 것도 같은 이름으로 본다
    const best = new Map(), keyOf = (r) => r[0] + "," + r[1] + [...r[2].replace(/\([^)]*[A-Za-z][^)]*\)/g, "").replace(/\s|\(주\)|주식회사/g, "")].sort().join("");
    for (const r of rows) { const k = keyOf(r), b = best.get(k); if (!b || (/\s/.test(r[3]) && !/\s/.test(b[3]))) best.set(k, r); }
    return rows.filter((r) => best.get(keyOf(r)) === r);
  }
  // 와이파이: 같은 자리(약 12m)에 같은 이름('주변'만 붙은 것 포함)은 하나로. 괄호 속 층·관 이름이 다르면 그대로 둔다.
  // 원본 자료는 그대로 두고 화면에서만 합친다. '서울특별시 강동구 서울특별시 …'처럼 두 번 적힌 주소도 한 번만
  const TWICE = /^(\S+?(?:특별시|광역시|특별자치시|특별자치도|도))\s+(?:(\S+[시군구])\s+)?\1\s+(?:\2\s+)?/;
  const TWICE_GU = /^(\S+(?:특별시|광역시|특별자치시|특별자치도|도)\s+(?:\S+시\s+)?)(\S+[시군구])(?:\s+\2)+\s+/; // 시·군·구만 두 번
  function mergeWifi(rows) {
    const byName = new Map(), out = [];
    const near = (a, b) => Math.hypot((a[0] - b[0]) * 111000, (a[1] - b[1]) * 88000) <= 12;
    const around = (r) => /\s*주변$/.test(r[2]);
    for (const r of rows) {
      r[4] = String(r[4] || "").replace(TWICE, (m, a, b) => a + " " + (b ? b + " " : "")).replace(TWICE_GU, "$1$2 ");
      const key = r[2].replace(/\s*주변$/, "").replace(/\s/g, ""), same = byName.get(key) || byName.set(key, []).get(key);
      const i = same.find((j) => near(out[j], r));
      if (i === undefined) { same.push(out.length); out.push(r); continue; }
      const a = out[i], keep = around(a) && !around(r) ? r : a, x = a[6] || {}, y = r[6] || {};
      const ssid = [...new Set([x.ssid, y.ssid].join(",").split(",").map((v) => (v || "").trim()).filter(Boolean))].join(", ");
      out[i] = keep.slice();
      out[i][6] = Object.assign({}, keep[6], { c: (x.c || 1) + (y.c || 1), ssid });
    }
    return out;
  }
  // 약국 영어 이름: '약국'은 Pharmacy, 이름 전체가 영어에서 온 말일 때만 그 영어로. 우리말 이름은 지어 옮기지 않고 로마자 그대로
  const LOAN = { 센터: "Center", 에이스: "Ace", 메디칼: "Medical", 메디컬: "Medical", 스타: "Star", 그린: "Green", 스마일: "Smile", 올리브: "Olive", 오렌지: "Orange", 비타민: "Vitamin", 레몬: "Lemon", 드림: "Dream", 플러스: "Plus", 프라자: "Plaza", 플라자: "Plaza", 굿모닝: "Good Morning", 스마트: "Smart", 해피: "Happy", 메가타운: "Megatown", 오케이: "OK", 도레미: "Doremi" };
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  function pharmacyName(ko, roman) {
    const [before, after] = ko.includes("약국") ? [ko.slice(0, ko.indexOf("약국")), ko.slice(ko.indexOf("약국") + 2)] : [ko, ""];
    const m = roman.match(/^(.*?)\s*yak ?guk\s*(.*)$/i);
    let head = (m ? m[1] : roman).trim();
    // 붙여 쓴 이름을 '약국' 앞에서 자르면 받침이 이어 읽은 꼴로 남음(Hangug → Hanguk)
    if (m && m[1] && !/\s$/.test(m[1])) head = head.replace(/([^n])g$/, "$1k").replace(/r$/, "l").replace(/b$/, "p");
    const tail = (m ? m[2] : "").replace(/^[,\s]+/, "").trim();
    if (!m && /^[a-z]/.test(roman) && !/약국$/.test(ko)) return LOAN[before] ? LOAN[before] + " Pharmacy" : roman; // 괄호 속 영어만 온 것
    const stem = LOAN[before.replace(/\s+/g, "")] || head;
    if (!stem) return tail ? cap(tail) + " Pharmacy" : roman; // '약국Revive'처럼 이름이 뒤에 온 것
    const branch = /점\)?\s*$/.test(after) && /jeom$/i.test(tail) ? tail.replace(/\s*jeom$/i, "") : "";
    return cap(stem) + " Pharmacy" + (branch ? ", " + cap(branch) + " branch" : tail ? " " + cap(tail) : "");
  }
  function pharmacyNames(rows) {
    for (const r of rows) if (r[3] && !/Pharmacy/.test(r[3])) r[3] = pharmacyName(String(r[2]).trim(), r[3]);
    return rows;
  }
  // 병원 영어 이름(12/31 손님 점검): 끝의 종류 말은 영어로, 앞의 이름은 로마자 그대로(영어에서 온 말만 영어). 모양이 안 맞으면 손대지 않음
  const DENTAL = [["치과교정과", "chigwagyojeonggwa", "Orthodontic"], ["치과보철과", "chigwabocheolgwa", "Prosthodontic"], ["치과보존과", "chigwabojongwa", "Conservative"], ["치주과", "chijugwa", "Periodontic"], ["소아치과", "soachigwa", "Pediatric"], ["구강악안면외과", "gugang[a-z]{0,3}myeonoegwa", "Oral Surgery"]];
  const KINDS = [["정형외과", "jeonghyeongoegwa", "Orthopedic"], ["성형외과", "seonghyeongoegwa", "Plastic Surgery"], ["신경외과", "singyeongoegwa", "Neurosurgery"], ["흉부외과", "hyungbuoegwa", "Chest Surgery"], ["항문외과", "hangmunoegwa", "Colorectal"],
    ["이비인후과", "ibiinhugwa", "ENT"], ["소아청소년과", "soacheongsonyeongwa", "Pediatric"], ["소아과", "soagwa", "Pediatric"], ["정신건강의학과", "jeongsingeonganguihakgwa", "Psychiatry"], ["마취통증의학과", "machwitongjeunguihakgwa", "Pain"], ["재활의학과", "jaehwar?uihakgwa", "Rehabilitation"],
    ["가정의학과", "gajeonguihakgwa", "Family Medicine"], ["영상의학과", "[yr]?eongsanguihakgwa", "Radiology"], ["비뇨의학과", "binyouihakgwa", "Urology"], ["비뇨기과", "binyogigwa", "Urology"], ["산부인과", "sanbuingwa", "OB-GYN"], ["신경과", "singyeonggwa", "Neurology"], ["피부과", "pibugwa", "Dermatology"], ["내과", "[nl]aegwa", "Internal Medicine"], ["외과", "oegwa", "Surgery"], ["안과", "angwa", "Eye"]];
  const BASE_KIND = [["치과병원", "Dental Hospital"], ["한방병원", "Korean Medicine Hospital"], ["요양병원", "Nursing Hospital"], ["치과의원", "Dental Clinic"], ["치과", "Dental Clinic"], ["한의원", "Korean Medicine Clinic"], ["보건진료소", "Public Health Clinic"], ["보건지소", "Public Health Branch"], ["보건소", "Public Health Center"], ["의원", "Clinic"], ["병원", "Hospital"]];
  // 받침에 맞게 끝소리를 돌려놓음(Seour → Seoul, Hangung → Hanguk)
  const FINAL = { 1: "k", 2: "k", 4: "n", 7: "t", 8: "l", 16: "m", 17: "p", 19: "t", 20: "t", 21: "ng", 22: "t", 23: "t", 24: "k", 25: "t", 26: "p" };
  function fixFinal(roman, ko) {
    const c = ko.charCodeAt(ko.length - 1) - 0xac00;
    if (c < 0 || c > 11171) return roman;
    const j = c % 28;
    if (j && !FINAL[j]) return roman;
    return roman.replace(/[^aeiouwy\s0-9]+$/i, "") + (j ? FINAL[j] : "");
  }
  // 손님이 찾을 큰 병원은 알려진 영어 이름으로(띄어쓰기 없앤 한글 이름과 맞춤)
  const BIG_HOSPITAL = [[/가톨릭.*서울성모병원$/, "Seoul St. Mary's Hospital"], [/가톨릭.*은평성모병원$/, "Eunpyeong St. Mary's Hospital"], [/가톨릭.*여의도성모병원$/, "Yeouido St. Mary's Hospital"],
    [/가톨릭.*인천성모병원$/, "Incheon St. Mary's Hospital"], [/가톨릭.*부천성모병원$/, "Bucheon St. Mary's Hospital"], [/가톨릭.*의정부성모병원$/, "Uijeongbu St. Mary's Hospital"], [/가톨릭.*성빈센트병원$/, "St. Vincent's Hospital"], [/가톨릭.*국제성모병원$/, "International St. Mary's Hospital"],
    [/고려대학교.*안암병원\)?$/, "Korea University Anam Hospital"], [/고려대학교.*구로병원\)?$/, "Korea University Guro Hospital"], [/고려대학교.*안산병원\)?$/, "Korea University Ansan Hospital"],
    [/(^|재단법인아산사회복지재단)서울아산병원$/, "Asan Medical Center"], [/^삼성서울병원$/, "Samsung Medical Center"], [/건양의료재단김안과병원$/, "Kim's Eye Hospital"], [/^서울대학교병원$/, "Seoul National University Hospital"], [/^분당서울대학교병원$/, "Seoul National University Bundang Hospital"],
    [/^연세대학교의과대학세브란스병원$/, "Severance Hospital"], [/^연세대학교의과대학강남세브란스병원$/, "Gangnam Severance Hospital"], [/^연세대학교원주세브란스기독병원$/, "Wonju Severance Christian Hospital"]];
  function medicalName(ko, roman) {
    const big = BIG_HOSPITAL.find(([re]) => re.test(ko.replace(/\s/g, "")));
    if (big) return big[1];
    const lee = ko.replace(/\s|\([^)]*\)/g, "").match(/^이(치과|한|내과|안과|외과)?(의원|병원)$/); // 'I'가 아니라 Lee
    if (lee) return ["Lee", { 치과: "Dental", 한: "Korean Medicine", 내과: "Internal Medicine", 안과: "Eye", 외과: "Surgery" }[lee[1]], lee[2] === "병원" ? "Hospital" : "Clinic"].filter(Boolean).join(" ");
    let name = ko.replace(/\s*\([^)]*\)\s*$/, "").trim();
    // 지점 이름이 붙은 곳: "○○의원 강남점" → "… Clinic, Gangnam branch"
    const br = name.match(/^(.*?(의원|병원))\s*([가-힣A-Za-z0-9]{1,12}?)(본)?점$/);
    if (br) {
      const m = roman.match(/^(.*?)\s*(?:uiwon|byeongwon)\s*(.+?)(bon)?\s*jeom$/i);
      if (!m) return roman;
      let head = m[1];
      if (br[1].endsWith("치과의원") || br[1].endsWith("치과병원")) head = head.replace(/\s*chigwa$/i, "");
      if (br[1].endsWith("한의원")) head = head.replace(/\s*han$/i, "");
      const base = BASE_KIND.find(([k]) => br[1].endsWith(k));
      head = fixFinal(head, br[1].slice(0, -base[0].length).trim());
      const out = medicalName(br[1], head);
      if (out === head) return roman;
      return out + ", " + cap(m[2].trim()) + (br[4] ? " main" : "") + " branch";
    }
    // 앞에 붙은 법인·재단 이름은 영어에서 뺌(한글 이름은 그대로 함께 보임)
    const corp = name.match(/^.*재단(법인)?\s*((부설|부속)\s*)?(?=.{2,}(의원|병원)$)/) || name.match(/^(의료법인|재단법인|사회복지법인|학교법인)\s+(?=\S{2,}(의원|병원)$)/);
    if (corp && (/\s$/.test(corp[0]) || !/^.(안과|외과|내과|치과)(의원|병원)$/.test(name.slice(corp[0].length)))) {
      const cut = roman.replace(/^.*jaedan(beobin)?\s*/i, "").replace(/^(buseol|busok)\s*/i, "").replace(/^(uiryo|sahoebokji|hakgyo)beobin\s+/i, "").trim();
      if (cut !== roman && cut.length >= 2) { name = name.slice(corp[0].length).trim(); roman = cap(cut); }
    }
    const base = BASE_KIND.find(([k]) => name.endsWith(k));
    let stemKo = base ? name.slice(0, -base[0].length) : name, stem = roman, label = base ? base[1] : "";
    stemKo = stemKo.trim(); // "○○ 정형외과 의원"처럼 띄어 쓴 이름
    const dental = base && (/^치과/.test(base[0]) || /치과(교정|보철|보존)과$/.test(stemKo)) ? DENTAL.filter(([k, r]) => stemKo.endsWith(k) && new RegExp(r + "$", "i").test(roman)) : [];
    const kind = dental.length ? null : KINDS.find(([k]) => stemKo.endsWith(k));
    if (dental.length) {
      let more = true;
      const used = [];
      while (more) {
        const d = DENTAL.find(([k, r]) => stemKo.endsWith(k) && new RegExp("\\s*" + r + "$", "i").test(stem));
        more = !!d;
        if (d) { used.push(d[2]); stemKo = stemKo.slice(0, -d[0].length).trim(); stem = fixFinal(stem.replace(new RegExp("\\s*" + d[1] + "$", "i"), ""), stemKo); }
      }
      if (!/^Dental/.test(label)) label = "Dental " + label;
      if (used.length === 1) label = used[0] + " " + label;
    } else if (kind) {
      const re = new RegExp("\\s*" + kind[1] + "$", "i");
      if (!re.test(roman)) return roman;
      stemKo = stemKo.slice(0, -kind[0].length);
      stem = fixFinal(roman.replace(re, ""), stemKo.trim());
      label = !base || base[0] === "의원" ? kind[2] + " Clinic" : base[0] === "병원" ? kind[2] + " Hospital" : "";
    } else if (!base) return roman;
    stem = (LOAN[stemKo.replace(/\s+/g, "")] || stem).trim();
    if (!label || stem.length < 2) return roman;
    return cap(stem) + " " + label;
  }
  function medicalNames(rows) {
    for (const r of rows) if (r[3]) r[3] = medicalName(String(r[2]).trim(), r[3]);
    return rows;
  }
  // 화장실: 시청·구청역은 지하철에서 쓰는 뜻(City Hall, -gu Office), '화장실'은 Toilet
  function toiletNames(rows) {
    for (const r of rows) {
      const ko = String(r[2]);
      let v = r[3];
      if (!v) continue;
      if (/시청(지하철)?역/.test(ko)) v = v.replace(/\s*sicheong ?(jihacheor)?(yeok| Station)/i, " City Hall Station");
      if (/구청(지하철)?역/.test(ko)) v = v.replace(/gucheong ?(jihacheor)?(yeok| Station)/i, "-gu Office Station");
      if (ko.includes("고속터미널역")) v = v.replace(/gosokteomineol ?(yeok| Station)/i, "Express Bus Terminal Station");
      if (ko.includes("동대문역사문화공원역")) v = v.replace(/dongdaemunyeoksamunhwagongwon ?(yeok| Station)/i, "Dongdaemun History & Culture Park Station");
      if (/(^|[^가-힣])이대역|이화여대(입구)?역/.test(ko)) v = v.replace(/\b(idae|ihwayeodae(ipgu)?) ?(yeok|Station)/i, "Ewha Womans Univ. Station");
      if (/숙대입구역|숙명여대(입구)?역/.test(ko)) v = v.replace(/\b(sukdaeipgu|sungmyeongyeodae(ipgu)?) ?(yeok|Station)/i, "Sookmyung Women's Univ. Station");
      if (ko.includes("화장실")) v = v.replace(/\s*gongjunghwajangsil/i, " Public Toilet").replace(/\s*hwajangsil/i, " Toilet").replace(/Toilet( Toilet)+/, "Toilet"); // '공중화장실화장실'
      v = v.trim();
      r[3] = v.charAt(0).toUpperCase() + v.slice(1);
    }
    return rows;
  }
  // 지하철역 화장실: 역 이름을 서울교통공사 다국어 역명표대로(영어·일본어·중국어). 다른 도시에 같은 이름의 역이 있어
  // 서울교통공사 전화가 적힌 곳이나 서울 주소만, 이름이 '○○역 (n호선) (화장실)'뿐일 때만 바꾼다
  let stationNames = null;
  function stationRow(r, names) {
    const ko = String(r[2]), metro = /^02-6(110|311)/.test(r[5] || "");
    if (!metro && !String(r[4]).startsWith("서울")) return;
    const m = ko.replace(/\([^()]*\)|\s/g, "").match(/^(?:지하철|한국철도공사)?(?:(\d)호선)?(.+?)역(?:(\d)호선)?((?:공중|개방)?화장실)?$/);
    const n = m && names[m[2]];
    if (!n) return;
    const line = m[1] || m[3], wc = !!m[4];
    r[6] = Object.assign({}, r[6], { sn: 1, nm: {
      ja: n[1] + "駅" + (line ? " " + line + "号線" : "") + (wc ? " 公衆トイレ" : ""),
      "zh-Hans": n[2] + "站" + (line ? " " + line + "号线" : "") + (wc ? " 公共厕所" : ""),
      "zh-Hant": n[3] + "站" + (line ? " " + line + "號線" : "") + (wc ? " 公共廁所" : ""),
      alt: r[3], // 검색용: 소리 나는 대로 적은 예전 이름도 찾아지게
    } });
    r[3] = n[0] + " Station" + (line ? " Line " + line : "") + (wc ? " Public Toilet" : "");
  }
  function addStationNames(rows) {
    if (!stationNames) stationNames = fetch("data/names/stations.json", limit({})).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .catch(() => { stationNames = null; return {}; });
    return stationNames.then((v) => { for (const r of rows) stationRow(r, v); return rows; });
  }
  function loadTile(layer, key) {
    const id = layer + "/" + key;
    if (!tileCache[id]) {
      tileCache[id] = getJson("data/" + id + ".json", undefined, [])
        .then((rows) => (layer === "museum" ? addMuseumNames(rows) : layer === "police" ? fixPolice(rows, key) : layer === "stay" ? dedupeStay(rows) : layer === "pharmacy" ? pharmacyNames(rows) : layer === "medical" ? medicalNames(rows) : layer === "toilet" ? addStationNames(toiletNames(rows)) : layer === "wifi" ? mergeWifi(rows) : rows))
        // 박물관 영문 이름·역 이름만 못 받았으면 이 칸은 기억하지 않고 다음에 다시 받는다
        .then((rows) => { if ((layer === "museum" && !museumNames) || (layer === "toilet" && !stationNames)) delete tileCache[id]; else tileCache[id] = rows; return rows; }, () => { netFail++; delete tileCache[id]; return []; });
    }
    return Promise.resolve(tileCache[id]);
  }
  // 박물관의 관광공사 공식 영문 이름(있는 곳만). 목록·지도 핀·검색에 함께 쓴다
  let museumNames = null;
  function addMuseumNames(rows) {
    if (!museumNames) museumNames = fetch("data/museum_text/names.json", limit({})).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .catch(() => { museumNames = null; return {}; });
    return museumNames.then((v) => rows.map((r) => {
      const off = v[r[2] + "|" + +r[0] + "|" + +r[1]];
      if (off) r[6] = Object.assign({}, r[6], { nm: Object.assign({}, r[6] && r[6].nm, { off }) });
      return r;
    }));
  }
  // 여행자와 상관없는 것(직원·학생 교육, 영화 상영, 학교 등을 돌아다니는 공연, 이름이 한 글자)은 뺀다
  const forVisitor = (r) => !/정기교육|보수교육|직무교육|산업안전|영화\s*상영|학교\s*연계|찾아가는/.test(r[2]) && (r[6] || {}).ds !== "교육" && r[2].trim().length > 1;
  // 같은 이름·같은 날짜·가까운 곳은 한 행사: 장소 설명이 더 자세한 것만 남김(12/31 점검: 수성빛예술제가 두 번)
  const oneEach = (list) => list.reduce((out, r) => {
    const same = (o) => o[2].replace(/\s/g, "") === r[2].replace(/\s/g, "") && o[6].s === r[6].s && o[6].e === r[6].e && distM([o[0], o[1]], [r[0], r[1]]) < 20000;
    const i = out.findIndex(same);
    if (i < 0) out.push(r); else if ((r[6].pl || "").length > (out[i][6].pl || "").length) out[i] = r;
    return out;
  }, []);
  function loadEvents() {
    if (!events) {
      // 축제 영문 이름(한국관광공사, 날짜·위치가 모두 맞은 것만). 못 받아도 축제는 한글 이름으로 보인다
      const names = fetch("data/names/events.json", limit({ cache: "no-cache" })).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
      events = Promise.all([getJson("data/events.json", { cache: "no-cache" }, { items: [] }), names])
        .then(([d, en]) => (events = oneEach((d.items || []).filter(forVisitor)).map((r) => {
          const off = en[r[2] + "|" + r[6].s + "|" + r[6].e];
          if (off) r[6] = Object.assign({}, r[6], { nm: { off } });
          return r;
        })), () => { netFail++; events = null; return []; });
    }
    return Promise.resolve(events);
  }

  function hint(msg) {
    const h = document.getElementById("hint");
    h.textContent = msg || "";
    h.hidden = !msg;
  }

  function distM(a, b) {
    const R = 6371000, rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad, dLon = (b[1] - a[1]) * rad;
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  const fmtDist = (m) => (m < 1000 ? Math.round(m / 10) * 10 + " m" : (m / 1000).toFixed(1) + " km");
  // 거리와 순서의 기준: 내 위치. 모르면 지도 가운데로 순서만 정하고 거리는 보이지 않는다(12/29 점검 2)
  const showDist = (d) => (me && d != null ? fmtDist(d) : "");
  const origin = () => {
    if (me) return me;
    const c = map.getCenter();
    return [c.lat, c.lng];
  };

  // ---------- 지도 위 표시 (겹치면 개수 묶음) ----------
  const EMPTY = { type: "FeatureCollection", features: [] };
  let shown = [];        // 지금 화면에 있는 장소 (목록과 같은 순서)
  let listN = PAGE;
  function setSrc(id, data) { const s = map.getSource(id); if (s) s.setData(data); }
  // 12/27 새 디자인: 지도 자료는 그대로, 색만 옅게. 입체 건물·가게 표시·도로 번호는 뺀다
  function softMap(m) {
    const layers = ((m.getStyle && m.getStyle()) || {}).layers || [];
    for (const l of layers) {
      const id = l.id, src = l["source-layer"] || "";
      const set = (k, v) => { try { m.setPaintProperty(id, k, v); } catch (e) { /* 모양 파일이 바뀌면 원래 색 */ } };
      const hide = () => { try { m.setLayoutProperty(id, "visibility", "none"); } catch (e) { /* 무시 */ } };
      if (l.type === "fill-extrusion" || src === "building" || id === "natural_earth" || /shield|one_way|^poi_r|airport|road_area_pattern|highway-name-(path|minor)|hatching|^boundary_3/.test(id)) hide();
      else if (id === "poi_transit") { try { m.setFilter(id, ["all", m.getFilter(id) || ["all"], ["!=", ["get", "class"], "bus"]]); } catch (e) { hide(); } set("text-color", "#6f7fd0"); }
      else if (l.type === "background") set("background-color", "#eef0f2");
      else if (l.type === "fill" && src === "water") set("fill-color", "#b9dcf8");
      else if (l.type === "fill" && (src === "park" || /wood|grass|cemetery|pitch|track/.test(id))) { set("fill-color", "#d6eed3"); set("fill-opacity", 0.9); }
      else if (l.type === "fill" && (src === "landuse" || src === "landcover")) set("fill-color", "#eceef1");
      else if (l.type === "line" && src === "waterway") set("line-color", "#b9dcf8");
      else if (l.type === "line" && src === "park") hide();
      else if (l.type === "line" && src === "transportation") {
        if (/rail/.test(id)) set("line-color", "#d5d8e0");
        else if (/path/.test(id)) set("line-color", "#f8f9fb");
        else set("line-color", /casing/.test(id) ? "#dfe2e8" : "#ffffff");
      } else if (l.type === "symbol" && src === "place") {
        // 큰 도시·동네 이름은 넓게 볼 때만
        try { m.setLayerZoomRange(id, l.minzoom || 0, 11); } catch (e) { /* 무시 */ }
        set("text-color", "#6f7fd0"); set("text-halo-color", "#fff");
      } else if (l.type === "symbol") { set("text-color", "#7282cf"); set("text-halo-color", "#fff"); set("icon-opacity", 0.55); }
    }
  }
  function setupLayers() {
    if (map.getSource("places")) return;
    map.addSource("places", { type: "geojson", data: EMPTY, cluster: true, clusterRadius: 44, clusterMaxZoom: 17 });
    map.addSource("grid", { type: "geojson", data: EMPTY });
    const font = ["Noto Sans Bold"];
    for (const [src, countExpr] of [["places", ["get", "point_count"]], ["grid", ["get", "count"]]]) {
      const filt = src === "places" ? ["has", "point_count"] : ["all"];
      map.addLayer({ id: src + "-group", type: "circle", source: src, filter: filt, paint: {
        "circle-color": "#f2555a", "circle-opacity": 0.9, "circle-stroke-color": "#fff", "circle-stroke-width": 2.5,
        "circle-radius": ["step", countExpr, 15, 10, 18, 50, 22, 200, 27, 1000, 32] } });
      map.addLayer({ id: src + "-count", type: "symbol", source: src, filter: filt, layout: {
        "text-field": src === "places" ? ["get", "point_count_abbreviated"] : ["to-string", ["get", "label"]],
        "text-font": font, "text-size": 13, "text-allow-overlap": true }, paint: { "text-color": "#fff" } });
    }
    // 뾰족한 끝이 그 장소의 위치
    const pinLayout = { "icon-image": ["get", "m"], "icon-anchor": "bottom", "icon-offset": [0, 3], "icon-allow-overlap": true, "icon-ignore-placement": true };
    map.addLayer({ id: "places-one", type: "symbol", source: "places", filter: ["!", ["has", "point_count"]], layout: pinLayout });
    // 고른 곳: 숫자로 묶인 곳 안에 있어도 보이게 따로 크게 그린다
    map.addSource("picked", { type: "geojson", data: pickedData() });
    map.addLayer({ id: "picked-pin", type: "symbol", source: "picked", layout: pinLayout });
    map.addLayer({ id: "picked-name", type: "symbol", source: "picked", layout: { "text-field": ["get", "n"], "text-font": font, "text-size": 14, "text-anchor": "top",
      "text-offset": [0, 0.4], "text-max-width": 12, "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": "#111", "text-halo-color": "#fff", "text-halo-width": 2.5 } });
    for (const id of ["places-group", "places-count"]) {
      map.on("click", id, (e) => {
        const f = e.features[0], src = map.getSource("places");
        const id_ = f.properties.cluster_id, center = f.geometry.coordinates;
        if (map.getZoom() >= 16.5) {
          // 같은 건물처럼 한 자리에 모인 곳: 목록에 그 곳들만 보여 줌
          src.getClusterLeaves(id_, 200, 0).then((leaves) => showOnly(leaves.map((l) => l.properties.i))).catch(() => {});
          return;
        }
        src.getClusterExpansionZoom(id_).then((z) => map.easeTo({ center, zoom: Math.min(z + 0.3, 18) })).catch(() => {});
      });
    }
    for (const id of ["grid-group", "grid-count"]) {
      map.on("click", id, (e) => map.easeTo({ center: e.features[0].geometry.coordinates, zoom: Math.max(map.getZoom() + 2.5, 11.5) }));
    }
    map.on("click", "places-one", (e) => {
      if (map.queryRenderedFeatures(e.point, { layers: ["places-group"] }).length) return; // 숫자 묶음을 누른 것
      if (map.queryRenderedFeatures(e.point, { layers: ["picked-pin"] }).length) return; // 고른 곳의 큰 핀이 위에 있음
      const p = shown[e.features[0].properties.i]; if (p) tapPin(p);
    });
    map.on("click", "picked-pin", () => { if (picked) { const p = picked; select(p); openDetail(p); } }); // 고른 핀을 한 번 더 누르면 상세
    map.on("click", (e) => { // PC에서는 빈 곳을 누르면 닫힌다. 휴대폰은 지도를 밀다가 닫히지 않게 ×로만(1/1 사장님)
      if (wide.matches && detailOpen() && !map.queryRenderedFeatures(e.point, { layers: ["places-one", "places-group", "grid-group", "picked-pin"] }).length) closeDetail();
    });
    for (const id of ["places-group", "places-count", "places-one", "picked-pin", "grid-group", "grid-count"]) {
      map.on("mouseenter", id, () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", id, () => { map.getCanvas().style.cursor = ""; });
    }
  }
  function paintColor(hex) {
    hex = "#f2555a"; // 12/27 새 디자인: 묶음 핀은 분류와 상관없이 코랄
    for (const id of ["places-group", "grid-group"]) if (map.getLayer(id)) map.setPaintProperty(id, "circle-color", hex);
  }
  // ---------- 핀 그림(12/25 사장님): 직접 그린 모양. 종류마다 한 번만 그려 두고 같은 그림을 쓴다 ----------
  const PIN_W = 32, PIN_H = 40, PIN_DOT = 11;
  function pinPath(g) { // 동그란 머리에서 아래 끝(16, 40)으로 모이는 모양
    g.beginPath();
    g.arc(16, 16, 15, Math.PI * 0.86, Math.PI * 0.14);
    g.quadraticCurveTo(26, 29, 16, PIN_H);
    g.quadraticCurveTo(6, 29, 16 + 15 * Math.cos(Math.PI * 0.86), 16 + 15 * Math.sin(Math.PI * 0.86));
    g.closePath();
  }
  // 닫힌 곳(영업시간 밖)은 회색, 고른 곳은 크고 어느 종류와도 다른 색(검정 바탕에 노란 동그라미)
  function pinImage(p, big) {
    const id = `pin-${p.cat.id}-${p.shut ? 1 : 0}-${big ? 1 : 0}`;
    if (!map.addImage || map.hasImage(id)) return id;
    const k = big ? 1.55 : 1, ratio = 3, w = Math.round(Math.max(44, (PIN_W + 6) * k)), h = Math.round((PIN_H + 2) * k) + 3; // 둘레는 누르기 쉽게 비워 둠, 아래 3은 끝 테두리(icon-offset)
    const c = document.createElement("canvas");
    c.width = w * ratio; c.height = h * ratio;
    const g = c.getContext("2d");
    g.scale(ratio, ratio);
    g.translate(w / 2 - (PIN_W / 2) * k, h - 3 - PIN_H * k);
    g.scale(k, k);
    pinPath(g);
    g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = "#fff"; g.stroke();
    g.fillStyle = big ? "#16181d" : p.shut ? CLOSED_HEX : "#f2555a"; g.fill();
    if (PIN_DOT) { g.beginPath(); g.arc(16, 16, PIN_DOT, 0, Math.PI * 2); g.fillStyle = big ? "#ffd43b" : "#fff"; g.fill(); }
    if (p.shut && !big) g.globalAlpha = 0.6;
    g.font = "13px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#111";
    const m = g.measureText(p.cat.icon); // 기기마다 그림 높이가 달라 재서 가운데에 놓음
    g.fillText(p.cat.icon, 16, 16 + ((m.actualBoundingBoxAscent || 11) - (m.actualBoundingBoxDescent || 3)) / 2);
    map.addImage(id, g.getImageData(0, 0, c.width, c.height), { pixelRatio: ratio });
    return id;
  }
  let picked = null;
  const pickedData = () => (picked ? { type: "Feature", geometry: { type: "Point", coordinates: [picked.lon, picked.lat] }, properties: { m: pinImage(picked, true), n: title(picked) } } : EMPTY);
  const detailOpen = () => !document.getElementById("detail").hidden;
  function select(p) {
    picked = p;
    setSrc("picked", pickedData());
    document.querySelectorAll("#list li.on").forEach((x) => x.classList.remove("on"));
    if (p) { const li = document.querySelector(`#list li[data-i="${p.i}"]`); if (li) li.classList.add("on"); }
  }
  // 휴대폰: 지도 표시를 누르면 목록에서 그곳을 노랗게 하고 맨 위로 올린다(12/29 사장님 '가'). 상세는 그 줄(또는 큰 핀)을 누름
  // PC와 상세 창이 이미 떠 있을 때는 전처럼 상세를 연다
  function tapPin(p) {
    select(p);
    if (wide.matches || detailOpen()) { openDetail(p); return; }
    showRow();
  }
  const pickKey = (p) => p.cat.id + ":" + p.lat + "," + p.lon + p.n;
  // 고른 곳이 아직 안 그려진 줄에 있으면 거기까지 그림
  function rowFor(p) {
    const li = () => document.querySelector(`#list li[data-i="${p.i}"]`);
    if (!li() && shown[p.i] === p) { listN = Math.max(listN, Math.ceil((p.i + 1) / PAGE) * PAGE); renderList(shown.slice(0, listN), shown.length); }
    return li();
  }
  function showRow() {
    if (!picked) return;
    const li = rowFor(picked);
    if (li) sheet.scrollTop += li.getBoundingClientRect().top - document.getElementById("sheetHead").getBoundingClientRect().bottom;
  }
  // 목록을 새로 만든 뒤: 고른 곳이 그대로 있으면 표시를 잇고, 지도에서 벗어났으면 지운다(지도와 목록이 늘 같게)
  function syncPick() {
    if (!picked || detailOpen()) return;
    const key = pickKey(picked), p = nearby ? null : shown.find((x) => pickKey(x) === key);
    picked = p || null;
    setSrc("picked", pickedData());
  }
  function showOnly(idx) {
    renderList(idx.map((i) => shown[i]).filter(Boolean), shown.length, true);
  }

  let seq = 0, gridMode = false; // gridMode: 넓게 볼 때 지역별 개수만 보이는 상태
  // ---------- 이름 검색 (12/21 벤치마킹 1) ----------
  let query = "";
  const norm = (v) => String(v || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[\s\-'’.,·()]/g, "");
  // 로마자 표기 차이 흡수: Lotte ↔ Rotde, Hyundai ↔ Hyeondae 처럼 소리가 비슷한 글자를 하나로
  const fold = (v) => v.replace(/ch/g, "j").replace(/[l]/g, "r").replace(/t/g, "d").replace(/p/g, "b").replace(/k/g, "g")
    .replace(/yeo/g, "u").replace(/yu/g, "u").replace(/eo/g, "o").replace(/eu/g, "u").replace(/ae|ai/g, "e").replace(/(.)\1+/g, "$1");
  function hit1(q, r, fq) {
    if (norm(r[2]).includes(q) || norm(r[3]).includes(q) || norm(r[4]).includes(q)) return true;
    const nm = r[6] && r[6].nm;
    if (nm && Object.values(nm).some((v) => norm(v).includes(q))) return true;
    // 소리 맞춤은 고유 이름에만: 'Gimgihong Dental'의 'hong de'가 hongdae에 걸리지 않게
    return !!fq && fold(norm(((nm && nm.alt ? nm.alt + " " : "") + (r[3] || "")).replace(/(^|\s)(Orthodontic|Prosthodontic|Periodontic|Conservative|Pediatric|Dental|Korean Medicine|Internal Medicine|Nursing|Dermatology|Clinic|Hospital|Pharmacy)\b.*$/, ""))).includes(fq);
  }
  // 진료 과목으로도 찾기(12/31 손님 점검: 'dentist'가 0곳). 화면 말·영어의 과목 이름과 사람들이 흔히 쓰는 말
  const DEPT_WORDS = {
    "치과": "orthodontist orthodontics orthodontic dentist dental teeth tooth toothache dentiste dent dentista dente diente muelas zahnarzt zahn стоматолог зубной зуб 歯医者 はいしゃ 歯科 牙医 牙醫 牙科 看牙 牙痛",
    "피부과": "dermatologist derma skin dermatologue dermato peau dermatólogo piel dermatologista pele hautarzt haut дерматолог кожный 皮膚科 ひふか 皮肤科 皮肤 皮膚",
    "내과": "doctor docteur médecin médico arzt врач 医者 医生 醫生 internist internal stomach fever généraliste internista clínico hausarzt терапевт ないか 内科 內科",
    "이비인후과": "ent ear nose throat orl oreille otorrino garganta hno ohrenarzt лор отоларинголог 耳鼻科 耳鼻 じびか 耳鼻喉",
    "안과": "eye ophthalmologist optician ophtalmo yeux oculista oftalmólogo oftalmologista ojos olhos augenarzt augen окулист офтальмолог глазной 目医者 がんか 眼科",
    "산부인과": "gynecologist gynaecologist gyno obgyn gynecology gynéco gynécologue ginecólogo ginecologista frauenarzt гинеколог 婦人科 さんふじんか 妇科 婦科",
    "소아청소년과": "pediatrician paediatrician children child kids pédiatre pediatra kinderarzt педиатр детский しょうにか 小児 儿科 兒科",
    "정형외과": "orthopedist orthopaedic orthopedic bone orthopédiste traumatólogo ortopedista orthopäde ортопед травматолог せいけいげか 骨科",
    "성형외과": "plastic cosmetic esthétique estética schönheitschirurg пластический 美容外科 美容整形 整容",
    "정신건강의학과": "psychiatrist psychiatry mental psychiatre psiquiatra psychiater психиатр 心療内科 せいしんか 精神 身心科",
    "비뇨의학과": "urologist urology urologue urólogo urologista urologe уролог ひにょうきか 泌尿",
    "가정의학과": "family medicodefamilia doctor docteur médecin médico arzt врач 医者 医生 醫生",
    "재활의학과": "물리치료 physicaltherapy physiotherapy physiotherapist rehab rehabilitation kinésithérapie fisioterapia physiotherapie физиотерапия реабилитация リハビリ 理学療法 物理治疗 物理治療 康复 復健",
    "한의": "acupuncture oriental 韓医院 韓医 韩医院 韓醫院 漢方 韓方 韩医 韓醫 中医 中醫",
  };
  // 찾는 말이 과목 이름(화면 말·영어)이나 흔히 쓰는 말이면 그 과목들. 'internal medicine'이 '한방내과'에 걸리지 않게 이름 앞머리로 맞춤
  const deptQueryCache = {};
  function deptQuery(q) {
    const key = lang + "|" + q;
    if (deptQueryCache[key] !== undefined) return deptQueryCache[key];
    const latin = /^[a-zа-я]+$/.test(q);
    if (latin && /.{3}doctors?$/.test(q)) return (deptQueryCache[key] = deptQuery(q.replace(/doctors?$/, ""))); // eye doctor, skin doctor
    let found = [];
    if (q.length >= (latin ? 3 : 2)) {
      const named = (k) => [k, DEPT[k][0], DEPT[k][DEPT_ORDER.indexOf(lang)]].some((v) => v && (q.length === 3 && latin ? norm(v.split(" ")[0]) === q : norm(v).startsWith(q)));
      const said = (w) => w.split(" ").map(norm).some((v) => (latin ? v === q || (q.length >= 4 && v.startsWith(q)) : v.startsWith(q))); // 心療内科가 内科에 걸리지 않게 앞머리로
      // 흔히 쓰는 말에 있으면 그 과목만, 없으면 과목 이름 앞머리로('терапевт'가 치과 이름에 걸리지 않게)
      found = Object.keys(DEPT_WORDS).filter((k) => said(DEPT_WORDS[k]));
      if (!found.length) found = Object.keys(DEPT).filter(named);
    }
    if (!found.length && latin && q.length >= 4 && q.endsWith("s")) return (deptQueryCache[key] = deptQuery(q.slice(0, -1))); // dentists
    return (deptQueryCache[key] = found.length ? new Set(found) : null);
  }
  function rowDepts(r) {
    const x = r[6] || {};
    const list = (x.d || []).map((d) => normDept(typeof d === "number" ? (meta.depts || [])[d] || "" : d));
    if (x.t === "dental") list.push("치과");
    if (x.t === "kmed") list.push("한의");
    return list;
  }
  // 진료 과목으로도 맞는지(병원 화면에서만)
  const deptHit = (q, r) => {
    const want = cat === "medical" && deptQuery(q);
    if (!want) return false;
    const depts = rowDepts(r);
    if (want.has("내과") && want.has("가정의학과") && (r[6] || {}).t === "clinic" && depts.includes("성형외과")) return false;
    return depts.some((k) => want.has(k) || (want.has("한의") && /^한방|침구/.test(k)) || (want.has("치과") && /치과|구강|치주/.test(k)));
  };
  // 낱말 순서는 상관없이 모든 낱말이 들어 있으면 찾음("lotte hotel" = "HOTEL LOTTE")
  // 'ent'처럼 짧은 과목 말은 이름 속 글자(dental)에 걸리지 않게 과목으로만
  const nameHit = (q, r, fq) => !(cat === "medical" && q.length <= 3 && /^[a-z]+$/.test(q) && deptQuery(q)) && hit1(q, r, fq);
  const hit = (toks, r) => nameHit(toks.whole, r, toks.fwhole) || deptHit(toks.whole, r) || toks.every(([q, fq]) => nameHit(q, r, fq) || deptHit(q, r));
  const namesCache = {};
  function loadNames(layer) {
    if (!namesCache[layer]) namesCache[layer] = getJson("data/names/" + layer + ".json", undefined, []).catch(() => { netFail++; delete namesCache[layer]; return []; });
    return namesCache[layer];
  }
  async function searchRefresh(my, c, layer) {
    const fz = (q) => (/^[a-z0-9]+$/.test(q) && q.length >= 3 ? fold(q) : "");
    const q = query.split(/\s+/).map(norm).filter(Boolean).map((w) => [w, fz(w)]);
    q.whole = norm(query); q.fwhole = fz(q.whole);
    let rows = cat === "events" ? await loadEvents() : await rowsAround(layer, 5);
    if (my !== seq) return;
    let found = specRows(rows).filter((r) => hit(q, r));
    // 숙소는 전국에서도 찾음(이름만 든 작은 색인 → 누른 곳의 칸만 받아 옴)
    if (layer === "stay" && found.length < PAGE) {
      const seen = new Set(found.map((r) => r[0] + "," + r[1] + r[2]));
      const far = (await loadNames(layer)).filter((r) => hit(q, r) && !seen.has(r[0] + "," + r[1] + r[2])).slice(0, PAGE);
      const size = meta.tile;
      const full = await Promise.all(far.map((r) => loadTile(layer, Math.floor(r[0] / size) + "_" + Math.floor(r[1] / size))
        .then((tile) => tile.find((x) => x[0] === r[0] && x[1] === r[1] && x[2] === r[2]))));
      if (my !== seq) return;
      found = found.concat(full.filter(Boolean));
    }
    if (layer === "stay") found = found.filter((r) => (((r[6] || {}).t === "homestay") === stayHome));
    const o = origin();
    // 글자 그대로 맞는 곳을 소리만 비슷한 곳보다 먼저('hongdae'에 홍택원이 앞서지 않게), 그 안에서는 가까운 순
    const plain = q.map(([w]) => [w, ""]);
    plain.whole = q.whole; plain.fwhole = "";
    shown = found.map((r) => Object.assign(place(c, r, o), { loose: hit(plain, r) ? 0 : 1 })).sort((a, b) => a.loose - b.loose || a.d - b.d);
    // 같은 자리에 이름만 다른 중복(호텔롯데 / (주)호텔롯데)은 하나만: 영어 이름처럼 보이는 쪽을 남김
    const eng = (p) => (/[A-Z].*[A-Z]|\s/.test(p.r || "") ? 1 : 0) - (/^\(주\)|주식회사/.test(p.n) ? 1 : 0);
    const best = new Map();
    for (const p of shown) { const k = p.lat + "," + p.lon, b = best.get(k); if (!b || eng(p) > eng(b)) best.set(k, p); }
    shown = onlyOpen(shown.filter((p) => best.get(p.lat + "," + p.lon) === p)); // 이름으로 찾을 때는 가까운 순서 그대로
    shown.forEach((p, i) => { p.i = i; });
    listN = PAGE;
    hint("");
    setSrc("grid", EMPTY);
    gridMode = false;
    drawPlaces();
    select(null);
    checkNet();
    renderList(shown.slice(0, listN), shown.length);
    document.getElementById("nearbyCount").textContent = shown.length && !netErr ? t("count_n").replace("{n}", shown.length.toLocaleString()) : "";
    fitHead();
    if (!shown.length && !netErr && !(openOnly && hasHours())) document.getElementById("list").innerHTML = `<li class="empty">${esc(t("search_none"))}</li>`;
  }

  // ATM 화면의 달러 환율 한 줄. 값(data/usd.json)이 없거나 일주일 넘게 새 값이 없으면 숨긴다
  let usd = null;
  function showUsd() {
    const el = document.getElementById("usdRate");
    el.hidden = true;
    if (cat !== "atm") return;
    // 못 받은 것은 기억하지 않는다(다음에 ATM을 열면 다시 받음)
    if (!usd) usd = fetch("data/usd.json", limit({ cache: "no-cache" })).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).catch(() => { usd = null; return null; });
    usd.then((u) => {
      if (cat !== "atm" || !u || !(u.krw > 0) || !(Date.now() - Date.parse(u.date) < 8 * 864e5)) return;
      el.textContent = "💵 " + t("usd_rate").replace("{r}", Math.round(u.krw).toLocaleString("en-US")).replace("{d}", u.date) + " ";
      // 자료 제공처 약관이 요구하는 링크(글자 그대로)
      const a = document.createElement("a");
      a.href = "https://www.exchangerate-api.com";
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "Rates By Exchange Rate API";
      el.appendChild(a);
      el.hidden = false;
    });
  }

  // 새 종류·새 지역의 자료가 아직 안 왔으면 앞의 목록을 그 자리의 것처럼 두지 않는다(끊김·느린 연결)
  let drawnCat = "", waitShow = 0;
  function showWaiting() {
    shown = [];
    drawnCat = cat; // '불러오는 중'인 채 앞 종류로 돌아가도 제목이 바뀌게
    document.getElementById("nearbyTitle").textContent = t("cat_" + cat);
    document.getElementById("nearbyCount").textContent = "";
    document.getElementById("stayBox").hidden = true;
    document.getElementById("list").innerHTML = `<li class="empty">${esc(t("loading"))}</li>`;
    setSrc("places", EMPTY);
    setSrc("grid", EMPTY);
    fitHead();
  }
  // keep: 지도 핀만 채우고 보던 목록은 그대로 둔다(장소를 눌러 지도가 조금 옮겨졌을 때)
  async function refresh(keep) {
    const my = ++seq;
    const c = catById(cat);
    netSeen = netFail;
    nearby = false;
    // 자료 목록이 오기 전에 누르면 "근처에 없습니다"라고 하지 않고 비워 둔다. 자료가 오면 다시 불린다
    if (!meta && cat !== "events") { const ul = document.getElementById("list"); ul.innerHTML = ""; if (metaFailed) ul.appendChild(netRow()); return; }
    if (mapState === "wait") return; // 지도가 준비되거나 못 받은 것이 정해지면 다시 불린다(최대 4초)
    paintColor(c.hex);
    const atmNote = document.getElementById("atmNote");
    atmNote.hidden = cat !== "atm";
    atmNote.textContent = cat === "atm" ? "💳 " + t("atm_foreign") : "";
    showUsd();
    if (!keep) {
      clearTimeout(waitShow);
      if (drawnCat && drawnCat !== cat) showWaiting(); // 종류를 바꾸면 바로
      // 지역을 옮긴 것은 조금 기다렸다가. '연결 안 됨'만 떠 있을 때(다시 받는 중)는 그대로 둔다
      else waitShow = setTimeout(() => { if (my === seq && document.querySelector("#list li[data-i]")) showWaiting(); }, 1500);
    }
    let layer = cat;
    if (cat === "stay" && stayHome && meta.layers.homestay) layer = "homestay";
    if (query) return searchRefresh(my, c, layer);
    let rows;
    if (mapState !== "ok") {
      rows = cat === "events" ? await loadEvents() : await rowsNear(layer);
    } else if (cat === "events") {
      rows = (await loadEvents()).filter((r) => inBox(viewBox(0.02), r[0], r[1]));
    } else {
      rows = await rowsInView(layer);
    }
    if (my !== seq) return;
    if (rows === null) {
      // 아주 넓게 볼 때: 지역별 개수만 (누르면 그 지역으로 확대)
      const g = await loadGrid(layer);
      if (my !== seq) return;
      const b = viewBox(0.05);
      const feats = g.filter((r) => inBox(b, r[0], r[1])).map((r) => ({ type: "Feature", geometry: { type: "Point", coordinates: [r[1], r[0]] },
        properties: { count: r[2], label: r[2] >= 1000 ? Math.round(r[2] / 100) / 10 + "k" : String(r[2]) } }));
      // 과목을 골랐으면 지역별 숫자(전체를 센 것)는 그리지 않고 목록의 곳만 핀으로
      setSrc("places", EMPTY);
      setSrc("grid", specOn() ? EMPTY : { type: "FeatureCollection", features: feats });
      // 목록은 지도 가운데 근처 구역만 읽어 가까운 순으로 보여 줌
      const near = await rowsAround(layer, 5);
      if (my !== seq) return;
      const o = origin(), box = viewBox(0);
      shown = specRows(near).filter((r) => inBox(box, r[0], r[1])).filter((r) => !(cat === "stay" && layer === "stay") || ((r[6] || {}).t === "homestay") === stayHome)
        .map((r) => place(c, r, o)).sort((a, b) => a.d - b.d);
      shown = openFirst(onlyOpen(shown));
      gridMode = true;
      shown.forEach((p, i) => { p.i = i; });
      listN = PAGE;
      if (specOn()) drawPlaces();
      syncPick();
      const only = openOnly && hasHours();
      hint(only ? t("open_zoom") : ""); // 지역별 숫자는 문 닫은 곳도 센 것이라 알려 줌
      checkNet();
      renderList(shown.slice(0, listN), only || specOn() ? 0 : feats.reduce((a, f) => a + f.properties.count, 0));
      if (!picked) sheet.scrollTop = 0;
      return;
    }
    hint(Date.now() < abroadUntil ? t("abroad") : "");
    if (cat === "stay" && layer === "stay") rows = rows.filter((r) => ((r[6] || {}).t === "homestay") === stayHome);
    rows = specRows(rows);
    const o = origin(), box = viewBox(0);
    const all = [];
    // 행사는 전국에 몇십 건뿐이라 화면 안에 없으면 가까운 순으로 전국 것을 보여 준다(빈 화면 방지)
    farEvents = false;
    if (cat === "events" && mapState === "ok" && !rows.some((r) => inBox(box, r[0], r[1]))) { rows = await loadEvents(); farEvents = true; if (my !== seq) return; }
    for (const r of rows) {
      if (!farEvents && mapState === "ok" && !inBox(box, r[0], r[1])) continue;
      all.push(place(c, r, o));
    }
    all.sort((a, b) => a.d - b.d);
    let near = openFirst(onlyOpen(all));
    // 지도 안에 한 곳도 없으면 가까운 구역의 곳을 보여 준다(12/29 점검 7). 문 연 곳 단추 때문에 빈 것은 그대로 둠
    nearby = false;
    // 방금 받기가 실패했으면 가까운 곳을 또 받느라 기다리지 않고 바로 '연결 안 됨'
    if (!all.length && cat !== "events" && mapState === "ok" && keep !== true && netFail === netSeen) {
      const c0 = map.getCenter();
      let more = await rowsNear(layer, [c0.lat, c0.lng]);
      if (my !== seq) return;
      if (cat === "stay" && layer === "stay") more = more.filter((r) => ((r[6] || {}).t === "homestay") === stayHome);
      more = specRows(more);
      // 지금 보는 자리에서 가까운 순(적히는 거리는 내 위치 기준)
      const off = (p) => distM([c0.lat, c0.lng], [p.lat, p.lon]);
      near = openFirst(onlyOpen(more.map((r) => place(c, r, o)).sort((a, b) => off(a) - off(b))));
      nearby = near.length > 0;
    }
    if (keep === true) {
      const key = (p) => p.lat + "," + p.lon + p.n, had = new Set(shown.map(key));
      shown = shown.concat(near.filter((p) => !had.has(key(p))));
    } else { shown = near; listN = PAGE; }
    shown.forEach((p, i) => { p.i = i; });
    setSrc("grid", EMPTY);
    gridMode = false;
    drawPlaces();
    checkNet();
    if (keep === true) return;
    syncPick();
    renderList(shown.slice(0, listN), shown.length);
    if (!picked) sheet.scrollTop = 0;
    else if (scrollPick) showRow();
    scrollPick = false;
  }

  // 나라 코드(SG, GB...) → 고른 언어의 나라 이름
  function countryName(code) {
    try { return new Intl.DisplayNames([lang === "zh-CN" ? "zh-Hans" : lang === "zh-TW" ? "zh-Hant" : lang], { type: "region" }).of(String(code).toUpperCase()) || code; }
    catch (e) { return code; }
  }

  // ---------- 지금 문 열었나? (계산은 hours.js. 한국 시간 기준, 모르면 null) ----------
  const HOURS_CATS = ["pharmacy", "medical", "museum"]; // 여는 시간 자료가 있는 분류
  const SOON = 60; // 닫히기 몇 분 전부터 알려 줄지
  const openState = (x) => window.KNMHours.state(x);
  let openOnly = false;      // '지금 문 연 곳만' 단추(앱을 새로 열면 꺼진 상태로 시작)
  let unknownRows = [];      // 단추를 켰을 때 뺀, 시간을 모르는 곳
  const hasHours = () => HOURS_CATS.includes(cat);
  function stateTag(p) {
    if (p.st.o === false && p.x && p.x.er) return `<span class="er-tag">🚑 ${esc(t("er_only"))}</span>`; // 외래는 닫혔지만 응급실이 있는 병원(법무 12/23: 외래가 닫힌 것을 꼭 적음)
    if (p.st.o !== false && p.x && p.x.er && isNight()) return `<span class="er-tag">🚑 ${esc(t("has_er"))}</span>`; // 위에 올린 까닭이 보이게
    if (p.st.o === false) return `<span class="shut-tag">${esc(t(p.st.today === "" && p.x && p.x.cl ? "closed_today" : "closed_now"))}</span>`;
    if (p.st.left !== null && p.st.left <= SOON) return `<span class="soon-tag">${esc(t("closes_in").replace("{n}", p.st.left))}</span>`;
    return "";
  }
  const isShut = (p) => p.st.o === false && !p.x.er;
  // 자료 한 줄 → 목록에 쓰는 한 곳
  function place(c, r, o) {
    const x = r[6] || {};
    const p = { cat: c, lat: r[0], lon: r[1], n: r[2], r: r[3], a: r[4], p: r[5], x, d: distM(o, [r[0], r[1]]), st: openState(x) };
    p.shut = isShut(p);
    return p;
  }
  // 단추가 켜져 있으면 문 연 곳만 남기고, 시간을 모르는 곳은 따로 둔다(목록 끝에서 볼 수 있음)
  function onlyOpen(list) {
    unknownRows = [];
    if (!openOnly || !hasHours()) return list;
    unknownRows = list.filter((p) => p.st.o === null);
    return list.filter((p) => p.st.o !== null && !p.shut);
  }
  // 문 닫은 곳은 뒤로(가까운 순서는 그대로). 12/30 점검: 닫은 약국이 연 곳 사이에 섞여 있었음
  // 밤(20시~8시)의 병원 목록은 응급실 있는 곳, 지금 연 곳, 시간 모르는 곳, 닫은 곳 순서(12/31 점검). 같은 묶음 안은 가까운 순
  const isNight = () => { const h = new Date(Date.now() + 9 * 3600e3).getUTCHours(); return h >= 20 || h < 8; };
  const nightRank = (p) => (p.x.er ? 0 : p.st.o === true ? 1 : p.shut ? 3 : 2);
  const openFirst = (list) => (cat === "medical" && isNight() ? list.slice().sort((a, b) => nightRank(a) - nightRank(b))
    : hasHours() ? list.filter((p) => !p.shut).concat(list.filter((p) => p.shut)) : list);
  function drawPlaces() {
    setSrc("places", { type: "FeatureCollection", features: shown.map((p) => ({
      type: "Feature", geometry: { type: "Point", coordinates: [p.lon, p.lat] }, properties: { i: p.i, m: pinImage(p) } })) });
  }
  function showUnknown() {
    shown = shown.concat(unknownRows);
    unknownRows = [];
    shown.forEach((p, i) => { p.i = i; });
    listN = Math.max(listN, shown.length < 200 ? shown.length : listN + PAGE);
    if (!gridMode) drawPlaces();
    renderList(shown.slice(0, listN), shown.length);
  }
  // 화면을 켜 둔 채 시간이 지나면 '닫힘'·'○분 뒤 닫음'만 제자리에서 고친다(목록 순서와 스크롤은 그대로)
  function tickHours() {
    if (!hasHours() || document.hidden || !shown.length) return;
    let moved = false;
    for (const p of shown) { if (!p.st) continue; p.st = openState(p.x); const s = isShut(p); if (s !== p.shut) { p.shut = s; moved = true; } }
    document.querySelectorAll("#list li[data-i]").forEach((li) => {
      const p = shown[+li.dataset.i], tag = li.querySelector(".st");
      if (!p || !tag) return;
      tag.innerHTML = stateTag(p);
      li.classList.toggle("shut", p.shut);
    });
    if (moved && map.getSource("places") && !gridMode) drawPlaces();
  }
  setInterval(tickHours, 30000);
  document.addEventListener("visibilitychange", tickHours);
  const CLOSED_HEX = "#9aa0a6";

  // ---------- 이름·종류 ----------
  function typeLabel(p) {
    const x = p.x || {};
    switch (p.cat.id) {
      case "medical": return t("t_" + (x.t || "clinic"));
      case "stay": return t("t_" + (x.t || "homestay"));
      case "park": return t("t_park_" + (x.t || "park"));
      case "police": return t("t_pol_" + (x.t || "police"));
      case "atm": return t("t_atm_" + (x.t || "atm"));
      case "embassy": return t("t_embassy") + (x.c ? " · " + countryName(x.c) : "");
      case "museum": return t(x.art ? "t_gallery" : "t_museum");
      case "events": return t(x.k === "festival" ? "t_festival" : "t_event");
      case "food": return x.f ? foodType(x.f) : t("t_food");
      default: return t("t_" + p.cat.id);
    }
  }
  function foodType(ko) {
    const map_ = { "한식": "f_korean", "중식": "f_chinese", "중국식": "f_chinese", "일식": "f_japanese", "경양식": "f_western", "양식": "f_western", "분식": "f_snack", "뷔페식": "f_buffet", "기타": "t_food" };
    const k = Object.keys(map_).find((key) => ko.indexOf(key) === 0);
    return k ? t(map_[k]) : ko;
  }
  // 지도 자료에 이름도 은행도 없는 ATM은 자료에 "ATM"으로만 들어 있다(scripts/build_osm.py)
  const noBankAtm = (p) => p.cat.id === "atm" && p.n === "ATM";
  // 로마자 이름. 회사 종류를 소리로 옮긴 말(주식회사 = Jusikhoesa)은 뜻이 없어 뺀다
  function romanTitle(p) {
    const r = spaceRoman(p).replace(/\b(jusikhoesa|yuhanhoesa|nongeobhoesabeobin)\b\s*|\((ju|yu)\)\s*/gi, "").trim();
    return r ? r.charAt(0).toUpperCase() + r.slice(1) : p.n;
  }
  function title(p) {
    if (noBankAtm(p)) return t("atm_unknown");
    if (lang === "ko") return p.n;
    if (p.cat.id === "events") return (p.x && p.x.nm && p.x.nm.off) || p.n;
    const nm = p.x && p.x.nm;
    if (nm) {
      const z = lang === "zh-CN" ? nm["zh-Hans"] || nm.zh : lang === "zh-TW" ? nm["zh-Hant"] || nm.zh : lang === "en" ? nm.off || nm.en : nm[lang];
      if (z || nm.off || nm.en) return z || nm.off || nm.en;
    }
    return p.r ? romanTitle(p) : p.n;
  }
  // 한국어 주소 앞에 붙이는 시·도 영어 이름(확실한 것만. 길 이름까지의 영어 주소는 자료가 없다)
  const AREAS = [["서울", "Seoul"], ["부산", "Busan"], ["대구", "Daegu"], ["인천", "Incheon"], ["전남광주", "Jeonnam-Gwangju"], ["광주광역", "Gwangju"], ["대전", "Daejeon"], ["울산", "Ulsan"], ["세종", "Sejong"],
    ["경기", "Gyeonggi"], ["강원", "Gangwon"], ["충청북", "North Chungcheong"], ["충청남", "South Chungcheong"], ["전북", "Jeonbuk"], ["전라북", "Jeonbuk"], ["전라남", "South Jeolla"], ["경상북", "North Gyeongsang"], ["경상남", "South Gyeongsang"], ["제주", "Jeju"]];
  const GU = {
    Seoul: { 종로구: "Jongno-gu", 중구: "Jung-gu", 용산구: "Yongsan-gu", 성동구: "Seongdong-gu", 광진구: "Gwangjin-gu", 동대문구: "Dongdaemun-gu", 중랑구: "Jungnang-gu", 성북구: "Seongbuk-gu", 강북구: "Gangbuk-gu", 도봉구: "Dobong-gu", 노원구: "Nowon-gu", 은평구: "Eunpyeong-gu", 서대문구: "Seodaemun-gu", 마포구: "Mapo-gu", 양천구: "Yangcheon-gu", 강서구: "Gangseo-gu", 구로구: "Guro-gu", 금천구: "Geumcheon-gu", 영등포구: "Yeongdeungpo-gu", 동작구: "Dongjak-gu", 관악구: "Gwanak-gu", 서초구: "Seocho-gu", 강남구: "Gangnam-gu", 송파구: "Songpa-gu", 강동구: "Gangdong-gu" },
    Busan: { 중구: "Jung-gu", 서구: "Seo-gu", 동구: "Dong-gu", 영도구: "Yeongdo-gu", 부산진구: "Busanjin-gu", 동래구: "Dongnae-gu", 남구: "Nam-gu", 북구: "Buk-gu", 해운대구: "Haeundae-gu", 사하구: "Saha-gu", 금정구: "Geumjeong-gu", 강서구: "Gangseo-gu", 연제구: "Yeonje-gu", 수영구: "Suyeong-gu", 사상구: "Sasang-gu", 기장군: "Gijang-gun" },
    Jeju: { 제주시: "Jeju-si", 서귀포시: "Seogwipo-si" },
  };
  const area = (a) => {
    if (lang === "ko") return "";
    const city = (AREAS.find(([k]) => String(a || "").startsWith(k)) || [])[1];
    if (!city) return "";
    const gu = GU[city] && GU[city][String(a).split(/\s+/)[1]];
    return gu ? gu + ", " + city : city;
  };
  // 로마자로만 보이는 긴 이름은 끝의 종류 낱말을 띄워 읽기 쉽게(한글 이름에 그 낱말이 있을 때만)
  const ROMAN_KIND = [["박물관", "bakmulgwan"], ["미술관", "misulgwan"], ["기념관", "ginyeomgwan"], ["전시관", "jeonsigwan"], ["과학관", "gwahakgwan"], ["문화관", "munhwagwan"], ["도서관", "doseogwan"],
    ["경찰서", "gyeongchalseo"], ["지구대", "jigudae"], ["파출소", "pachulso"], ["약국", "yakguk"], ["한의원", "hanuiwon"], ["의원", "uiwon"], ["병원", "byeongwon"], ["공원", "gongwon"], ["시장", "sijang"]];
  // 소리만 적힌 경찰 이름("Seouljungbu gyeongchalseo")은 종류를 영어로
  const POL = { gyeongchalseo: "Police Station", jigudae: "Police Patrol Division", pachulso: "Police Substation" };
  function policeRoman(r) {
    const m = r.match(/([A-Za-z0-9-]+)\s*(gyeongchalseo|jigudae|pachulso)\s*$/i);
    if (!m) return null;
    const name = m[1].replace(/^seoul(?=[a-z]{3})/i, "");
    return name.charAt(0).toUpperCase() + name.slice(1) + " " + POL[m[2].toLowerCase()];
  }
  function spaceRoman(p) {
    if (p.cat.id === "police") { const v = policeRoman(p.r); if (v) return v; }
    return ROMAN_KIND.reduce((r, [ko, en]) => (p.n.includes(ko) && !(ko === "의원" && p.n.includes("한의원")) ? r.replace(new RegExp("([a-z]{3,})(" + en + ")(?![a-z])", "gi"), "$1 $2") : r), p.r);
  }
  const isRoman = (p) => lang !== "ko" && cat !== "events" && !!p.r && p.r !== p.n && (title(p) === romanTitle(p) || !!(p.x && p.x.sn));
  const koLine = (p) => (isRoman(p) ? `<div class="li-ko" lang="ko">${esc(p.n)}</div>` : "");
  // 박물관 쉬는 날: 자주 나오는 말만 바꾼다. 모르는 말이 하나라도 있으면 원문 그대로,
  // 괄호 속 예외 설명이 있으면 바꾼 글 아래에 원문도 보여 준다
  const CL_DAYS = "일월화수목금토";
  function closedDays(ko) {
    if (lang === "ko") return esc(ko);
    let note = false;
    const body = ko.replace(/\(당일\)/g, "당일").replace(/명절\s*\([^)]*\)/g, "명절").replace(/\([^()]*\)/g, () => { note = true; return ""; });
    const out = [], day = (o) => new Date(2023, 0, o).toLocaleDateString(lang, { weekday: "long" }); // 2023-01-01은 일요일
    for (const raw of body.split(/[+,·/\n]|\s및\s/)) {
      const w = raw.replace(/\s+/g, "").replace(/휴관일?$/, "");
      if (!w) continue;
      let m;
      if ((m = w.match(/^(?:매주)?([일월화수목금토])(?:요일)?$/))) out.push(day(1 + CL_DAYS.indexOf(m[1])));
      else if (/^(1월1일|1\.1\.?|신정)(당일)?$/.test(w)) out.push(new Date(2023, 0, 1).toLocaleDateString(lang, { month: "long", day: "numeric" }));
      else if ((m = w.match(/^(설날?추석|설날?|추석|명절)(당일|날|연휴)?$/))) {
        const long = m[2] === "연휴" ? "_h" : "";
        if (m[1] !== "추석") out.push(t("cl_seollal" + long));
        if (!/^설날?$/.test(m[1])) out.push(t("cl_chuseok" + long));
      } else if (/^(법정|관공서|국정)?공휴일$/.test(w)) out.push(t("cl_ph"));
      else if (/^(매주)?주말$/.test(w)) out.push(t("cl_weekend"));
      else if (w === "연중무휴") out.push(t("cl_none"));
      else return esc(ko);
    }
    if (!out.length) return esc(ko);
    return esc([...new Set(out)].join(" · ")) + (note ? `<small class="cl-orig">${esc(ko)}</small>` : "");
  }
  const kstDay = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 한국 날짜
  function fmtDate(iso, year) {
    try {
      const d = new Date(iso + "T00:00:00");
      return d.toLocaleDateString(lang, year ? { year: "numeric", month: "short", day: "numeric" } : { month: "short", day: "numeric" });
    } catch (e) { return iso; }
  }
  // 2주 넘게 이어지는 행사 가운데 이름·설명에 요일이 적힌 것은 그 요일에만 열림(서초금요음악회)
  function eventDays(p) {
    const x = p.x;
    if (Date.parse(x.e) - Date.parse(x.s) <= 14 * 864e5) return [];
    const text = p.n + " " + (x.ds || "");
    const days = (text.match(/[일월화수목금토](?=요일|요음악|요민속|요공연|요콘서트|요마당|요장터|요상설|요시장)/g) || []).map((d) => "일월화수목금토".indexOf(d));
    if (/주말/.test(text)) days.push(6, 0);
    return [...new Set(days)];
  }
  function todayWord() {
    try { const w = new Intl.RelativeTimeFormat(lang, { numeric: "auto" }).format(0, "day"); return w.charAt(0).toLocaleUpperCase(lang) + w.slice(1); }
    catch (e) { return t("now_on"); }
  }
  function eventWhen(p) {
    const x = p.x;
    const today = kstDay(), now = today.slice(0, 4);
    const year = x.s.slice(0, 4) !== now || x.e.slice(0, 4) !== now; // 해가 걸치거나 올해가 아니면 해를 붙임
    const range = x.s === x.e ? fmtDate(x.s, year) : fmtDate(x.s, year) + " – " + fmtDate(x.e, year);
    const k = new Date(Date.now() + 9 * 3600e3), days = eventDays(p);
    const hm = k.toISOString().slice(11, 16);
    const timed = /^\d\d:\d\d$/.test(x.t1 || "") && /^\d\d:\d\d$/.test(x.t2 || "") && x.t1 < x.t2;
    // '지금 하는 중'은 날짜·요일·시간이 모두 맞을 때만
    const on = x.s <= today && today <= x.e && (!days.length || days.includes(k.getUTCDay())) && (!timed || (x.t1 <= hm && hm < x.t2));
    const names = days.map((d) => new Date(2026, 11, 27 + d).toLocaleDateString(lang, { weekday: "short" })); // 12/27은 일요일
    // 시간이 자료에 없으면 '지금 하는 중'이라 하지 않고 '오늘'이라고만
    const label = timed ? t("now_on") : todayWord();
    return { range: names.length ? range + " · " + names.join(", ") : range, on, label };
  }

  // ---------- 목록 ----------
  let abroadUntil = 0; // '한국 밖' 안내를 보여 주는 동안
  let nearby = false; // 지도 안에 없어 가까운 곳을 보여 주는 중
  let farEvents = false; // 화면 안에 행사가 없어 전국 것을 보여 주는 중('지도 안 N곳'을 쓰지 않음)
  function renderList(items, total, subset) {
    updateSavedBtn();
    const c = catById(cat);
    clearTimeout(waitShow);
    drawnCat = cat;
    document.getElementById("nearbyTitle").textContent = t("cat_" + cat);
    document.getElementById("nearbyCount").textContent = total && !netErr && !nearby && mapState === "ok" && !(farEvents && cat === "events") ? t("count_n").replace("{n}", total.toLocaleString()) : "";
    const ul = document.getElementById("list");
    const box = document.getElementById("stayBox");
    if (cat === "stay") {
      box.hidden = false;
      box.innerHTML = `<button class="btn" type="button" id="stayToggle">${stayHome ? "🏨 " + esc(t("stay_hotels")) : "🏘️ " + esc(t("stay_home_show"))}</button>
        ${stayHome ? `<div class="warn">⚠️ ${esc(t("homestay_warn"))}</div>` : ""}`;
      document.getElementById("stayToggle").onclick = () => { stayHome = !stayHome; refresh(); };
    } else box.hidden = true;
    drawOpenBtn();
    drawSpecBtn();
    drawFindBtn();
    fitHead();
    ul.innerHTML = "";
    if (netErr) ul.appendChild(netRow()); // 일부만 받았을 때도 빠진 곳이 있음을 알림
    if (nearby && !netErr && !subset && items.length) { const li = document.createElement("li"); li.className = "empty"; li.textContent = t("none_in_view"); ul.appendChild(li); }
    if (!items.length) {
      if (netErr) return;
      ul.innerHTML = `<li class="empty">${esc(t(cat === "events" ? "no_events" : openOnly && hasHours() ? "open_none" : "no_results"))}</li>`;
      if (!subset) unknownBtn(ul);
      return;
    }
    if (subset) {
      const back = document.createElement("li");
      back.className = "empty";
      back.innerHTML = `<button class="btn" type="button">${esc(t("show_all"))}</button>`;
      back.querySelector("button").onclick = () => renderList(shown.slice(0, listN), shown.length);
      ul.appendChild(back);
    }
    items.forEach((p) => {
      let sub = [typeLabel(p), lang === "ko" ? p.a : noBankAtm(p) || isRoman(p) ? "" : p.n].filter((v) => v && String(v).trim()).join(" · ");
      let depts = "";
      if (cat === "medical" && p.x.d && p.x.d.length) {
        const raw = p.x.d.map((d) => (typeof d === "number" ? (meta.depts || [])[d] : d)).filter(Boolean);
        // 과목을 골랐으면 그 과목을 줄 맨 앞에(잘려도 왜 나왔는지 보이게)
        if (specOn()) { const re = SPECS.find((x) => x[0] === spec)[2]; raw.sort((a, b) => re.test(normDept(b)) - re.test(normDept(a))); }
        const names = [...new Set(raw.map(dept))];
        depts = names.slice(0, 5).join(", ") + (names.length > 5 ? " +" + (names.length - 5) : "");
      }
      let badge = "";
      if (cat === "events") {
        const w = eventWhen(p);
        sub = w.range + " · " + (area(p.a) || p.x.pl || p.a);
        if (w.on) badge = `<span class="now">${esc(w.label)}</span>`;
      }
      // 박물관은 요일별 자료가 없어도 운영 시간은 있다. 시간을 보여 주고 쉬는 날은 상세에서 보게 한다
      if (cat === "museum" && p.st.o === null && p.x.hw) sub = p.x.hw + " · " + t("see_details") + " · " + sub;
      else if (hasHours() && p.st.o === null) sub = t("hours_unknown") + " · " + sub; // 모르는 곳은 닫힌 것처럼 보이지 않게 글자로만
      const li = document.createElement("li");
      li.dataset.i = p.i;
      if (p.shut) li.classList.add("shut");
      if (picked && pickKey(picked) === pickKey(p)) li.classList.add("on");
      // 응급실 딱지는 이름 줄 밖에(320폭에서 이름을 가리지 않게)
      const tag = `<span class="st">${stateTag(p)}</span>`, apart = tag.includes("er-tag");
      if (!apart) badge = tag + badge;
      li.innerHTML = `<span class="num">${catIcon(cat)}</span>
        <div class="li-main">${apart ? tag : ""}<div class="li-name${isRoman(p) ? " two" : ""}">${badge}${esc(title(p))}</div>${koLine(p)}<div class="li-sub">${PIN_SVG}${esc(sub)}</div>${depts ? `<div class="li-dept">🩺 ${esc(depts)}</div>` : ""}</div>
        <span class="li-dist">${showDist(p.d)}</span>`;
      li.addEventListener("click", () => { select(p); openDetail(p); });
      ul.appendChild(li);
    });
    if (!subset && shown.length > items.length) {
      const more = document.createElement("li");
      more.className = "empty";
      more.innerHTML = `<button class="btn" type="button">${esc(t("show_more"))} (${(shown.length - items.length).toLocaleString()})</button>`;
      more.querySelector("button").onclick = () => { listN += PAGE; renderList(shown.slice(0, listN), shown.length); };
      ul.appendChild(more);
    } else if (!subset) unknownBtn(ul);
  }
  function unknownBtn(ul) {
    if (!unknownRows.length) return;
    const li = document.createElement("li");
    li.className = "empty";
    li.innerHTML = `<button class="btn" type="button">${esc(t("unknown_more").replace("{n}", unknownRows.length.toLocaleString()))}</button>`;
    li.querySelector("button").onclick = showUnknown;
    ul.appendChild(li);
  }
  function drawOpenBtn() {
    const b = document.getElementById("openBtn");
    b.hidden = !hasHours();
    b.textContent = t("open_only");
    b.setAttribute("aria-pressed", String(openOnly));
  }
  document.getElementById("openBtn").addEventListener("click", () => { openOnly = !openOnly; drawOpenBtn(); sheet.scrollTop = 0; refresh(); });

  // ---------- 병원 진료 과목 고르기(12/31 사장님 '추천대로': 단추 하나를 누르면 아홉 칸) ----------
  const SPECS = [["all", "✚"], ["dental", "🦷", /치과|구강|치주/], ["skin", "🧴", /^피부과$/], ["internal", "🩺", /^내과$/], ["ent", "👂", /^이비인후과$/],
    ["ortho", "🦴", /^정형외과$/], ["eye", "👁️", /^안과$/], ["child", "🧒", /^소아청소년과$/], ["kmed", "🌿", /^(한의|한방|침구|사상)/]];
  // [단추 이름, 전체, 치과, 피부과, 내과, 이비인후과, 정형외과, 안과, 소아과, 한의원]
  const SPEC_NAMES = {
    en: ["Specialty", "All", "Dental", "Skin", "Internal", "ENT", "Orthopedics", "Eye", "Children", "Korean medicine"],
    ja: ["診療科", "すべて", "歯科", "皮膚科", "内科", "耳鼻科", "整形外科", "眼科", "小児科", "韓方"],
    "zh-CN": ["科室", "全部", "牙科", "皮肤科", "内科", "耳鼻喉", "骨科", "眼科", "儿科", "韩医"],
    "zh-TW": ["科別", "全部", "牙科", "皮膚科", "內科", "耳鼻喉", "骨科", "眼科", "兒科", "韓醫"],
    fr: ["Spécialité", "Tout", "Dentiste", "Peau", "Interne", "ORL", "Orthopédie", "Yeux", "Enfants", "Médecine coréenne"],
    es: ["Especialidad", "Todo", "Dentista", "Piel", "Interna", "Otorrino", "Traumatología", "Ojos", "Niños", "Medicina coreana"],
    pt: ["Especialidade", "Tudo", "Dentista", "Pele", "Clínica médica", "Otorrino", "Ortopedia", "Olhos", "Crianças", "Medicina coreana"],
    de: ["Fachgebiet", "Alle", "Zahnarzt", "Haut", "Innere", "HNO", "Orthopädie", "Augen", "Kinder", "Koreanische Medizin"],
    ru: ["Профиль", "Все", "Стоматолог", "Кожа", "Терапевт", "ЛОР", "Ортопед", "Глаза", "Дети", "Корейская медицина"],
    ko: ["진료 과목", "전체", "치과", "피부과", "내과", "이비인후과", "정형외과", "안과", "소아과", "한의원"],
  };
  // 머리 단추에는 좁은 화면에서도 안 잘리는 짧은 말
  const SPEC_SHORT = { fr: "Coréenne", es: "Coreana", pt: "Coreana", de: "Koreanisch", ru: "Корейская" };
  let spec = ""; // 고른 과목(빈 값 = 전체). 병원 화면을 벗어나면 풀림
  const specName = (i) => (SPEC_NAMES[lang] || SPEC_NAMES.en)[i];
  const specOn = () => cat === "medical" && !!spec;
  // 과목 정보가 없는 병원은 '전체'에서만 보임
  function specRows(rows) {
    if (!specOn()) return rows;
    const re = SPECS.find((x) => x[0] === spec)[2];
    return rows.filter((r) => rowDepts(r).some((d) => re.test(d)));
  }
  function drawSpecBtn() {
    const b = document.getElementById("specBtn");
    b.hidden = cat !== "medical";
    b.textContent = (spec ? (spec === "kmed" && SPEC_SHORT[lang]) || specName(1 + SPECS.findIndex((x) => x[0] === spec)) : specName(0)) + " ▾";
    b.classList.toggle("on", !!spec);
  }
  const closeSpec = () => { document.getElementById("spec").hidden = true; };
  document.getElementById("specBtn").addEventListener("click", () => {
    document.getElementById("specList").innerHTML = `<h2>${esc(specName(0))}</h2><div class="menu-grid spec-grid">${SPECS.map(([k, icon], i) =>
      `<button type="button" data-spec="${k}" aria-pressed="${(spec || "all") === k}"><span aria-hidden="true">${icon}</span>${esc(specName(i + 1))}</button>`).join("")}</div>
      <button type="button" class="btn" id="specClose">${esc(t("close"))}</button>`;
    document.getElementById("spec").hidden = false;
  });
  document.getElementById("spec").addEventListener("click", (e) => {
    if (e.target.id === "spec" || e.target.closest("#specClose")) { closeSpec(); return; }
    const b = e.target.closest("[data-spec]");
    if (!b) return;
    spec = b.dataset.spec === "all" ? "" : b.dataset.spec;
    closeSpec();
    drawSpecBtn();
    document.getElementById("sheet").scrollTop = 0;
    refresh();
  });

  // ---------- 돋보기(12/29 사장님 '가'): 이름을 알고 찾는 숙소·대사관·볼거리에만 ----------
  const FIND_CATS = ["stay", "embassy", "events", "museum"];
  let searchOpen = false, upBeforeSearch = false;
  function drawFindBtn() {
    const b = document.getElementById("findBtn");
    b.hidden = mapNote || !FIND_CATS.includes(cat);
    b.setAttribute("aria-expanded", String(searchOpen));
    b.setAttribute("aria-label", t("search_ph"));
    document.getElementById("findRow").hidden = !(searchOpen || mapNote);
  }
  function openSearch() {
    searchOpen = true;
    upBeforeSearch = listUp;
    drawFindBtn();
    setListUp(true); // 글자판이 올라와도 검색 칸이 보이게
    sheet.scrollTop = 0;
    document.getElementById("q").focus();
    fitHead();
  }
  function closeSearch() {
    if (!searchOpen && !query) return false;
    const wasOpen = searchOpen; // 지도 없는 화면에서는 검색 칸이 늘 떠 있어 '연 적'이 없어도 검색어가 있음
    searchOpen = false;
    const box = document.getElementById("q"), had = query;
    box.value = ""; box.blur(); query = "";
    document.getElementById("qClear").hidden = true;
    drawFindBtn();
    if (wasOpen) setListUp(upBeforeSearch);
    if (had) refresh();
    return true;
  }
  document.getElementById("findBtn").addEventListener("click", () => { if (!closeSearch()) openSearch(); });
  // 머리줄이 좁은 화면·긴 말에서 넘치면: 글자를 줄이고, 그래도 넘치면 분류 이름(위 단추에 이미 있음)을 숨긴다
  // 과목 단추까지 있는 병원은 숨기지 않고 두 줄(이름·곳 수 / 단추)로 나눈다
  function fitHead() {
    const h = document.getElementById("sheetHead"), n = document.getElementById("nearbyCount");
    h.classList.remove("tight", "tighter", "two");
    const over = () => h.scrollWidth > h.clientWidth + 1 || n.scrollWidth > n.clientWidth + 1;
    if (!over()) return;
    if (!document.getElementById("specBtn").hidden) {
      h.classList.add("two");
      if (over()) h.classList.add("tight");
      return;
    }
    h.classList.add("tight");
    if (over()) h.classList.add("tighter");
  }
  addEventListener("resize", () => fitHead());

  // ---------- 저장한 곳(12/22) ----------
  // 이 휴대폰(localStorage)에만 저장. 최대 50곳. 서버로 보내지 않음
  const SAVE_KEY = "knm-saved";
  // 한 줄씩 검사: 잘못된 줄만 빼서 knm-saved.broken에 보관하고 나머지는 살린다(점검 기준 12/22)
  let savedBad = false; // 통째로 읽지 못했으면 덮어쓰지 않음
  const okRow = (v) => v && typeof v === "object" && typeof v.id === "string" && typeof v.c === "string" && Number.isFinite(v.lat) && Number.isFinite(v.lon);
  function keepBroken(rows) { try { const b = JSON.parse(store.get(SAVE_KEY + ".broken") || "[]"); store.set(SAVE_KEY + ".broken", JSON.stringify((Array.isArray(b) ? b : []).concat(rows).slice(-50))); } catch (e) { /* 보관 실패는 무시 */ } }
  function savedList() {
    const raw = store.get(SAVE_KEY);
    if (!raw) return [];
    let v;
    try { v = JSON.parse(raw); } catch (e) { if (!savedBad) { savedBad = true; keepBroken([raw]); } return []; }
    if (!Array.isArray(v)) { if (!savedBad) { savedBad = true; keepBroken([v]); } return []; }
    const good = v.filter(okRow);
    if (good.length !== v.length) { keepBroken(v.filter((r) => !okRow(r))); store.set(SAVE_KEY, JSON.stringify(good)); }
    return good;
  }
  const savedId = (p) => p.cat.id + ":" + p.lat.toFixed(5) + "," + p.lon.toFixed(5);
  function isSaved(p) { const id = savedId(p); return savedList().some((v) => v.id === id); }
  function toggleSaved(p) {
    const id = savedId(p);
    let l = savedList();
    if (l.some((v) => v.id === id)) l = l.filter((v) => v.id !== id);
    else l.unshift({ id, c: p.cat.id, lat: p.lat, lon: p.lon, n: p.n, r: p.r, a: p.a, p: p.p, x: p.x || {} });
    if (savedBad) { store.set(SAVE_KEY + ".old", store.get(SAVE_KEY) || ""); savedBad = false; } // 깨진 원본은 .old로 남기고 새로 저장
    store.set(SAVE_KEY, JSON.stringify(l.slice(0, 50)));
    updateSavedBtn();
  }
  function updateSavedBtn() {
    const b = document.getElementById("savedBtn");
    if (!b) return;
    const n = savedList().length;
    b.hidden = !n;
    b.textContent = "★ " + t("saved_title") + " " + n;
  }
  function openSaved() {
    const l = savedList().map((v) => ({ cat: catById(v.c), lat: v.lat, lon: v.lon, n: v.n, r: v.r, a: v.a, p: v.p, x: v.x || {}, d: me ? distM(me, [v.lat, v.lon]) : null })).filter((v) => v.cat);
    document.getElementById("phraseList").innerHTML = `<h2>★ ${esc(t("saved_title"))}</h2>
      <p class="lead">${esc(t("saved_note"))}</p>
      <ul class="saved-list">${l.map((p, k) => `<li data-k="${k}"><span class="num" style="background:${p.cat.hex}">${p.cat.icon}</span>
        <div class="li-main"><div class="li-name">${esc(title(p))}</div><div class="li-sub">${esc([typeLabel(p), area(p.a), p.a].filter(Boolean).join(" · "))}</div></div>
        <span class="li-dist">${p.d != null ? fmtDist(p.d) : ""}</span></li>`).join("")}</ul>
      <div class="btns"><button class="btn wide" type="button" id="phClose">${esc(t("close"))}</button></div>`;
    const box = document.getElementById("phraseList");
    box.querySelectorAll(".saved-list li").forEach((li) => li.addEventListener("click", () => {
      const p = l[+li.dataset.k];
      document.getElementById("phrases").hidden = true;
      select(p);
      openDetail(p);
    }));
    document.getElementById("phrases").hidden = false;
    document.getElementById("phClose").onclick = () => { document.getElementById("phrases").hidden = true; };
  }

  // ---------- 상세 ----------
  function row(label, html) { return `<div class="row"><b>${esc(label)}</b>${html}</div>`; }
  // OpenStreetMap에서 온 전화번호는 적는 방식이 제각각이라("+82 02-…", "+82 (0) 2 …") 그대로 걸면 연결되지 않을 수 있다.
  // 국내 번호(02-725-2487)로 맞추고, 자릿수가 맞지 않는 번호는 빈 값을 돌려 전화 단추를 내지 않는다(12/16 승인분).
  function cleanTel(raw) {
    const first = String(raw || "").split(/[;,\/~]/)[0];
    let d = first.replace(/\D/g, "");
    if (/^\s*(\+|00)\s*82/.test(first)) d = d.replace(/^(00)?82/, "");
    else if (/^\s*\+/.test(first)) return "";
    if (/^1[568]\d{6}$/.test(d)) return d.slice(0, 4) + "-" + d.slice(4); // 대표번호 1588-0000
    if (/^1\d{2,3}$/.test(d)) return d;                                    // 112, 119, 1345
    d = d.replace(/^0+/, "");
    const m = d.match(/^(2)(\d{3}|[2-68]\d{3})(\d{4})$/) || d.match(/^([3-6]\d|70|10)(\d{3,4})(\d{4})$/);
    return m ? `0${m[1]}-${m[2]}-${m[3]}` : "";
  }
  const OSM_CATS = ["embassy", "police", "atm"];
  // 지도 자료의 번호가 자릿수부터 틀린 대사관: 각 대사관 공식 누리집 번호(2026-12-23 확인). 지도 자료가 고쳐지면 그쪽을 쓴다.
  // seoul.thaiembassy.org · norway.no · mzv.gov.cz/seoul · seul.consulado.gov.co
  const EMB_TEL = { TH: "02-790-2955", NO: "02-727-7100", CZ: "02-725-6765", CO: "02-720-1361" };

  // ---------- 화장실 상태 단추(사장님 12/24) ----------
  // '깨끗했어요 / 잠겨 있었어요'의 화장실별 하루 횟수만 센다. 사람·기기·내 위치는 보내지 않음.
  // 단추는 내 위치가 300m 안일 때만(거리는 휴대폰 안에서만 잼), 한 화장실에 하루 한 번.
  // 같은 주소에 화장실이 여럿이라 위치만으로는 구분되지 않아 이름을 줄인 값을 붙인다.
  const TOILET_NEAR = 300, TOILET_WAIT = 5000, TOILET_KEY = "knm-toilet-tap";
  let toiletSeen = null, toiletAt = 0, toiletWait = null;
  function toiletId(p) {
    let h = 0x811c9dc5;
    for (const b of new TextEncoder().encode(p.n)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
    return p.lat.toFixed(5) + "," + p.lon.toFixed(5) + "#" + h.toString(16).padStart(8, "0");
  }
  // 오늘 누른 것만 남긴다
  function toiletMine() {
    try { const v = JSON.parse(store.get(TOILET_KEY) || "{}"); return v && v.day === kstDay() && v.ids && typeof v.ids === "object" ? v : { day: kstDay(), ids: {} }; } catch (e) { return { day: kstDay(), ids: {} }; }
  }
  // 어느 화장실을 보는지 알리지 않으려고 전국 것을 한 번에 받는다(10분 동안 다시 씀)
  async function toiletRecent() {
    if (toiletSeen && Date.now() - toiletAt < 6e5) return toiletSeen;
    const r = await rpc("knm_toilet_recent", {});
    if (!r.ok) throw new Error(r.status);
    toiletSeen = new Map((await r.json()).map((v) => [v.p, v]));
    toiletAt = Date.now();
    return toiletSeen;
  }
  // 5초 안에는 취소할 수 있고, 그 뒤나 화면을 떠날 때 보낸다
  function toiletSend() {
    if (!toiletWait) return;
    const w = toiletWait;
    toiletWait = null;
    clearTimeout(w.timer);
    rpc("knm_toilet_tap", { p: w.id, v: w.v }).catch(() => {});
    if (w.done) w.done();
  }
  window.addEventListener("pagehide", toiletSend);
  document.addEventListener("visibilitychange", () => { if (document.hidden) toiletSend(); });
  async function drawToilet(p) {
    const box = document.getElementById("toiletBox"), id = toiletId(p);
    let seen, same = 0;
    try { seen = await toiletRecent(); } catch (e) { return; } // 서버에 닿지 않으면 숫자도 단추도 내지 않음
    if ((seen.get(id) || {}).off) return; // 요청을 받아 뺀 곳은 단추도 횟수도 내지 않음
    if (seen.has(id)) { // 이름과 위치가 똑같이 적힌 화장실이 여럿이면 횟수가 합쳐지므로 그렇다고 적음
      const size = meta.tile;
      same = (await loadTile("toilet", Math.floor(p.lat / size) + "_" + Math.floor(p.lon / size))).filter((r) => r[0] === p.lat && r[1] === p.lon && r[2] === p.n).length;
    }
    if (!box.isConnected) return;
    const n = seen.get(id), near = me && distM(me, [p.lat, p.lon]) <= TOILET_NEAR;
    const label = { clean: "✨ " + t("tl_clean"), locked: "🔒 " + t("tl_locked") };
    const draw = () => {
      const v = toiletMine().ids[id], undo = toiletWait && toiletWait.id === id;
      const count = n ? [n.clean ? label.clean + " " + n.clean : "", n.locked ? label.locked + " " + n.locked : ""].filter(Boolean) : [];
      let html = count.length ? `<div class="tl-sum"><b>${esc(t("tl_week"))}</b>${count.map((c) => `<span>${esc(c)}</span>`).join("")}</div>${same > 1 ? `<div class="tl-note">${esc(t("tl_same"))}</div>` : ""}<div class="tl-note">${esc(t("tl_note"))}</div>` : "";
      if (v) html += `<div class="tl-thanks" role="status">✅ ${esc(t("tl_thanks"))} · ${esc(label[v] || "")}${undo ? `<button class="btn" type="button" data-undo>${esc(t("tl_undo"))}</button>` : ""}</div>`;
      else if (near) html += `<div class="tl-q">${esc(t("tl_q"))}</div><div class="tl-btns">${["clean", "locked"].map((k) => `<button class="btn" type="button" data-v="${k}">${esc(label[k])}</button>`).join("")}</div>`;
      box.innerHTML = html;
      box.hidden = !html;
    };
    box.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const mine = toiletMine();
      if (b.dataset.v && !mine.ids[id]) {
        toiletSend(); // 다른 화장실에서 기다리던 것이 있으면 먼저 보냄
        mine.ids[id] = b.dataset.v;
        toiletWait = { id, v: b.dataset.v, timer: setTimeout(toiletSend, TOILET_WAIT), done: () => { if (box.isConnected) draw(); } };
      } else if ("undo" in b.dataset && toiletWait && toiletWait.id === id) {
        clearTimeout(toiletWait.timer);
        toiletWait = null;
        delete mine.ids[id];
      }
      store.set(TOILET_KEY, JSON.stringify(mine));
      draw();
    };
    draw();
  }

  function openDetail(p) {
    try { if (window.gg) window.gg.use(); } catch (e) { /* 무시 */ } // 장소를 열어 본 횟수만(어느 장소인지는 보내지 않음)
    const x = p.x || {};
    const tel = OSM_CATS.includes(p.cat.id) ? cleanTel(p.p) || (p.cat.id === "embassy" && p.p && EMB_TEL[x.c]) || "" : p.p;
    let extra = "";
    // 병원·약국: 오늘 진료시간(국립중앙의료원 자료가 짝지어진 곳만)
    const hs = HOURS_CATS.includes(p.cat.id) ? openState(x) : null;
    const tag = hs ? " " + stateTag({ st: hs, x }) : "";
    if (x.w) extra += row(t("today_hours"), (hs.today === null ? esc(t("hours_unknown")) : hs.today ? esc(hs.today) : esc(t("closed_today"))) + tag);
    if (x.er) extra += row("🚑", esc(t("has_er"))) + `<div class="row hours-note">${esc(t("er_note"))}</div>`;
    if (p.cat.id === "embassy" && tel) extra += `<div class="row">📞 ${esc(tel)}</div>`;
    if (p.cat.id === "wifi") {
      if (x.ssid) extra += row(t("ssid"), esc(x.ssid));
    } else if (p.cat.id === "toilet") {
      if (x.o && !window.KNMHours.old(x.rd)) extra += row(t("open_hours"), esc(x.o) + tag);
      if (x.rd) extra += row(t("record_date"), esc(x.rd));
      if (x.q) extra += `<div class="warn">⚠️ ${esc(t("loc_unsure"))}</div>`; // 자료의 위치와 주소가 크게 다른 곳(scripts/fix_toilets.py)
      const tags = [x.h ? t("accessible") : "", x.b ? t("diaper") : ""].filter(Boolean);
      if (tags.length) extra += `<div class="tags">${tags.map((s) => `<span>${esc(s)}</span>`).join("")}</div>`;
    } else if (p.cat.id === "medical" && x.d && x.d.length) {
      const names = x.d.map((d) => (typeof d === "number" ? (meta.depts || [])[d] : d)).filter(Boolean);
      extra += row(t("departments"), `<div class="tags">${names.map((d) => `<span>${esc(dept(d))}</span>`).join("")}</div>`);
    } else if (p.cat.id === "stay") {
      if (x.t === "homestay") extra += `<div class="warn">⚠️ ${esc(t("homestay_warn"))}</div>`;
      if (x.rm) extra += row(t("rooms"), String(x.rm));
      if (!p.p) extra += `<div class="row" style="color:var(--sub)">${esc(t("no_phone"))}</div>`;
    } else if (p.cat.id === "food" && x.m) {
      extra += row(t("menu"), esc(x.m));
    } else if (p.cat.id === "museum") {
      if (x.hw) extra += row(t("open_hours"), esc(x.hw) + tag);
      if (x.he) extra += row(t("hol_hours"), esc(x.he));
      if (x.cl) extra += row(t("closed_days"), closedDays(x.cl));
      if (x.fee) extra += row(t("fee"), x.fee === "0" ? esc(t("free")) : esc(x.fee) + "₩");
      if (x.rd) extra += row(t("record_date"), esc(x.rd));
    } else if (p.cat.id === "events") {
      const w = eventWhen(p);
      extra += row(t("dates"), esc(w.range) + (w.on ? ` <span class="now">${esc(w.label)}</span>` : ""));
      if (x.t1) extra += row(t("time"), esc(x.t1 + (x.t2 ? " – " + x.t2 : "")));
      if (x.pl) extra += row(t("place"), esc(x.pl));
      if (x.fee) extra += row(t("fee"), x.fee === "무료" && lang !== "ko" ? esc(t("free")) : esc(x.fee));
      if (x.ds) extra += row(t("about"), esc(x.ds));
    }
    if (p.cat.id === "atm") extra += `<div class="atm-note" style="margin:8px 0">💳 ${esc(t("atm_foreign"))}</div>`;
    if (hs && (x.w || x.o)) extra += `<div class="row hours-note">${esc(t("hours_note"))}${p.p && p.cat.id !== "toilet" ? " " + esc(t("call_first")) : ""}</div>`;
    else if (hs && !(p.cat.id === "museum" && x.hw)) extra += `<div class="row hours-note">${esc(t("hours_unknown"))}</div>`;
    const needTr = lang !== "ko" && (p.cat.id === "events" || p.cat.id === "food" || p.cat.id === "museum");
    const trText = [p.n, x.ds || x.m || "", x.fee || ""].filter(Boolean).join("\n");
    const showCall = tel && p.cat.id !== "wifi" && p.cat.id !== "toilet";
    // 네이버는 작은 업소 이름은 못 찾는 경우가 많아, 도로명 주소(층·호수·괄호 뺀 것)로 검색
    const roadAddr = (p.a || "").split(",")[0].replace(/\(.*$/, "").replace(/\s+/g, " ").replace(/\s+\d+층.*$/, "").trim();
    const naver = `https://map.naver.com/p/search/${encodeURIComponent(roadAddr || p.n)}`;
    const byAddr = p.cat.id === "toilet" && x.q && roadAddr; // 위치가 의심되면 좌표 대신 주소로 연다
    const google = `https://www.google.com/maps/dir/?api=1&destination=${byAddr ? encodeURIComponent(roadAddr) : `${p.lat},${p.lon}`}`;
    const kakao = byAddr ? `https://map.kakao.com/link/search/${encodeURIComponent(roadAddr)}` : `https://map.kakao.com/link/to/${encodeURIComponent(p.n)},${p.lat},${p.lon}`;
    const agoda = AFF.agodaCj ? AFF.agodaCj + encodeURIComponent(`https://www.agoda.com/search?textToSearch=${encodeURIComponent(p.n)}`) : "";
    const roomSearch = `https://www.google.com/search?q=${encodeURIComponent((p.r && p.r !== p.n ? p.r + " " : "") + p.n + " " + roadAddr)}`;
    document.getElementById("detailCard").innerHTML = `
      <button class="card-x" type="button" id="btnX" aria-label="${esc(t("close"))}">✕</button>
      <div class="card-in">
      <span class="badge" style="background:${p.cat.hex}">${esc(typeLabel(p))}</span>
      <h2>${esc(title(p))}</h2>
      ${title(p) !== p.n && !noBankAtm(p) ? `<div class="ko">${esc(p.n)}</div>` : ""}
      ${p.cat.id === "museum" ? `<button type="button" class="mu-jump" id="muJump" hidden></button>` : ""}
      <div class="row">${area(p.a) ? `<b>${area(p.a)}</b> ` : ""}${esc(p.a)}</div>
      ${extra}
      ${p.cat.id === "toilet" ? `<div id="toiletBox" class="toilet-box" hidden></div>` : ""}
      ${p.cat.id === "museum" ? `<div id="museumBox" class="museum-box" hidden></div>` : ""}
      <div class="btns">
        ${showCall ? `<a class="btn primary wide" href="tel:${esc(OSM_CATS.includes(p.cat.id) ? tel.replace(/^0/, "+82").replace(/-/g, "") : tel)}">📞 ${esc(t("call"))}</a>` : ""}
        <a class="btn two" href="${naver}" target="_blank" rel="noopener"><span>🔎 Naver Map</span><small>${esc(t("find_addr"))}</small></a>
        <a class="btn two" href="${kakao}" target="_blank" rel="noopener"><span>🧭 Kakao Map</span><small>${esc(t(byAddr ? "find_addr" : "directions"))}</small></a>
        <button class="btn wide" type="button" id="btnDriver">🚕 ${esc(t("show_driver"))}</button>
        <button class="btn wide" type="button" id="btnMore" aria-expanded="false">${esc(t("more"))} ▾</button>
        <div class="btns more-btns" id="moreBtns" hidden>
        <button class="btn" type="button" id="btnCopy">📋 ${esc(t("copy_ko"))}</button>
        <button class="btn" type="button" id="btnSave">${isSaved(p) ? "★ " + esc(t("saved")) : "☆ " + esc(t("save"))}</button>
        <a class="btn" href="${google}" target="_blank" rel="noopener">🧭 Google Maps</a>
        ${p.cat.id === "stay" && agoda && x.t !== "homestay" ? `<a class="btn primary" href="${agoda}" target="_blank" rel="noopener sponsored">🏨 ${esc(t("book_agoda"))}</a>` : ""}
        ${p.cat.id === "stay" ? `<a class="btn" href="${roomSearch}" target="_blank" rel="noopener">🔎 ${esc(t("check_rooms"))}</a>` : ""}
        ${p.cat.id === "stay" && lang !== "ko" ? `<button class="btn" type="button" id="btnRoomCard">🛏️ ${esc(((PHRASES.find((x) => x.id === "room") || {}).title || [])[pIdx()] || "Room for tonight?")}</button>
        <a class="btn" href="tel:1330">🗣️ 1330 ${esc(t("sos_1330"))}</a>
        <div class="row aff-note" style="grid-column:1/-1">${esc(t("sos_interp_do"))}</div>` : ""}
        ${needTr ? `<a class="btn" href="${trLink(trText)}" target="_blank" rel="noopener">🌐 ${esc(t("translate"))}</a>` : ""}
        ${x.url && /^https?:/.test(x.url) ? `<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">🔗 ${esc(t("website"))}</a>` : ""}
        ${p.cat.id === "stay" && agoda && x.t !== "homestay" ? `<div class="row aff-note">${esc(t("aff_note"))}</div>` : ""}
        </div>
      </div></div>`;
    fitCard(); // 창을 띄우기 전에 높이를 정한다(띄운 뒤 줄이면 뒤 지도가 회색으로 남는 일이 있음)
    document.getElementById("detail").hidden = false;
    showPicked(p);
    if (p.cat.id === "toilet") drawToilet(p);
    if (p.cat.id === "museum") drawMuseum(p);
    document.getElementById("btnX").onclick = closeDetail;
    document.getElementById("btnMore").onclick = (ev) => {
      const b = document.getElementById("moreBtns");
      b.hidden = !b.hidden;
      ev.currentTarget.setAttribute("aria-expanded", String(!b.hidden));
      ev.currentTarget.textContent = t("more") + (b.hidden ? " ▾" : " ▴");
      if (!b.hidden) b.scrollIntoView({ block: "nearest" });
    };
    document.getElementById("btnDriver").onclick = () => openDriver(p);
    document.getElementById("btnSave").onclick = (ev) => { toggleSaved(p); ev.currentTarget.textContent = isSaved(p) ? "★ " + t("saved") : "☆ " + t("save"); };
    const rc = document.getElementById("btnRoomCard"); // 12/20 사장님: 말이 안 통하는 숙소 직원에게 보여줄 카드
    if (rc) rc.onclick = () => showPhrase("room");
    document.getElementById("btnCopy").onclick = (ev) => copyText(p.n + "\n" + p.a, ev.currentTarget);
  }
  function copyText(text, btn) {
    const done = () => { if (btn) btn.textContent = "✅ " + t("copied"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { /* 무시 */ }
    ta.remove();
  }

  // ---------- 부탁 카드 ----------
  const pIdx = () => DEPT_ORDER.indexOf(lang);
  // ---------- 한국 번호 없이 쓰는 서비스(nonum.js) ----------
  const nn = (k) => { const N = window.NONUM; if (!N) return ""; return (N.t[lang] || N.t.en)[k] || N.t.en[k]; };
  function openNoNum() {
    const N = window.NONUM; if (!N) return;
    document.getElementById("phraseList").innerHTML = `<h2>📵 ${esc(nn(1))}</h2>
      <p class="lead">${esc(nn(2))} ${esc(nn(12))}</p>
      <ul class="nonum-list">${N.items.map((it, k) => `<li><div class="nn-head"><span class="nn-ic">${it.icon}</span><b>${esc(it.name)}</b></div>
        <p>${esc(nn(3 + k))}</p><a href="${it.url}" target="_blank" rel="noopener">${esc(nn(it.src === "kto" ? 13 : it.src === "news" ? 14 : 10))} ↗</a></li>`).join("")}</ul>
      <p class="lead">🗣️ ${esc(nn(9))} <a href="tel:1330">📞 1330</a></p>
      <p class="nn-note">${esc(nn(11))}</p>
      <div class="btns"><button class="btn" type="button" id="nnBack">← ${esc(t("help_btn"))}</button><button class="btn" type="button" id="phClose">${esc(t("close"))}</button></div>`;
    document.getElementById("phrases").hidden = false;
    document.getElementById("phraseList").scrollTop = 0;
    document.getElementById("nnBack").onclick = openPhrases;
    document.getElementById("phClose").onclick = () => { document.getElementById("phrases").hidden = true; };
  }
  function openPhrases() {
    const i = pIdx();
    document.getElementById("phraseList").innerHTML = `<div class="st-head"><h2>💬 ${esc(t("help_btn"))}</h2><button type="button" class="sos-info" aria-label="info" aria-expanded="false">i</button><button type="button" class="st-x" id="phX" aria-label="${esc(t("close"))}">✕</button></div>
      <div class="sos-notes" hidden><p class="lead">${esc(t("help_note"))}</p><p class="lead">${esc(t("st_info"))}</p></div>
      <h3 class="st-h">${esc(t("st_q"))}</h3>
      ${SITUATIONS.map((x) => `<button class="st-row ${x.id}" type="button" data-sit="${x.id}"><span>${x.icon}</span><span>${esc(t("st_" + x.id))}</span><span class="chev">›</span></button>`).join("")}
      <h3 class="st-h">${esc(t("st_shop"))}</h3>
      <div class="ph-grid">${PHRASES.map((ph) => `<button class="phrase-item" type="button" data-ph="${ph.id}"><span>${ph.icon}</span><span>${esc(lang === "ko" ? ph.ko.split("\n")[0] : ph.title[i] || ph.title[0])}</span></button>`).join("")}</div>
      <h2 style="margin-top:18px">🔁 ${esc(t("conv_title"))}</h2>
      <p class="lead">${esc(t("conv_note"))}</p>
      <div class="conv-btns">
        <a class="btn conv papago" href="https://papago.naver.com/?sk=${lang === "ko" ? "ko" : "auto"}&tk=${lang === "ko" ? "en" : "ko"}" target="_blank" rel="noopener">Papago</a>
        <a class="btn conv google" href="https://translate.google.com/?sl=auto&tl=${lang === "ko" ? "en" : "ko"}&op=translate" target="_blank" rel="noopener">Google ${esc(t("conv_translate"))}</a>
      </div>
      ${window.NONUM ? `<button class="nonum-open" type="button" id="nnOpen"><span>📵</span><span><b>${esc(nn(0))}</b><small>${esc(nn(1))}</small></span><span class="chev">›</span></button>` : ""}`;
    const box = document.getElementById("phraseList");
    box.querySelector(".sos-info").addEventListener("click", (e) => {
      const n = box.querySelector(".sos-notes");
      n.hidden = !n.hidden;
      e.currentTarget.setAttribute("aria-expanded", String(!n.hidden));
    });
    box.querySelectorAll(".st-row").forEach((b) => b.addEventListener("click", () => showSituation(b.dataset.sit)));
    document.getElementById("phX").onclick = () => { document.getElementById("phrases").hidden = true; };
    document.getElementById("phrases").hidden = false;
    const nb = document.getElementById("nnOpen"); if (nb) nb.onclick = openNoNum;
  }
  document.getElementById("helpBtn").addEventListener("click", openPhrases);

  // ---------- 지금 곤란하세요?: 크게 보여 줄 한국어 문장 + 가까운 곳 + 전화 (12/29 사장님 승인) ----------
  const SITUATIONS = [
    { id: "sick", icon: "🤒", ko: "배가 아파요.\n가까운 병원을\n알려 주세요.", layers: ["medical", "pharmacy"], calls: [["119", "st_119", "amb"], ["1330", "st_1330", "info"]] },
    { id: "lost", icon: "🧭", ko: "길을 잃었어요.\n여기가 어디인지\n알려 주세요.", layers: ["police"], calls: [["1330", "st_1330", "info"], ["112", "st_112", "pol"]] },
    { id: "item", icon: "🎒", ko: "물건을 잃어버렸어요.\n분실 신고를\n하고 싶어요.", layers: ["police"], calls: [["1330", "st_1330", "info"], ["112", "st_theft", "pol"]] },
  ];
  // 배가 아플 때 치과·한의원이 먼저 나오지 않게 내과·가정의학과·응급실·종합병원만
  const forStomach = (r) => {
    const x = r[6] || {};
    if (x.t === "dental" || x.t === "kmed") return false;
    if (x.t === "general_hospital" || x.er) return true;
    return (x.d || []).some((d) => /내과|가정의학/.test(typeof d === "number" ? (meta.depts || [])[d] || "" : d) && !/한방/.test(typeof d === "number" ? meta.depts[d] : d));
  };
  // 가까운 곳: 문 연 곳을 먼저. 1번 자리에서 가까운 구역만 읽는다(경찰은 같은 이름을 가리려고 더 넓게)
  async function nearestOf(layer, n) {
    const L_ = meta && meta.layers[layer];
    if (!L_) return [];
    const o = origin(), size = meta.tile, ci = Math.floor(o[0] / size), cj = Math.floor(o[1] / size);
    const reach = layer === "police" ? 5 : 2;
    const keys = L_.tiles.filter((k) => { const [i, j] = k.split("_"); return Math.abs(i - ci) <= reach && Math.abs(j - cj) <= reach; });
    let rows = [].concat(...await Promise.all(keys.map((k) => loadTile(layer, k))));
    if (layer === "medical") rows = rows.filter((r) => forStomach(r) && !/아이|어린이|소아/.test(r[2])); // 어른 배앓이에 어린이 병원은 뺌
    // 법무 12/29: 사람이 없는 곳이 많은 치안센터는 빼고 경찰서·지구대·파출소만
    if (layer === "police") rows = surePolice(rows.filter((r) => /경찰서|지구대|파출소/.test(r[2]) && !/치안센터/.test(r[2])));
    const all = rows.map((r) => place(catById(layer), r, o)).sort((a, b) => a.d - b.d);
    const open = all.filter((p) => p.st.o === true);
    if (open.length) return open.slice(0, n);
    const unknown = all.filter((p) => p.st.o === null);
    if (unknown.length) return unknown.slice(0, n);
    return all.filter((p) => p.x.er).concat(all.filter((p) => !p.x.er)).slice(0, n); // 모두 닫힘: 응급실 먼저
  }
  let sitSeq = 0;
  function showSituation(id) {
    const s = SITUATIONS.find((x) => x.id === id);
    if (!s) return;
    const my = ++sitSeq, screen = document.getElementById("driver"), box = document.getElementById("driverBox");
    dropDriverMap();
    screen.classList.remove("taxi");
    screen.classList.add("sit");
    box.innerHTML = `<div class="st-head"><button type="button" class="st-back" id="stBack">‹ ${esc(t("st_" + id))}</button><button type="button" class="sos-info" aria-label="info" aria-expanded="false">i</button><button type="button" class="st-x" id="driverClose" aria-label="${esc(t("close"))}">✕</button></div>
      <div class="sos-notes" hidden><p class="lead">${esc(t("st_info"))}</p></div>
      <div class="st-card ${id}"><div class="st-ic">${s.icon}</div><div class="st-ko" lang="ko">${esc(s.ko)}</div>${lang === "ko" ? "" : `<div class="tr">${esc(t("tr_" + id))}</div>`}</div>
      <div class="st-places"></div>
      <div class="st-calls">${s.calls.map(([n, k, c]) => `<a class="st-call ${c}" href="tel:${n}">📞 <b>${n}</b> <small>${esc(t(k))}</small></a>`).join("")}</div>`;
    screen.hidden = false;
    document.getElementById("phrases").hidden = true;
    const close = () => { sitSeq++; screen.hidden = true; screen.classList.remove("sit"); };
    box.querySelector(".sos-info").addEventListener("click", (e) => {
      const n = box.querySelector(".sos-notes");
      n.hidden = !n.hidden;
      e.currentTarget.setAttribute("aria-expanded", String(!n.hidden));
    });
    document.getElementById("driverClose").onclick = close;
    document.getElementById("stBack").onclick = () => { close(); openPhrases(); };
    const f0 = netFail;
    Promise.all(s.layers.map((l) => nearestOf(l, s.layers.length > 1 ? 1 : 2))).then((lists) => {
      if (my !== sitSeq) return;
      const found = [].concat(...lists), el = box.querySelector(".st-places");
      // 일부만 못 받았어도 알린다(빠진 곳이 있거나 더 가까운 곳이 있을 수 있음)
      const failed = netFail !== f0 || !meta;
      const fail = `<p>📡 ${esc(t("net_fail"))}</p><button class="btn st-retry" type="button">${esc(t("map_retry"))}</button>`;
      const again = () => { const b = el.querySelector(".st-retry"); if (b) b.onclick = () => { if (!meta) loadMeta(); setTimeout(() => showSituation(id), meta ? 0 : 1500); }; };
      if (!found.length && failed) { el.innerHTML = fail; again(); return; }
      el.innerHTML = found.map((p, i) => `<button type="button" class="st-place" data-i="${i}"><span aria-hidden="true">${{ medical: "🏥", pharmacy: "💊", police: "🚓" }[p.cat.id]}</span><span><b>${esc(title(p))}</b><small>${p.st.today ? esc(p.st.today) + " " : ""}${stateTag(p)}</small></span><em>${showDist(p.d)} ›</em></button>`).join("") + (failed ? fail : "");
      again();
      el.querySelectorAll(".st-place").forEach((b) => b.addEventListener("click", () => {
        const p = found[+b.dataset.i];
        close();
        closeSearch();
        if (!setCat(p.cat.id)) refresh();
        select(p);
        openDetail(p);
      }));
    }).catch(() => {});
  }

  // ---------- 긴급(범죄·사고) ----------
  function openSos() {
    // 전화 버튼 3개가 처음부터 보이고(누르면 전화 앱이 열림), '할 일'은 따로 펼친다(12/23 사장님)
    const groups = [
      { n: "112", cls: "", label: "sos_112", icon: "👮", items: ["theft", "assault", "passport"] },
      { n: "119", cls: "amb", label: "sos_119", icon: "🚑", items: ["sick"], links: [["medical", "sos_med"], ["pharmacy", "sos_pharm"]] },
      { n: "1330", cls: "info", label: "sos_1330", icon: "🗣️", items: ["interp", "overcharge"] },
    ];
    const step = (k) => `<details class="sos-step"><summary>${esc(t("sos_" + k))}</summary><p>${esc(t("sos_" + k + "_do"))}</p></details>`;
    document.getElementById("phraseList").innerHTML = `<h2>🚨 ${esc(t("sos_title"))} <button type="button" class="sos-info" aria-label="info" aria-expanded="false">i</button></h2>
      <div class="sos-notes" hidden><p class="lead">${esc(t("sos_note"))}</p><p class="lead">${esc(t("sos_false"))}</p></div>
      ${groups.map((g) => `<div class="sos-group">
        <a class="btn sos-dial ${g.cls}" href="tel:${g.n}"><span>${g.icon} ${esc(t("sos_call").replace("{n}", g.n))}</span><small>${esc(t(g.label))}</small></a>
        <button type="button" class="btn sos-more" data-g="${g.n}" aria-expanded="false">${g.n} · ${esc(t("sos_do"))}<span class="chev">▾</span></button>
        <div class="sos-body" hidden>
          ${(g.links || []).map(([c, k]) => `<button type="button" class="btn sos-link" data-cat="${c}">${esc(t(k))}</button>`).join("")}
          ${g.items.map(step).join("")}
        </div></div>`).join("")}
      <div class="btns"><button class="btn wide" type="button" id="phClose">${esc(t("close"))}</button></div>`;
    const box = document.getElementById("phraseList");
    box.querySelector(".sos-info").addEventListener("click", (e) => {
      const n = box.querySelector(".sos-notes");
      n.hidden = !n.hidden;
      e.currentTarget.setAttribute("aria-expanded", String(!n.hidden));
    });
    box.querySelectorAll(".sos-more").forEach((b) => b.addEventListener("click", () => {
      const open = b.nextElementSibling.hidden;
      box.querySelectorAll(".sos-more").forEach((x) => {
        const on = x === b && open;
        x.nextElementSibling.hidden = !on;
        x.setAttribute("aria-expanded", String(on));
      });
    }));
    box.querySelectorAll(".sos-link").forEach((b) => b.addEventListener("click", () => {
      document.getElementById("phrases").hidden = true;
      // 앞서 찾던 이름이 남아 있으면 병원·약국이 걸러져 비어 보이므로 지운다
      closeSearch();
      if (!setCat(b.dataset.cat)) refresh();
    }));
    document.getElementById("phrases").hidden = false;
    document.getElementById("phClose").onclick = () => { document.getElementById("phrases").hidden = true; };
  }
  document.getElementById("sosBtn").addEventListener("click", openSos);
  document.getElementById("savedBtn").addEventListener("click", openSaved);
  document.getElementById("gnoteText").addEventListener("click", () => document.getElementById("gnote").classList.toggle("open"));
  document.getElementById("gnoteOk").addEventListener("click", () => {
    store.set("knm-gnote", "1");
    document.getElementById("gnote").hidden = true;
  });
  document.getElementById("phrases").addEventListener("click", (e) => {
    if (e.target.id === "phrases") { document.getElementById("phrases").hidden = true; return; }
    const b = e.target.closest(".phrase-item");
    if (b) showPhrase(b.dataset.ph);
  });
  function showPhrase(id) {
    const ph = PHRASES.find((x) => x.id === id);
    if (!ph) return;
    const i = pIdx();
    dropDriverMap(); document.getElementById("driver").classList.remove("taxi", "sit"); // 같은 창을 부탁 카드도 쓴다
    document.getElementById("driverBox").innerHTML = `<div style="font-size:34px">${ph.icon}</div>
      <div class="addr" style="font-size:26px;font-weight:800;white-space:pre-line">${esc(ph.ko)}</div>
      ${lang === "ko" ? "" : `<div class="tr" style="font-size:15px;margin-top:14px">${esc(ph.tr[i] || ph.tr[0])}</div>`}
      <div class="tr">${esc(t("help_show"))}</div>
      ${ph.tip ? `<div class="fare"><span>💡 ${esc(lang === "ko" ? ph.tipKo : ph.tip[i] || ph.tip[0])} ${esc(t("tip_vary"))}</span></div>` : ""}
      <div class="btns"><button class="btn wide" type="button" id="driverClose">${esc(t("close"))}</button></div>`;
    document.getElementById("driver").hidden = false;
    document.getElementById("driverClose").onclick = () => { document.getElementById("driver").hidden = true; };
  }
  // ---------- 누른 곳을 안내 창에 가리지 않는 지도 부분의 가운데로(12/25 사장님) ----------
  let cardWatch = null;
  // ---------- 박물관 설명·오디오 해설(한국관광공사, 서버가 미리 받아 둔 파일) ----------
  // 영·일·중(간체)만 있음. 다른 말은 영어를 보여 준다. 설명 화면을 열 때만 불러온다
  const museumText = {};
  function loadMuseum(l) {
    if (!museumText[l]) museumText[l] = fetch("data/museum_text/" + l + ".json", limit({})).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((v) => new Map(Object.entries(v).map(([k, e]) => { const [n, a, o] = k.split("|"); return [n + "|" + +a + "|" + +o, e]; })))
      .catch(() => { delete museumText[l]; return new Map(); });
    return museumText[l];
  }
  async function drawMuseum(p) {
    if (lang === "ko") return;
    const at = lang, own = at === "ja" ? "ja" : at.startsWith("zh") ? "zh-CN" : "en", key = p.n + "|" + +p.lat + "|" + +p.lon;
    const [mine, en] = await Promise.all([loadMuseum(own), loadMuseum("en")]);
    const box = document.getElementById("museumBox");
    if (!box || picked !== p || lang !== at) return; // 그 사이 다른 곳을 열었음
    const a = mine.get(key) || {}, b = en.get(key) || {};
    const desc = a.d || b.d || "", stories = a.g || b.g || [];
    if (!desc && !stories.length) return;
    // 음성 파일이 하나도 없는 곳(국립중앙박물관 등)은 '오디오'라고 하지 않는다
    const guide = stories.some((x) => x.a) ? "🎧 " + t("audio_guide") : "📖 " + t("exhibit_guide");
    const tag = (l) => (l === at ? "" : ` <small>(${esc((LANGS.find((x) => x[0] === l) || [l, l])[1])})</small>`);
    const story = (s) => `<details><summary>${esc(s.t || "")}</summary><p>${esc(s.s)}</p>${s.a && /^https:/.test(s.a) ? `<audio controls preload="none" src="${esc(s.a)}"></audio>` : ""}</details>`;
    box.innerHTML = (desc ? `<h3>${esc(t("about_museum"))}${tag(a.d ? own : "en")}</h3><p class="mu-desc">${esc(desc)}</p><button type="button" class="mu-more">${esc(t("read_more"))}</button>` : "")
      + (stories.length ? `<h3 class="mu-audio">${esc(guide)}${tag(a.g ? own : "en")}</h3><p class="mu-note">${esc(t("exhibit_note"))}</p>${stories.slice(0, 5).map(story).join("")}${stories.length > 5 ? `<div class="mu-rest" hidden>${stories.slice(5).map(story).join("")}</div><button type="button" class="mu-all">${esc(t("show_more"))} (${stories.length - 5})</button>` : ""}` : "")
      + `<p class="mu-note">${esc(t("kto_src"))} (2026-12-27)</p>`;
    box.hidden = false;
    const jump = document.getElementById("muJump");
    if (jump && stories.length) { jump.textContent = guide + " ↓"; jump.hidden = false; jump.onclick = () => box.querySelector(".mu-audio").scrollIntoView({ block: "start", behavior: "smooth" }); }
    const d = box.querySelector(".mu-desc"), m = box.querySelector(".mu-more");
    if (d) { if (d.scrollHeight <= d.clientHeight + 2) m.remove(); else m.onclick = () => { d.classList.add("open"); m.remove(); }; }
    const all = box.querySelector(".mu-all");
    if (all) all.onclick = () => { box.querySelector(".mu-rest").hidden = false; all.remove(); };
    box.addEventListener("play", (e) => box.querySelectorAll("audio").forEach((x) => { if (x !== e.target) x.pause(); }), true); // 한 번에 하나만
  }
  function fitCard() {
    const top = document.getElementById("map").getBoundingClientRect().top, side = innerHeight < 500 && innerWidth >= 600; // 옆으로 눕힌 휴대폰은 창이 오른쪽에 뜸
    const wide = innerWidth >= 1080; // PC: 목록 옆(지도 오른쪽 아래)에 떠서 왼쪽 지도가 보임
    document.getElementById("detailCard").style.maxHeight = map.blank || mapNote || side ? "" : Math.max(240, wide ? innerHeight - top - 32 : Math.min(innerHeight * 0.85, innerHeight - top - 170)) + "px"; // 지도가 170px은 보이게
  }
  addEventListener("resize", () => { if (detailOpen()) fitCard(); });
  // 상세를 열기 전에 보던 자리. 닫으면 되돌린다(12/29 점검: 가까운 곳이 목록에서 빠짐). 그 사이 손으로 지도를 움직였으면 그대로 둠
  let before = null;
  function showPicked(p) {
    if (cardWatch) cardWatch.disconnect();
    if (!before) before = { center: map.getCenter(), zoom: map.getZoom(), kept: inBox(viewBox(0), p.lat, p.lon) };
    const card = document.getElementById("detailCard");
    if (map.blank) { // 지도가 없으면 가운데 위치만 기억
      if (query || !inBox(viewBox(0), p.lat, p.lon)) map.panTo([p.lon, p.lat]);
      return;
    }
    const keep = inBox(viewBox(0), p.lat, p.lon), zoom = gridMode || map.getZoom() < 13 ? 15 : map.getZoom();
    const move = () => {
      placeLocate();
      const m = document.getElementById("map").getBoundingClientRect();
      const k = card.getBoundingClientRect();
      const top = { w: m.width, h: Math.min(m.bottom, k.top) - m.top }, left = { w: Math.min(m.right, k.left) - m.left, h: m.height };
      const free = Math.min(top.w, top.h) >= Math.min(left.w, left.h) ? top : left;
      map.easeTo({ center: [p.lon, p.lat], zoom, offset: [(free.w - m.width) / 2, (free.h - m.height) / 2], duration: 350 }, { pick: keep });
    };
    if (!window.ResizeObserver) { move(); return; }
    cardWatch = new ResizeObserver(move); // 창 높이가 나중에 바뀌어도(화장실 단추, 휴대폰 돌리기) 다시 맞춘다
    cardWatch.observe(card);
  }
  // 휴대폰: 장소 창에 가리지 않게 '내 위치'를 창 바로 위(옆으로 눕히면 왼쪽)에 둔다
  function placeLocate() {
    const b = document.getElementById("locate"), c = document.getElementById("detailCard");
    b.style.right = b.style.bottom = "";
    if (!detailOpen() || innerWidth >= 900 || document.body.classList.contains("map-off")) return;
    const m = b.parentElement.getBoundingClientRect();
    if (innerHeight < 500 && innerWidth >= 600) b.style.right = Math.max(8, m.right - (innerWidth - c.offsetWidth) + 10) + "px";
    else b.style.bottom = Math.max(10, m.bottom - (innerHeight - c.offsetHeight) + 10) + "px";
  }
  function closeDetail() {
    if (cardWatch) { cardWatch.disconnect(); cardWatch = null; }
    document.getElementById("detail").hidden = true;
    placeLocate();
    if (!before) return;
    const b = before;
    before = null;
    // 목록을 그대로 둔 채 연 것이면 되돌릴 때도 목록(과 내려 본 자리)을 그대로 둠
    map.jumpTo({ center: [b.center.lng, b.center.lat], zoom: b.zoom }, { pick: b.kept });
    if (map.blank) refresh();
  }
  // 휴대폰: 창이 떠 있어도 지도는 밀고 키울 수 있다(1/1 사장님). 지도 밖(위 단추·목록)을 누르면 전처럼 창을 닫고 그 단추도 눌린다
  document.addEventListener("click", (e) => {
    if (!e.isTrusted || wide.matches || !detailOpen() || !e.target.isConnected || e.target.closest("#map, #locate, #hint, .detail, .driver")) return;
    closeDetail();
  }, true);

  // 예상 택시 요금(서울 중형 미터 요금, 2023.2.1 시행표 — 서울시 교통 누리집 news.seoul.go.kr/traffic/archives/1659, 12/22 재확인. 2026.3.16 서울시 자율주행 택시 보도의 4,800·5,800·6,700원과도 같음: 주간 1.6km 4,800원·131m당 100원, 22~23·02~04시 5,800·120, 23~02시 6,700·140).
  // 도로 거리는 직선의 1.3~1.7배로 어림(시간 요금·막힘 포함한 폭). 내 위치가 없거나 300m 미만·80km 넘으면 숨김.
  function taxiFare(p) {
    if (!me) return null;
    // 기획실장 12/22: 서울 밖(출발·도착 어느 쪽이든)은 시계외 할증 등으로 달라서 숨김. 서울 대략 범위
    const inSeoul = (la, lo) => la > 37.41 && la < 37.72 && lo > 126.76 && lo < 127.19;
    if (!inSeoul(me[0], me[1]) || !inSeoul(p.lat, p.lon)) return null;
    const d = distM(me, [p.lat, p.lon]);
    if (d < 300 || d > 80000) return null;
    const h = new Date(Date.now() + 9 * 3600e3).getUTCHours(); // 한국 시각
    const [base, unit] = h === 23 || h < 2 ? [6700, 140] : (h === 22 || (h >= 2 && h < 4)) ? [5800, 120] : [4800, 100];
    const f = (m) => base + Math.ceil(Math.max(0, m - 1600) / 131) * unit;
    const r100 = (v) => Math.round(v / 100) * 100;
    return [r100(f(d * 1.3)), r100(f(d * 1.7))].map((v) => v.toLocaleString("en-US"));
  }
  // 가까워서 아래위 금액이 같으면 숫자를 하나만 보인다
  function fareText([a, b]) {
    const s = t("fare_est");
    return a === b ? s.replace(/\{a\}.\{b\}/, a) : s.replace("{a}", a).replace("{b}", b);
  }
  // 택시 화면(사장님 12/27 승인 시안, 법무 12/27): 기사에게 보이는 한글은 크게, 손님 말과 요금은 아래에
  let dvMap = null, dvTimer = 0;
  function dropDriverMap() {
    clearTimeout(dvTimer);
    if (dvMap) { try { dvMap.remove(); } catch (e) { /* 이미 없어짐 */ } dvMap = null; }
  }
  function driverMap(p, fail) {
    if (!window.maplibregl || mapState === "fail") { fail(); return; }
    let m;
    try {
      m = new maplibregl.Map({ container: "dvMap", style: MAP_STYLE, center: [p.lon, p.lat], zoom: 15.5, interactive: false, attributionControl: false });
    } catch (e) { fail(); return; }
    dvMap = m;
    new maplibregl.Marker({ color: "#f2555a" }).setLngLat([p.lon, p.lat]).addTo(m);
    if (me) {
      const dot = document.createElement("div"); dot.className = "dv-me";
      new maplibregl.Marker({ element: dot }).setLngLat([me[1], me[0]]).addTo(m);
    }
    // 기사가 읽게 지도 글자는 한글
    m.on("style.load", () => {
      for (const l of m.getStyle().layers) {
        if (l.type === "fill-extrusion") { m.setLayoutProperty(l.id, "visibility", "none"); continue; } // 입체 건물은 작은 지도에서 길을 가림
        const f = l.type === "symbol" && m.getLayoutProperty(l.id, "text-field");
        if (f && /name/.test(JSON.stringify(f))) m.setLayoutProperty(l.id, "text-field", ["coalesce", ["get", "name:ko"], ["get", "name"]]);
      }
    });
    dvTimer = setTimeout(fail, 10000);
    m.on("load", () => clearTimeout(dvTimer));
  }
  function openDriver(p) {
    let fare = null;
    try { fare = taxiFare(p); } catch (e) { /* 요금을 못 내도 한국어 주소 카드는 뜨게 */ }
    dropDriverMap();
    const noAddr = !String(p.a || "").trim(); // 이름 없는 ATM, 일부 경찰·대사관
    const box = document.getElementById("driverBox");
    box.innerHTML = `<div class="dv-main">
        <div class="note">${noAddr ? "지도의 이 위치로<br>가 주세요." : "이곳으로 가 주세요."}</div>
        <div class="big">${esc(noBankAtm(p) ? "현금인출기 (ATM)" : p.n)}</div>
        ${noAddr ? `<div class="dv-mapbox"><div id="dvMap"></div><div class="dv-attr">© OpenMapTiles © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</div></div>` : `<div class="addr">${esc(p.a)}</div>`}
      </div>
      <div class="dv-foot">
        ${noAddr ? `<div class="tr">${esc(t("driver_noaddr"))}</div>` : lang === "ko" ? "" : `<div class="tr">${esc(t("driver_note"))}</div>`}
        ${fare ? `<div class="fare"><details><summary><b>🚕 ${esc(fareText(fare))}</b></summary><span>${esc(t("fare_how"))}</span><span>${esc(t("fare_meter"))}</span></details><span>${esc(t("fare_vary"))}</span></div>` : ""}
        <button class="btn wide" type="button" id="driverClose">${esc(t("close"))}</button>
      </div>`;
    document.getElementById("driver").classList.remove("sit");
    document.getElementById("driver").classList.add("taxi");
    document.getElementById("driver").hidden = false;
    document.getElementById("driverClose").onclick = () => { document.getElementById("driver").hidden = true; dropDriverMap(); };
    if (noAddr) driverMap(p, () => { // 지도가 안 뜨면 '지도의 이 위치'라고 말할 수 없다
      dropDriverMap();
      const map_ = box.querySelector(".dv-mapbox"); if (!map_) return;
      map_.remove();
      box.querySelector(".note").textContent = "이곳으로 가 주세요.";
      box.querySelector(".tr").textContent = t("driver_nomap");
    });
  }

  // ---------- 내 위치 ----------
  // 인스타·스레드·카카오톡 등 앱 안 브라우저는 위치 권한을 못 묻는 경우가 많다
  const UA = navigator.userAgent || "";
  const IN_APP = /Instagram|Barcelona|Threads|FBAN|FBAV|FB_IAB|KAKAOTALK|Line\/|NAVER\(|DaumApps|everytimeApp|; wv\)/i.test(UA);
  const IS_ANDROID = /Android/i.test(UA);
  function openInBrowserUrl() {
    const u = location.href;
    if (IS_ANDROID) return "intent://" + u.replace(/^https?:\/\//, "") + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(u) + ";end";
    return u;
  }
  // 내 위치 둘레에 걸어서 5·10·15분 원 (걷는 속도 약 80 m/분, 직선거리 기준)
  const WALK = [[5, 400], [10, 800], [15, 1200]];
  function circle(lat, lon, r) {
    const pts = [], dLat = r / 111320, dLon = r / (111320 * Math.cos(lat * Math.PI / 180));
    for (let k = 0; k <= 64; k++) { const a = (k / 64) * 2 * Math.PI; pts.push([lon + dLon * Math.cos(a), lat + dLat * Math.sin(a)]); }
    return pts;
  }
  function drawWalkRings() {
    if (!me) return;
    if (mapState !== "ok") return; // 지도가 준비되면 style.load에서 다시 불린다
    const rings = WALK.map(([m, r]) => ({ type: "Feature", properties: { m }, geometry: { type: "LineString", coordinates: circle(me[0], me[1], r) } }));
    const labels = WALK.map(([m, r]) => ({ type: "Feature", properties: { label: "🚶 " + t("walk_min").replace("{n}", m) },
      geometry: { type: "Point", coordinates: [me[1], me[0] + r / 111320] } }));
    const data = { type: "FeatureCollection", features: rings.concat(labels) };
    if (map.getSource("walk")) { map.getSource("walk").setData(data); return; }
    map.addSource("walk", { type: "geojson", data });
    const before = map.getLayer("places-group") ? "places-group" : undefined;
    map.addLayer({ id: "walk-ring", type: "line", source: "walk", filter: ["==", ["geometry-type"], "LineString"],
      paint: { "line-color": "#0f6fff", "line-width": 1.2, "line-opacity": 0.28, "line-dasharray": [2, 2] } }, before);
    map.addLayer({ id: "walk-label", type: "symbol", source: "walk", filter: ["==", ["geometry-type"], "Point"],
      layout: { "text-field": ["get", "label"], "text-font": ["Noto Sans Bold"], "text-size": 11, "text-allow-overlap": true },
      paint: { "text-color": "#0f4fbf", "text-opacity": 0.6, "text-halo-color": "#fff", "text-halo-width": 2, "text-halo-blur": 1 } }, before);
  }

  function locFail() {
    if (IN_APP) {
      const h = document.getElementById("hint");
      h.innerHTML = `${esc(t("loc_inapp"))} <a class="hint-btn" href="${esc(openInBrowserUrl())}" target="_blank" rel="noopener">${esc(t("open_browser"))}</a>`;
      h.hidden = false;
      setTimeout(() => hint(""), 12000);
      return;
    }
    hint(t("loc_denied") + " " + t("loc_howto"));
    setTimeout(() => hint(""), 12000);
  }
  function showMe() {
    if (!me || map.blank) return;
    if (meMarker) meMarker.remove();
    const dot = document.createElement("div");
    dot.className = "me-dot";
    meMarker = new maplibregl.Marker({ element: dot }).setLngLat([me[1], me[0]]).addTo(map);
  }
  function locate() {
    if (!navigator.geolocation) { locFail(); return; }
    hint(t("locating") + " " + t("loc_private")); // 법무 12/22: 권한 물을 때 기기 안에서만 쓴다는 것을 보이게
    let done = false;
    // 어떤 앱 브라우저는 성공도 실패도 알려 주지 않아서 직접 12초 제한을 둔다
    const guard = setTimeout(() => { if (!done) { done = true; locFail(); } }, 12000);
    const ok = (pos) => {
      if (done && me) return;
      done = true; clearTimeout(guard);
      const la = pos.coords.latitude, lo = pos.coords.longitude;
      // 한국 밖(여행 전)에서는 서울을 보여 줌. 거리는 재지 않음
      if (!(la > 33 && la < 38.7 && lo > 124.5 && lo < 132)) {
        me = null;
        map.jumpTo({ center: [SEOUL[1], SEOUL[0]], zoom: 14 });
        abroadUntil = Date.now() + 8000;
        hint(t("abroad"));
        setTimeout(() => { if (document.getElementById("hint").textContent === t("abroad")) hint(""); }, 8000);
        if (mapState !== "ok") refresh();
        return;
      }
      me = [la, lo];
      before = null;
      showMe();
      map.jumpTo({ center: [me[1], me[0]], zoom: 14 });
      drawWalkRings();
      hint("");
      if (mapState !== "ok") { drawMapNote(mapNote); refresh(); } // 지도가 없으면 moveend가 없으므로 직접 부름
    };
    navigator.geolocation.getCurrentPosition(ok, (err) => {
      // 정확도 높음으로 실패하면 한 번 더 (와이파이·기지국 위치)
      if (err && err.code !== 1) {
        navigator.geolocation.getCurrentPosition(ok, () => { if (!done) { done = true; clearTimeout(guard); locFail(); } },
          { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
        return;
      }
      if (!done) { done = true; clearTimeout(guard); locFail(); }
    }, { enableHighAccuracy: true, timeout: 7000, maximumAge: 60000 });
  }
  document.getElementById("locate").addEventListener("click", () => { sheet.scrollTop = 0; before = null; locate(); });

  // ---------- 목록 크게 보기(12/29 사장님 '가') ----------
  // 지도를 덮지 않는다. 목록은 화면의 절반까지만 커지고 지도는 늘 보인다(style.css body.list-big).
  // 지도가 작아지면 '화면 안의 곳'도 바뀌므로 목록은 지도에 보이는 곳으로 다시 만든다.
  // PC 두 칸 화면(900px 이상)에는 없다.
  let listUp = false, scrollPick = false;
  const sheet = document.getElementById("sheet"), wide = window.matchMedia("(min-width: 900px)");
  function drawListToggle() {
    const b = document.getElementById("listToggle");
    b.textContent = listUp ? "▼ " + t("to_map") : "▲ " + t("to_list");
    b.setAttribute("aria-label", t(listUp ? "to_map_long" : "to_list_long"));
    b.setAttribute("aria-expanded", String(listUp));
  }
  function setListUp(up) {
    if (up && wide.matches) return;
    const changed = up !== listUp;
    listUp = up;
    document.body.classList.toggle("list-big", up);
    drawListToggle();
    fitHead();
    if (!changed || map.blank) return;
    map.resize(); // moveend가 와서 목록을 다시 만든다
    if (picked && !query) {
      scrollPick = true;
      if (!inBox(viewBox(-0.08), picked.lat, picked.lon)) map.panTo([picked.lon, picked.lat], { duration: 0 });
    }
  }
  document.getElementById("sheetHead").addEventListener("click", (e) => { if (!e.target.closest("#openBtn, #findBtn")) setListUp(!listUp); });
  (function () {
    const head = document.getElementById("sheetHead");
    let y0 = null;
    head.addEventListener("touchstart", (e) => { y0 = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
    head.addEventListener("touchend", (e) => {
      if (y0 === null || wide.matches) return;
      const dy = e.changedTouches[0].clientY - y0;
      y0 = null;
      if (Math.abs(dy) < 30) return; // 누른 것
      e.preventDefault();
      setListUp(dy < 0);
    });
    wide.addEventListener("change", () => { if (wide.matches) setListUp(false); });
  })();

  // ---------- 시작 ----------
  var metaFailed = false, metaBusy = false;
  function loadMeta() {
    if (meta || metaBusy) return;
    metaBusy = true;
    fetch("data/meta.json", limit({ cache: "no-cache" })).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((m) => {
      meta = m; metaBusy = false; metaFailed = false; netTry = 0;
      clearTimeout(netTimer);
      renderText();
      refresh();
      locate();
    }, () => {
      metaBusy = false; metaFailed = true;
      refresh();
      if (mapState === "wait") { const ul = document.getElementById("list"); ul.innerHTML = ""; ul.appendChild(netRow()); }
      clearTimeout(netTimer);
      netTimer = setTimeout(() => { if (!document.hidden) loadMeta(); }, [3, 6, 12, 30][Math.min(netTry++, 3)] * 1000);
    });
  }
  // 검색창: 입력이 0.25초 멈추면 거름. 지우면 지도 안 전체로
  (function () {
    const box = document.getElementById("q"), clr = document.getElementById("qClear");
    let qt = null;
    const run = () => { query = box.value.trim().length >= 2 ? box.value.trim() : ""; clr.hidden = !box.value; sheet.scrollTop = 0; refresh(); };
    box.addEventListener("input", () => { clearTimeout(qt); qt = setTimeout(run, 250); });
    box.addEventListener("keydown", (e) => { if (e.key === "Enter") { clearTimeout(qt); run(); box.blur(); } });
    clr.addEventListener("click", () => { box.value = ""; run(); });
    // 뒤로가기: 검색 중이면 검색만 닫음(종료 확인 창보다 먼저)
    // 뒤로가기 공통 v4.1: 위에 뜬 창(택시 카드·부탁 카드·장소 상세)을 위에서부터 하나만 닫는다
    window.ggCloseTop = () => {
      for (const id of ["driver", "phrases", "detail", "menu", "spec"]) {
        const el = document.getElementById(id);
        if (el && !el.hidden) { if (id === "detail") closeDetail(); else el.hidden = true; return true; }
      }
      return false;
    };
    window.ggExitMsg = () => t("exit_again");
    window.gtBack = () => {
      if (closeSearch()) return true;
      if (listUp) { setListUp(false); return true; } // 목록을 크게 보고 있으면 먼저 작게
      return false;
    };
    // PC 뒤로(12/22 개발전략 기준): 휴대폰은 exit-guard.js(v4.1.3)가 위 두 훅으로 처리하므로 PC에서만 켠다.
    // 창(상세·부탁·택시 카드)이 열리거나 검색을 시작할 때 기록 1개를 쌓고, 뒤로를 누르면 위에서부터 하나만 닫는다.
    // 닫기 버튼으로 이미 닫힌 창의 기록은 뒤로 때 건너뛴다(한 번 더 뒤로).
    const phone = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") || (window.matchMedia && matchMedia("(pointer: coarse)").matches) ||
      (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true || /^android-app:\/\//.test(document.referrer || "");
    if (!phone && !/[?&]exitguard=force/.test(location.search)) {
      // 12/23: 기록 수를 '열려 있는 것의 수'에 맞춘다. 창이 잇달아 닫히고 열릴 때 history.back()이 뒤늦게 실행돼
      // 새 창의 기록이 지워지고, 다음 뒤로가기에서 앱 밖으로 나가던 오류를 막는다(저장한 곳 → 상세 → 뒤로)
      const depth = () => (history.state && history.state.knmOv) || 0; // 지금 서 있는 기록의 깊이
      const want = () => ["driver", "phrases", "detail", "menu", "spec"].filter((id) => { const el = document.getElementById(id); return el && !el.hidden; }).length + (searchOpen ? 1 : 0) + (listUp && !(searchOpen && !upBeforeSearch) ? 1 : 0);
      let busy = 0, last = 0, tm = 0; // busy: 우리가 부른 이동이 끝나기를 기다리는 중
      const sync = () => {
        if (busy) return;
        const w = want();
        while (depth() < w) history.pushState({ knmOv: depth() + 1 }, "");
        last = depth();
        if (last > w) { busy = setTimeout(() => { busy = 0; sync(); }, 1000); history.go(w - last); }
      };
      const later = () => { clearTimeout(tm); tm = setTimeout(sync, 0); };
      if (depth()) history.replaceState(null, ""); // 창이 열린 채 새로 고친 경우
      const mo = new MutationObserver(later);
      ["detail", "phrases", "driver", "spec"].forEach((id) => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ["hidden"] }); });
      mo.observe(document.getElementById("findBtn"), { attributes: true, attributeFilter: ["aria-expanded"] });
      mo.observe(document.getElementById("listToggle"), { attributes: true, attributeFilter: ["aria-expanded"] });
      window.addEventListener("popstate", () => {
        if (busy) { clearTimeout(busy); busy = 0; last = depth(); later(); return; }
        if (depth() < last && !window.ggCloseTop()) window.gtBack(); // 사용자가 뒤로를 누름: 위에서부터 하나만 닫음
        last = depth();
        later();
      });
    }
  })();
  renderText();
  waitMap();
  window.knmMapLib = (ok) => (ok ? startMap() : mapFail()); // index.html의 지도 프로그램 줄이 부름
  if (window.maplibregl) startMap(); else if (window.knmMapErr) mapFail();
  loadMeta();
})();
