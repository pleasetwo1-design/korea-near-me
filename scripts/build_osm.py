"""OpenStreetMap(오버패스)에서 경찰서·지구대, 은행 ATM, 대사관 위치를 받아 지도 타일로 저장.
공공데이터에는 전국 경찰관서 좌표가 없어서 OSM을 쓴다(영어 등 외국어 이름도 같이 들어 있음).
실패하면 기존 데이터를 그대로 둔다."""
import json
import os
import re
import shutil
import sys
import time
import urllib.parse
import urllib.request
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_data import TILE, tile_key, roman  # noqa: E402
import make_grid  # noqa: E402

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter",
             "https://overpass.private.coffee/api/interpreter"]
LAYERS = {
    "police": ['nwr["amenity"="police"](area.k);'],
    "atm": ['nwr["amenity"="atm"](area.k);', 'nwr["amenity"="bank"]["atm"="yes"](area.k);'],
    "embassy": ['nwr["amenity"="embassy"](area.k);', 'nwr["office"="diplomatic"](area.k);'],
}
LANG_TAGS = ["en", "ja", "zh", "zh-Hans", "zh-Hant", "fr", "es", "pt", "de", "ru"]


# 대사관 자료 고치기(12/23 사장님 승인): 외교 공관이 아닌 단체와 직원 집은 빼고, 나라 칸이 빈 공관은 이름으로 채운다
EMB_SKIP = re.compile(r"삼민주의|관사$|관저$")
EMB_COUNTRY = [("피지", "FJ"), ("시에라리온", "SL"), ("카자흐스탄", "KZ"), ("모로코", "MA"), ("주한수단", "SD"), ("중국대사관", "CN")]


def embassy_country(name, code):
    """나라 코드. 빼야 할 곳이면 None."""
    if EMB_SKIP.search(name.strip()):
        return None
    return code or next((c for k, c in EMB_COUNTRY if k in name), "")


def log(m):
    print(m, flush=True)


def overpass(body):
    q = '[out:json][timeout:180];area["ISO3166-1"="KR"][admin_level=2]->.k;(' + body + ");out center tags;"
    last = None
    for attempt in range(3):
        for url in ENDPOINTS:
            try:
                req = urllib.request.Request(url, data=urllib.parse.urlencode({"data": q}).encode(),
                                             headers={"User-Agent": "KoreaNearMe/1.0 (tourist map; github.com/pleasetwo1-design/korea-near-me)"})
                with urllib.request.urlopen(req, timeout=240) as r:
                    txt = r.read().decode("utf-8")
                if txt.startswith("{"):
                    return json.loads(txt)["elements"]
                last = txt[:80]
            except Exception as e:  # noqa: BLE001
                last = e
            log(f"  {url} 실패: {last}")
        time.sleep(30 * (attempt + 1))
    raise RuntimeError(f"오버패스 실패: {last}")


def kind_of(layer, tg):
    if layer == "police":
        n = tg.get("name", "")
        return "station" if n.endswith("경찰서") else ("box" if ("지구대" in n or "파출소" in n or "치안센터" in n) else "police")
    if layer == "atm":
        return "bank" if tg.get("amenity") == "bank" else "atm"
    return "embassy"


def build(layer, parts):
    log(f"[{layer}] OSM")
    try:
        els = overpass("".join(parts))
    except Exception as e:  # noqa: BLE001
        log(f"  !! {e} - 기존 데이터 유지")
        return False
    tiles, n, seen = defaultdict(list), 0, set()
    for e in els:
        tg = e.get("tags", {})
        name = tg.get("name:ko") or tg.get("name")
        if layer == "atm":  # ATM은 이름 없는 곳이 많아 운영 은행 이름으로 대신하고, 그것도 없으면 "ATM"
            name = name or tg.get("brand:ko") or tg.get("brand") or tg.get("operator:ko") or tg.get("operator") or "ATM"
        lat = e.get("lat") or (e.get("center") or {}).get("lat")
        lon = e.get("lon") or (e.get("center") or {}).get("lon")
        if not name or lat is None or not (33 <= lat <= 38.7 and 124.5 <= lon <= 132):
            continue
        if layer == "embassy":
            country = embassy_country(name, tg.get("country"))
            if country is None:
                continue
        key = (name, round(lat, 3), round(lon, 3))
        if key in seen:
            continue
        seen.add(key)
        x = {"t": kind_of(layer, tg)}
        nm = {l: tg["name:" + l] for l in LANG_TAGS if tg.get("name:" + l)}
        if nm:
            x["nm"] = nm
        if layer == "embassy" and country:
            x["c"] = country
        addr = tg.get("addr:full") or " ".join(v for v in (tg.get("addr:city"), tg.get("addr:district"), tg.get("addr:street"), tg.get("addr:housenumber")) if v)
        en = nm.get("en") or tg.get("name:en") or tg.get("brand:en") or tg.get("operator:en") or ("ATM" if name == "ATM" else roman(name))
        tiles[tile_key(lat, lon)].append([round(lat, 5), round(lon, 5), name, en, addr,
                                          tg.get("phone") or tg.get("contact:phone") or "", x])
        n += 1
    if n < 20:
        log(f"  {n}곳뿐 - 기존 유지")
        return False
    d = os.path.join(DATA, layer)
    if os.path.isdir(d):
        shutil.rmtree(d)
    os.makedirs(d)
    for k, v in tiles.items():
        with open(os.path.join(d, k + ".json"), "w", encoding="utf-8") as f:
            json.dump(v, f, ensure_ascii=False, separators=(",", ":"))
    mp = os.path.join(DATA, "meta.json")
    meta = json.load(open(mp, encoding="utf-8")) if os.path.exists(mp) else {"tile": TILE, "layers": {}}
    meta.setdefault("layers", {})[layer] = {"count": n, "tiles": sorted(tiles)}
    make_grid.write_grid(layer)
    with open(mp, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))
    log(f"  {n:,}곳")
    return True


def clean_embassy():
    """이미 만들어진 대사관 타일에 위 규칙만 적용(인터넷 없이): python build_osm.py --clean-embassy"""
    d = os.path.join(DATA, "embassy")
    tiles, n = [], 0
    for fn in sorted(os.listdir(d)):
        if fn == "grid.json":
            continue
        path = os.path.join(d, fn)
        rows = []
        for r in json.load(open(path, encoding="utf-8")):
            c = embassy_country(r[2], r[6].get("c"))
            if c is None:
                log("  뺌: " + r[2])
                continue
            if c and not r[6].get("c"):
                r[6]["c"] = c
                log(f"  나라 채움: {r[2]} {c}")
            rows.append(r)
        if not rows:
            os.remove(path)
            continue
        with open(path, "w", encoding="utf-8") as f:
            json.dump(rows, f, ensure_ascii=False, separators=(",", ":"))
        tiles.append(fn[:-5])
        n += len(rows)
    mp = os.path.join(DATA, "meta.json")
    meta = json.load(open(mp, encoding="utf-8"))
    meta["layers"]["embassy"] = {"count": n, "tiles": sorted(tiles)}
    with open(mp, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))
    make_grid.write_grid("embassy")
    log(f"  대사관 {n}곳")


def main(only=None):
    for layer, parts in LAYERS.items():
        if only and layer not in only:
            continue
        build(layer, parts)
        time.sleep(5)


if __name__ == "__main__":
    if sys.argv[1:] == ["--clean-embassy"]:
        clean_embassy()
        sys.exit()
    main(sys.argv[1:] or None)  # 예: python build_osm.py atm  → ATM만 새로 받기
