#!/usr/bin/env python3
"""Korea Near Me - 공공데이터 수집·변환 스크립트

지방행정 인허가 데이터(file.localdata.go.kr)에서 인증키 없이 CSV를 받아
영업 중인 곳만 골라, 좌표를 위도·경도(WGS84)로 바꾸고,
지도에서 빨리 불러올 수 있도록 작은 타일 파일로 나눠 저장한다.

사용법:
  python scripts/build_data.py                 # 인터넷에서 받아서 생성
  python scripts/build_data.py --local DIR     # DIR/<종류>.csv 파일로 생성 (테스트용)
"""
import argparse
import csv
import io
import json
import math
import os
import re
import shutil
import sys
import time
import urllib.request
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_grid  # noqa: E402
from datetime import datetime, timezone, timedelta

from pyproj import Transformer

try:
    from korean_romanizer.romanizer import Romanizer
except ImportError:  # 로마자 변환은 없어도 동작
    Romanizer = None

BASE = "https://file.localdata.go.kr/file/download/{}/info"
OUT = os.path.join(os.path.dirname(__file__), "..", "data")
TILE = 0.02  # 타일 한 칸 크기(도). 약 2km

# EPSG:5174 (보정계수 없는 Bessel 중부원점TM) → WGS84
TM = Transformer.from_crs("EPSG:5174", "EPSG:4326", always_xy=True)

# 한국 영역 (이 밖으로 나가는 좌표는 잘못된 값으로 보고 버림)
LAT_MIN, LAT_MAX, LON_MIN, LON_MAX = 33.0, 38.7, 124.5, 132.0

SOURCES = {
    # 종류: (파일 이름, 좌표 방식)
    "wifi": ("free_wifi_info", "wgs84"),
    "clinic": ("clinics", "tm"),
    "hospital": ("hospitals", "tm"),
    "pharmacy": ("pharmacies", "tm"),
    "hotel": ("tourist_accommodations", "tm"),
    "homestay": ("foreigner_city_homestays", "tm"),
    "hanok": ("hanok_experience", "tm"),
}

# 앱 지도에 보이는 분류 (여러 원본을 하나로 합치기도 함)
# 선택 항목: 실패해도 나머지는 저장 (파일 이름 후보를 차례로 시도)
OPTIONAL = {
    # 일반 숙박업(일반호텔·모텔·게스트하우스 등). 관광숙박업보다 훨씬 많음
    "lodging": (["lodgings"], "tm"),
    "food": (["model_restaurant_info", "model_restaurants", "exemplary_restaurant_info",
              "good_restaurant_info", "model_restaurant"], "tm"),
}

LAYERS = {
    "wifi": ["wifi"],
    "medical": ["clinic", "hospital"],
    "pharmacy": ["pharmacy"],
    "food": ["food"],
    "stay": ["hotel", "lodging", "hanok"],  # 호텔·호스텔·모텔 + 한옥체험
    "homestay": ["homestay"],        # 가정집 민박 (앱에서 경고와 함께 따로 켜서 봄)
}

# 숙소 지도에서 빼는 곳(12/20 사장님: 낡은 시설일 확률이 높은 곳 제외, 모텔은 남김)
NO_STAY_WORDS = ("여관", "여인숙", "무인텔")


def bad_stay(it):
    n = re.sub(r"[\(\[].*$", "", it["n"].replace(" ", ""))
    t = (it.get("x") or {}).get("t")
    if any(w in it["n"] for w in NO_STAY_WORDS):
        return True
    if t == "motel" and (n.endswith("장") or "파크" in n):  # 옛 '○○장'·'○○파크' 모텔
        return True
    if t == "residence" and re.search(r"\d+\s*호", it["n"]):  # 호실 하나씩 올린 생활숙박
        return True
    return False

# 의료기관 종류 → 영문 코드 (앱에서 각 언어로 번역)
MED_TYPE = {
    "의원": "clinic", "치과의원": "dental", "한의원": "kmed",
    "보건소": "health_center", "보건지소": "health_center", "보건진료소": "health_center",
    "보건의료원": "health_center", "종합병원": "general_hospital", "상급종합병원": "general_hospital",
    "병원": "hospital", "치과병원": "dental", "한방병원": "kmed", "요양병원": "care_hospital",
    "정신병원": "mental_hospital", "조산원": "midwife",
}


