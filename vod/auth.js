/* 허봇스 계정 — 강의실·결제 페이지가 같이 쓴다.
   수업일지(app.heobotss.com)와 같은 Supabase 계정이다. 주소가 달라 로그인은 따로 한 번 한다. */
(function () {
  "use strict";
  var SB_URL = "https://kpubgeejyiupdvbbdxwt.supabase.co";
  var SB_KEY = "sb_publishable_09UkwFHF2-tqRQexECgFUw_eyrPlCvD";
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, storageKey: "hb-auth" } });
  /* 11-13 로그아웃은 이 기기만, 그리고 반드시 된다 — 서버에서 이미 끊긴 로그인(다른 기기에서 로그아웃 등)은 서버가 403 을 돌려줘
     기본 signOut 이 이 기기의 로그인 정보를 안 지웠다(단추를 눌러도 그대로). 서버 답과 상관없이 이 기기 것을 지운다 */
  var _signOut = sb.auth.signOut.bind(sb.auth);
  sb.auth.signOut = async function (o) {
    try { await _signOut(Object.assign({ scope: "local" }, o || {})); } catch (e) {}
    try { localStorage.removeItem("hb-auth"); } catch (e) {}
    /* 12-11 이름·플레이스 주소·전화가 든 초안·가입 정보도 같이 지운다 (같은 기기 다음 사람에게 안 보이게) */
    try { ["hb-draft-report", "hb-draft-center", "hb-draft-story", "hb-pay-wait"].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
    try { ["hb-join", "hb-sub-ad", "hb-next"].forEach(function (k) { sessionStorage.removeItem(k); }); } catch (e) {}
    return { error: null };
  };

  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var KR = {
    "Invalid login credentials": "이메일 또는 비밀번호가 맞지 않습니다",
    "User already registered": "이미 가입된 이메일입니다. 로그인해 주세요",
    "Password should be at least 6 characters.": "비밀번호는 6자 이상이어야 합니다",
    "Email rate limit exceeded": "메일을 너무 자주 요청했습니다. 잠시 뒤 다시 시도해 주세요"
  };
  function kr(e) { var m = (e && (e.message || e)) || ""; return KR[m] || m; }

  /* 로그인 · 가입 · 비밀번호 찾기 상자를 target 안에 그린다. 끝나면 onDone(session) */
  function mountAuth(target, onDone, opts) {
    opts = opts || {};
    var mode = "login";
    var box = el(
      '<section class="card auth">' +
      '<h2 id="aT">로그인</h2>' +
      '<p class="note" id="aS" style="margin:-4px 0 10px">' + esc(opts.lead || "구매한 강의는 이 계정에서 봅니다. 수업일지를 쓰신다면 같은 계정으로 로그인하세요.") + '</p>' +
      '<button type="button" id="aKk" style="display:flex;align-items:center;justify-content:center;gap:8px;' +
      'width:100%;margin:0 0 6px;border:0;border-radius:12px;padding:15px 18px;background:#FEE500;color:#191600;' +
      'font-weight:700;font-size:1.0625rem;cursor:pointer;font-family:inherit">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="#191600" aria-hidden="true">' +
      '<path d="M12 3C6.9 3 2.8 6.3 2.8 10.4c0 2.6 1.7 4.9 4.3 6.2l-1.1 4 4.6-2.5c.5.1 1 .1 1.4.1 5.1 0 9.2-3.3 9.2-7.8S17.1 3 12 3z"/>' +
      '</svg>카카오로 계속하기</button>' +
      '<p class="note" style="margin:0 0 16px;font-size:.8125rem">처음이셔도 카카오로 바로 시작됩니다. 아래는 이메일로 하는 방법입니다.<br>' +
      '카카오로 시작하시면 <a href="/policy/terms.html">이용약관</a>과 <a href="/policy/privacy.html">개인정보 처리방침</a>에 동의하신 것으로&nbsp;봅니다.</p>' +
      '<div id="aName" hidden><label for="aNm">이름</label><input type="text" id="aNm" autocomplete="name" placeholder="실명"></div>' +
      '<label for="aEm">이메일</label><input type="email" id="aEm" autocomplete="email" placeholder="you@example.com">' +
      '<div id="aPwWrap"><label for="aPw">비밀번호</label><input type="password" id="aPw" autocomplete="current-password" placeholder="6자 이상"></div>' +
      '<p class="note" id="aAg" hidden style="margin:8px 0 0;font-size:.8125rem">가입하시면 <a href="/policy/terms.html" target="_blank" rel="noopener">이용약관</a>과 <a href="/policy/privacy.html" target="_blank" rel="noopener">개인정보 처리방침</a>에 동의하신 것으로&nbsp;봅니다 · 만 14세 이상만 가입할 수 있습니다</p>' +   /* 11-16 이메일 가입에 동의 안내가 없던 것 */
      '<p class="msg" id="aMsg"></p>' +
      '<button class="btn" id="aGo" type="button">로그인</button>' +
      '<p class="note" style="margin-top:14px;display:flex;gap:14px;flex-wrap:wrap">' +
      '<a href="#" id="aSw">처음이신가요? 가입하기</a><a href="#" id="aFg">비밀번호를 잊었어요</a></p>' +
      '</section>');
    target.innerHTML = ""; target.appendChild(box);
    var $ = function (id) { return box.querySelector("#" + id); };
    function set(m) {
      mode = m;
      $("aName").hidden = m !== "signup";
      $("aAg").hidden = m !== "signup";
      $("aPwWrap").hidden = m === "forgot";
      $("aT").textContent = m === "signup" ? "가입하기" : m === "forgot" ? "비밀번호 찾기" : "로그인";
      $("aGo").textContent = m === "signup" ? "가입하고 시작하기" : m === "forgot" ? "재설정 메일 받기" : "로그인";
      $("aSw").textContent = m === "login" ? "처음이신가요? 가입하기" : "이미 계정이 있어요 — 로그인";
      $("aPw").setAttribute("autocomplete", m === "signup" ? "new-password" : "current-password");
      $("aMsg").textContent = "";
    }
    $("aKk").onclick = async function () {
      $("aKk").disabled = true;
      /* 12-10 전수 점검 — 카카오 로그인 뒤 결제 화면 대신 홈으로 돌아온 기록(12-01)이 있다. 홈이 이 값을 보고 결제 화면으로 되돌린다 */
      try { if (/^\/pay\//.test(location.pathname)) sessionStorage.setItem("hb-return", location.pathname + location.search); } catch (e) {}
      var r = await sb.auth.signInWithOAuth({ provider: "kakao", options: { redirectTo: location.href } });
      if (r.error) { $("aKk").disabled = false; $("aMsg").textContent = "카카오 로그인을 열지 못했습니다. 이메일로 해 주세요."; }
    };
    $("aSw").onclick = function (e) { e.preventDefault(); set(mode === "login" ? "signup" : "login"); };
    $("aFg").onclick = function (e) { e.preventDefault(); set("forgot"); };
    $("aPw").addEventListener("keydown", function (e) { if (e.key === "Enter") $("aGo").click(); });
    $("aGo").onclick = async function () {
      var email = $("aEm").value.trim(), pw = $("aPw").value, name = $("aNm").value.trim();
      $("aMsg").textContent = "";
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $("aMsg").textContent = "이메일을 확인해 주세요"; return; }
      $("aGo").disabled = true;
      try {
        if (mode === "forgot") {
          var r0 = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/vod/" });
          if (r0.error) throw r0.error;
          $("aMsg").style.color = "var(--sage)"; $("aMsg").textContent = "재설정 메일을 보냈습니다. 메일의 링크를 눌러 새 비밀번호를 정하세요.";
        } else if (mode === "signup") {
          if (name.length < 2) throw new Error("이름을 적어 주세요");
          if (pw.length < 6) throw new Error("비밀번호는 6자 이상이어야 합니다");
          var r1 = await sb.auth.signUp({ email: email, password: pw, options: { data: { name: name } } });
          if (r1.error) throw r1.error;
          if (!r1.data.session) { var r2 = await sb.auth.signInWithPassword({ email: email, password: pw }); if (r2.error) throw r2.error; }
          onDone && onDone((await sb.auth.getSession()).data.session);
        } else {
          var r3 = await sb.auth.signInWithPassword({ email: email, password: pw });
          if (r3.error) throw r3.error;
          onDone && onDone(r3.data.session);
        }
      } catch (e) { $("aMsg").style.color = ""; $("aMsg").textContent = kr(e); }
      $("aGo").disabled = false;
    };
    set(opts.mode || "login");
  }

  /* 로그인·가입이 끝나면 연락처 창고에 한 줄이 있는지 보고, 없으면 만든다.
     가입 화면을 거치지 않고 강의실·결제 화면에서 바로 시작한 분도 명단에 남게 하기 위한 것. */
  /* 12-17 광고 번호 — 광고 도착 화면(/courses/marketing/)이 이 상자로 가입을 받는데 어느 링크로 왔는지가 안 남던 것.
     ① 새 연락처 줄에 방문자·링크 값을 같이 적는다 ② 방금 만든 계정이면 join 기록을 한 번 남긴다(개인정보 없음).
     가입 직후 화면이 새로고침되면 연락처 저장이 끊길 수 있어, 새 계정은 다시 열린 화면(INITIAL_SESSION)에서도 한 번 더 본다 */
  function 링크값() { try { return window.HBT ? window.HBT.pack() : null; } catch (e) { return null; } }
  function 준비되면(할일) {                       /* t.js 는 defer 라 이 파일보다 늦게 온다 — 3초까지만 기다린다. t.js 없는 화면은 그대로 진행 */
    var 번 = 0; (function 보기() { if (window.HBT || ++번 > 30) return 할일(); setTimeout(보기, 100); })();
  }
  function 가입기록(u, 길) {
    if (/^\/join\//.test(location.pathname)) return;   /* 가입 화면은 스스로 join 을 남긴다 — 두 번 세지 않는다 */
    try {
      if (!window.HBT || localStorage.getItem("hb-joined") === u.id) return;
      localStorage.setItem("hb-joined", u.id);
      window.HBT.event("join", "join:" + 길);
    } catch (e) {}
  }
  var 처리중 = false;
  sb.auth.onAuthStateChange(function (ev, s) {
    if (!s || !s.user || !s.user.email) return;
    var 새계정 = Math.abs(Date.now() - new Date(s.user.created_at).getTime()) < 6e5;
    if (ev !== "SIGNED_IN" && !(ev === "INITIAL_SESSION" && 새계정)) return;
    if (처리중) return; 처리중 = true;
    var 메일 = s.user.email.toLowerCase();
    var 길 = (s.user.app_metadata && s.user.app_metadata.provider) || "email";
    if (새계정 && window.HBT) 가입기록(s.user, 길);        /* 새로고침 전에 먼저 나가게 바로 보낸다 */
    setTimeout(function () { 준비되면(async function () {
      try {
        if (새계정) 가입기록(s.user, 길);
        var r = await sb.from("contacts").select("email").eq("email", 메일).maybeSingle();
        if (r.data || r.error) return;            /* 이미 있으면 손대지 않는다 */
        var 줄 = { email: 메일, first_via: 길, join_via: 길 }, p = 링크값();
        if (p) { 줄.visitor = p.visitor || null;
          if (p.utm) { 줄.utm_source = p.utm.source; 줄.utm_medium = p.utm.medium; 줄.utm_campaign = p.utm.campaign; 줄.utm_content = p.utm.content; } }
        await sb.from("contacts").insert(줄);
      } catch (e) {} finally { 처리중 = false; }
    }); }, 0);
  });

  /* 메일의 재설정 링크로 들어오면 새 비밀번호를 받는다 */
  sb.auth.onAuthStateChange(function (ev) {
    if (ev !== "PASSWORD_RECOVERY") return;
    setTimeout(async function () {
      var pw = prompt("새 비밀번호를 입력하세요 (6자 이상)");
      if (!pw) return;
      var r = await sb.auth.updateUser({ password: pw });
      alert(r.error ? "변경하지 못했습니다: " + kr(r.error) : "비밀번호를 바꿨습니다.");
      history.replaceState(null, "", location.pathname);
    }, 300);
  });

  window.HB = { sb: sb, SB_URL: SB_URL, SB_KEY: SB_KEY, mountAuth: mountAuth, esc: esc, kr: kr,
    session: async function () { return (await sb.auth.getSession()).data.session; } };
})();
