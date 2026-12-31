# Data notice

The following data files contain information from OpenStreetMap: scripts/ref/stations.json, data/toilet, data/police, data/atm, data/embassy.

© OpenStreetMap contributors (https://www.openstreetmap.org/copyright). These files are available under the Open Database License (ODbL) 1.0: https://opendatacommons.org/licenses/odbl/1-0/

Station names and locations were extracted from Overture Maps Foundation data (overturemaps.org), release 2026-12-16.

data/toilet is based on public data from the Ministry of the Interior and Safety, Republic of Korea. We moved some toilet locations to the matching station location from OpenStreetMap. The method is in scripts/fix_toilets.py.

data/names/stations.json is based on "서울교통공사_역명다국어표기" (file of 2026-09-03) by Seoul Metro (서울교통공사), from data.go.kr (https://www.data.go.kr/data/15044232/fileData.do), Korea Open Government License (KOGL) Type 1: source indication. We removed the secondary names in brackets, corrected a few characters and converted the Simplified Chinese names to Traditional Chinese characters. The method is in scripts/build_station_names.py.

data/names/events.json contains English festival names from the English tourism information service of the Korea Tourism Organization (한국관광공사), from data.go.kr (https://www.data.go.kr/data/15101753/openapi.do). The method is in scripts/build_event_names.py.

Other data files are not covered by this notice.
