"""겹친 숙소 합치기(12/23 사장님 승인).

같은 호텔이 관광숙박업과 일반 숙박업에 따로 신고돼 지도에 두 번 나오는 것을 하나로 합친다.
- 주소(건물까지)와 전화가 같고, 이름도 같은 곳으로 볼 수 있을 때만 합친다.
- 'A동/B동', '1차/2차', '호텔/리조트'처럼 다른 건물일 수 있으면 그대로 둔다. 애매하면 남긴다.
- 객실 수가 많은 줄을 남기고, 신고된 영어 이름이 있으면 그것을 붙인다.
- 합친 목록은 data/stay_merged.tsv 에 남긴다.

build_data.py 가 매일 자료를 만들 때 자동으로 부른다.
이미 만들어진 타일만 정리: python3 scripts/merge_stay.py
"""
import glob
import json
import os
import re
import sys
import unicodedata
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")

COMPANY = r"\(주\)|㈜|\(유\)|\(재\)|\(사\)|주식회사|유한회사|농업회사법인"
# 같은 이름의 다른 적기
SPELL = [("앰버서더", "앰배서더"), ("엠배서더", "앰배서더"), ("엠버서더", "앰배서더"), ("앰베서더", "앰배서더"),
         ("센츄리", "센추리"), ("에비뉴", "애비뉴"), ("비지니스", "비즈니스"), ("앤드", "앤"), ("&", "앤"), ("츄", "추")]
# 이름에서 떼어도 되는 시설 종류. 양쪽에 서로 다른 종류가 적혀 있으면 다른 건물로 본다(쏠비치 호텔 / 쏠비치 리조트)
KINDS = [("condo", r"휴양콘도미니엄|콘도미니엄|콘도|condominium|condo"), ("hostel", r"호스텔|hostel"),
         ("guest", r"게스트하우스|guesthouse"), ("residence", r"레지던스|residence"), ("golf", r"골프텔"),
         ("resort", r"리조트|resort"), ("pension", r"펜션|pension"), ("motel", r"모텔|motel"),
         ("hotel", r"가족관광호텔|비즈니스관광호텔|관광호텔|가족호텔|비즈니스호텔|호텔|hotel")]
