// Korea Near Me - 지도 화면
// 한 번에 한 종류만, 가까운 곳 20개만 번호 핀으로 보여 준다 (화면이 복잡하지 않게).
(function () {
  "use strict";

  const CATS = [
    { id: "wifi", icon: "📶", hex: "#0f6fff" },
    { id: "toilet", icon: "🚻", hex: "#0e9aa7" },
    { id: "medical", icon: "🏥", hex: "#e5484d" },
    { id: "pharmacy", icon: "💊", hex: "#12a150" },
    { id: "food", icon: "🍽️", hex: "#f08c00" },
    { id: "events", icon: "🎉", hex: "#d6409f" },
    { id: "stay", icon: "🏠", hex: "#8e4ec6" },
  ];
  const DEPT_ORDER = ["en", "ja", "zh-CN", "zh-TW", "fr", "es", "pt", "de", "ru"];
  const SEOUL = [37.5665, 126.978];
  const TILE_ZOOM = 13;   // 이보다 멀리 보면 장소 대신 "확대하세요" 안내
  const EVENT_ZOOM = 8;   // 축제·행사는 수가 적어 넓게 봐도 표시
  const SHOW = 20;        // 지도·목록에 보여 줄 개수

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } },
  };

  // ---------- 언어 ----------
  function pickLang() {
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
  const dept = (ko) => {
    if (lang === "ko") return ko;
    const row = DEPT[ko];
    return row ? row[DEPT_ORDER.indexOf(lang)] || row[0] : ko;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const trLink = (text) => `https://translate.google.com/?sl=ko&tl=${encodeURIComponent(lang === "zh-TW" ? "zh-TW" : lang)}&text=${encodeURIComponent(text)}&op=translate`;

  // ---------- 상태 ----------
  let cat = store.get("knm-cat");
  let meta = null;
  let events = null;
  let me = null;
  const tileCache = {};
  const markers = L.layerGroup();

  // ---------- 지도 ----------
  const map = L.map("map", { zoomControl: true }).setView(SEOUL, 15);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  markers.addTo(map);
  let meMarker = null;

  const catById = (id) => CATS.find((c) => c.id === id);
  function availableCats() {
    return CATS.filter((c) => c.id === "events" ? true : meta && meta.layers[c.id === "food" ? "food" : c.id]);
  }

  // ---------- 화면 문구 ----------
  function renderText() {
    document.documentElement.lang = lang;
    document.getElementById("tagline").textContent = t("tagline");
    document.getElementById("locate").textContent = "◎ " + t("near_me");
    document.getElementById("source").textContent = t("source");
    if (meta) document.getElementById("updated").textContent = t("updated") + ": " + meta.updated;
    document.getElementById("lang").innerHTML = LANGS.map(([c, n]) => `<option value="${c}"${c === lang ? " selected" : ""}>${n}</option>`).join("");
    renderCats();
  }

  function renderCats() {
    const cats = availableCats();
    if (!cats.find((c) => c.id === cat)) cat = cats.length ? cats[0].id : "wifi";
    document.getElementById("cats").innerHTML = cats.map((c) => {
      const on = c.id === cat;
      return `<button class="chip" type="button" role="tab" data-cat="${c.id}" aria-selected="${on}" style="${on ? "background:" + c.hex + ";border-color:" + c.hex : ""}">
        <span aria-hidden="true">${c.icon}</span>${esc(t("cat_" + c.id))}</button>`;
    }).join("");
  }

  document.getElementById("cats").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b || b.dataset.cat === cat) return;
    cat = b.dataset.cat;
    store.set("knm-cat", cat);
    renderCats();
    b.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    if (cat === "events" && map.getZoom() > 12) map.setZoom(12);
    refresh();
  });

  document.getElementById("lang").addEventListener("change", (e) => {
    lang = e.target.value;
    store.set("knm-lang", lang);
    renderText();
    refresh();
  });

  // ---------- 데이터 ----------
  function tilesNear(layer) {
    const L_ = meta && meta.layers[layer];
    if (!L_) return [];
    const size = meta.tile;
    const b = map.getBounds().pad(0.3);
    const have = new Set(L_.tiles);
    const keys = [];
    for (let i = Math.floor(b.getSouth() / size); i <= Math.floor(b.getNorth() / size); i++) {
      for (let j = Math.floor(b.getWest() / size); j <= Math.floor(b.getEast() / size); j++) {
        const k = i + "_" + j;
        if (have.has(k)) keys.push(k);
      }
    }
    return keys.slice(0, 80);
  }
  function loadTile(layer, key) {
    const id = layer + "/" + key;
    if (!tileCache[id]) {
      tileCache[id] = fetch("data/" + id + ".json").then((r) => (r.ok ? r.json() : [])).catch(() => [])
        .then((rows) => (tileCache[id] = rows));
    }
    return Promise.resolve(tileCache[id]);
  }
  function loadEvents() {
    if (!events) {
      events = fetch("data/events.json").then((r) => (r.ok ? r.json() : { items: [] }))
        .catch(() => ({ items: [] })).then((d) => (events = d.items || []));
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
  const origin = () => {
    if (me && map.getBounds().contains(me)) return me;
    const c = map.getCenter();
    return [c.lat, c.lng];
  };

  let seq = 0;
  async function refresh() {
    const my = ++seq;
    const c = catById(cat);
    const minZoom = cat === "events" ? EVENT_ZOOM : TILE_ZOOM;
    markers.clearLayers();
    if (map.getZoom() < minZoom) {
      hint(t("zoom_in"));
      renderList([], 0);
      return;
    }
    hint("");
    let rows = [];
    if (cat === "events") {
      rows = await loadEvents();
    } else {
      const lists = await Promise.all(tilesNear(cat).map((k) => loadTile(cat, k)));
      rows = [].concat(...lists);
    }
    if (my !== seq) return;
    const o = origin();
    const bounds = map.getBounds().pad(0.15);
    const all = [];
    for (const r of rows) {
      if (!bounds.contains([r[0], r[1]])) continue;
      all.push({ cat: c, lat: r[0], lon: r[1], n: r[2], r: r[3], a: r[4], p: r[5], x: r[6] || {}, d: distM(o, [r[0], r[1]]) });
    }
    all.sort((a, b) => a.d - b.d);
    const top = all.slice(0, SHOW);
    top.forEach((p, i) => {
      const icon = L.divIcon({
        className: "pin", iconSize: [28, 28], iconAnchor: [14, 14],
        html: `<span style="background:${c.hex}">${i + 1}</span>`,
      });
      L.marker([p.lat, p.lon], { icon, keyboard: false, title: p.n }).on("click", () => openDetail(p)).addTo(markers);
    });
    renderList(top, all.length);
  }

  // ---------- 이름·종류 ----------
  function typeLabel(p) {
    const x = p.x || {};
    switch (p.cat.id) {
      case "medical": return t("t_" + (x.t || "clinic"));
      case "stay": return t("t_" + (x.t || "homestay"));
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
  function title(p) {
    if (lang === "ko" || p.cat.id === "events") return p.n;
    return p.r ? p.r : p.n;
  }
  function fmtDate(iso) {
    try {
      const d = new Date(iso + "T00:00:00");
      return d.toLocaleDateString(lang, { month: "short", day: "numeric" });
    } catch (e) { return iso; }
  }
  function eventWhen(x) {
    const today = new Date().toISOString().slice(0, 10);
    const range = x.s === x.e ? fmtDate(x.s) : fmtDate(x.s) + " – " + fmtDate(x.e);
    const on = x.s <= today && today <= x.e;
    return { range, on };
  }

  // ---------- 목록 ----------
  function renderList(top, total) {
    const c = catById(cat);
    document.getElementById("nearbyTitle").textContent = t("cat_" + cat);
    document.getElementById("nearbyCount").textContent = total > top.length ? t("nearest").replace("{n}", top.length) : "";
    const ul = document.getElementById("list");
    const minZoom = cat === "events" ? EVENT_ZOOM : TILE_ZOOM;
    if (map.getZoom() < minZoom) { ul.innerHTML = `<li class="empty">${esc(t("zoom_in"))}</li>`; return; }
    if (!top.length) { ul.innerHTML = `<li class="empty">${esc(t(cat === "events" ? "no_events" : "no_results"))}</li>`; return; }
    ul.innerHTML = "";
    top.forEach((p, i) => {
      let sub = lang === "ko" ? typeLabel(p) + " · " + p.a : typeLabel(p) + " · " + p.n;
      let badge = "";
      if (cat === "events") {
        const w = eventWhen(p.x);
        sub = w.range + " · " + (p.x.pl || p.a);
        if (w.on) badge = `<span class="now">${esc(t("now_on"))}</span>`;
      }
      const li = document.createElement("li");
      li.innerHTML = `<span class="num" style="background:${c.hex}">${i + 1}</span>
        <div class="li-main"><div class="li-name">${badge}${esc(title(p))}</div><div class="li-sub">${esc(sub)}</div></div>
        <span class="li-dist">${fmtDist(p.d)}</span>`;
      li.addEventListener("click", () => { map.panTo([p.lat, p.lon]); openDetail(p); });
      ul.appendChild(li);
    });
  }

  // ---------- 상세 ----------
  function row(label, html) { return `<div class="row"><b>${esc(label)}</b>${html}</div>`; }
  function openDetail(p) {
    const x = p.x || {};
    let extra = "";
    if (p.cat.id === "wifi") {
      if (x.ssid) extra += row(t("ssid"), esc(x.ssid));
    } else if (p.cat.id === "toilet") {
      if (x.o) extra += row(t("open_hours"), esc(x.o));
      const tags = [x.h ? t("accessible") : "", x.b ? t("diaper") : ""].filter(Boolean);
      if (tags.length) extra += `<div class="tags">${tags.map((s) => `<span>${esc(s)}</span>`).join("")}</div>`;
    } else if (p.cat.id === "medical" && x.d && x.d.length) {
      const names = x.d.map((d) => (typeof d === "number" ? (meta.depts || [])[d] : d)).filter(Boolean);
      extra += row(t("departments"), `<div class="tags">${names.map((d) => `<span>${esc(dept(d))}</span>`).join("")}</div>`);
    } else if (p.cat.id === "food" && x.m) {
      extra += row(t("menu"), esc(x.m));
    } else if (p.cat.id === "events") {
      const w = eventWhen(x);
      extra += row(t("dates"), esc(w.range) + (w.on ? ` <span class="now">${esc(t("now_on"))}</span>` : ""));
      if (x.t1) extra += row(t("time"), esc(x.t1 + (x.t2 ? " – " + x.t2 : "")));
      if (x.pl) extra += row(t("place"), esc(x.pl));
      if (x.fee) extra += row(t("fee"), esc(x.fee));
      if (x.ds) extra += row(t("about"), esc(x.ds));
    }
    const needTr = lang !== "ko" && (p.cat.id === "events" || p.cat.id === "food");
    const trText = [p.n, x.ds || x.m || "", x.fee || ""].filter(Boolean).join("\n");
    const showCall = p.p && p.cat.id !== "wifi" && p.cat.id !== "toilet";
    const google = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;
    const kakao = `https://map.kakao.com/link/to/${encodeURIComponent(p.n)},${p.lat},${p.lon}`;
    document.getElementById("detailCard").innerHTML = `
      <span class="badge" style="background:${p.cat.hex}">${esc(typeLabel(p))}</span>
      <h2>${esc(title(p))}</h2>
      ${title(p) !== p.n ? `<div class="ko">${esc(p.n)}</div>` : ""}
      <div class="row">${esc(p.a)}</div>
      ${extra}
      <div class="btns">
        ${showCall ? `<a class="btn primary" href="tel:${esc(p.p)}">📞 ${esc(t("call"))}</a>` : ""}
        <a class="btn${showCall ? "" : " primary"}" href="${google}" target="_blank" rel="noopener">🧭 Google Maps</a>
        <a class="btn" href="${kakao}" target="_blank" rel="noopener">🧭 Kakao Map</a>
        <button class="btn" type="button" id="btnDriver">🚕 ${esc(t("show_driver"))}</button>
        ${needTr ? `<a class="btn" href="${trLink(trText)}" target="_blank" rel="noopener">🌐 ${esc(t("translate"))}</a>` : ""}
        ${x.url && /^https?:/.test(x.url) ? `<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">🔗 ${esc(t("website"))}</a>` : ""}
        <button class="btn wide" type="button" id="btnClose">${esc(t("close"))}</button>
      </div>`;
    document.getElementById("detail").hidden = false;
    document.getElementById("btnClose").onclick = closeDetail;
    document.getElementById("btnDriver").onclick = () => openDriver(p);
  }
  function closeDetail() { document.getElementById("detail").hidden = true; }
  document.getElementById("detail").addEventListener("click", (e) => { if (e.target.id === "detail") closeDetail(); });

  function openDriver(p) {
    document.getElementById("driverBox").innerHTML = `<div class="big">${esc(p.n)}</div><div class="addr">${esc(p.a)}</div>
      <div class="note">이곳으로 가 주세요.</div>
      ${lang === "ko" ? "" : `<div class="tr">${esc(t("driver_note"))}</div>`}
      <div class="btns"><button class="btn wide" type="button" id="driverClose">${esc(t("close"))}</button></div>`;
    document.getElementById("driver").hidden = false;
    document.getElementById("driverClose").onclick = () => { document.getElementById("driver").hidden = true; };
  }

  // ---------- 내 위치 ----------
  function locate() {
    if (!navigator.geolocation) { hint(t("loc_denied")); return; }
    hint(t("locating"));
    navigator.geolocation.getCurrentPosition((pos) => {
      me = [pos.coords.latitude, pos.coords.longitude];
      if (meMarker) meMarker.remove();
      meMarker = L.circleMarker(me, { radius: 8, color: "#fff", weight: 3, fillColor: "#16202e", fillOpacity: 1 }).addTo(map);
      map.setView(me, cat === "events" ? 12 : 16);
      hint("");
    }, () => {
      hint(t("loc_denied"));
      setTimeout(() => hint(""), 5000);
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }
  document.getElementById("locate").addEventListener("click", locate);

  // ---------- 시작 ----------
  let timer = null;
  map.on("moveend", () => { clearTimeout(timer); timer = setTimeout(refresh, 150); });
  renderText();
  fetch("data/meta.json").then((r) => r.json()).then((m) => {
    meta = m;
    renderText();
    if (cat === "events") map.setZoom(12);
    refresh();
    locate();
  }).catch(() => hint("Data loading failed. Please reload."));
})();
