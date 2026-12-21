"""넓게 볼 때 쓰는 요약 파일: 분류마다 0.1도(약 10 km) 칸별 개수와 중심 위치.
data/<분류>/grid.json = [[위도, 경도, 개수], ...]"""
import glob
import json
import os
import sys
from collections import defaultdict

CELL = 0.1
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")


def write_grid(layer):
    acc = defaultdict(lambda: [0.0, 0.0, 0])
    files = [f for f in glob.glob(os.path.join(OUT, layer, "*.json")) if not f.endswith("grid.json")]
    for f in files:
        with open(f, encoding="utf-8") as fh:
            for r in json.load(fh):
                k = (int(r[0] // CELL), int(r[1] // CELL))
                a = acc[k]
                a[0] += r[0]; a[1] += r[1]; a[2] += 1
    rows = [[round(a / n, 4), round(b / n, 4), n] for a, b, n in acc.values()]
    with open(os.path.join(OUT, layer, "grid.json"), "w", encoding="utf-8") as fh:
        json.dump(rows, fh, separators=(",", ":"))
    if layer in NAME_LAYERS:
        write_names(layer, files)
    return len(rows)


# 전국 이름 검색용(앱 검색창): data/names/<분류>.json = [[위도, 경도, 이름, 로마자], ...]
NAME_LAYERS = ("stay",)


def write_names(layer, files):
    rows = []
    for f in files:
        with open(f, encoding="utf-8") as fh:
            rows += [[r[0], r[1], r[2], r[3]] for r in json.load(fh)]
    os.makedirs(os.path.join(OUT, "names"), exist_ok=True)
    with open(os.path.join(OUT, "names", layer + ".json"), "w", encoding="utf-8") as fh:
        json.dump(rows, fh, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    for layer in sys.argv[1:] or [d for d in os.listdir(OUT) if os.path.isdir(os.path.join(OUT, d)) and d != "names"]:
        print(layer, write_grid(layer))