# 사람이 하나씩 본 짝: 한글과 영어로 적혀 규칙으로는 못 잇는 같은 곳
PAIRS = [
    ("ES제주리조트", "이에스제주리조트"), ("메이저2 호스텔", "메이저투(Ⅱ)호스텔"), ("탐라스테이", "탐라스테이 제주"),
    ("소노벨 타워 C 제주", "소노벨타워씨제주"), ("에벤에셀호텔제주", "에벤에셀호텔"), ("(주)위드호텔", "호텔위드제주"),
    ("제주팔레스호텔", "제주팔레스개발(주)"), ("해남남도호텔", "남도호텔"), ("썬밸리리조트 고흥지점", "썬밸리리조트"),
    ("엑스포펜션호스텔", "엑스포(펜션)호스텔"), ("토요코인 부산역1", "토요코인 부산역Ⅰ"), ("통영한산마리나호텔", "통영한산마리나호텔&리조트"),
    ("통영갤러리관광호텔", "갤러리호텔"), ("에이치에비뉴엠브이지 주식회사", "에이치에비뉴호텔"),
    ("H AVENUE", "에이치애비뉴 호텔 서면역점(H-AVENUE HOTEL SEOMYEON STATION)"), ("H-에비뉴 광안리해변점", "에이치에비뉴(H-에비뉴) 광안리해변점"),
    ("라메르관광호텔부산해수랜드(주)", "라메르관광호텔"), ("대우월드마크콘도미니엄", "대우월드마크해운대"), ("팝콘호스텔", "팝콘호스텔 해운대점"),
    ("브라운도트", "브라운도트 울산 삼산점"), ("SPA SUSUNG STAY", "스파수성스테이"), ("더케이호텔경주", "종합관광호텔 더케이호텔경주"),
    ("STAY THE GONGDAN HOTEL", "스테이더공단호텔"), ("수안보파크호텔-한도관광(주)", "수안보파크호텔"),
    ("센트럴퍼슨평택호텔", "센트럴퍼슨호텔 주식회사"), ("주식회사 에코더블유 이든포레호텔", "이든포레호텔"),
    ("코트야드 메리어트 수원", "코트야드 바이 메리어트 수원"), ("NS호스텔", "엔에스호스텔"), ("생활숙박하운드호텔", "하운드호텔"),
    ("호텔 디 아티스트 역삼", "호텔 디 아티스트 역삼점"), ("24게스트하우스(서울 잠실점)", "공간24 게스트하우스(잠실점)"),
    ("아만티 호텔 서울", "아만티 호텔(Amanti Hotel)"), ("메이븐호텔", "메이븐 신촌 호텔"), ("호텔 포코 성수", "호텔 포코 POCO"),
    ("2U호스텔", "투유(2U)HOSTEL"), ("호텔롯데 엘세븐명동", "(주)호텔롯데L7명동"), ("SM부티크호텔", "(에스엠)부티크호텔"),
    ("호텔 라르", "호텔 라르 김포"), ("호텔 푸르미르", "(주)클라루스호텔푸르미르"), ("메이트호텔", "(주)코아반도체 파주메이트"),
    ("Int 1723", "lnt1723"), ("아덴힐리조트", "아덴힐리조트&골프클럽"), ("V호스텔", "V(브이)호스텔"),
    ("설악파인리조트 휴양콘도미니엄", "설악파인리조트"), ("켄싱턴리조트 서귀포점", "켄싱턴 리조트 서귀포(Kensington Resort Seogwipo)"),
    ("호텔 더 디자이너스 인천", "HOTEL THE DESIGNERS INCHEON"), ("CORNER HOTEL", "CORNER HOTEL 코너호텔"),
    ("프레이저플레이스남대문", "프레이저플레이스남대문서울(Fraser Place Namdaemun-Seoul)"),
    ("신창기업(주) 알로프트 바이 메리어트 서울 명동", "알로프트서울명동호텔"), ("(주)파라다이스호텔", "㈜파라다이스호텔부산"),
    ("익산그랜드팰리스호텔", "그랜드팰리스호텔익산"), ("동화킴스관광호텔", "킴스관광호텔"),
    ("(주)즐거운세상인터불고호텔", "(주)즐거운세상"), ("담앤루", "담앤루 리조트(Dam and Roo Resort)"),
]
PAIR_SET = {frozenset(p) for p in PAIRS}
# 이 종류는 한쪽에만 적혀 있어도 다른 건물로 본다(힐튼 판교 / 힐튼 판교 레지던스)
STRICT = {"residence", "golf"}


def norm(s):
    s = unicodedata.normalize("NFKC", s).lower()
    return re.sub(r"[\s\-_.,·'’:/]", "", s)


def variants(name):
    """이름 하나를 여러 방식으로 적은 것: 괄호 안팎, 회사 이름을 뗀 것."""
    s = unicodedata.normalize("NFKC", name)
    out = []
    bases = [re.sub(COMPANY, " ", s)]
    m = re.match(r"^\(주\)\s*\S+\s+(\S.*)$", s) or re.match(r"^[^\s(]+\s*\(주\)\s*([^\s)].{2,})$", s)
    if m:  # '(주)백양랜드 백양관광호텔', '아시아매니징(주) 메이힐스 리조트'
        bases.append(re.sub(COMPANY, " ", m.group(1)))
    for b in bases:
        inner = re.findall(r"\(([^)]*)\)?", b)
        outer = re.sub(r"\([^)]*\)?", " ", b)
        out.append(outer)
        out.append(re.sub(r"[()]", "", b))
        out += [i for i in inner if len(norm(i)) >= 3 and split_kind(norm(i).replace("관광", ""))[0]]
    return {norm(o) for o in out if norm(o)}


