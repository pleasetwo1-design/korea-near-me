#!/usr/bin/env python3
"""지하철역 외국어 이름 만들기(서울교통공사_역명다국어표기, 공공데이터포털 15044232, 공공누리 1유형, 인증키 불필요).
쓰는 법: python scripts/build_station_names.py <내려받은 CSV>
결과: data/names/stations.json = {"시청": [영어, 일본어, 중국어 간체, 중국어 번체]} ('역'·Station·駅·站은 앱이 붙임)
번체는 원본에 없어 간체 이름을 글자만 바꾼 것이다(뜻은 바꾸지 않음)."""
import csv, json, os, re, sys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "names", "stations.json")
# 간체 칸에 잘못 섞인 번체·이체 글자
FIX_ZH = str.maketrans("內戶郞", "内户郎")
# 간체 → 번체(이 표에 나오는 글자만)
PAIRS = ("尔爾 厅廳 钟鐘 阁閣 东東 门門 庙廟 设設 凉涼 历歷 汉漢 阳陽 学學 岛島 圣聖 国國 边邊 蚕蠶 综綜 运運 动動 场場 驿驛 码碼 园園 区區 "
         "来來 岘峴 龙龍 头頭 鹊鵲 纸紙 旧舊 拨撥 济濟 岭嶺 独獨 宫宮 药藥 鸥鷗 机機 鹤鶴 滩灘 乐樂 医醫 芦蘆 仓倉 双雙 弥彌 诚誠 "
         "贤賢 铜銅 总總 开開 钵鉢 装裝 杨楊 桥橋 儿兒 马馬 长長 广廣 户戶 奥奧 笼籠 丰豐 鹰鷹 龟龜 赛賽 缯繒 数數 体體 杯盃 远遠 兴興 绿綠 "
         "镇鎮 丽麗 台臺 凤鳳 论論 盘盤 内內 实實 铁鐵 温溫 梦夢 礼禮 寿壽 彦彥 坟墳 轮輪 报報 勋勳 会會 进進").split()
TO_HANT = str.maketrans({p[0]: p[1] for p in PAIRS})


def clean(v):
    """끝에 붙은 괄호 이름(부역명)과 빈칸을 뗀다"""
    v = re.sub(r"\s+", " ", v).strip().replace("‘", "'").replace("’", "'")
    return re.sub(r"\s*\((?:[^()]|\([^()]*\))*\)$", "", v).strip()


def main(path):
    out = {}
    for r in csv.DictReader(open(path, encoding="utf-8-sig")):
        ko = re.sub(r"\s", "", clean(r["한글"]))
        en, ja, zh = clean(r["영문"]), clean(r["일본어"]), clean(r["중국어"]).translate(FIX_ZH)
        if ko == "서울역":
            ko, en, ja, zh = "서울", "Seoul", "ソウル", "首尔"
        en = re.sub(r"(\d)\([a-z]+\)-?ga$", r"\1-ga", en)  # Jongno 3(sam)ga → Jongno 3-ga(한 줄에 들어가게 읽는 소리만 뺌)
        if ko and en and ja and zh:
            out.setdefault(ko, [en, ja, zh, zh.replace("钟路", "鍾路").translate(TO_HANT)])  # 환승역은 처음 나온 줄
    if len(out) < 200:
        sys.exit(f"{len(out)}곳뿐이라 이상함 - 기존 파일 유지")
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        json.dump(out, f, ensure_ascii=False, indent=0)
        f.write("\n")
    print(f"역 {len(out)}곳")


if __name__ == "__main__":
    main(sys.argv[1])
