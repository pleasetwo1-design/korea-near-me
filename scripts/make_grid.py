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
    return len(rows)


if __name__ == "__main__":
    for layer in sys.argv[1:] or [d for d in os.listdir(OUT) if os.path.isdir(os.path.join(OUT, d))]:
        print(layer, write_grid(layer))
