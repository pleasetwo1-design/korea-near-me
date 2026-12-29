#!/usr/bin/env python3
"""웹 파일을 ios-app/www 로 모아 아이폰 앱에 담는다. 웹 원본은 바꾸지 않는다.

지도 프로그램(MapLibre)도 함께 담고, 웹 설치용·안드로이드용 조각(서비스워커, 시작 화면, 종료 확인)은 뺀다.
"""
import pathlib, re, shutil

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
WWW = HERE / "www"

shutil.rmtree(WWW, ignore_errors=True)
WWW.mkdir()
for name in ["app.js", "i18n.js", "phrases.js", "nonum.js", "hours.js", "style.css", "privacy.html"]:
    shutil.copy(ROOT / name, WWW / name)
for name in ["icons", "data"]:
    shutil.copytree(ROOT / name, WWW / name)
shutil.copy(HERE / "native.js", WWW / "native.js")
(WWW / "vendor").mkdir()
for name in ["maplibre-gl.js", "maplibre-gl.css"]:
    shutil.copy(HERE / "node_modules/maplibre-gl/dist" / name, WWW / "vendor" / name)

html = (ROOT / "index.html").read_text(encoding="utf-8")


def cut(pattern, repl="", count=1):
    global html
    html, n = re.subn(pattern, repl, html)
    if n != count:
        raise SystemExit(f"index.html 이 바뀜: {pattern!r} {n}곳(기대 {count}). build_www.py 를 고칠 것")


cut(r"<script>/\* 플레이 스토어 앱.*?</script>\n")
cut(r'<script src="welcome\.js[^\n]*</script>\n')
cut(r'<script src="exit-guard\.js[^\n]*</script>\n')
cut(r'<script>if \("serviceWorker" in navigator\)[^\n]*</script>\n')
cut(r'<link rel="(?:canonical|alternate|manifest)"[^\n]*\n', count=11)
cut(r"https://cdn\.jsdelivr\.net/npm/maplibre-gl@4\.7\.1/dist/", "vendor/", count=2)
# 앱 안에 담긴 화면에서도 '연 횟수'를 세려면 count.js에 앱이라고 알려 줘야 한다(기기 저장 없음)
cut(r"s\.setAttribute\('data-nostore','1'\);", "s.setAttribute('data-nostore','1');s.setAttribute('data-native','1');")
cut(r'(<script src="i18n\.js)', r'<script src="native.js"></script>\n\1')
(WWW / "index.html").write_text(html, encoding="utf-8")
print("www 준비 끝")
