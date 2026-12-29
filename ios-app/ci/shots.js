// 빌드 서버의 시험 화면 찍기 전용. 배포용 앱에는 들어가지 않는다(워크플로가 시험 빌드에만 끼워 넣음).
(() => {
  const q = (s) => document.querySelector(s);
  const tap = (s) => { const el = q(s); if (el) el.click(); else console.log("shots: 없음 " + s); };
  const at = (sec, fn) => setTimeout(fn, sec * 1000 * (window.SHOTS_SPEED || 1));
  // 1) 0~45초: 첫 화면
  at(60, () => tap("#list li"));                                  // 3) 장소 상세
  at(110, () => tap("#btnDriver"));                                // 4) 택시 화면
  at(160, () => { tap("#driverClose"); tap("#btnX"); tap("#sosBtn"); }); // 5) 긴급 전화
  at(210, () => { tap("#phClose"); tap('.chip[data-group="health"], .chip[data-cat="pharmacy"]'); }); // 2) 지도(병원·약국)
})();