def split_kind(v):
    kinds = set()
    for k, pat in KINDS:
        if re.search(pat, v):
            kinds.add(k)
            v = re.sub(pat, "", v)
    for a, b in SPELL:
        v = v.replace(a, b)
    return v, frozenset(kinds)


def outer_inner(name):
    s = re.sub(COMPANY, " ", unicodedata.normalize("NFKC", name))
    return norm(re.sub(r"\([^)]*\)?", " ", s)), norm("".join(re.findall(r"\(([^)]*)\)?", s)))


def same_name(a, b):
    if frozenset((a, b)) in PAIR_SET:
        return True
    (oa, ia), (ob, ib) = outer_inner(a), outer_inner(b)
    if split_kind(oa)[0] == split_kind(ob)[0] and re.search("[가-힣]", oa + ob):
        # 괄호 안의 구별 말이 다르면 다른 건물(단독펜션/글램핑, 신관, 담톤/에톤). 영어 이름과 시설 종류만 적은 괄호는 괜찮다
        full = lambda t: re.sub(r"[^가-힣]", "", t)  # noqa: E731
        core = lambda t: re.sub("|".join(q for _, q in KINDS) + "|생활|관광", "", full(t))  # noqa: E731
        if core(ia) != core(ib) or ("동" in ia + ib and ia != ib) or (full(ia) and full(ib) and full(ia) != full(ib)):
            return False
    ca, cb = split_kind(oa)[0], split_kind(ob)[0]
    tail = r"(i+|\d+|[a-z])$"
    if ca != cb and len(re.sub(tail, "", ca)) >= 1 and re.sub(tail, "", ca) == re.sub(tail, "", cb):
        return False  # 1/2, Ⅰ/Ⅱ, A/B
    va, vb = variants(a), variants(b)
    if va & vb:
        return True
    for x in va:
        cx, kx = split_kind(x)
        for y in vb:
            cy, ky = split_kind(y)
            if len(cx) >= 2 and cx == cy and (kx <= ky or ky <= kx) and not (kx ^ ky) & STRICT:
                return True
    return False


def addr_key(a):
    return re.sub(r"\s", "", re.sub(r"\(.*?\)", "", a or "").split(",")[0])


CO_EN = r",?\s*\b(co\b\.?,?\s*)?(ltd|inc|corp|corporation)\b\.?\s*$"


def auto_roman(name):
    try:
        from build_data import roman
        return roman(name)
    except Exception:  # noqa: BLE001
        return ""


def proper_en(name, r):
    """신고된 영어 이름이면 그것을(회사 꼬리표는 떼고), 소리 나는 대로 옮긴 것이면 빈 값."""
    r = re.sub(r"\s+", " ", r or "").strip()
    r = re.sub(r"^.*\bltd\b\.?\s+", "", r, flags=re.I)  # 'Shinchang CO, LTD Aloft …'
    if not r or re.search(r"[가-힣]|\bbusiness\b", r, re.I):
        return ""
    if re.search(CO_EN, r, re.I):
        r = re.sub(CO_EN, "", r, flags=re.I)
        if not re.search(r"hotel|resort|stay|hostel", r, re.I):
            return ""  # 숙소 이름이 아니라 회사 이름
        return r
    auto = auto_roman(name)
    latin = norm(r) in {norm(i) for i in re.findall(r"\(([^)]*)\)", name)} | {norm(name)}
    return r if latin or r != auto else ""


def pretty(name):
    """화면에 보일 이름을 고를 때: 회사 표시가 없는 쪽이 낫다."""
    return 0 if re.search(COMPANY + "|^생활숙박", unicodedata.normalize("NFKC", name)) else 1


