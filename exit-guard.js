// 휴대폰 뒤로가기: 열린 창(장소 상세·부탁 카드·택시 카드)이 있으면 그것만 닫고,
// 첫 화면에서는 "앱을 종료할까요?" 확인 창을 띄운다(12/20 사장님 지시, 모든 앱 공통).
(function () {
  "use strict";
  const T = {
    ko: ["앱을 종료할까요?", "취소", "종료", "뒤로가기를 한 번 더 누르면 종료됩니다"],
    en: ["Close the app?", "Cancel", "Close", "Tap Back once more to exit."],
    ja: ["アプリを閉じる？", "キャンセル", "閉じる", "もう一度「戻る」を押すと終了します"],
    "zh-CN": ["关闭应用？", "取消", "关闭", "再按一次“返回”即可退出"],
    "zh-TW": ["要關閉這個應用程式嗎？", "取消", "關閉", "再按一次「返回」即可結束"],
    fr: ["Fermer l'application ?", "Annuler", "Fermer", "Appuyez encore une fois sur « Retour » pour quitter."],
    es: ["¿Cerrar la aplicación?", "Cancelar", "Cerrar", "Pulsa «Atrás» una vez más para salir."],
    pt: ["Fechar o aplicativo?", "Cancelar", "Fechar", "Toque em “Voltar” mais uma vez para sair."],
    de: ["Die App schließen?", "Abbrechen", "Schließen", "Noch einmal auf „Zurück“ tippen, um die App zu beenden."],
    ru: ["Закрыть приложение?", "Отменить", "Закрыть", "Нажмите «Назад» ещё раз, чтобы выйти."],
  };
  const OVERLAYS = ["driver", "phrases", "detail"]; // 위에 뜨는 순서대로
  const words = () => T[document.documentElement.lang] || T[(document.documentElement.lang || "").slice(0, 2)] || T.en;

  // ⑤ 휴대폰이면 모두(12/20 공통 기준 변경: 설치형만이 아님). 플레이 앱(TWA)·설치 앱은 데스크톱 모드여도 포함.
  // 첫 로드의 referrer는 뒤에 사라지므로 탭 동안 기억한다.
  const KEY = "knm-installed";
  try { if (/^android-app:/.test(document.referrer)) sessionStorage.setItem(KEY, "1"); } catch (e) { /* 무시 */ }
  const installed = () => {
    try { if (sessionStorage.getItem(KEY) === "1") return true; } catch (e) { /* 무시 */ }
    return !!(window.matchMedia && (matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches));
  };
  const phone = () => /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent || "") ||
    (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent || "")); // 아이패드 데스크톱 모드
  if (!installed() && !phone()) return;

  const GUARD = "knmBackGuard";
  let armed = !!(history.state && history.state[GUARD]);
  let leaving = false;
  let box = null;
  let hint = null;
  let exitReady = false; // ⑥ '종료'가 안 먹힌 폰: 안내를 띄운 동안은 다음 뒤로가기를 그대로 보내 종료되게 한다
  let hintTimer = 0;
  // 크롬은 손길 없이 쌓은 기록을 뒤로가기에서 건너뛰므로, 화면을 누를 때 보호용 기록을 쌓는다(입찰AI와 같은 방식).
  let arm = function () {
    if (armed || leaving || exitReady) return;
    try { history.pushState(Object.assign({}, history.state || {}, { [GUARD]: true }), ""); armed = true; } catch (e) { /* 무시 */ }
  }
  function hideBox() { if (box) box.hidden = true; }
  let leave = function () {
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
    setTimeout(() => { if (document.visibilityState !== "hidden") showHint(); }, 2300); // ⑥ 그래도 안 꺼졌으면 안내
  }
  let showHint = function () {
    leaving = false;
    exitReady = true;
    if (!hint) {
      hint = document.createElement("div");
      hint.className = "exit-hint";
      hint.setAttribute("role", "status");
      document.body.appendChild(hint);
    }
    hint.textContent = words()[3];
    hint.hidden = false;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { hint.hidden = true; exitReady = false; }, 3000); // 3초 안에 안 누르면 원래대로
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
      box.querySelector(".exit-yes").onclick = () => leave();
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
    if (exitReady) { history.back(); return; } // ⑥ 안내 뒤 한 번 더 → 남은 기록도 넘겨 종료
    if (box && !box.hidden) { hideBox(); return; } // ① 팝업이 떠 있으면 팝업만 닫기
    for (const id of OVERLAYS) {                     // 열린 창은 그 창만 닫기
      const el = document.getElementById(id);
      if (el && !el.hidden) { el.hidden = true; return; }
    }
    if (typeof window.gtBack === "function" && window.gtBack()) return; // 앱이 먼저 닫을 것(검색 등)
    showBox();                                       // 첫 화면이면 종료 확인
  }
  // 12/20 앱출시 기준: CloseWatcher를 먼저 쓴다(안드로이드 크롬 120+). 손길 없이도 1개는 만들 수 있어서
  // 앱을 켜자마자 누른 뒤로가기도 잡힌다. 지원하지 않는 브라우저만 아래 history 방식을 쓴다.
  if (typeof window.CloseWatcher === "function") {
    let cw = null;
    const watch = () => {
      if (cw || leaving || exitReady) return;
      try { cw = new CloseWatcher(); cw.onclose = onClose; } catch (e) { cw = null; }
    };
    const onClose = () => {
      cw = null;
      if (leaving || exitReady) return;            // 종료 중이거나 '한 번 더' 안내 중이면 그대로 나가게 둔다
      watch();                                     // 다음 뒤로가기도 잡도록 바로 다시 만든다
      if (box && !box.hidden) { hideBox(); return; }
      for (const id of OVERLAYS) {
        const el = document.getElementById(id);
        if (el && !el.hidden) { el.hidden = true; return; }
      }
      if (typeof window.gtBack === "function" && window.gtBack()) return; // 앱이 먼저 닫을 것(검색 등)
      showBox();
    };
    arm = () => {};                                // history 기록은 쌓지 않는다
    const baseLeave = leave;
    leave = () => { if (cw) { cw.destroy(); cw = null; } baseLeave(); };
    const baseHint = showHint;
    showHint = () => {
      baseHint();
      setTimeout(watch, 3100);                     // 안내가 사라지면 다시 지킨다
    };
    ["touchend", "pointerup", "click", "keydown"].forEach((n) => window.addEventListener(n, watch, true));
    watch();
    return;
  }
  ["touchend", "pointerup", "click", "keydown"].forEach((n) => window.addEventListener(n, arm, true));
  window.addEventListener("popstate", onPop);
})();
