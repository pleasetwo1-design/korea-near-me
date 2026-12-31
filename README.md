# Korea Near Me

외국인 관광객용 웹앱 — 내 주변 무료 와이파이, 공중화장실, 병원·의원, 약국, 모범음식점, 축제·행사, 외국인 민박·한옥을 보여줍니다.
한 번에 한 종류만, 가까운 20곳만 번호 핀으로 표시합니다.
지원 언어: 영어, 일본어, 중국어(간체·번체), 프랑스어, 스페인어, 포르투갈어, 독일어, 러시아어, 한국어.

## 구조
- `index.html`, `app.js`, `style.css` — 지도 화면 (Leaflet + OpenStreetMap)
- `i18n.js` — 10개 언어 화면 문구, 진료과목 번역
- `scripts/build_data.py` — 지방행정 인허가 데이터 수집·변환 (인증키 불필요)
- `scripts/build_std.py` — 공공데이터포털 표준데이터: 축제·공연행사(`data/events.json`), 공중화장실(`data/toilet/`) (인증키 불필요)
- `scripts/build_station_names.py` — 서울 지하철역 영어·일본어·중국어 이름(`data/names/stations.json`). 역명표 파일이 바뀌었을 때만 손으로 실행
- `scripts/build_event_names.py` — 축제 영문 이름(`data/names/events.json`). `DATA_GO_KR_KEY` 필요, 손으로 실행(매일 갱신에는 없음)
- `data/` — 변환된 데이터 (지역별 작은 파일). 매일 자동 갱신
- `.github/workflows/update-data.yml` — 매일 새벽 5시 10분(한국시간) 자동 갱신

## 데이터 출처
행정안전부 지방행정 인허가·생활편의 데이터 (file.localdata.go.kr) — 영업 중인 곳만 사용.
의료기관·약국 좌표는 EPSG:5174 → WGS84 로 변환.

경찰·ATM·대사관 자료와 역 위치는 OpenStreetMap(© OpenStreetMap contributors, ODbL). 일부 역 화장실 위치도 여기에 맞춰 고침 → [data/LICENSE.md](data/LICENSE.md)

## 원칙
- 긴급 화면(응급실·약국·119)에는 광고를 넣지 않는다.
- 인증키 등 비밀값은 저장소 비밀값(Secrets)에만 둔다.
