#!/usr/bin/env python3
"""Korea Near Me - 표준데이터 수집 (축제·행사 + 공중화장실)

공공데이터포털 표준데이터(인증키 불필요)에서
  - 전국문화축제표준데이터 (15013104)
  - 전국공연행사정보표준데이터 (15013106)
를 받아, 오늘 진행 중이거나 앞으로 90일 안에 시작하는 것만 data/events.json 으로 저장한다.
실패하면 기존 파일을 그대로 둔다.
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone

OUT = os.path.join(os.path.dirname(__file__), "..", "data", "events.json")
BASE = "https://www.data.go.kr"
DAYS_AHEAD = 90
KST = timezone(timedelta(hours=9))

SOURCES = {
    "festival": {"pk": "15013104", "name": "FSTVL_NM", "place": "OPAR", "start": "FSTVL_START_DATE",
                 "end": "FSTVL_END_DATE", "desc": "FSTVL_CO"},
    "event": {"pk": "15013106", "name": None, "place": None, "start": None, "end": None, "desc": None},
}


def log(m):
    print(m, flush=True)


REFUSED = None  # 포털이 거절하면(401·403·429) 그날은 더 묻지 않는다(법무 12/25)


def get_json(path, pk, tries=4):
    global REFUSED
    if REFUSED:
        raise RuntimeError(REFUSED)
    url = BASE + path
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={
                "User-Agent": "Mozilla/5.0 (KoreaNearMe data bot)",
                "Referer": f"{BASE}/data/{pk}/standard.do",
                "X-Requested-With": "XMLHttpRequest",
                "Accept": "application/json",
            })
            with urllib.request.urlopen(req, timeout=180) as r:
                raw = r.read()
            return json.loads(raw.decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (401, 403, 429):
                REFUSED = f"포털이 거절함({e.code}) - 오늘은 더 받지 않음"
                raise RuntimeError(REFUSED) from e
            last = e
            log(f"  재시도 {i + 1}: {e}")
            time.sleep(8 * (i + 1))
        except Exception as e:  # noqa: BLE001
            last = e
            log(f"  재시도 {i + 1}: {e}")
            time.sleep(8 * (i + 1))
    raise RuntimeError(f"받기 실패: {last}")


LOCAL = os.environ.get("KNM_LOCAL")  # 한국 인터넷에서 미리 받아 둔 파일 폴더(knm_<pk>.json)


def fetch_std(pk):
    if LOCAL:
        rows = json.load(open(os.path.join(LOCAL, f"knm_{pk}.json"), encoding="utf-8"))
        log(f"  (미리 받은 파일) {len(rows):,}건")
        return rows
    head = get_json(f"/download/columList.json?pk={pk}&ext=JSON", pk)
    cols = head["tableVO"]["colNmList"]
    q = [("colNmList", c) for c in cols] + [
        ("totalCount", head["totalCount"]), ("svcTableNm", head["tableVO"]["svcTableNm"]),
        ("perPage", 50000), ("page", 1), ("publicDataPk", pk)]
    rows = get_json("/download/standard.json?" + urllib.parse.urlencode(q), pk)
    if not isinstance(rows, list) or not rows:
        raise RuntimeError("빈 응답")
    log(f"  {len(rows):,}건 (전체 {head['totalCount']:,})")
    return rows


def pick(row, *keys):
    for k in keys:
        v = (row.get(k) or "").strip()
        if v:
            return v
    return ""


def pdate(s):
    s = re.sub(r"[^0-9]", "", s or "")[:8]
    try:
        return date(int(s[:4]), int(s[4:6]), int(s[6:8]))
    except ValueError:
        return None


def ffloat(s):
    try:
        return float(s)
    except (TypeError, ValueError):
        return None


def short(s, n=220):
    s = re.sub(r"\s+", " ", s or "").strip()
    return s if len(s) <= n else s[: n - 1] + "…"


def phone(s):
    return re.sub(r"[^0-9-]", "", s or "")[:15]


def convert(kind, rows, today):
    out = []
    limit = today + timedelta(days=DAYS_AHEAD)
    for r in rows:
        if kind == "festival":
            name, place, desc = pick(r, "FSTVL_NM"), pick(r, "OPAR"), pick(r, "FSTVL_CO")
            s, e = pdate(r.get("FSTVL_START_DATE")), pdate(r.get("FSTVL_END_DATE"))
            t1 = t2 = fee = ""
        else:
            name, place, desc = pick(r, "EVENT_NM"), pick(r, "OPAR"), pick(r, "EVENT_CO")
            s, e = pdate(r.get("EVENT_START_DATE")), pdate(r.get("EVENT_END_DATE"))
            t1, t2 = pick(r, "EVENT_START_TIME"), pick(r, "EVENT_END_TIME")
            fee = pick(r, "ADMFEE", "CHRGE_INFO")
        if not name or not s:
            continue
        e = e or s
        if e < today or s > limit:
            continue
        lat, lon = ffloat(r.get("LATITUDE")), ffloat(r.get("LONGITUDE"))
        if lat is None or lon is None or not (33 <= lat <= 38.7 and 124.5 <= lon <= 132):
            continue
        out.append([
            round(lat, 5), round(lon, 5), name, "",
            pick(r, "RDNMADR", "LNMADR"), phone(r.get("PHONE_NUMBER")),
            {"k": kind, "s": s.isoformat(), "e": e.isoformat(), "pl": place, "t1": t1, "t2": t2,
             "fee": short(fee, 80), "url": pick(r, "HOMEPAGE_URL", "ADVANTK_INFO")[:200],
             "ds": short(desc)},
        ])
    return out


def build_points(layer, pk, label, row_fn, min_n=1000):
    """표준데이터(위도·경도 있음) → 지도 타일 + meta.layers[layer] 갱신. 실패하면 기존 것 유지."""
    import shutil
    from collections import defaultdict
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from build_data import TILE, tile_key  # noqa: E402
    import make_grid  # noqa: E402
    log(f"[{layer}] {pk}")
    try:
        rows = fetch_std(pk)
    except Exception as e:  # noqa: BLE001
        log(f"  !! 실패: {e} - 기존 {label} 데이터를 그대로 둡니다.")
        return
    tiles = defaultdict(list)
    items = []
    for r in rows:
        lat, lon = ffloat(r.get("LATITUDE")), ffloat(r.get("LONGITUDE"))
        item = row_fn(r)
        if not item or lat is None or lon is None or not (33 <= lat <= 38.7 and 124.5 <= lon <= 132):
            continue
        items.append([round(lat, 5), round(lon, 5)] + item)
    if layer == "toilet":  # 자료의 위치가 틀린 곳 바로잡기(12/25 둔촌역)
        try:
            from fix_toilets import fix
            items, notes = fix(items)
            log(f"  위치 바로잡기: {sum(k[0] == '옮김' for k in notes)}곳 옮김, {sum(k[0] != '옮김' for k in notes)}곳 확인 필요 표시")
        except Exception as e:  # noqa: BLE001
            log(f"  !! 위치 바로잡기 실패: {e} - 기존 {label} 데이터를 그대로 둡니다.")
            return
    if layer == "museum":  # 원본에 같은 곳이 두 줄씩 있음
        items = list({(it[2].replace(" ", ""), round(it[0], 3), round(it[1], 3)): it for it in items}.values())
    for it in items:
        tiles[tile_key(it[0], it[1])].append(it)
    n = len(items)
    if n < min_n:
        log(f"  {n}곳뿐이라 이상함 - 기존 데이터 유지")
        return
    d = os.path.join(os.path.dirname(OUT), layer)
    if os.path.isdir(d):
        shutil.rmtree(d)
    os.makedirs(d)
    for k, v in tiles.items():
        with open(os.path.join(d, k + ".json"), "w", encoding="utf-8") as f:
            json.dump(v, f, ensure_ascii=False, separators=(",", ":"))
    mp = os.path.join(os.path.dirname(OUT), "meta.json")
    meta = json.load(open(mp, encoding="utf-8")) if os.path.exists(mp) else {"tile": TILE, "layers": {}}
    meta.setdefault("layers", {})[layer] = {"count": n, "tiles": sorted(tiles)}
    make_grid.write_grid(layer)
    with open(mp, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))
    log(f"  {label} {n:,}곳, 타일 {len(tiles)}개")


def _num(r, k):
    try:
        return int(float(r.get(k) or 0))
    except ValueError:
        return 0


# 지하철역 화장실(서울교통공사 전화 02-6110·02-6311)은 이름이 '서울(1)', '명동'처럼 역 이름만 있다
# → '서울역 1호선', '명동역'으로 바꾼다(12/20 사장님)
METRO_TEL = ("02-6110", "02-6311")


def station_name(name, tel, rom=None):
    import re
    from build_data import roman
    if not tel or not tel.startswith(METRO_TEL):
        return None
    m = re.match(r"^([^()]+?)\s*((?:\([^()]*\))*)\s*$", name)
    if not m:
        return None
    base = re.sub(r"\s+", "", m.group(1))
    parts = re.findall(r"\(([^()]*)\)", m.group(2))
    line = parts.pop(0) if parts and parts[0].isdigit() else ""
    ko = base if base.endswith("역") else base + "역"
    rom = re.sub(r"\s+", "", re.sub(r"\(.*$", "", rom or "")).removesuffix("-yeok").removesuffix("yeok")
    en = (rom[:1].upper() + rom[1:] if rom else roman(base[:-1] if base.endswith("역") else base)) + " Station"
    if line:
        ko += f" {line}호선"
        en += f" Line {line}"
    if parts:
        ko += " (" + ", ".join(parts) + ")"
    return ko, en


def toilet_row(r):
    from build_data import roman
    name = pick(r, "TOILET_NM")
    if not name:
        return None
    x = {"o": short(pick(r, "OPEN_TIME"), 40)}
    if _num(r, "MEN_HANDICAP_TOILET_BOWL_NUMBER") + _num(r, "LADIES_HANDICAP_TOILET_BOWL_NUMBER") > 0:
        x["h"] = 1
    if pick(r, "DIPERS_EXCHG_POSI"):
        x["b"] = 1
    rd = pick(r, "REFERENCE_DATE")[:7]  # 원본 기준일(년-월). 오래된 기록이 많아 앱에 보여 준다(12/23 법무)
    if re.fullmatch(r"20\d\d-\d\d", rd):
        x["rd"] = rd
    tel = phone(r.get("PHONE_NUMBER"))
    st = station_name(name, tel)  # 지하철 화장실: '서울(1)' → '서울역 1호선'
    ko, en = st if st else (name, roman(name))
    return [ko, en, pick(r, "RDNMADR", "LNMADR"), tel, x]


# 공원 종류 → 앱 번역 코드
PARK_KIND = {"어린이공원": "kids", "소공원": "small", "근린공원": "neighborhood", "체육공원": "sports",
             "역사공원": "history", "문화공원": "culture", "수변공원": "waterside", "묘지공원": "cemetery",
             "도시농업공원": "farm", "방재공원": "neighborhood", "도시자연공원구역": "nature", "생활권공원": "neighborhood"}


def park_row(r):
    from build_data import roman
    name = pick(r, "PARK_NM")
    if not name:
        return None
    kind = pick(r, "PARK_SE")
    x = {"t": next((v for k, v in PARK_KIND.items() if k in kind), "park")}
    ar = _num(r, "PARK_AR")
    if ar:
        x["ar"] = ar
    fac = ", ".join(f for f in (pick(r, "MVM_FCLTY"), pick(r, "CNVNNC_FCLTY")) if f and f not in ("-", "없음"))
    if fac:
        x["f"] = short(fac, 80)
    return [name, roman(name), pick(r, "RDNMADR", "LNMADR"), phone(r.get("PHONE_NUMBER")), x]


def build_toilets():
    build_points("toilet", "15012892", "화장실", toilet_row)


# 휴관 글에서 '매주 쉬는 요일'만 읽는다. 확실하지 않으면 None → 앱은 '열림/닫힘'을 말하지 않고 글만 보여 준다
_WD = "월화수목금토일"
_OK_WORDS = r"(매주|요일|휴관|휴무|일|및|단|공휴일|법정공휴일|신정|설날|설|추석|연휴|당일|1월1일|1월 1일|명절|정기)"


def closed_weekdays(text):
    s = re.sub(r"\s+", "", text or "")
    if not s or "(" in s or "단" in s or "첫" in s or "째" in s or "격주" in s:
        return None
    if s in ("연중무휴", "없음", "무휴"):
        return set()
    days = set()
    for tok in re.split(r"[,+·/및]", s):
        m = re.fullmatch(r"(?:매주)?([월화수목금토일])(?:요일)?(?:휴관|휴무)?", tok)
        if m:
            days.add(_WD.index(m.group(1)))
        elif not re.fullmatch(r"(?:1월1일|신정|설날?|추석)(?:당일|연휴)?(?:휴관|휴무)?|(?:설날?추석)(?:당일|연휴)?", tok):
            return None
    return days or None


def _hhmm(v):
    m = re.fullmatch(r"(\d{1,2}):(\d{2})", (v or "").strip())
    return f"{int(m.group(1)):02d}{m.group(2)}" if m else ""


def museum_row(r):
    from build_data import roman
    name = pick(r, "FCLTY_NM")
    if not name:
        return None
    x = {}
    if re.search(r"미술|갤러리|아트", pick(r, "FCLTY_TYPE") + name):
        x["art"] = 1
    a, b = _hhmm(r.get("WEEKDAY_OPER_OPEN_HHMM")), _hhmm(r.get("WEEKDAY_OPER_COLSE_HHMM"))
    ha, hb = _hhmm(r.get("HOLIDAY_OPER_OPEN_HHMM")), _hhmm(r.get("HOLIDAY_CLOSE_OPEN_HHMM"))
    if a and b and a != b:
        x["hw"] = f"{a[:2]}:{a[2:]}–{b[:2]}:{b[2:]}"
    if ha and hb and ha != hb:
        x["he"] = f"{ha[:2]}:{ha[2:]}–{hb[:2]}:{hb[2:]}"
    closed = pick(r, "RSTDE_INFO")
    if closed:
        x["cl"] = short(closed, 80)
    days = closed_weekdays(closed)
    if days is not None and "hw" in x:
        week = [a + b] * 5 + [ha + hb if "he" in x else a + b] * 2
        x["w"] = ",".join("" if i in days else v for i, v in enumerate(week)) + ","  # 8번째(공휴일)는 비움 = 모름
    fee = re.sub(r"[^0-9]", "", pick(r, "ADULT_CHRGE"))
    if fee and int(fee) <= 100000:
        x["fee"] = str(int(fee))
    url = pick(r, "HOMEPAGE_URL")
    if url:
        x["url"] = url if url.startswith("http") else "http://" + url
    rd = pick(r, "REFERENCE_DATE")[:7]
    if re.fullmatch(r"20\d\d-\d\d", rd):
        x["rd"] = rd
    return [name, roman(name), pick(r, "RDNMADR", "LNMADR"), phone(r.get("OPER_PHONE_NUMBER") or r.get("PHONE_NUMBER")), x]


def build_museums():
    build_points("museum", "15017323", "박물관·미술관", museum_row, min_n=300)


def build_parks():
    build_points("park", "15012890", "공원", park_row)


def main():
    build_toilets()
    build_museums()
    build_parks()
    try:  # 경찰서·ATM·대사관 (OpenStreetMap)
        import build_osm  # noqa: E402
        build_osm.main()
    except Exception as e:  # noqa: BLE001
        log(f"[osm] 실패: {e}")
    today = datetime.now(KST).date()
    events, ok = [], 0
    for kind, cfg in SOURCES.items():
        log(f"[{kind}] {cfg['pk']}")
        try:
            rows = fetch_std(cfg["pk"])
            conv = convert(kind, rows, today)
            log(f"  오늘~{DAYS_AHEAD}일 안 {len(conv):,}건")
            events.extend(conv)
            ok += 1
        except Exception as e:  # noqa: BLE001
            log(f"  !! 실패: {e}")
    if ok < len(SOURCES):
        log("일부 실패 - 기존 축제·행사 파일을 그대로 둡니다.")
        sys.exit(0)
    # 같은 행사가 여러 번 들어간 경우 하나로
    seen, uniq = set(), []
    for ev in events:
        key = (ev[2], ev[6]["s"], round(ev[0], 3), round(ev[1], 3))
        if key not in seen:
            seen.add(key)
            uniq.append(ev)
    uniq.sort(key=lambda x: x[6]["s"])
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"updated": datetime.now(KST).strftime("%Y-%m-%d %H:%M KST"), "items": uniq},
                  f, ensure_ascii=False, separators=(",", ":"))
    log(f"저장 {len(uniq):,}건")


if __name__ == "__main__":
    main()
