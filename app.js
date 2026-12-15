// Korea Near Me - 지도 화면
(function () {
  "use strict";

  const CATS = [
    { id: "wifi", icon: "📶", color: "var(--wifi)", hex: "#0f6fff" },
    { id: "medical", icon: "🏥", color: "var(--medical)", hex: "#e5484d" },
    { id: "pharmacy", icon: "💊", color: "var(--pharmacy)", hex: "#12a150" },
    { id: "restaurant", icon: "🍽️", color: "var(--restaurant)", hex: "#f08c00" },
    { id: "stay", icon: "🏠", color: "var(--stay)", hex: "#8e4ec6" },
  ];
  const DEPT_ORDER = ["en", "ja", "zh-CN", "zh-TW", "fr", "es", "pt", "de", "ru"];
  const SEOUL = [37.5665, 126.978];
  const MIN_ZOOM = 14;
  const LIST_MAX = 40;

  // ---------- 저장 (쓸 수 없는 환경도 있으니 조용히 실패) ----------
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
      const short = l.slice(0, 2);
      if (I18N[short]) return short;
    }
    return "en";
  }
  let lang = pickLang();
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k;
  const dept = (ko) => {
    if (lang === "ko") return ko;
    const row = DEPT[ko];
    if (!row) return ko;
    return row[DEPT_ORDER.indexOf(lang)] || row[0];
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- 상태 ----------
  const active = new Set((store.get("knm-cats") || "wifi,medical,pharmacy").split(",").filter(Boolean));
  let meta = null;
  let me = null; // 내 위치 [lat, lon]
  const tileCache = {}; // "layer/key" -> rows | Promise
  const layerGroups = {};

  // ---------- 지도 ----------
  const map = L.map("map", { zoomControl: true, preferCanvas: true }).setView(SEOUL, 15);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  const renderer = L.canvas({ padding: 0.3 });
  CATS.forEach((c) => { layerGroups[c.id] = L.layerGroup().addTo(map); });
  let meMarker = null;

  // ---------- 화면 문구 ----------
  function renderText() {
    document.documentElement.lang = lang;
    document.getElementById("tagline").textContent = t("tagline");
    document.getElementById("locate").textContent = "◎ " + t("near_me");
    document.getElementById("nearbyTitle").textContent = t("nearby");
    document.getElementById("source").textContent = t("source");
    if (meta) document.getElementById("updated").textContent = t("updated") + ": " + meta.updated;
    const sel = document.getElementById("lang");
    sel.innerHTML = LANGS.map(([code, name]) => `<option value="${code}"${code === lang ? " selected" : ""}>${name}</option>`).join("");
    renderCats();
  }

  function renderCats() {
    const box = document.getElementById("cats");
    box.innerHTML = CATS.map((c) => {
      const on = active.has(c.id);
      return `<button class="chip" type="button" data-cat="${c.id}" aria-pressed="${on}" style="${on ? "background:" + c.color : ""}">
        <span class="dot" style="background:${on ? "#fff" : c.color}"></span>${esc(t("cat_" + c.id))}</button>`;
    }).join("");
  }

  document.getElementById("cats").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    const id = b.dataset.cat;
    if (active.has(id)) active.delete(id); else active.add(id);
    store.set("knm-cats", [...active].join(","));
    renderCats();
    refresh();
  });

  document.getElementById("lang").addEventListener("change", (e) => {
    lang = e.target.value;
    store.set("knm-lang", lang);
    renderText();
    refresh();
  });

  // ---------- 데이터 불러오기 ----------
  function tilesInView(layer) {
    if (!meta || !meta.layers[layer]) return [];
    const size = meta.tile;
    const b = map.getBounds().pad(0.2);
    const have = new Set(meta.layers[layer].tiles);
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
      tileCache[id] = fetch("data/" + id + ".json")
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => [])
        .then((rows) => (tileCache[id] = rows));
    }
    return Promise.resolve(tileCache[id]);
  }

  function hint(msg) {
    const h = document.getElementById("hint");
    if (msg) { h.textContent = msg; h.hidden = false; } else { h.hidden = true; }
  }

  let seq = 0;
  async function refresh() {
    const my = ++seq;
    const zoomOk = map.getZoom() >= MIN_ZOOM;
    hint(zoomOk ? "" : t("zoom_in"));
    const results = [];
    for (const c of CATS) {
      layerGroups[c.id].clearLayers();
      if (!active.has(c.id) || !zoomOk) continue;
      const rowsList = await Promise.all(tilesInView(c.id).map((k) => loadTile(c.id, k)));
      if (my !== seq) return;
      const bounds = map.getBounds().pad(0.1);
      for (const rows of rowsList) {
        for (const r of rows) {
          if (!bounds.contains([r[0], r[1]])) continue;
          const place = { cat: c, lat: r[0], lon: r[1], n: r[2], r: r[3], a: r[4], p: r[5], x: r[6] || {} };
          results.push(place);
          L.circleMarker([place.lat, place.lon], {
            renderer, radius: 7, color: "#fff", weight: 2, fillColor: c.hex, fillOpacity: 0.95,
          }).on("click", () => openDetail(place)).addTo(layerGroups[c.id]);
        }
      }
    }
    renderList(results);
  }

  // ---------- 목록 ----------
  function distM(a, b) {
    const R = 6371000, rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad, dLon = (b[1] - a[1]) * rad;
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  const fmtDist = (m) => (m < 1000 ? Math.round(m / 10) * 10 + " m" : (m / 1000).toFixed(1) + " km");

  function typeLabel(p) {
    if (p.cat.id === "medical") return t("t_" + (p.x.t || "clinic"));
    if (p.cat.id === "stay") return t("t_" + (p.x.t || "homestay"));
    return t("t_" + p.cat.id);
  }
  function title(p) {
    if (lang === "ko") return p.n;
    return p.r ? p.r + " · " + typeLabel(p) : p.n;
  }

  function renderList(results) {
    const c = map.getCenter();
    const origin = me || [c.lat, c.lng];
    results.forEach((p) => { p.d = distM(origin, [p.lat, p.lon]); });
    results.sort((a, b) => a.d - b.d);
    const top = results.slice(0, LIST_MAX);
    document.getElementById("nearbyCount").textContent = results.length ? results.length.toLocaleString() : "";
    const ul = document.getElementById("list");
    if (map.getZoom() < MIN_ZOOM) { ul.innerHTML = `<li class="empty">${esc(t("zoom_in"))}</li>`; return; }
    if (!top.length) { ul.innerHTML = `<li class="empty">${esc(t("no_results"))}</li>`; return; }
    ul.innerHTML = "";
    top.forEach((p) => {
      const li = document.createElement("li");
      li.innerHTML = `<span class="ico" style="background:${p.cat.color}">${p.cat.icon}</span>
        <div class="li-main"><div class="li-name">${esc(title(p))}</div>
        <div class="li-sub">${esc(lang === "ko" ? typeLabel(p) + " · " + p.a : p.n + " · " + p.a)}</div></div>
        <span class="li-dist">${fmtDist(p.d)}</span>`;
      li.addEventListener("click", () => { map.setView([p.lat, p.lon], Math.max(map.getZoom(), 16)); openDetail(p); });
      ul.appendChild(li);
    });
  }

  // ---------- 상세 ----------
  function openDetail(p) {
    const x = p.x || {};
    let extra = "";
    if (p.cat.id === "wifi") {
      if (x.ssid) extra += `<div class="row"><b>${esc(t("ssid"))}</b>${esc(x.ssid)}</div>`;
      if (x.c) extra += `<div class="row">${x.c} ${esc(t("ap_count"))}</div>`;
    }
    if (p.cat.id === "medical" && x.d && x.d.length) {
      extra += `<div class="row"><b>${esc(t("departments"))}</b><div class="tags">${x.d.map((d) => `<span>${esc(dept(typeof d === "number" ? (meta.depts || [])[d] : d))}</span>`).join("")}</div></div>`;
    }
    const showCall = p.p && p.cat.id !== "wifi";
    const kakao = `https://map.kakao.com/link/to/${encodeURIComponent(p.n)},${p.lat},${p.lon}`;
    const google = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;
    const card = document.getElementById("detailCard");
    card.innerHTML = `
      <span class="badge" style="background:${p.cat.color}">${esc(typeLabel(p))}</span>
      <h2>${esc(lang === "ko" ? p.n : (p.r || p.n))}</h2>
      ${lang === "ko" ? "" : `<div class="ko">${esc(p.n)}</div>`}
      <div class="row">${esc(p.a)}</div>
      ${extra}
      <div class="btns">
        ${showCall ? `<a class="btn primary" href="tel:${esc(p.p)}">📞 ${esc(t("call"))}</a>` : ""}
        <a class="btn${showCall ? "" : " primary"}" href="${google}" target="_blank" rel="noopener">🧭 ${esc(t("directions"))} (Google)</a>
        <a class="btn" href="${kakao}" target="_blank" rel="noopener">🧭 ${esc(t("directions"))} (Kakao)</a>
        <button class="btn" type="button" id="btnDriver">🚕 ${esc(t("show_driver"))}</button>
        <button class="btn wide" type="button" id="btnClose">${esc(t("close"))}</button>
      </div>`;
    document.getElementById("detail").hidden = false;
    document.getElementById("btnClose").onclick = closeDetail;
    document.getElementById("btnDriver").onclick = () => openDriver(p);
  }
  function closeDetail() { document.getElementById("detail").hidden = true; }
  document.getElementById("detail").addEventListener("click", (e) => { if (e.target.id === "detail") closeDetail(); });

  function openDriver(p) {
    const box = document.getElementById("driverBox");
    box.innerHTML = `<div class="big">${esc(p.n)}</div><div class="addr">${esc(p.a)}</div>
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
      map.setView(me, 16);
      hint("");
    }, () => {
      hint(t("loc_denied"));
      setTimeout(() => hint(map.getZoom() >= MIN_ZOOM ? "" : t("zoom_in")), 5000);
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
    refresh();
    locate();
  }).catch(() => hint("Data loading failed. Please reload."));
})();