def log(msg):
    print(msg, flush=True)


def download(name, tries=3):
    url = BASE.format(name)
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={
                "User-Agent": "Mozilla/5.0 (KoreaNearMe data bot)",
                "Referer": f"https://file.localdata.go.kr/file/{name}/info",
            })
            with urllib.request.urlopen(req, timeout=120) as r:
                raw = r.read()
            if raw[:15].lower().startswith(b"<!doctype") or raw[:5].lower() == b"<html":
                raise RuntimeError("CSV 대신 웹페이지가 왔습니다")
            return raw
        except Exception as e:  # noqa: BLE001
            last = e
            log(f"  {name}: 다운로드 실패 {i + 1}회 ({e}) - 잠시 후 재시도")
            time.sleep(15 * (i + 1))
    raise RuntimeError(f"{name} 다운로드 최종 실패: {last}")


def decode(raw):
    for enc in ("cp949", "utf-8-sig"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("cp949", errors="replace")


def fnum(s):
    try:
        v = float(str(s).strip())
        return v if math.isfinite(v) else None
    except (TypeError, ValueError):
        return None


def in_korea(lat, lon):
    return LAT_MIN <= lat <= LAT_MAX and LON_MIN <= lon <= LON_MAX


SUFFIX = ["치과의원", "치과병원", "한의원", "한방병원", "요양병원", "종합병원", "의원", "병원",
          "보건소", "보건지소", "보건진료소", "약국"]


def roman(name):
    if not Romanizer or not name:
        return ""
    # 괄호 안에 이미 영문이 있으면 그것을 사용
    m = re.search(r"\(([A-Za-z][A-Za-z0-9 &'.,-]+)\)", name)
    if m:
        return m.group(1).strip()
    try:
        base = re.sub(r"\(.*?\)", "", name).strip()
        for suf in SUFFIX:  # 종류 이름은 앱에서 각 언어로 따로 보여줌
            if base.endswith(suf) and len(base) > len(suf):
                base = base[: -len(suf)].strip()
                break
        r = Romanizer(base).romanize()
        return r[:1].upper() + r[1:]
    except Exception:  # noqa: BLE001
        return ""


AREA = [("서울", "02"), ("부산", "051"), ("대구", "053"), ("인천", "032"), ("광주", "062"),
        ("대전", "042"), ("울산", "052"), ("세종", "044"), ("경기", "031"), ("강원", "033"),
        ("충청북", "043"), ("충북", "043"), ("충청남", "041"), ("충남", "041"), ("전북", "063"),
        ("전라북", "063"), ("전남", "061"), ("전라남", "061"), ("경상북", "054"), ("경북", "054"),
        ("경상남", "055"), ("경남", "055"), ("제주", "064")]


def phone(s, addr=""):
    d = re.sub(r"\D", "", s or "")
    if len(d) in (7, 8) and not d.startswith("0"):
        # 지역번호가 빠진 번호 → 주소로 지역번호를 붙임
        area = next((c for k, c in AREA if addr.startswith(k)), "")
        if not area:
            return ""
        d = area + d
    if len(d) < 9:
        return ""
    if d.startswith("02"):
        return f"02-{d[2:-4]}-{d[-4:]}"
    return f"{d[:3]}-{d[3:-4]}-{d[-4:]}"


def short_addr(row):
    a = (row.get("도로명주소") or row.get("소재지도로명주소") or "").strip()
    if not a:
        a = (row.get("지번주소") or row.get("소재지지번주소") or "").strip()
    return re.sub(r"\s+", " ", a)


def parse(kind, text):
    """CSV 텍스트 → 장소 목록. 각 장소: dict(lat, lon, n, r, a, p, x)"""
    _, coord = SOURCES.get(kind) or OPTIONAL[kind]
    reader = csv.DictReader(io.StringIO(text))
    out = []
    for row in reader:
        if coord == "tm":
            # 영업 중(영업상태코드 01)만
            if "영업상태코드" in row and (row.get("영업상태코드") or "").strip() != "01":
                continue
            x = fnum(row.get("좌표정보(X)") or row.get("좌표정보X(EPSG5174)") or row.get("X좌표"))
            y = fnum(row.get("좌표정보(Y)") or row.get("좌표정보Y(EPSG5174)") or row.get("Y좌표"))
            if x is None or y is None:
                continue
            lon, lat = TM.transform(x, y)
        else:
            lat, lon = fnum(row.get("WGS84위도")), fnum(row.get("WGS84경도"))
            if lat is None or lon is None:
                continue
        if not in_korea(lat, lon):
            continue

        if kind == "food":
            if any((row.get(k) or "").strip() for k in ("지정취소일자", "취소일자")):
                continue
            name = (row.get("업소명") or row.get("사업장명") or "").strip()
            item = {"n": name, "a": short_addr(row), "p": phone(row.get("전화번호") or row.get("소재지전화"), short_addr(row)),
                    "x": {"f": (row.get("음식의유형") or row.get("업태명") or row.get("업태구분명") or "").strip(),
                          "m": (row.get("주된음식종류") or row.get("주된음식") or row.get("주메뉴") or "").strip()[:60]}}
        elif kind == "wifi":
            name = (row.get("설치장소명") or "").strip()
            item = {
                "n": name, "a": short_addr(row),
                "p": phone(row.get("관리기관전화번호"), short_addr(row)),
                "x": {"ssid": (row.get("와이파이SSID") or "").strip()},
                "_g": ((row.get("설치시도명") or "") + " " + (row.get("설치시군구명") or "")).strip(),
            }
        else:
            name = (row.get("사업장명") or "").strip()
            item = {"n": name, "a": short_addr(row), "p": phone(row.get("전화번호"), short_addr(row)), "x": {}}
            if kind in ("clinic", "hospital"):
                t = (row.get("의료기관종별명") or row.get("업태구분명") or "").strip()
                item["x"]["t"] = MED_TYPE.get(t, "clinic")
                # 진료과목 이름 (앱에서 각 언어로 번역)
                names = [n.strip() for n in (row.get("진료과목내용명") or "").split(",") if n.strip()]
                item["x"]["d"] = list(dict.fromkeys(names))[:15]
            elif kind == "pharmacy":
                pass
            elif kind == "hotel":
                en = (row.get("영문상호명") or "").strip()
                if en:
                    item["en"] = en
                sub = (row.get("관광숙박업상세명") or "").strip()
                item["x"]["t"] = "hostel" if "호스텔" in sub else "hotel"
                rooms = (row.get("객실수") or "").strip()
                if rooms.isdigit() and int(rooms) > 0:
                    item["x"]["rm"] = int(rooms)
            elif kind == "lodging":
                biz = " ".join((row.get(k) or "") for k in ("업태구분명", "위생업태명", "숙박업상세명")).strip()
                low = name.lower()
                if "생활" in biz or "콘도" in biz:
                    t = "residence"
                elif "호스텔" in name or "게스트" in name or "hostel" in low or "guest" in low:
                    t = "hostel"
                elif "호텔" in biz or "호텔" in name or "hotel" in low:
                    t = "hotel"
                else:
                    t = "motel"
                if "여인숙" in biz:  # 12/20 사장님: 여관·여인숙은 숙소에서 뺌
                    continue
                item["x"]["t"] = t
                rooms = (row.get("객실수") or row.get("한실수") or "").strip()
                if rooms.isdigit() and int(rooms) > 0:
                    item["x"]["rm"] = int(rooms)
            elif kind in ("homestay", "hanok", "restaurant"):
                en = (row.get("영문상호명") or "").strip()
                if en:
                    item["en"] = en
                if kind != "restaurant":
                    item["x"]["t"] = kind
        if not name:
            continue
        item["lat"], item["lon"] = round(lat, 5), round(lon, 5)
        item["r"] = item.pop("en", "") or roman(name)
        out.append(item)
    return out


def drop_outliers(items, km=25):
    """원본 좌표가 잘못 들어간 곳(예: 포천 버스정류장이 서울시청에 찍힘)을 뺀다.
    같은 시·군·구의 중앙 위치에서 너무 멀리 떨어진 곳은 버린다."""
    import statistics
    groups = defaultdict(list)
    for it in items:
        groups[it.get("_g", "")].append(it)
    keep, dropped = [], 0
    for g, arr in groups.items():
        if not g or len(arr) < 5:
            keep.extend(arr)
            continue
        # 광역시의 구는 작아서 8 km, 그 밖의 시·군은 넓어서 25 km 기준
        lim = 8 if g.startswith(("서울", "부산", "대구", "인천", "광주", "대전", "울산")) and not g.endswith("군") else km
        mlat = statistics.median(i["lat"] for i in arr)
        mlon = statistics.median(i["lon"] for i in arr)
        for it in arr:
            dy = (it["lat"] - mlat) * 111
            dx = (it["lon"] - mlon) * 88
            if (dx * dx + dy * dy) ** 0.5 > lim:
                dropped += 1
            else:
                keep.append(it)
    for it in keep:
        it.pop("_g", None)
    log(f"  위치 오류로 뺀 곳 {dropped:,}곳")
    return keep


def merge_wifi(items):
    """와이파이는 한 건물에 공유기가 여러 대라 같은 위치를 하나로 묶는다."""
    groups = {}
    for it in items:
        key = (round(it["lat"], 4), round(it["lon"], 4), it["n"])
        g = groups.get(key)
        if g:
            g["x"]["c"] = g["x"].get("c", 1) + 1
            ssid = it["x"].get("ssid")
            if ssid and ssid not in g["x"]["ssid"]:
                g["x"]["ssid"] = (g["x"]["ssid"] + ", " + ssid)[:60]
        else:
            groups[key] = it
    return list(groups.values())


def tile_key(lat, lon):
    return f"{math.floor(lat / TILE)}_{math.floor(lon / TILE)}"


def write_layers(places):
    # 장소 분류 폴더만 새로 만든다 (축제·행사 파일 등 다른 파일은 그대로 둠)
    os.makedirs(OUT, exist_ok=True)
    for layer, kinds in LAYERS.items():
        if not any(k in places for k in kinds):
            continue  # 이번에 못 받은 분류는 이전 파일 그대로
        d = os.path.join(OUT, layer)
        if os.path.isdir(d):
            shutil.rmtree(d)
    meta = {
        "updated": datetime.now(timezone(timedelta(hours=9))).strftime("%Y-%m-%d %H:%M KST"),
        "tile": TILE, "layers": {}, "depts": [],
    }
    # 진료과목 이름은 번호로 바꿔 저장 (파일 크기 절약). 이름 목록은 meta.depts
    dept_idx = {}

    def enc_x(x):
        if "d" in x:
            x = dict(x)
            out = []
            for name in x["d"]:
                if name not in dept_idx:
                    dept_idx[name] = len(meta["depts"])
                    meta["depts"].append(name)
                out.append(dept_idx[name])
            x["d"] = out
        return x

    for layer, kinds in LAYERS.items():
        if not any(k in places for k in kinds):
            continue
        tiles = defaultdict(list)
        count = 0
        for k in kinds:
            for it in places.get(k, []):
                # 지도용 짧은 배열: [위도, 경도, 이름, 로마자, 주소, 전화, 추가정보]
                tiles[tile_key(it["lat"], it["lon"])].append(
                    [it["lat"], it["lon"], it["n"], it["r"], it["a"], it["p"], enc_x(it["x"])])
                count += 1
        d = os.path.join(OUT, layer)
        os.makedirs(d)
        for key, rows in tiles.items():
            with open(os.path.join(d, key + ".json"), "w", encoding="utf-8") as f:
                json.dump(rows, f, ensure_ascii=False, separators=(",", ":"))
        meta["layers"][layer] = {"count": count, "tiles": sorted(tiles)}
        make_grid.write_grid(layer)
        log(f"  {layer}: {count:,}곳, 타일 {len(tiles)}개")
    old = os.path.join(OUT, "meta.json")
    if os.path.exists(old):
        try:
            prev = json.load(open(old, encoding="utf-8"))
            for k, v in prev.get("layers", {}).items():
                if k not in meta["layers"]:
                    meta["layers"][k] = v  # 다른 스크립트가 만든 분류(화장실 등)는 유지
        except Exception:  # noqa: BLE001
            pass
    with open(os.path.join(OUT, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))
    return meta


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--local", help="CSV 파일이 있는 폴더 (<종류>.csv)")
    args = ap.parse_args()

    places, failed = {}, []
    for kind, (name, _) in SOURCES.items():
        log(f"[{kind}] {name}")
        try:
            if args.local:
                p = os.path.join(args.local, f"{kind}.csv")
                if not os.path.exists(p):
                    log("  (테스트 파일 없음, 건너뜀)")
                    continue
                with open(p, "rb") as f:
                    raw = f.read()
            else:
                raw = download(name)
            items = parse(kind, decode(raw))
            if kind == "wifi":
                items = merge_wifi(drop_outliers(items))
            places[kind] = items
            log(f"  영업 중 {len(items):,}곳")
        except Exception as e:  # noqa: BLE001
            log(f"  !! 실패: {e}")
            failed.append(kind)
            if not args.local:
                log("사이트가 응답하지 않아 나머지는 건너뜁니다.")
                break

    if not failed:
        for kind, (names, _) in OPTIONAL.items():
            log(f"[{kind}] (선택)")
            for nm in names:
                try:
                    if args.local:
                        p = os.path.join(args.local, f"{kind}.csv")
                        if not os.path.exists(p):
                            break
                        raw = open(p, "rb").read()
                    else:
                        raw = download(nm, tries=1)
                    text = decode(raw)
                    log("  " + nm + " 열: " + text.split("\n", 1)[0][:300])
                    items = parse(kind, text)
                    if len(items) < 50 and not args.local:
                        raise RuntimeError(f"{len(items)}곳뿐")
                    places[kind] = items
                    log(f"  {len(items):,}곳")
                    break
                except Exception as e:  # noqa: BLE001
                    log(f"  {nm}: {e}")
            if kind not in places:
                prev = os.path.join(OUT, kind)
                log("  받지 못함 - 이전 데이터가 있으면 유지")

    if not places:
        log("받은 데이터가 하나도 없어 기존 데이터를 그대로 둡니다.")
        sys.exit(1)
    # 일부만 실패하면 기존 데이터를 망가뜨리지 않도록 중단
    if failed and not args.local:
        log(f"일부 실패({', '.join(failed)}) - 기존 데이터를 그대로 둡니다.")
        sys.exit(1)
    # 관광숙박업과 일반 숙박업에 같은 곳이 둘 다 있으면 하나만 (이름 같고 300 m 안)
    if places.get("lodging") and places.get("hotel"):
        seen = defaultdict(list)
        for h in places["hotel"]:
            seen[h["n"].replace(" ", "")].append((h["lat"], h["lon"]))
        before = len(places["lodging"])
        places["lodging"] = [it for it in places["lodging"] if not any(
            abs(it["lat"] - a) < 0.003 and abs(it["lon"] - b) < 0.003
            for a, b in seen.get(it["n"].replace(" ", ""), []))]
        log(f"  일반 숙박업 중복 제외 {before - len(places['lodging'])}곳")
    # 12/20 사장님 지시: 숙소에서 여관·여인숙은 뺀다(이름 기준, 여인숙은 업태로도)
    for k in ("hotel", "lodging", "hanok"):
        if places.get(k):
            before = len(places[k])
            places[k] = [it for it in places[k] if not bad_stay(it)]
            log(f"  {k} 여관·여인숙 제외 {before - len(places[k])}곳")
    # 12/23 사장님 승인: 두 번 신고된 같은 숙소는 하나로(목록은 data/stay_merged.tsv)
    try:
        import merge_stay
        kinds = [k for k in LAYERS["stay"] if places.get(k)]
        for k in kinds:
            for it in places[k]:
                it["_k"] = k
        left, merged = merge_stay.merge([it for k in kinds for it in places[k]])
        for k in kinds:
            places[k] = [it for it in left if it["_k"] == k]
        merge_stay.write_log(merged)
        log(f"  겹친 숙소 합침 {len(merged)}줄")
    except Exception as e:  # noqa: BLE001
        log(f"  겹친 숙소 합치기 실패(그대로 둠): {e}")
    write_layers(places)
    # 12/21: 병원·약국 진료시간 붙이기(데이터 팀 국립중앙의료원 파일, 없으면 건너뜀)
    try:
        import build_hours
        build_hours.main(build_hours.DEFAULT)
    except Exception as e:  # noqa: BLE001
        log(f"  진료시간 붙이기 실패(지도는 그대로): {e}")
    log("완료")


if __name__ == "__main__":
    main()
