/* 허봇스 화면 부품 (38판 · 2026-12-02) — ui.css 짝. 칸이 있는 화면에서만 움직인다. */
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg";
  var UI = window.HBui = {};

  /* ① 입력 오류 흔들기 — 화면 코드가 칸에 err 를 붙이는 순간 */
  function shake(el) {
    if (still || !el) return;
    el.classList.remove("hb-shake"); void el.offsetWidth; el.classList.add("hb-shake");
    setTimeout(function () { el.classList.remove("hb-shake"); }, 500);
  }
  UI.shake = shake;
  /* ① 버튼 안 로딩 — 「…하는 중…」으로 바뀌고 잠기면 버튼 안에서 돈다 */
  function busyCheck(b) {
    var on = b.disabled && /…\s*$/.test(b.textContent || "");
    b.classList.toggle("hb-busy", on);
    if (on) b.setAttribute("aria-busy", "true"); else b.removeAttribute("aria-busy");
  }
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      var t = m.target.nodeType === 3 ? m.target.parentNode : m.target;
      if (!t || !t.closest) return;
      if (m.type === "attributes" && m.attributeName === "class" && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) {
        if (t.classList.contains("err") && !(m.oldValue || "").split(" ").includes("err")) shake(t);
      }
      var b = t.closest("button");
      if (b) busyCheck(b);
    });
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["class", "disabled"], childList: true, characterData: true });

  /* ① 성공 체크 — 신청이 들어간 순간 상태 칸 맨 위에 체크를 그린다 */
  UI.okMark = function (box) {
    if (!box || box.querySelector(".hb-ok")) return;
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 56 56"); s.setAttribute("class", "hb-ok"); s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<circle cx="28" cy="28" r="25"/><path d="M17 29l7 7 15-16"/>';
    box.insertBefore(s, box.firstChild);
  };

  /* 숫자 올라가기 */
  function count(el, to, ms) {
    if (still) { el.textContent = to; return; }
    var t0 = performance.now();
    (function f(now) {
      var p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  /* ② 원형 점수 — .total 을 원 안에 넣고 점수만큼 차오르게 */
  UI.ring = function (total, val, max) {
    if (!total) return;
    var w = total.parentNode.classList.contains("hb-ring") ? total.parentNode : null;
    if (!w) {
      w = document.createElement("div"); w.className = "hb-ring";
      total.parentNode.insertBefore(w, total); w.appendChild(total);
      var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 120 120"); s.setAttribute("aria-hidden", "true");
      s.innerHTML = '<defs><linearGradient id="hbRingG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3A5CFF"/><stop offset="1" stop-color="#38D6FF"/></linearGradient></defs>' +
        '<circle class="tr" cx="60" cy="60" r="54"/><circle class="fg" cx="60" cy="60" r="54" stroke-dasharray="339.3" stroke-dashoffset="339.3"/>';
      w.insertBefore(s, total);
    }
    var fg = w.querySelector(".fg"), p = max ? Math.max(0, Math.min(1, val / max)) : 0;
    fg.style.transition = "none"; fg.setAttribute("stroke-dashoffset", "339.3"); void fg.getBoundingClientRect(); fg.style.transition = "";
    requestAnimationFrame(function () { fg.setAttribute("stroke-dashoffset", String(339.3 * (1 - p))); });
    var b = total.querySelector("b"); if (b) count(b, val, 1300);
  };
  /* ② 영역별 막대 — [{name, yes, n, weak}] */
  UI.bars = function (ul, rows) {
    if (!ul) return;
    ul.classList.add("hb-bars");
    ul.innerHTML = rows.map(function (a) {
      return '<li class="' + (a.weak ? "w" : "") + '"><span>' + a.name + '</span><i><s data-p="' + (a.n ? a.yes / a.n : 0) + '"></s></i><b>' + a.yes + "/" + a.n + "</b></li>";
    }).join("");
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      $$("s[data-p]", ul).forEach(function (s, i) { s.style.transitionDelay = (still ? 0 : i * 0.06) + "s"; s.style.width = (+s.getAttribute("data-p") * 100) + "%"; });
    }); });
  };

  /* ③ 스켈레톤 — 「불러오는 중」 자리 */
  UI.skeleton = function (n) {
    return '<div class="hb-sk" aria-busy="true"><span class="hb-sr">불러오는 중입니다</span>' + new Array((n || 4) + 1).join("<i></i>") + "</div>";
  };
  /* ③ 진행 막대 html */
  UI.pg = function (p) { p = Math.max(0, Math.min(1, p || 0)); return '<span class="hb-pg" aria-hidden="true"><s style="width:' + (p * 100).toFixed(1) + '%"></s></span>'; };

  function ready(f) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", f); else f(); }

  ready(function () {
    /* ④ 자주 묻는 질문 — 물음만 보이고 누르면 펼친다 */
    $$("dl.faqs").forEach(function (dl, k) {
      dl.classList.add("hb-acc");
      $$(":scope>div", dl).forEach(function (row, i) {
        var dt = row.querySelector("dt"), dd = row.querySelector("dd"); if (!dt || !dd) return;
        var id = "hbq" + k + "-" + i, btn = document.createElement("button");
        btn.type = "button"; btn.innerHTML = dt.innerHTML; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", id);
        dt.innerHTML = ""; dt.appendChild(btn);
        var inner = document.createElement("div"), p = document.createElement("p");
        while (dd.firstChild) p.appendChild(dd.firstChild);
        inner.appendChild(p); dd.appendChild(inner); dd.id = id;
        btn.addEventListener("click", function () {
          var on = btn.getAttribute("aria-expanded") !== "true";
          btn.setAttribute("aria-expanded", on ? "true" : "false"); dd.classList.toggle("on", on);
        });
      });
    });

    /* ⑤ 마케팅 강의 세 파트 탭 — 강의 목록에서 제목을 그대로 읽어 온다 */
    var what = document.querySelector("#c-mkt .mkt-what"), list = document.querySelector("#c-mkt .crs-list ul");
    if (what && list) {
      var parts = [], curP = null;
      $$("li", list).forEach(function (li) {
        if (li.classList.contains("g")) { curP = { g: li.textContent.trim(), t: [] }; parts.push(curP); }
        else if (curP) { var b = li.querySelector("b"); if (b) curP.t.push(b.firstChild ? b.firstChild.textContent.trim() : b.textContent.trim()); }
      });
      var buys = {}; $$("#c-mkt .mkt-sub a").forEach(function (a) { var sp = a.querySelector("span"), pb = a.querySelector("b"); if (sp && pb) buys[sp.textContent.split(" · ")[0].trim()] = { h: a.getAttribute("href"), p: pb.textContent.trim() }; });
      var tabs = $$("li", what).map(function (li) {
        var name = li.querySelector("b").textContent.trim(), key = name.replace(/\s*\d+편$/, "");
        var part = parts.filter(function (x) { return x.g.indexOf(key) === 0; })[0];
        return { name: name, key: key, one: li.querySelector("span").textContent.trim(), t: part ? part.t : [], buy: buys[key] };
      }).filter(function (x) { return x.t.length; });
      if (tabs.length === 3) {
        var box = document.createElement("div"); box.className = "hb-tabs rv";
        var h = '<div class="hb-tl" role="tablist" aria-label="파트별로 보기">';
        tabs.forEach(function (x, i) { h += '<button type="button" role="tab" id="hbt' + i + '" aria-controls="hbp' + i + '" aria-selected="' + (i ? "false" : "true") + '" tabindex="' + (i ? -1 : 0) + '">' + x.name + "</button>"; });
        h += '<i class="ul" aria-hidden="true"></i></div>';
        tabs.forEach(function (x, i) {
          var 보일 = x.t.slice(0, 5);
          h += '<div class="hb-tp" role="tabpanel" id="hbp' + i + '" aria-labelledby="hbt' + i + '"' + (i ? " hidden" : "") + '><p class="one">' + x.one + "</p><ol>" +
            보일.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ol>" +
            (x.t.length > 5 ? '<p class="more">외 ' + (x.t.length - 5) + "편 · 전체 목록은 오른쪽 「강의 43편 자세히 보기」</p>" : "") +
            (x.buy ? '<p class="buy"><span>이 파트만 <b>' + x.buy.p + '</b></span><a href="' + x.buy.h + '">이 파트만 구매하기 →</a></p>' : "") + "</div>";
        });
        box.innerHTML = h; what.parentNode.replaceChild(box, what);
        var tl = box.querySelector(".hb-tl"), ul = tl.querySelector(".ul"), bs = $$("button", tl), ps = $$(".hb-tp", box);
        var place = function (b) { ul.style.width = b.offsetWidth + "px"; ul.style.transform = "translateX(" + b.offsetLeft + "px)"; };
        var pick = function (i, focus) {
          bs.forEach(function (b, j) { b.setAttribute("aria-selected", j === i ? "true" : "false"); b.tabIndex = j === i ? 0 : -1; });
          ps.forEach(function (p, j) { p.hidden = j !== i; p.classList.toggle("in", j === i); });
          place(bs[i]); if (focus) bs[i].focus();
        };
        bs.forEach(function (b, i) {
          b.addEventListener("click", function () { pick(i); });
          b.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") pick((i + 1) % bs.length, 1); if (e.key === "ArrowLeft") pick((i + bs.length - 1) % bs.length, 1); });
        });
        requestAnimationFrame(function () { place(bs[0]); });
        addEventListener("resize", function () { place(bs.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0]); });
        if (document.fonts) document.fonts.ready.then(function () { place(bs.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0]); });
      }
    }

    /* ⑥ 재등록 계산기 — 4T 트레이너 시스템 칸 */
    var sys = document.querySelector("#c-4t-sec .mkt-what");
    if (sys && !document.querySelector(".hb-calc")) {
      var c = document.createElement("div"); c.className = "hb-calc rv";
      c.innerHTML = '<p class="t">내 회원으로 한 번 넣어 보세요</p>' +
        '<label><span>지금 PT 회원 수 <b><output id="hbN">20</output>명</b></span><input type="range" id="hbNr" min="1" max="60" value="20" aria-label="지금 PT 회원 수"></label>' +
        '<label><span>재등록률 <b><output id="hbR">50</output>%</b></span><input type="range" id="hbRr" min="0" max="100" step="5" value="50" aria-label="재등록률"></label>' +
        '<p class="out">재등록하지 않고 떠나는 회원<b><span id="hbOut">10</span><em>명</em></b></p>' +
        '<p class="f" id="hbF"></p>' +
        '<p class="s">재등록 순서는 <a href="/vod/rereg/">세일즈 5편</a>의 첫 강의입니다</p>';
      sys.parentNode.insertBefore(c, sys.nextSibling);
      var nr = c.querySelector("#hbNr"), rr = c.querySelector("#hbRr");
      var calc = function () {
        var n = +nr.value, r = +rr.value;
        c.querySelector("#hbN").textContent = n; c.querySelector("#hbR").textContent = r;
        c.querySelector("#hbOut").textContent = Math.round(n * (1 - r / 100));
        c.querySelector("#hbF").textContent = n + "명 × (1 − " + (r / 100) + ") = " + Math.round(n * (1 - r / 100)) + "명";
      };
      nr.addEventListener("input", calc); rr.addEventListener("input", calc); calc();
    }

    /* 2차 — 무료 자료: 휴대폰 공유 창(카카오톡 바로 고르기), 안 되는 곳은 주소 복사 */
    if (/^\/free\/[a-z0-9-]+\/?$/.test(location.pathname)) {
      var h1 = document.querySelector("main h1, h1");
      if (h1 && !document.querySelector(".hb-share")) {
        var sb = document.createElement("button"); sb.type = "button"; sb.className = "hb-share";
        sb.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 10V2M5 5l3-3 3 3M3 9v4h10V9"/></svg><span>동료 선생님께 보내기</span>';
        var lede = h1.nextElementSibling && /^P$/.test(h1.nextElementSibling.tagName) ? h1.nextElementSibling : h1;
        lede.parentNode.insertBefore(sb, lede.nextSibling);
        sb.addEventListener("click", function () {
          var d = { title: document.title.replace(/\s*—\s*허봇스$/, ""), url: location.origin + location.pathname };
          if (navigator.share) { navigator.share(d).catch(function () {}); return; }
          var sp = sb.querySelector("span"), done = function () { sp.textContent = "주소를 복사했습니다"; setTimeout(function () { sp.textContent = "동료 선생님께 보내기"; }, 1800); };
          if (navigator.clipboard) navigator.clipboard.writeText(d.url).then(done, function () {});
        });
      }
    }

  });
})();
