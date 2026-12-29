#!/usr/bin/env python3
"""박물관 외국어 설명·오디오 해설 받기(한국관광공사 EngService2, Odii).
DATA_GO_KR_KEY 환경변수 필요. 좌표는 보내지 않고 전체 목록을 받아 우리 박물관과 짝짓는다.
결과: data/museum_text/<언어>.json = {"이름|위도|경도": {t, d, g:[{t,s,a,p}]}}. 사진은 받지 않는다."""
import glob, hashlib, html, json, math, os, re, sys, threading, time, urllib.parse, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

KEY = os.environ["DATA_GO_KR_KEY"]
BASE = "https://apis.data.go.kr/B551011/"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
MAX_STORIES = 30
MAX_CALLS = 900  # 서비스별 한 번 실행의 호출 상한(하루 한도 1000)
CACHE = os.environ.get("MUSEUM_CACHE")  # 있으면 응답을 두어 다시 짝지을 때 호출하지 않음
used, lock, stop = {}, threading.Lock(), threading.Event()


def halt(msg):
    stop.set()
    sys.exit(msg)


def call(path, **q):
    name = hashlib.sha1(f"{path}{sorted(q.items())}".encode()).hexdigest()
    cached = CACHE and os.path.join(CACHE, name + ".json")
    if cached and os.path.exists(cached):
        body = json.load(open(cached, encoding="utf-8"))
    else:
        svc = path.split("/")[0]
        with lock:
            if stop.is_set():
                sys.exit("앞선 오류로 멈춤")
            if used.get(svc, 0) >= MAX_CALLS:
                halt(f"{svc}: 호출 상한 {MAX_CALLS} - 멈춤")
            used[svc] = used.get(svc, 0) + 1
        q.update(MobileOS="ETC", MobileApp="KoreaNearMe", _type="json")
        key = KEY if "%" in KEY else urllib.parse.quote(KEY, safe="")
        url = f"{BASE}{path}?serviceKey={key}&{urllib.parse.urlencode(q)}"
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                raw = r.read().decode("utf-8")
        except urllib.error.HTTPError as e:
            halt(f"{path}: HTTP {e.code} - 멈춤")  # 401·403·429 포함, 다시 시도하지 않음
        except OSError as e:
            halt(f"{path}: {type(e).__name__} - 멈춤")
        try:
            res = json.loads(raw)["response"]
            code, body = res["header"]["resultCode"], res.get("body") or {}
        except (ValueError, KeyError, TypeError):
            halt(f"{path}: 알 수 없는 응답 - 멈춤")
        if code != "0000":
            halt(f"{path}: 결과 코드 {code} - 멈춤")
        if cached:
            with open(cached, "w", encoding="utf-8") as f:
                json.dump(body, f, ensure_ascii=False)
        time.sleep(0.2)
    items = (body.get("items") or {}).get("item") or []
    return items, int(body.get("totalCount") or 0)


def every(path, **q):
    out, page = [], 1
    while True:
        items, total = call(path, numOfRows=1000, pageNo=page, **q)
        out += items
        if not items or len(out) >= total or page >= 100:
            print(f"{path} {q}: {len(out)}/{total}")
            return out
        page += 1


norm = lambda s: re.sub(r"\(.*?\)|\s|·|ㆍ", "", s or "")


def dist(a, b, c, d):
    return math.hypot((a - c) * 111000, (b - d) * 88000)


museums = [r for f in glob.glob(os.path.join(ROOT, "museum", "*.json")) if not f.endswith("grid.json")
           for r in json.load(open(f, encoding="utf-8"))]


# 상대 이름이 더 짧을 때는 시설 이름이어야 함(대흥사 → 대흥사성보박물관 같은 짝을 막음)
FACILITY = re.compile("박물관|미술관|기념관|전시관|역사관|문학관|과학관|갤러리|센터|뮤지엄")


def match(korean, it):
    try:
        lat, lon = float(it.get("mapY") or it["mapy"]), float(it.get("mapX") or it["mapx"])  # Odii는 대문자, EngService2는 소문자
    except (KeyError, TypeError, ValueError):
        return None
    k, best = norm(korean), None
    if len(k) < 3:
        return None
    for m in museums:
        n, d = norm(m[2]), dist(lat, lon, m[0], m[1])
        if (n == k and d < 1000) or ((n in k or (k in n and FACILITY.search(k))) and len(n) >= 4 and d < 200):
            score = (n != k, d)
            if best is None or score < best[0]:
                best = (score, f"{m[2]}|{m[0]}|{m[1]}")
    return best


def english_pairs():
    """영문 문화시설의 제목 괄호 안 한글 이름으로 짝짓기. 한 박물관에 여럿이면 이름이 같고 가까운 것."""
    pairs = {}
    for it in every("EngService2/areaBasedList2", contentTypeId=78):
        ko = re.findall(r"\(([^()]*[가-힣][^()]*(?:\([^()]*\))?)\)", it.get("title", ""))
        m = ko and match(ko[-1], it)
        if m and (m[1] not in pairs or m[0] < pairs[m[1]][0]):
            pairs[m[1]] = (m[0], it)
    return pairs


def main():
    out = {"en": {}, "ja": {}, "zh-CN": {}}
    # 1) 영문 관광정보 설명
    pairs = english_pairs()
    with ThreadPoolExecutor(4) as ex:
        dets = list(ex.map(lambda p: call("EngService2/detailCommon2", contentId=p[1]["contentid"])[0], pairs.values()))
    for (key, (_, it)), det in zip(pairs.items(), dets):
        text = det and html.unescape(re.sub(r"<[^>]+>", "\n", det[0].get("overview") or "")).strip()
        if text:
            out["en"][key] = {"t": re.sub(r"\s*\([^()]*[가-힣].*\)\s*$", "", html.unescape(it["title"])), "d": text}
    # 2) 오디오 해설: 한국어 목록의 이름으로 짝을 찾고, 같은 번호(tid)의 다른 말 해설을 붙임
    keys = {}
    for th in every("Odii/themeBasedList", langCode="ko"):
        m = match(th.get("title"), th)
        if m:
            keys[str(th.get("tid"))] = m[1]
    for code, lang in (("en", "en"), ("jp", "ja"), ("cn1", "zh-CN")):
        for s in every("Odii/storyBasedList", langCode=code):
            key = keys.get(str(s.get("tid")))
            script = html.unescape(s.get("script") or "").strip()
            if not key or not script:
                continue
            e = out[lang].setdefault(key, {})
            g = e.setdefault("g", [])
            if len(g) < MAX_STORIES:
                g.append({"t": html.unescape(s.get("audioTitle") or s.get("title") or ""), "s": script,
                          "a": (s.get("audioUrl") or "").replace("http://", "https://"), "p": s.get("playTime") or ""})
    os.makedirs(os.path.join(ROOT, "museum_text"), exist_ok=True)
    for lang, v in out.items():
        print(lang, len(v), "곳")
        if v:
            with open(os.path.join(ROOT, "museum_text", lang + ".json"), "w", encoding="utf-8") as f:
                json.dump(v, f, ensure_ascii=False, separators=(",", ":"))
    # 화면의 이름 표시·검색용 공식 영문 이름
    if out.get("en"):
        with open(os.path.join(ROOT, "museum_text", "names.json"), "w", encoding="utf-8") as f:
            json.dump({k: v["t"] for k, v in out["en"].items() if v.get("t")}, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
