/* 12-08 이미 멤버십(센터 멤버십) 회원인 분에게 「시작하기」 대신 자기 것으로 가는 단추를 보인다 — lesson·tools·center 공용.
   로그인한 흔적(hb-auth)이 있을 때만 서버에 묻는다. 회원 판정은 마이 페이지와 같은 tool_tier(member·center).
   무엇이든 실패하면 아무것도 바꾸지 않는다 — 원래 단추가 그대로 남는다 */
(function () {
  "use strict";
  try { if (!localStorage.getItem("hb-auth")) return; } catch (e) { return; }
  function 불러(src) {
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  var 내것 = "/me/tools/";
  function 바꿔(a, 글) {
    a.href = 내것;
    a.removeAttribute("target");
    var 화살 = a.querySelector("svg");
    /* 글자만 바꾼다 — 화살표 그림·빛 효과(<i class="sp">) 같은 안쪽 요소는 그대로 둔다 */
    var 글칸 = [].filter.call(a.childNodes, function (n) { return n.nodeType === 3; });
    if (!글칸.length) { a.insertBefore(document.createTextNode(""), a.firstChild); 글칸 = [a.firstChild]; }
    글칸.forEach(function (n, i) { n.nodeValue = i ? "" : 글 + (화살 ? " " : ""); });
  }
  function 숨겨(x) { if (x) x.style.display = "none"; }
  async function 시작() {
    if (!window.HB) {
      if (!window.supabase) await 불러("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.js");
      await 불러("/vod/auth.js");
    }
    var ses = await HB.session(); if (!ses) return;
    var r = await HB.sb.rpc("tool_tier"); if (!r || r.error) return;
    var 층 = r.data;
    if (층 !== "member" && 층 !== "center") return;
    var 센터 = 층 === "center";

    /* 단추 찾기는 「주소에 포함」 — tools·center 는 common.js 가 주소를 https://heobotss.com/pay/… 로 바꿔 둔다 */
    /* 멤버십 단추 — 센터 멤버십에도 멤버십 프로그램이 들어 있다(마이 페이지와 같은 기준) */
    document.querySelectorAll('a[href*="/pay/?p=membership-year"]').forEach(숨겨);
    document.querySelectorAll('a[href*="/pay/?p=membership-month"]').forEach(function (a) {
      var 상자 = a.closest(".member");
      if (상자) {   /* 레슨 화면의 멤버십 상자: 값·환불 줄은 회원에게 필요 없다 */
        숨겨(상자.querySelector(".price")); 숨겨(상자.querySelector(".fine"));
        var 제목 = 상자.querySelector("b");
        if (제목 && /9,900/.test(제목.textContent)) 제목.textContent = "멤버십을 쓰고 계십니다";
      }
      바꿔(a, (센터 ? "쓰고 계신 센터 멤버십에 들어 있습니다" : "쓰고 계신 멤버십입니다") + " · 내 프로그램 열기");
    });
    if (!센터) return;
    /* 센터 멤버십 단추 */
    document.querySelectorAll('a[href*="/pay/?p=center-month"]').forEach(function (a) { 바꿔(a, "쓰고 계신 센터 멤버십입니다 · 내 프로그램 열기"); });
    document.querySelectorAll('a.card-link[href="#c9"] .now, a.card-link[href="#c-mem"] .now').forEach(function (b) {
      b.textContent = "쓰고 계신 멤버십입니다";
      var 카드 = b.closest("a"); if (카드) 카드.href = 내것;
    });
  }
  function 돌려() { 시작().catch(function () {}); }
  if (document.readyState === "complete") 돌려(); else window.addEventListener("load", 돌려);
})();
