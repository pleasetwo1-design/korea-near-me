// 휴대폰 뒤로가기: 열린 창(장소 상세·부탁 카드·택시 카드)이 있으면 그것만 닫고,
// 첫 화면에서는 "앱을 종료할까요?" 확인 창을 띄운다(12/20 사장님 지시, 모든 앱 공통).
(function () {
  "use strict";
  const T = {
    ko: ["앱을 종료할까요?", "취소", "종료"],
    en: ["Close the app?", "Cancel", "Close"],
    ja: ["アプリを閉じる？", "キャンセル", "閉じる"],
    "zh-CN": ["关闭应用？", "取消", "关闭"],
    "zh-TW": ["要關閉這個應用程式嗎？", "取消", "關閉"],
    fr: ["Fermer l'application ?", "Annuler", "Fermer"],
    es: ["¿Cerrar la aplicación?", "Cancelar", "Cerrar"],
    pt: ["Fechar o aplicativo?", "Cancelar", "Fechar"],
    de: ["Die App schließen?", "Abbrechen", "Schließen"],
    ru: ["Закрыть приложение?", "Отменить", "Закрыть"],
  };
  const OVERLAYS = ["driver", "phrases", "detail"]; // 위에 뜨는 순서대로
  const words = () => T[document.documentElement.lang] || T[(document.documentElement.lang || "").slice(0, 2)] || T.en;

  // ⑤ 플레이 앱(TWA)이나 홈 화면 설치로 켰을 때만. 첫 로드의 referrer는 뒤에 사라지므로 탭 동안 기억한다.
  const KEY = "knm-installed";
  try { if (/^android-app:/.test(document.referrer)) sessionStorage.setItem(KEY, "1"); } catch (e) { /* 무시 */ }
  const installed = () => {
    try { if (sessionStorage.getItem(KEY) === "1") return true; } catch (e) { /* 무시 */ }
    return !!(window.matchMedia && (matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches));
  };
  if (!installed()) return;

  const GUARD = "knmBackGuard";
  let armed = !!(history.state && history.state[GUARD]);
  let leaving = false;
  let box = null;
  // 크롬은 손길 없이 쌓은 기록을 뒤로가기에서 건너뛰므로, 화면을 누를 때 보호용 기록을 쌓는다(입찰AI와 같은 방식).
  function arm() {
    if (armed || leaving) return;
    try { history.pushState(Object.assign({}, history.state || {}, { [GUARD]: true }), ""); armed = true; } catch (e) { /* 무시 */ }
  }
  function hideBox() { if (box) box.hidden = true; }
  function leave() {
    leaving = true;
    hideBox();
    let tries = 0;
    const step = () => {
      if (document.visibilityState === "hidden" || tries++ > 6) return;
      history.back(); // 기록이 더 없으면 플레이 앱(TWA)이 닫힌다
      setTimeout(step, 250);
    };
    step();
    setTimeout(() => { try { window.close(); } catch (e) { /* 무시 */ } }, 1800);
  }
  function showBox() {
    const w = words();
    if (!box) {
      box = document.createElement("div");
      box.className = "exit-box";
      box.innerHTML = '<div class="exit-card" role="alertdialog" aria-modal="true" aria-labelledby="exitQ"><h2 class="exit-q" id="exitQ"></h2><div class="exit-btns">' +
        '<button type="button" class="exit-no"></button><button type="button" class="exit-yes"></button></div></div>';
      document.body.appendChild(box);
      box.addEventListener("click", (e) => { if (e.target === box) hideBox(); });
      box.querySelector(".exit-no").onclick = hideBox;
      box.querySelector(".exit-yes").onclick = leave;
    }
    box.querySelector(".exit-q").textContent = w[0];
    box.querySelector(".exit-no").textContent = w[1];
    box.querySelector(".exit-yes").textContent = w[2];
    box.hidden = false;
    arm(); // 팝업이 떠 있을 때 뒤로가기는 팝업만 닫도록 기록을 다시 쌓는다(크롬이 건너뛰면 앱이 닫힐 수 있음)
  }
  function onPop() {
    armed = false;
    if (leaving) return;
    if (box && !box.hidden) { hideBox(); return; } // ① 팝업이 떠 있으면 팝업만 닫기
    for (const id of OVERLAYS) {                     // 열린 창은 그 창만 닫기
      const el = document.getElementById(id);
      if (el && !el.hidden) { el.hidden = true; return; }
    }
    showBox();                                       // 첫 화면이면 종료 확인
  }
  ["touchend", "pointerup", "click", "keydown"].forEach((n) => window.addEventListener(n, arm, true));
  window.addEventListener("popstate", onPop);
})();