def merge(items):
    """items: dict(n, r, a, p, x …) 목록. (남길 목록, [(뺀 것, 남긴 것)]) 을 돌려준다."""
    groups = defaultdict(list)
    for i, it in enumerate(items):
        if it["a"] and it["p"]:
            groups[(addr_key(it["a"]), it["p"])].append(i)
    gone, log = set(), []
    for idx in groups.values():
        if len(idx) < 2:
            continue
        # 모두가 서로 같은 이름일 때만 한 묶음(A=B, B=C라도 A와 C가 다르면 따로)
        sets = []
        for i in idx:
            for s in sets:
                if all(same_name(items[i]["n"], items[j]["n"]) for j in s):
                    s.append(i)
                    break
            else:
                sets.append([i])
        for s in sets:
            if len(s) < 2:
                continue
            rm = lambda i: (items[i].get("x") or {}).get("rm") or 0  # noqa: E731
            keep = max(s, key=lambda i: (rm(i), bool(proper_en(items[i]["n"], items[i]["r"])), pretty(items[i]["n"]), -i))
            k = items[keep]
            en = proper_en(k["n"], k["r"]) or next((e for e in (proper_en(items[i]["n"], items[i]["r"]) for i in s) if e), "")
            before = k["n"]
            if not pretty(k["n"]):  # '유한회사 고려' 대신 '고려관광호텔'
                nice = items[max(s, key=lambda i: (pretty(items[i]["n"]), bool(split_kind(norm(items[i]["n"]))[1]), i == keep))]
                if nice["n"] != k["n"]:
                    k["n"], k["r"] = nice["n"], nice["r"]
            if en:
                k["r"] = en
            elif re.search(CO_EN + r"|\bbusiness\b", k["r"], re.I):
                k["r"] = auto_roman(k["n"]) or k["r"]
            if k["n"] != before:
                log.append(({"n": before + " (이름만 바꿈)"}, k))
            for i in s:
                if i != keep:
                    gone.add(i)
                    log.append((items[i], k))
    return [it for i, it in enumerate(items) if i not in gone], log


def write_log(log):
    os.makedirs(DATA, exist_ok=True)
    rows = sorted((f"{a['n']}\t{k['n']}\t{k['r']}\t{k['a']}\t{k['p']}" for a, k in log))
    with open(os.path.join(DATA, "stay_merged.tsv"), "w", encoding="utf-8") as f:
        f.write("뺀 이름\t남긴 이름\t영어 이름\t주소\t전화\n" + "".join(r.replace("\n", " ") + "\n" for r in rows))


def main():
    """이미 만들어진 타일 정리."""
    import make_grid
    items = []
    files = [f for f in sorted(glob.glob(os.path.join(DATA, "stay", "*.json"))) if not f.endswith("grid.json")]
    for f in files:
        with open(f, encoding="utf-8") as fh:
            items += [{"f": f, "lat": r[0], "lon": r[1], "n": r[2], "r": r[3], "a": r[4], "p": r[5], "x": r[6]} for r in json.load(fh)]
    left, log = merge(items)
    out = defaultdict(list)
    for it in left:
        out[it["f"]].append([it[k] for k in ("lat", "lon", "n", "r", "a", "p", "x")])
    for f in files:
        if f not in out:
            os.remove(f)
            continue
        with open(f, "w", encoding="utf-8") as fh:
            json.dump(out[f], fh, ensure_ascii=False, separators=(",", ":"))
    mp = os.path.join(DATA, "meta.json")
    with open(mp, encoding="utf-8") as fh:
        meta = json.load(fh)
    meta["layers"]["stay"] = {"count": len(left), "tiles": sorted(os.path.basename(f)[:-5] for f in out)}
    with open(mp, "w", encoding="utf-8") as fh:
        json.dump(meta, fh, ensure_ascii=False, separators=(",", ":"))
    make_grid.write_grid("stay")
    if log:  # 다시 돌려 합칠 것이 없으면 앞서 만든 목록을 지우지 않는다
        write_log(log)
    print(f"숙소 {len(items):,} → {len(left):,}곳 (합친 줄 {len(log)})")


if __name__ == "__main__":
    main()
