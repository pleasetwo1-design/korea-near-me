"""화장실 위치 바로잡기(사장님 12/25 "여긴 둔촌역이 아닌데").

공공 자료(15012892)의 좌표가 틀린 곳이 있다. 특히 서울 지하철 5~8호선(전화 02-6311)은 통째로 서쪽으로 약 190m 밀려 있다.
- 지하철역 화장실: 역 이름과 주소의 시·군·구가 맞는 역을 찾아 그 역 위치로 맞춘다(일괄로 옮기지 않고 역마다). x.st = 1
- 그 밖: 같은 길의 가까운 번호에 있는 병원·약국·숙소(인허가 좌표)와 견줘 많이 떨어져 있으면 x.q = 1(위치가 다를 수 있음).
역 위치: scripts/ref/stations.json (© OpenStreetMap contributors, ODbL). 이 파일이나 견줄 자료가 없으면 멈춘다(예전 화장실 자료가 그대로 남음).

build_std.py 가 화장실을 만들 때 부른다. 이미 만들어진 타일만: python3 scripts/fix_toilets.py
"""
import collections
import glob
import json
import math
import os
import re
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")
REF = os.path.join(HERE, "ref", "stations.json")
METRO_TEL = ("02-6110", "02-6311")
# 자료에 옛 이름이나 줄인 이름으로 적힌 역 → 지금 이름
ALIAS = {"둔촌": "둔촌동", "신천(송파)": "잠실새내", "성신여대": "성신여대입구", "한성대": "한성대입구", "뚝섬유원지": "자양",
         "태릉": "태릉입구", "당고개": "불암산"}
ADDR = re.compile(r"^(\S+?(?:시|도))\s+((?:\S+?[시군구]\s+){0,2})(?:\S+[읍면]\s+)?(\S+?(?:로|길))\s*(?:지하)?\s*(\d+)")
AREA = re.compile(r"^(\S+?(?:시|도))\s+(?:(\S+?[시군구])\s+)?(?:(\S+?구)\s+)?")
JEONNAM = {"광주광역시": "전남광주", "전라남도": "전남광주", "전남광주통합특별시": "전남광주"}


def dist(a, b, c, d):
    return math.hypot((a - c) * 111195, (b - d) * 111195 * math.cos(math.radians(a)))


def area(addr):
    m = AREA.match((addr or "").replace(",", " "))
    if not m:
        return None
    return JEONNAM.get(m[1], m[1][:2]), m[3] or m[2] or ""


def road(addr):
    m = ADDR.match(addr or "")
    return ((*area(addr), m[3]), int(m[4])) if m and area(addr) else None


def station_key(name):
    """'송정역 (지하1층)' → '송정', 역 안 화장실로 볼 수 없는 이름이면 None"""
    n = re.sub(r"\(.*?\)|\s", "", name)
    m = re.match(r"^(?:지하철|도시철도|한국철도공사)?(?:\d호선)?(.+?)(?:지하철)?역(?:지하철역)?(?:\d호선)?(?:공중화장실|화장실|개방화장실)?$", n)
    return m and m[1]


class Near:
    """인허가 자료(병원·약국·숙소)로 만든 '주소 → 위치'와 '위치 → 시·군·구'"""
    def __init__(self):
        self.roads, self.grid = collections.defaultdict(list), collections.defaultdict(list)
        for layer in ("pharmacy", "medical", "stay", "homestay"):
            for f in glob.glob(os.path.join(DATA, layer, "*.json")):
                if "grid" in os.path.basename(f):
                    continue
                for r in json.load(open(f, encoding="utf-8")):
                    a, k = area(r[4]), road(r[4])
                    if a:
                        self.grid[round(r[0], 2), round(r[1], 2)].append((r[0], r[1], a))
                    if k:
                        self.roads[k[0]].append((k[1], r[0], r[1]))

    def areas(self, lat, lon):
        y, x = round(lat, 2), round(lon, 2)
        c = [p for i in range(-2, 3) for j in range(-2, 3) for p in self.grid.get((round(y + i / 100, 2), round(x + j / 100, 2)), [])]
        c.sort(key=lambda p: dist(lat, lon, p[0], p[1]))
        return {p[2] for p in c[:25]}

    def expect(self, addr, gap):
        """같은 길에서 번호 차이가 gap 이하인 이웃들의 가운데 위치. 이웃끼리 흩어져 있으면 믿지 않는다"""
        k = road(addr)
        c = sorted((abs(n - k[1]), a, b) for n, a, b in self.roads.get(k[0], []) if abs(n - k[1]) <= gap)[:5] if k else []
        if not c:
            return None
        y, x = statistics.median(p[1] for p in c), statistics.median(p[2] for p in c)
        if max(dist(y, x, p[1], p[2]) for p in c) > 400:
            return None
        return y, x, len(c)


