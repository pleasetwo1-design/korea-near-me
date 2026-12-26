#!/usr/bin/env python3
"""1달러가 몇 원인지를 data/usd.json 에 적는다 (ExchangeRate-API 의 키 없는 공개 주소).

약관: https://www.exchangerate-api.com/docs/free (2026-12-26 확인)
  - 화면에 'Rates By Exchange Rate API' 링크를 반드시 단다(app.js showUsd).
  - 자료를 다시 배포하지 않는다. 여기서는 원화 값 하나만 화면 표시용으로 담아 둔다.
  - 값은 하루 한 번 바뀐다. 너무 자주 부르면 429 → 그날은 그만둔다.
이용자 휴대폰은 이 주소를 직접 부르지 않는다. 실패하면 이전 파일을 그대로 둔다.
"""
import datetime, json, os, sys, urllib.request

URL = "https://open.er-api.com/v6/latest/USD"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "usd.json")


def parse(body):
    """응답에서 {"date": 값이 갱신된 한국 날짜, "krw": 원}. 이상하면 멈춘다."""
    if body.get("result") != "success":
        sys.exit(f"환율: 실패 응답({body.get('error-type')}). 이전 값 유지")
    krw = float(body["rates"]["KRW"])
    if not 500 < krw < 5000:
        sys.exit(f"환율: 값이 이상함({krw}). 이전 값 유지")
    kst = datetime.timezone(datetime.timedelta(hours=9))
    day = datetime.datetime.fromtimestamp(body["time_last_update_unix"], kst).date()
    return {"date": day.isoformat(), "krw": round(krw, 2)}


def main():
    try:
        with urllib.request.urlopen(URL, timeout=30) as res:
            body = json.load(res)
    except Exception as e:
        sys.exit(f"환율: 받기 실패({type(e).__name__} {getattr(e, 'code', '')}). 이전 값 유지")
    out = parse(body)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f)
        f.write("\n")
    print(f"환율: {out['date']} 1 USD = {out['krw']} KRW")


if __name__ == "__main__":
    main()
