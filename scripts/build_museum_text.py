#!/usr/bin/env python3
"""박물관 외국어 설명·오디오 해설 받기(한국관광공사 EngService2, Odii).
DATA_GO_KR_KEY 환경변수 필요. 좌표는 보내지 않고 전체 목록을 받아 우리 박물관과 짝짓는다.
결과: data/museum_text/<언어>.json = {"이름|위도|경도": {t, d, g:[{t,s,a,p}]}}. 사진은 받지 않는다."""
import glob, json, math, os, re, sys, time, urllib.parse, urllib.request, urllib.error

KEY = os.environ["DATA_GO_KR_KEY"]
BASE = "https://apis.data.go.kr/B551011/"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
MAX_STORIES = 30


def call(path, **q):
    q.update(MobileOS="ETC", MobileApp="KoreaNearMe", _type="json")
    key = KEY if "%" in KEY else urllib.parse.quote(KEY, safe="")
    url = f"{BASE}{path}?serviceKey={key}&{urllib.parse.urlencode(q)}"
    try:
        with urllib.request.urlopen(url, timeout=60) as r:
            raw = r.read().decode("utf-8")
    except urllib.error.HTTPError as e:
        sys.exit(f"{path}: HTTP {e.code} - 멈춤")  # 401·403·429 포함, 다시 시도하지 않음
    body = json.loads(raw)["response"]["body"]  # 오류 응답이면 여기서 멈춤
    items = (body.get("items") or {}).get("item") or []
    time.sleep(0.2)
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


def match(korean, it):
    try:
        lat, lon = float(it["mapY"]), float(it["mapX"])
    except (KeyError, TypeError, ValueError):
        return None
    k, best = norm(korean), None
    if len(k) < 3:
        return None
    for m in museums:
        n, d = norm(m[2]), dist(lat, lon, m[0], m[1])
        if (n == k and d < 1000) or ((n in k or k in n) and len(n) >= 4 and d < 200):
            score = (n != k, d)
            if best is None or score < best[0]:
                best = (score, f"{m[2]}|{m[0]}|{m[1]}")
    return best and best[1]


def main():
    out = {"en": {}, "ja": {}, "zh-CN": {}}
    # 1) 영문 관광정보의 문화시설: 제목 괄호 안 한글 이름으로 짝짓기
    for it in every("EngService2/areaBasedList2", contentTypeId=78):
        ko = re.findall(r"\(([^()]*[가-힣][^()]*(?:\([^()]*\))?)\)", it.get("title", ""))
        key = ko and match(ko[-1], it)
        if not key or key in out["en"]:
            continue
        det, _ = call("EngService2/detailCommon2", contentId=it["contentid"])
        text = det and re.sub(r"<[^>]+>", "\n", det[0].get("overview") or "").strip()
        if text:
            out["en"][key] = {"t": re.sub(r"\s*\([^()]*[가-힣].*\)\s*$", "", it["title"]), "d": text}
    # 2) 오디오 해설: 한국어 목록의 이름으로 짝을 찾고, 같은 번호(tid)의 다른 말 해설을 붙임
    keys = {}
    for th in every("Odii/themeBasedList", langCode="ko"):
        key = match(th.get("title"), th)
        if key:
            keys[str(th.get("tid"))] = key
    for code, lang in (("en", "en"), ("jp", "ja"), ("cn", "zh-CN")):
        for s in every("Odii/storyBasedList", langCode=code):
            key = keys.get(str(s.get("tid")))
            script = (s.get("script") or "").strip()
            if not key or not script:
                continue
            e = out[lang].setdefault(key, {})
            g = e.setdefault("g", [])
            if len(g) < MAX_STORIES:
                g.append({"t": s.get("audioTitle") or s.get("title"), "s": script,
                          "a": (s.get("audioUrl") or "").replace("http://", "https://"), "p": s.get("playTime") or ""})
    os.makedirs(os.path.join(ROOT, "museum_text"), exist_ok=True)
    for lang, v in out.items():
        print(lang, len(v), "곳")
        if v:
            with open(os.path.join(ROOT, "museum_text", lang + ".json"), "w", encoding="utf-8") as f:
                json.dump(v, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