def fix(rows):
    """rows = [[lat, lon, 이름, 영어, 주소, 전화, x], …] 를 고쳐 돌려준다. 두 번 돌려도 결과가 같다"""
    st = collections.defaultdict(list)
    for n, en, la, lo in json.load(open(REF, encoding="utf-8")):
        st[n].append((la, lo, en))
    near, notes = Near(), []
    if len(near.roads) < 5000:  # 견줄 자료가 없으면 손대지 않는다
        raise RuntimeError("견줄 인허가 자료가 없음")
    for r in rows:
        x = r[6]
        x.pop("q", None)
        metro, key, moved = str(r[5]).startswith(METRO_TEL), station_key(r[2]), False
        if key:
            a = area(r[4])
            name = ALIAS.get(f"{key}({a[1][:-1]})" if a else "", ALIAS.get(key, key) if metro else key)
            cand = [c for c in st.get(name, []) if a and a in near.areas(c[0], c[1])]
            if metro and not cand:  # 구 경계에 있거나 주소에 구가 빠진 역: 자료 좌표에서 5km 안의 같은 이름
                cand = [c for c in st.get(name, []) if dist(r[0], r[1], c[0], c[1]) < 5000]
            e = near.expect(r[4], 15)
            if cand:
                # 노선마다 위치가 따로 있는 환승역: 자료 좌표(5~8호선은 190m 밀린 만큼 되돌려)에 가까운 쪽
                ref = (r[0], r[1] + (0.00213 if str(r[5]).startswith("02-6311") and "st" not in x else 0))
                if min(dist(*ref, c[0], c[1]) for c in cand) > 1000 and e:
                    ref = e[:2]
                c = min(cand, key=lambda c: dist(*ref, c[0], c[1]))
                if metro and name == "종합운동장":  # 화장실은 2호선 것, 가까운 후보는 9호선
                    c = min(cand, key=lambda c: c[1])
                away = dist(r[0], r[1], c[0], c[1])
                by_addr = e and dist(e[0], e[1], c[0], c[1]) <= 400
                if away > 100 and (metro or (away > 200 and by_addr) or (away > 300 and not e and "지하" in r[4])):
                    notes.append(("옮김", round(away), r[2], r[4], r[0], r[1], c[0], c[1]))
                    r[0], r[1], moved = c[0], c[1], True
                if metro and name != key:  # 옛 이름·줄인 이름
                    r[2], r[3] = r[2].replace(key + "역", name + "역", 1), (c[2] or r[3].replace(" Station", "")) + " Station"
                if metro or moved or away <= 150:
                    x["st"] = 1
                    continue
            elif metro:
                notes.append(("역 못 찾음", 0, r[2], r[4], r[0], r[1], 0, 0))
                x["q"] = 1
                continue
        e = near.expect(r[4], 4)
        if e and e[2] >= 2 and dist(r[0], r[1], e[0], e[1]) > 500:
            x["q"] = 1
            notes.append(("의심", round(dist(r[0], r[1], e[0], e[1])), r[2], r[4], r[0], r[1], e[0], e[1]))
    return rows, notes


def main():
    from build_data import tile_key
    import make_grid
    d = os.path.join(DATA, "toilet")
    rows = [r for f in sorted(glob.glob(os.path.join(d, "*.json"))) if "grid" not in os.path.basename(f) for r in json.load(open(f, encoding="utf-8"))]
    rows, notes = fix(rows)
    tiles = collections.defaultdict(list)
    for r in rows:
        tiles[tile_key(r[0], r[1])].append(r)
    for f in glob.glob(os.path.join(d, "*.json")):
        if "grid" not in os.path.basename(f) and os.path.basename(f)[:-5] not in tiles:
            os.remove(f)
    for k, v in tiles.items():
        with open(os.path.join(d, k + ".json"), "w", encoding="utf-8") as f:
            json.dump(v, f, ensure_ascii=False, separators=(",", ":"))
    mp = os.path.join(DATA, "meta.json")
    meta = json.load(open(mp, encoding="utf-8"))
    meta["layers"]["toilet"] = {"count": len(rows), "tiles": sorted(tiles)}
    make_grid.write_grid("toilet")
    with open(mp, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))
    print(f"화장실 {len(rows):,}곳:", dict(collections.Counter(n[0] for n in notes)))
    return notes


if __name__ == "__main__":
    sys.path.insert(0, HERE)
    import pickle
    N = main()
    if len(sys.argv) > 1:
        pickle.dump(N, open(sys.argv[1], "wb"))
