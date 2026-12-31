#!/usr/bin/env python3
"""축제 영문 이름 받기(한국관광공사 영문 관광정보 EngService2, 공공데이터포털 15101753).
DATA_GO_KR_KEY 환경변수 필요. 시작일·종료일이 모두 같고 위치가 1km 안인 것만 짝짓는다.
한 축제에 짝이 여럿이거나 한 영문 이름이 다른 축제 여럿에 걸리면 붙이지 않는다.
결과: data/names/events.json = {"이름|시작일|종료일": 영문 이름}. 실패하면 기존 파일을 그대로 둔다."""
import html, json, math, os, re, sys, urllib.error, urllib.parse, urllib.request
from datetime import date, timedelta

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
OUT = os.path.join(ROOT, "names", "events.json")
URL = "https://apis.data.go.kr/B551011/EngService2/searchFestival2"
NEAR = 1000  # m


def call(key, page, since):
    q = urllib.parse.urlencode({"MobileOS": "ETC", "MobileApp": "KoreaNearMe", "_type": "json", "numOfRows": 1000,
                                "pageNo": page, "eventStartDate": since})
    k = key if "%" in key else urllib.parse.quote(key, safe="")
    try:
        with urllib.request.urlopen(f"{URL}?serviceKey={k}&{q}", timeout=60) as r:
            res = json.loads(r.read().decode("utf-8"))["response"]
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code} - 멈춤")  # 401·403·429 포함, 다시 시도하지 않음
    except (OSError, ValueError, KeyError, TypeError) as e:
        sys.exit(f"{type(e).__name__} - 멈춤")  # 오류 글에 주소(인증키)가 섞이지 않게 종류만
    if res["header"]["resultCode"] != "0000":
        sys.exit(f"결과 코드 {res['header']['resultCode']} - 멈춤")
    body = res.get("body") or {}
    return (body.get("items") or {}).get("item") or [], int(body.get("totalCount") or 0)


def dist(a, b, c, d):
    return math.hypot((a - c) * 111000, (b - d) * 88000)


def english(title):
    """끝에 붙은 한글 괄호를 뗀 영문 이름. 영문이 아니면 빈 글"""
    t = re.sub(r"\s*\([^()]*[가-힣][^()]*(?:\([^()]*\)[^()]*)*\)\s*$", "", html.unescape(title or "")).strip()
    return t if re.search(r"[A-Za-z]{3}", t) and not re.search(r"[가-힣]", t) else ""


def pair(events, items):
    found, used = {}, {}
    for r in events:
        x = r[6]
        hits = set()
        for it in items:
            try:
                lat, lon = float(it["mapy"]), float(it["mapx"])
            except (KeyError, TypeError, ValueError):
                continue
            same = (it.get("eventstartdate"), it.get("eventenddate")) == (x["s"].replace("-", ""), x["e"].replace("-", ""))
            if same and dist(r[0], r[1], lat, lon) <= NEAR and english(it.get("title")):
                hits.add(english(it["title"]))
        if len(hits) == 1:
            en = hits.pop()
            found["|".join((r[2], x["s"], x["e"]))] = en
            used.setdefault(en, set()).add(r[2])
    return {k: v for k, v in sorted(found.items()) if len(used[v]) == 1}


def main():
    events = [r for r in json.load(open(os.path.join(ROOT, "events.json"), encoding="utf-8"))["items"] if r[6]["k"] == "festival"]
    since = (date.today() - timedelta(days=365)).strftime("%Y%m%d")
    items, page = [], 1
    while True:
        got, total = call(os.environ["DATA_GO_KR_KEY"], page, since)
        items += got
        if not got or len(items) >= total or page >= 10:
            break
        page += 1
    if not items:
        sys.exit("빈 응답 - 기존 파일 유지")
    dump = os.environ.get("EVENT_DUMP")  # 짝을 눈으로 확인할 때만
    if dump:
        json.dump(items, open(dump, "w", encoding="utf-8"), ensure_ascii=False)
    out = pair(events, items)
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f, ensure_ascii=False, indent=0)
        f.write("\n")
    print(f"영문 축제 {len(items)}건, 우리 축제 {len(events)}건 가운데 {len(out)}건에 이름을 붙임")


if __name__ == "__main__":
    main()
