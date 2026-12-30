// 지금 문 열었는지 계산(한국 시간 기준). 모르면 null: 모르는 곳을 '닫힘'으로 보이지 않게 한다(12/22 사장님)
// state(x, 시각) → { o: true|false|null, left: 닫힐 때까지 남은 분(계속 열려 있으면 null), today: 오늘 시간 글자|""(오늘 쉼)|null(모름) }
window.KNMHours = (function () {
  // 공휴일(천문연 월력, 대체공휴일 포함). 해마다 다음 해 것을 더할 것
  const HOLI = new Set(("2026-12-25,2027-01-01,2027-02-06,2027-02-07,2027-02-08,2027-02-09,2027-03-01,2027-05-01,2027-05-03,2027-05-05," +
    "2027-05-13,2027-06-06,2027-07-17,2027-07-19,2027-08-15,2027-08-16,2027-09-14,2027-09-15,2027-09-16,2027-10-03,2027-10-04," +
    "2027-10-09,2027-10-11,2027-12-25,2027-12-27").split(","));
  const DAY = 1440, UNKNOWN = { o: null, left: null, today: null };
  function at(ms, plus) {
    const k = new Date(ms + 9 * 3600e3 + plus * 864e5);
    return { day: k.getUTCDay(), min: k.getUTCHours() * 60 + k.getUTCMinutes(), holi: HOLI.has(k.toISOString().slice(0, 10)) };
  }
  const hm = (m) => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  // 하루치 = [시작, 끝](분, 자정을 넘기면 1440보다 큼) | "" 쉼 | null 모름
  function span(a, b) {
    if (a === b) return null;                 // 00:00~00:00처럼 뜻을 알 수 없는 값
    if (b < a) b += DAY;
    return b - a > 20 * 60 && b > DAY ? null : [a, b]; // 09:00~다음날 08:00 같은 값은 잘못 적힌 것으로 봄
  }
  // dayOf(하루 정보) → 하루치. 어제·오늘·내일을 이어서 본다
  function judge(dayOf, ms) {
    const k = at(ms, 0), y = dayOf(at(ms, -1)), d = dayOf(k), n = dayOf(at(ms, 1));
    const today = d === null ? null : d ? hm(d[0]) + "–" + (d[1] === DAY ? "24:00" : hm(d[1])) : "";
    let end = null;
    if (y && y[1] > DAY && k.min < y[1] - DAY) end = y[1] - DAY; // 어제 연 곳이 새벽까지
    if (d && k.min >= d[0] && k.min < d[1]) end = d[1];
    if (end !== null) {
      if (end >= DAY - 1 && end <= DAY && n && n[0] === 0) end = null; // 자정에 닫지 않고 이어짐
      return { o: true, left: end === null ? null : end - k.min, today };
    }
    return { o: d === null ? null : false, left: null, today };
  }
  // 병원·약국 x.w = "월,화,수,목,금,토,일,공휴일" 각 'HHMMHHMM' 또는 ''(쉼)
  function week(w, ms) {
    const c = w.split(",");
    const one = (s) => (s ? (/^\d{8}$/.test(s) ? span(+s.slice(0, 2) * 60 + +s.slice(2, 4), +s.slice(4, 6) * 60 + +s.slice(6, 8)) : null) : "");
    return judge((k) => {
      if (!k.holi) return one(c[(k.day + 6) % 7]);
      if (c[7]) return one(c[7]);
      return c[6] ? null : ""; // 공휴일 칸이 비었는데 일요일에는 여는 곳은 모름
    }, ms);
  }
  // 화장실 x.o = 사람이 적은 글("09:00~18:00", "(평일)09:00~18:00+(주말)이용불가" …). 확실히 읽히는 것만 쓰고 나머지는 모름
  const R = "(\\d{1,2}):(\\d{2})~(\\d{1,2}):(\\d{2})";
  const ALWAYS = { o: true, left: null, today: null };
  function text(o, ms) {
    let s = String(o).replace(/\s+/g, "").replace(/[∼～〜–-]/g, "~").replace(/(\d{1,2})시~(\d{1,2})시/g, "$1:00~$2:00");
    if (/24시간|24h/i.test(s) || /^(24시|상시|상시개방|종일개방)$/.test(s)) return ALWAYS;
    s = s.replace(/^(\d{2})~(\d{2})$/, "$1:00~$2:00").replace(/(^|\D)(\d{2})(\d{2})~(\d{2})(\d{2})(?!\d)/g, "$1$2:$3~$4:$5");
    const rng = (m) => { const a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4]; return a > DAY || b > DAY ? null : a === 0 && b >= DAY - 1 ? [0, DAY] : span(a, b); };
    // 매일 같은 시간
    let m = s.replace(/^\d{1,2}시간\//, "").match(new RegExp("^(?:정시)?\\(?" + R + "(?:,주말포함)?\\)?$"));
    if (m) { const d = rng(m); return judge(() => d, ms); }
    // 평일·주말·공휴일로 나눠 적은 것만. 다른 말(하절기, 층, 월 휴무 …)이 섞이면 모름
    const only = /평일만/.test(s), cut = s.endsWith("…");
    const parts = {};
    s = s.replace(/^정시/, "").replace(new RegExp("\\(" + R + ",평일만\\)"), "평일$1:$2~$3:$4");
    const left = s.replace(new RegExp("\\(?(평일|주말|공휴일)\\)?[+(]*(" + R + "|이용불가|휴무)\\)?", "g"), (all, k, v) => {
      const q = v.match(new RegExp(R)); parts[k] = q ? rng(q) : ""; return "";
    }).replace(/[+/,()…]/g, "");
    if (!Object.keys(parts).length || (left && !cut)) return UNKNOWN;
    const get = (k) => (k in parts ? parts[k] : only ? "" : null);
    return judge((k) => (k.holi ? get("공휴일") : k.day === 0 || k.day === 6 ? get("주말") : get("평일")), ms);
  }
  // 박물관 x.cl = 쉬는 날 글("매주 월요일+1월 1일"). 오늘이 확실히 쉬는 날일 때만 true(괄호 속 예외는 보지 않고, 요일 휴관은 공휴일이면 모름으로 둠)
  function closedToday(cl, ms) {
    if (/연중무휴/.test(cl)) return false;
    const k = at(ms, 0), md = new Date(ms + 9 * 3600e3).toISOString().slice(5, 10);
    return String(cl).replace(/\(당일\)/g, "당일").replace(/\([^()]*\)/g, "").split(/[+,·\/\n]|\s및\s/).some((raw) => {
      const w = raw.replace(/\s+/g, "").replace(/휴관일?$/, "");
      const m = w.match(/^(?:매주)?([일월화수목금토])(?:요일)?$/);
      if (m) return !k.holi && "일월화수목금토".indexOf(m[1]) === k.day;
      if (/^(매주)?주말$/.test(w)) return !k.holi && (k.day === 0 || k.day === 6);
      if (/^(법정|관공서|국정)?공휴일$/.test(w)) return k.holi;
      return /^(1월1일|1\.1\.?|신정)(당일)?$/.test(w) && md === "01-01";
    });
  }
  // 기준일이 3년 넘은 시간은 지금 시간이라고 할 수 없어 쓰지 않는다(12/30 검토). 새 자료가 오면 다시 쓰인다
  const old = (rd, ms) => !!rd && (ms === undefined ? Date.now() : ms) - Date.parse(String(rd).slice(0, 7) + "-01") > 3 * 365 * 864e5;
  function state(x, ms) {
    if (ms === undefined) ms = Date.now();
    if (x && x.o && old(x.rd, ms)) return UNKNOWN;
    if (x && x.cl && closedToday(x.cl, ms)) return { o: false, left: null, today: "" };
    if (x && x.w) return week(x.w, ms);
    if (x && x.o) return text(x.o, ms);
    return UNKNOWN;
  }
  return { state, old };
})();
