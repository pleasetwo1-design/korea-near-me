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
  const MIN_ZOOM = 7;     // 모든 분류 공통: 이보다 멀리 보면 "확대하세요" 안내
  const MAX_RING = 12;    // 가까운 구역부터 최대 12칸(약 25km)까지 찾아봄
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
  let stayHome = false; // 숙소에서 가정집 민박까지 볼지
  let meta = null;
  let events = null;
  let me = null;
  const tileCache = {};
  let markers = [];

  // ---------- 지도 (OpenFreeMap 벡터 지도: 지명을 고른 언어로 표시) ----------
  const map = new maplibregl.Map({
    container: "map", style: "https://tiles.openfreemap.org/styles/liberty",
    center: [SEOUL[1], SEOUL[0]], zoom: 14, maxZoom: 18.5, attributionControl: { compact: true },
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
  let meMarker = null;
  const OSM_LANG = { "zh-CN": ["zh-Hans", "zh"], "zh-TW": ["zh-Hant", "zh"] };
  function labelExpr() {
    if (lang === "ko") return ["coalesce", ["get", "name:ko"], ["get", "name"]];
    const codes = OSM_LANG[lang] || [lang];
    return ["coalesce", ...codes.map((c) => ["get", "name:" + c]), ["get", "name:en"], ["get", "name_en"], ["get", "name:latin"], ["get", "name"]];
  }
  function applyMapLang() {
    if (!map.isStyleLoaded()) return;
    for (const l of map.getStyle().layers) {
      // 지명(name)을 쓰는 글자만 바꾼다. 도로 번호 표지판(ref)은 그대로 둔다
      if (l.type === "symbol" && l.layout && l.layout["text-field"] && JSON.stringify(l.layout["text-field"]).indexOf("name") >= 0) {
        try { map.setLayoutProperty(l.id, "text-field", labelExpr()); } catch (e) { /* 무시 */ }
      }
    }
  }
  map.on("load", applyMapLang);
  // 위경도 범위 헬퍼
  function viewBox(pad) {
    const b = map.getBounds();
    const dy = (b.getNorth() - b.getSouth()) * pad, dx = (b.getEast() - b.getWest()) * pad;
    return { s: b.getSouth() - dy, n: b.getNorth() + dy, w: b.getWest() - dx, e: b.getEast() + dx };
  }
  const inBox = (bx, lat, lon) => lat >= bx.s && lat <= bx.n && lon >= bx.w && lon <= bx.e;

  const catById = (id) => CATS.find((c) => c.id === id);
  function availableCats() {
    return CATS.filter((c) => c.id === "events" ? true : meta && meta.layers[c.id === "food" ? "food" : c.id]);
  }

  // ---------- 화면 문구 ----------
  function renderText() {
    document.documentElement.lang = lang;
    document.getElementById("tagline").textContent = t("tagline");
    document.getElementById("locate").textContent = "◎ " + t("near_me");
    document.getElementById("helpBtn").textContent = "💬 " + t("help_btn");
    document.getElementById("sosBtn").textContent = "🚨 SOS";
    document.getElementById("gnoteText").textContent = t("gmap_note");
    document.getElementById("gnoteOk").textContent = t("ok");
    document.getElementById("gnote").hidden = store.get("knm-gnote") === "1";
    document.getElementById("source").textContent = t("source");
    if (meta) document.getElementById("updated").textContent = t("updated") + ": " + meta.updated;
    document.getElementById("lang").innerHTML = LANGS.map(([c, n]) => `<option value="${c}"${c === lang ? " selected" : ""}>${n}</option>`).join("");
    renderCats();
  }

  function renderCats() {
    const cats = availableCats();
    if (meta && !cats.find((c) => c.id === cat)) cat = cats[0].id; // 기본: 첫 번째(무료 와이파이)
    if (!cat) cat = "wifi";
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
    refresh();
  });

  document.getElementById("lang").addEventListener("change", (e) => {
    lang = e.target.value;
    store.set("knm-lang", lang);
    renderText();
    applyMapLang();
    refresh();
  });

  // ---------- 데이터 ----------
  // 기준점(내 위치 또는 지도 중심)에서 가까운 구역부터 차례로 읽어, 20곳이 모이면 멈춘다.
  async function rowsNear(layer, o) {
    const L_ = meta && meta.layers[layer];
    if (!L_) return [];
    const size = meta.tile;
    const have = new Set(L_.tiles);
    const ci = Math.floor(o[0] / size), cj = Math.floor(o[1] / size);
    let rows = [], extra = -1;
    for (let r = 0; r <= MAX_RING; r++) {
      const keys = [];
      for (let i = ci - r; i <= ci + r; i++) {
        for (let j = cj - r; j <= cj + r; j++) {
          if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r) continue;
          const k = i + "_" + j;
          if (have.has(k)) keys.push(k);
        }
      }
      const lists = await Promise.all(keys.map((k) => loadTile(layer, k)));
      for (const l of lists) rows = rows.concat(l);
      if (extra < 0 && rows.length >= SHOW) extra = 1; // 20곳을 넘으면 한 칸만 더 보고 멈춤(순서 정확히)
      else if (extra > 0 && --extra === 0) break;
      if (extra === 0) break;
    }
    return rows;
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
      events = fetch("data/events.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : { items: [] }))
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
  // 번호 기준점: 내 위치가 화면에 있으면 내 위치, 아니면 기준점을 고정해 두고
  // 확대·축소나 조금 움직였을 때는 번호가 바뀌지 않게 한다 (기준점이 화면 밖으로 나가면 새로 잡음)
  let anchor = null;
  const origin = () => {
    if (me && inBox(viewBox(0), me[0], me[1])) return me;
    const box = viewBox(-0.15);
    if (!anchor || !inBox(box, anchor[0], anchor[1])) {
      const c = map.getCenter();
      anchor = [c.lat, c.lng];
    }
    return anchor;
  };
  function clearMarkers() { markers.forEach((m) => m.remove()); markers = []; }

  let seq = 0;
  async function refresh() {
    const my = ++seq;
    const c = catById(cat);
    clearMarkers();
    if (map.getZoom() < MIN_ZOOM) {
      hint(t("zoom_in"));
      renderList([], 0);
      return;
    }
    hint("");
    let rows = [];
    const o = origin();
    if (cat === "events") {
      rows = await loadEvents();
    } else {
      // 숙소: 기본은 호텔·한옥, 켜면 가정집 민박 (새 데이터가 오기 전엔 기존 숙소 파일에서 나눠 씀)
      let layer = cat;
      if (cat === "stay" && stayHome && meta.layers.homestay) layer = "homestay";
      rows = await rowsNear(layer, o);
      if (cat === "stay" && layer === "stay") {
        rows = rows.filter((r) => ((r[6] || {}).t === "homestay") === stayHome);
      }
    }
    if (my !== seq) return;
    const all = [];
    for (const r of rows) {
      all.push({ cat: c, lat: r[0], lon: r[1], n: r[2], r: r[3], a: r[4], p: r[5], x: r[6] || {}, d: distM(o, [r[0], r[1]]) });
    }
    all.sort((a, b) => a.d - b.d);
    const top = all.slice(0, SHOW);
    top.forEach((p, i) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "pin";
      el.title = p.n;
      el.innerHTML = `<span style="background:${c.hex}">${i + 1}</span>`;
      el.addEventListener("click", (ev) => { ev.stopPropagation(); focusItem(i); });
      markers.push(new maplibregl.Marker({ element: el }).setLngLat([p.lon, p.lat]).addTo(map));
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
    const box = document.getElementById("stayBox");
    if (cat === "stay") {
      box.hidden = false;
      box.innerHTML = `<button class="btn" type="button" id="stayToggle">${stayHome ? "🏨 " + esc(t("stay_hotels")) : "🏘️ " + esc(t("stay_home_show"))}</button>
        ${stayHome ? `<div class="warn">⚠️ ${esc(t("homestay_warn"))}</div>` : ""}`;
      document.getElementById("stayToggle").onclick = () => { stayHome = !stayHome; refresh(); };
    } else box.hidden = true;
    if (map.getZoom() < MIN_ZOOM) { ul.innerHTML = `<li class="empty">${esc(t("zoom_in"))}</li>`; return; }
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
      li.addEventListener("click", () => { map.panTo([p.lon, p.lat]); openDetail(p); });
      ul.appendChild(li);
    });
  }

  // 지도 번호를 누르면 목록에서 그 장소를 찾아 보여 줌 (목록을 한 번 더 누르면 상세)
  function focusItem(i) {
    const li = document.querySelectorAll("#list li")[i];
    if (!li) return;
    document.querySelectorAll("#list li.on").forEach((x) => x.classList.remove("on"));
    li.classList.add("on");
    li.scrollIntoView({ behavior: "smooth", block: "nearest" });
    markers.forEach((m, k) => m.getElement().classList.toggle("on", k === i));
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
    } else if (p.cat.id === "stay") {
      if (x.t === "homestay") extra += `<div class="warn">⚠️ ${esc(t("homestay_warn"))}</div>`;
      if (x.rm) extra += row(t("rooms"), String(x.rm));
      if (!p.p) extra += `<div class="row" style="color:var(--sub)">${esc(t("no_phone"))}</div>`;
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
    // 네이버는 작은 업소 이름은 못 찾는 경우가 많아, 도로명 주소(층·호수·괄호 뺀 것)로 검색
    const roadAddr = (p.a || "").split(",")[0].replace(/\(.*$/, "").replace(/\s+/g, " ").replace(/\s+\d+층.*$/, "").trim();
    const naver = `https://map.naver.com/p/search/${encodeURIComponent(roadAddr || p.n)}`;
    const roomSearch = `https://www.google.com/search?q=${encodeURIComponent((p.r && p.r !== p.n ? p.r + " " : "") + p.n + " " + roadAddr)}`;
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
        <a class="btn" href="${naver}" target="_blank" rel="noopener">🧭 Naver Map</a>
        <button class="btn" type="button" id="btnCopy">📋 ${esc(t("copy_ko"))}</button>
        <button class="btn" type="button" id="btnDriver">🚕 ${esc(t("show_driver"))}</button>
        ${p.cat.id === "stay" ? `<a class="btn" href="${roomSearch}" target="_blank" rel="noopener">🔎 ${esc(t("check_rooms"))}</a>` : ""}
        ${needTr ? `<a class="btn" href="${trLink(trText)}" target="_blank" rel="noopener">🌐 ${esc(t("translate"))}</a>` : ""}
        ${x.url && /^https?:/.test(x.url) ? `<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">🔗 ${esc(t("website"))}</a>` : ""}
        <button class="btn wide" type="button" id="btnClose">${esc(t("close"))}</button>
      </div>`;
    document.getElementById("detail").hidden = false;
    document.getElementById("btnClose").onclick = closeDetail;
    document.getElementById("btnDriver").onclick = () => openDriver(p);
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
  function openPhrases() {
    const i = pIdx();
    document.getElementById("phraseList").innerHTML = `<h2>💬 ${esc(t("help_title"))}</h2>
      <p class="lead">${esc(t("help_note"))}</p>
      ${PHRASES.map((ph) => `<button class="phrase-item" type="button" data-ph="${ph.id}"><span>${ph.icon}</span><span>${esc(lang === "ko" ? ph.ko.split("\n")[0] : ph.title[i] || ph.title[0])}</span></button>`).join("")}
      <div class="btns"><button class="btn wide" type="button" id="phClose">${esc(t("close"))}</button></div>`;
    document.getElementById("phrases").hidden = false;
    document.getElementById("phClose").onclick = () => { document.getElementById("phrases").hidden = true; };
  }
  document.getElementById("helpBtn").addEventListener("click", openPhrases);

  // ---------- 긴급(범죄·사고) ----------
  function openSos() {
    // 큰 버튼 3개. 누르면 그 아래로 전화 버튼과 상황별 안내가 펼쳐짐
    const groups = [
      { n: "112", cls: "", label: "sos_112", icon: "👮", items: ["theft", "assault", "passport"] },
      { n: "119", cls: "amb", label: "sos_119", icon: "🚑", items: ["sick"], links: [["medical", "sos_med"], ["pharmacy", "sos_pharm"]] },
      { n: "1330", cls: "info", label: "sos_1330", icon: "🗣️", items: ["interp", "overcharge"] },
    ];
    const step = (k) => `<details class="sos-step"><summary>${esc(t("sos_" + k))}</summary><p>${esc(t("sos_" + k + "_do"))}</p></details>`;
    document.getElementById("phraseList").innerHTML = `<h2>🚨 ${esc(t("sos_title"))}</h2>
      <p class="lead">${esc(t("sos_note"))}</p>
      ${groups.map((g) => `<div class="sos-group">
        <button type="button" class="btn sos-call ${g.cls}" data-g="${g.n}">${g.icon} ${g.n} <small>${esc(t(g.label))}</small><span class="chev">▾</span></button>
        <div class="sos-body" hidden>
          <a class="btn sos-dial ${g.cls}" href="tel:${g.n}">📞 ${esc(t("sos_call").replace("{n}", g.n))}</a>
          ${(g.links || []).map(([c, k]) => `<button type="button" class="btn sos-link" data-cat="${c}">${esc(t(k))}</button>`).join("")}
          ${g.items.map(step).join("")}
        </div></div>`).join("")}
      <div class="btns"><button class="btn wide" type="button" id="phClose">${esc(t("close"))}</button></div>`;
    const box = document.getElementById("phraseList");
    box.querySelectorAll(".sos-call").forEach((b) => b.addEventListener("click", () => {
      const body = b.nextElementSibling, open = body.hidden;
      box.querySelectorAll(".sos-body").forEach((x) => { x.hidden = true; });
      box.querySelectorAll(".sos-call").forEach((x) => x.classList.remove("open"));
      body.hidden = !open;
      b.classList.toggle("open", open);
    }));
    box.querySelectorAll(".sos-link").forEach((b) => b.addEventListener("click", () => {
      document.getElementById("phrases").hidden = true;
      const chip = document.querySelector(`.chip[data-cat="${b.dataset.cat}"]`);
      if (chip) chip.click();
    }));
    document.getElementById("phrases").hidden = false;
    document.getElementById("phClose").onclick = () => { document.getElementById("phrases").hidden = true; };
  }
  document.getElementById("sosBtn").addEventListener("click", openSos);
  document.getElementById("gnoteOk").addEventListener("click", () => {
    store.set("knm-gnote", "1");
    document.getElementById("gnote").hidden = true;
  });
  document.getElementById("phrases").addEventListener("click", (e) => {
    if (e.target.id === "phrases") { document.getElementById("phrases").hidden = true; return; }
    const b = e.target.closest(".phrase-item");
    if (!b) return;
    const ph = PHRASES.find((x) => x.id === b.dataset.ph);
    const i = pIdx();
    document.getElementById("driverBox").innerHTML = `<div style="font-size:34px">${ph.icon}</div>
      <div class="addr" style="font-size:26px;font-weight:800;white-space:pre-line">${esc(ph.ko)}</div>
      ${lang === "ko" ? "" : `<div class="tr" style="font-size:15px;margin-top:14px">${esc(ph.tr[i] || ph.tr[0])}</div>`}
      <div class="tr">${esc(t("help_show"))}</div>
      <div class="btns"><button class="btn wide" type="button" id="driverClose">${esc(t("close"))}</button></div>`;
    document.getElementById("driver").hidden = false;
    document.getElementById("driverClose").onclick = () => { document.getElementById("driver").hidden = true; };
  });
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
      const dot = document.createElement("div");
      dot.className = "me-dot";
      meMarker = new maplibregl.Marker({ element: dot }).setLngLat([me[1], me[0]]).addTo(map);
      map.jumpTo({ center: [me[1], me[0]], zoom: 14 });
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
  fetch("data/meta.json", { cache: "no-cache" }).then((r) => r.json()).then((m) => {
    meta = m;
    renderText();
    refresh();
    locate();
  }).catch(() => hint("Data loading failed. Please reload."));
})();
