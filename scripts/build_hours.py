"""병원·약국 진료시간 붙이기 (12/21, 벤치마킹 2 "지금 영업 중").

데이터 팀이 매일 04:40에 만드는 국립중앙의료원 전국 파일(medical-latest.json)을 읽어
지도 타일(data/medical, data/pharmacy)의 같은 곳에 요일별 시간을 붙인다.

- 짝짓기: 이름(띄어쓰기·괄호·'(주)' 무시)이 같고 150 m 안. 이름이 같은 곳이 여럿이면 가장 가까운 곳.
- 붙이는 칸: x.w = "월,화,수,목,금,토,일,공휴일" 각 'HHMMHHMM'(여는·닫는 시각) 또는 ''(쉼).
  x.er = 1 (응급실). 짝이 없으면 아무것도 붙이지 않음(앱은 원래 색).
- 파일이 없거나 짝짓기 비율이 너무 낮으면(MIN_RATE) 마지막 커밋(HEAD)의 타일에 있던 시간을 그대로 옮긴다.
  build_data.py가 타일을 새로 만든 뒤 부르므로, 옮기지 않으면 시간이 모두 지워진다(12/24·12/26).

쓰는 법: python3 scripts/build_hours.py [파일 경로]   (기본: $KNM_MEDICAL 또는 /srv/shared/medical/medical-latest.json)
"""
import glob
import json
import math
import os
import re
import subprocess
import sys
from collections import defaultdict

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
DEFAULT = os.environ.get("KNM_MEDICAL", "/srv/shared/medical/medical-latest.json")
MAX_M = 150
MIN_RATE = 0.5  # 이보다 낮게 맞으면 무언가 잘못된 것으로 보고 손대지 않음
LAYERS = {"medical": lambda r: r.get("kind") != "약국", "pharmacy": lambda r: r.get("kind") == "약국"}


def key(name):
    n = re.sub(r"\(주\)|주식회사|\(의\)|의료법인|\(재\)|재단법인|\(사\)|사단법인", "", name or "")
    n = re.sub(r"[\s\(\)\[\]·.,\-]", "", n)
    return n.lower()


def dist_m(a, b):
    dy = (a[0] - b[0]) * 111320
    dx = (a[1] - b[1]) * 111320 * math.cos(math.radians(a[0]))
    return math.hypot(dx, dy)


def hhmm(v):
    v = (v or "").strip()
    if not re.fullmatch(r"\d{3,4}", v):
        return ""
    v = v.zfill(4)
    h, m = int(v[:2]), int(v[2:])
    return v if h <= 48 and m < 60 else ""


def week(r):
    out = []
    for d in range(1, 9):
        s, c = hhmm(r.get(f"dutyTime{d}s")), hhmm(r.get(f"dutyTime{d}c"))
        out.append(s + c if s and c else "")
    return ",".join(out) if any(out) else ""


def previous(layer):
    """마지막 커밋의 타일에 있던 시간. {이름키: [((위도, 경도), w, er)]}"""
    root = os.path.abspath(os.path.join(OUT, ".."))
    idx = defaultdict(list)
    try:
        names = subprocess.run(["git", "ls-tree", "--name-only", "HEAD", f"data/{layer}/"],
                               cwd=root, capture_output=True, check=True, text=True).stdout.split()
        names = [f for f in names if f.endswith(".json") and not f.endswith("grid.json")]
        buf = subprocess.run(["git", "cat-file", "--batch"], cwd=root, capture_output=True, check=True,
                             input="".join(f"HEAD:{f}\n" for f in names).encode()).stdout
        i = 0
        while i < len(buf):
            j = buf.index(b"\n", i)
            size = int(buf[i:j].split()[2])
            for t in json.loads(buf[j + 1:j + 1 + size]):
                x = t[6] if len(t) > 6 and isinstance(t[6], dict) else {}
                if x.get("w") or x.get("er"):
                    idx[key(t[2])].append(((t[0], t[1]), x.get("w", ""), bool(x.get("er"))))
            i = j + size + 2
    except Exception as e:  # noqa: BLE001
        print(f"  이전 진료시간을 못 읽음: {e}")
    return idx


def attach(layer, idx):
    """타일에 시간을 붙인 결과를 (파일별 자료, 전체 곳, 짝 지은 곳)으로 돌려준다. 저장은 하지 않는다."""
    files = [f for f in glob.glob(os.path.join(OUT, layer, "*.json")) if not f.endswith("grid.json")]
    tiles, n, hit = {}, 0, 0
    for f in files:
        data = json.load(open(f, encoding="utf-8"))
        for t in data:
            n += 1
            x = t[6] if len(t) > 6 and isinstance(t[6], dict) else {}
            x.pop("w", None); x.pop("er", None)
            best = None
            for pos, w, er in idx.get(key(t[2]), ()):
                d = dist_m(pos, (t[0], t[1]))
                if d <= MAX_M and (best is None or d < best[0]):
                    best = (d, w, er)
            if best:
                hit += 1
                if best[1]:
                    x["w"] = best[1]
                if best[2]:
                    x["er"] = 1
            if len(t) > 6:
                t[6] = x
        tiles[f] = data
    return tiles, n, hit


def save(tiles):
    for f, data in tiles.items():
        with open(f, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))


def keep(layer):
    tiles, n, hit = attach(layer, previous(layer))
    if hit:
        save(tiles)
    print(f"  {layer}: 이전 진료시간 {hit:,}곳 유지")
    return hit


def read_rows(path):
    if not os.path.exists(path):
        print(f"진료시간 파일 없음: {path}")
        return []
    try:
        src = json.load(open(path, encoding="utf-8"))
        return src.get("rows", []) if isinstance(src, dict) else src
    except Exception as e:  # noqa: BLE001
        print(f"진료시간 파일을 못 읽음: {e}")
        return []


def main(path):
    rows = read_rows(path)
    total = 0
    for layer, want in LAYERS.items():
        idx = defaultdict(list)
        for r in rows:
            if not want(r) or r.get("wgs84Lat") is None:
                continue
            w = week(r)
            if not w and not r.get("dutyEryn"):
                continue
            idx[key(r.get("dutyName"))].append(((r["wgs84Lat"], r["wgs84Lon"]), w, bool(r.get("dutyEryn"))))
        tiles, n, hit = attach(layer, idx)
        rate = hit / n if n else 0
        print(f"{layer}: {n:,}곳 중 {hit:,}곳 짝({rate:.0%})")
        if rate < MIN_RATE:
            print(f"  짝 비율이 {MIN_RATE:.0%}보다 낮아 새 파일은 쓰지 않음")
            total += keep(layer)
            continue
        save(tiles)
        total += hit
    return total


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else DEFAULT)
