/* 프로그램 설명 영상 창 (12-26) — data-pv="03" 이 붙은 단추를 누르면 /media/pv/03.mp4 를 창으로 튼다. 누르기 전에는 아무것도 내려받지 않는다 */
(function () {
  if (window.HBPV) return; window.HBPV = 1;
  var 길 = "/media/pv/", 판 = "?v=1226", 창 = null, 영상, 제목;

  function 만들기() {
    창 = document.createElement("dialog"); 창.className = "pv-d"; 창.setAttribute("data-lenis-prevent", "");
    창.innerHTML = '<div class="pv-h"><span></span><button type="button" class="pv-x" aria-label="영상 닫기"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg></button></div><video controls playsinline preload="none"></video>';
    document.body.appendChild(창);
    제목 = 창.querySelector("span"); 영상 = 창.querySelector("video");
    창.querySelector(".pv-x").onclick = function () { 창.close(); };
    창.addEventListener("click", function (e) { if (e.target === 창) 창.close(); });
    창.addEventListener("close", function () { if (창.open) return; /* 닫자마자 다음 영상을 연 경우 */ 영상.pause(); 영상.removeAttribute("src"); 영상.load(); document.documentElement.style.overflow = ""; });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-pv]"); if (!b) return;
    e.preventDefault();
    var n = b.getAttribute("data-pv"), 이름 = b.getAttribute("data-pv-name") || b.textContent.trim();
    if (!window.HTMLDialogElement) { location.href = 길 + n + ".mp4"; return; }
    if (!창) 만들기();
    제목.textContent = 이름; 창.setAttribute("aria-label", 이름);
    영상.poster = 길 + n + ".jpg" + 판; 영상.src = 길 + n + ".mp4" + 판;
    창.showModal(); document.documentElement.style.overflow = "hidden";
    var p = 영상.play(); if (p) p.catch(function () {});
  });
})();
