#!/usr/bin/env python3
"""1달러가 몇 원인지(한국수출입은행 매매기준율)를 data/usd.json 에 적는다.

인증키는 환경변수 KOREAEXIM_KEY 로만 받는다(코드·앱에 넣지 않음).
쉬는 날·오전 11시 전에는 빈 답이 오므로 최대 14일 전까지 거슬러 찾는다.
실패하면 이전 파일을 그대로 두고, 거절(401·403·429, 키 오류, 횟수 마감)이면 바로 멈춘다.
"""
import datetime, http.cookiejar, json, os, sys, urllib.parse, urllib.request

URL = "https://oapi.koreaexim.go.kr/site/program/financial/exchangeJSON"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "usd.json")


def usd_of(rows):
    """응답 목록에서 달러 매매기준율. 없으면 None, 거절이면 멈춤."""
    for r in rows or []:
        if r.get("result") in (3, 4):
            sys.exit(f"환율: 거절(result {r['result']}: 3=인증키 오류, 4=횟수 마감). 멈춤")
        if r.get("cur_unit") == "USD":
            v = float(str(r["deal_bas_r"]).replace(",", ""))
            if not 500 < v < 5000:
                sys.exit(f"환율: 값이 이상함({v}). 이전 값 유지")
            return v
    return None


def main():
    key = os.environ.get("KOREAEXIM_KEY", "").strip()
    if not key:
        print("환율: 인증키 없음, 건너뜀")
        return
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date()
    for back in range(15):
        day = today - datetime.timedelta(days=back)
        q = urllib.parse.urlencode({"authkey": key, "searchdate": day.strftime("%Y%m%d"), "data": "AP01"})
        try:
            with opener.open(f"{URL}?{q}", timeout=30) as res:
                rows = json.load(res)
        except Exception as e:  # 오류 글에 인증키가 섞이지 않게 종류만 적는다
            sys.exit(f"환율: 받기 실패({type(e).__name__} {getattr(e, 'code', '')}). 이전 값 유지")
        rate = usd_of(rows)
        if rate:
            with open(OUT, "w", encoding="utf-8") as f:
                json.dump({"date": day.isoformat(), "krw": rate}, f)
                f.write("\n")
            print(f"환율: {day} 1 USD = {rate} KRW")
            return
    sys.exit("환율: 14일 안에 값 없음. 이전 값 유지")


if __name__ == "__main__":
    main()
