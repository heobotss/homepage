/* 내 프로그램 화면 (2026-11-03)
   접근은 서버 함수 tool_tiers 하나만 믿는다(12-25 멤버십·센터를 따로 돌려준다). 화면을 속여도 서버 정책이 막는다. */
(function () {
  "use strict";
  var HB = window.HB, sb = HB.sb, esc = HB.esc;
  var 앱 = document.getElementById("app");
  var 층 = { member: false, center: false }, 나 = null;

  var 도구 = [
    // 11-16 공개 화면(/plan/·/tools/)과 같은 칸 수로 — 무료 4 · 멤버십 4 · 센터 9 (11-20 키워드 상권 진단 더함). 무료 셋은 각자 화면으로 간다
    { id: "centercheck", 이름: "센터 진단표", 말: "플레이스 리뷰로 우리 센터 위치를 카드로 받습니다", 층: "free", 주소: "/center/check/" },
    { id: "report", 이름: "내 이름 리포트", 말: "회원이 남긴 말로 센터 안 내 위치를 재는 무료 리포트", 층: "free", 주소: "/report/" },
    { id: "journal", 이름: "마케팅용 수업일지", 말: "종이에 쓰고 끝나고 사진 한 장 — 매주 글감이 됩니다", 층: "free", 주소: "https://app.heobotss.com/" },
    { id: "blog", 이름: "내 블로그 진단서", 말: "왜 검색에 안 걸리는지 소견서 한 장", 층: "free", 그림: 진단화면 },
    { id: "rank", 이름: "내 블로그 순위판", 말: "내 키워드 순위를 매주 재서 올랐는지 내렸는지 봅니다", 층: "member", 그림: 순위화면 },
    { id: "tier", 이름: "블로그 체급 판정", 말: "이 키워드에 지금 도전해도 되는지 먼저 봅니다", 층: "member", 그림: 체급화면 },
    { id: "review", 이름: "블로그 검수기", 말: "올린 글에서 고칠 곳을 한 줄씩 받습니다", 층: "member", 그림: 검수화면 },
    { id: "level", 이름: "블로그 레벨 · 자리 지키기", 말: "검색량 몇짜리 키워드에서 5위에 들어 봤는지, 지킨 자리를 봅니다", 층: "member", 그림: 순위화면 },
    { id: "center", 이름: "센터 등록", 말: "플레이스 번호와 키워드를 한 번만 넣습니다", 층: "center", 설정: true, 그림: 등록화면 },
    { id: "rediag", 이름: "센터 플레이스 월별 진단", 말: "지난달과 무엇이 달라졌는지 카드로 봅니다", 층: "center", 그림: 재진단화면 },
    { id: "place", 이름: "센터 플레이스 추적기", 말: "검색 키워드 순위와 경쟁 센터 변화를 매주 봅니다", 층: "center", 그림: 추적화면 },
    { id: "vanish", 이름: "리뷰 사라짐 감시", 말: "우리·경쟁 센터 리뷰가 줄면 빠진 리뷰를 찾아봅니다", 층: "center", 그림: 사라짐화면 },   /* 12-03 */
    { id: "rereg", 이름: "재등록 · VIP 추적", 말: "파일 두 개로 재등록률과 지금 연락할 회원이 나옵니다", 층: "center", 주소: "rereg/" },
    { id: "board", 이름: "회원 리포트 · 팀 현황판", 말: "선생님별 재등록·회원 현황을 한 장으로 나눠 봅니다", 층: "center", 주소: "rereg/" },
    { id: "inflow", 이름: "유입경로 추적기", 말: "문의가 어느 채널에서 왔는지 쌓고 분기로 봅니다", 층: "center", 그림: 유입화면 },
    { id: "keyword", 이름: "플레이스 상위 센터 리뷰·블로그 비교", 말: "검색 1~10위가 리뷰·블로그를 한 달에 얼마나 받는지, 우리와의 차이를 봅니다", 층: "center", 그림: 상권화면 },
    { id: "market", 이름: "동네 시세표", 말: "PT 회당·헬스 월당 시세와 영업시간, 개업·폐업 수", 층: "center", 그림: 시세화면 },
    { id: "ai", 이름: "AI 등장률", 말: "AI 답에 우리 센터가 나오는 비율을 분기마다 잽니다", 층: "center", 그림: AI화면 },
    { id: "levels", 이름: "센터 블로그 레벨표", 말: "선생님들 블로그 레벨과 글이 멈춘 사람을 한 표로", 층: "center", 그림: 레벨화면 }
  ];

  function 쓸수있나(d) {
    if (d.층 === "free") return !!나;
    return !!층[d.층];
  }
  function 그리기(h) { 앱.innerHTML = h; window.scrollTo(0, 0); }
  function 머리(이름, 말) {
    return '<a class="back" href="#">← 내 프로그램</a><h1>' + esc(이름) + '</h1><p class="lead">' + esc(말) + "</p>";
  }
  function 쓰는법(n, 이름) {   /* 12-26 쓰는 법 영상 단추 — 창은 /n/pv.js */
    return '<p class="pv-gap"><button type="button" class="pv-b" data-pv="' + n + '" data-pv-name="' + esc(이름) + '"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8 6l6 4-6 4z" fill-rule="evenodd"/></svg>쓰는 법 영상 보기</button></p>';
  }
  function 값(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }

  function 목록() {
    var h = '<h1>내 프로그램</h1><p class="lead">설치 없이 여기서 바로 씁니다.</p>';
    [["free", "무료"], ["member", "멤버십"], ["center", "센터 멤버십"]].forEach(function (t) {
      h += '<p class="tier">' + t[1] + '</p><div class="grid">';
      도구.filter(function (d) { return d.층 === t[0] && !d.설정; }).forEach(function (d) {
        var 됨 = 쓸수있나(d);
        var 곳 = !됨 ? "/plan/" : (d.주소 || "#" + d.id);
        h += '<a class="tool' + (됨 ? "" : " off") + '" href="' + 곳 + '"><b>' + esc(d.이름) + "</b><span>" +
          esc(됨 ? d.말 : (t[0] === "center" ? "센터 멤버십에서 씁니다" : "멤버십에서 씁니다")) + "</span></a>";
      });
      h += "</div>";
      // 센터 등록은 프로그램이 아니라 처음 한 번 하는 설정 — 칸 수(9개)에 넣지 않고 한 줄로
      if (t[0] === "center" && 층.center) h += '<p class="note">처음이면 <a href="#center">센터 등록</a>부터 한 번 하세요 — 플레이스 번호와 키워드만 넣으면 됩니다.</p>';
    });
    그리기(h);
  }

  /* 대기 줄 공통: 넣고 → 결과가 나올 때까지 본다 */
  function 일넣기(tool, input, 결과칸, 그림) {
    var 칸 = document.getElementById(결과칸);
    칸.innerHTML = '<p class="msg ok">순서를 기다리는 중입니다. 보통 몇 분 안에 나옵니다. 이 화면을 닫으셔도 결과는 남습니다.</p>';
    return sb.from("tool_jobs").insert({ tool: tool, input: input }).select("id").single().then(function (r) {
      if (r.error) throw r.error;
      기다리기(r.data.id, 칸, 그림);
    }).catch(function (e) {
      칸.innerHTML = '<p class="msg">' + esc(HB.kr(e) || e.message || "넣지 못했습니다. 잠시 뒤 다시 해 주세요.") + "</p>";
    });
  }
  function 기다리기(id, 칸, 그림) {
    var n = 0;
    (function 묻기() {
      sb.from("tool_jobs").select("status,result,error").eq("id", id).single().then(function (r) {
        if (!document.body.contains(칸)) return;
        var d = r.data;
        if (d && d.status === "done") { 칸.innerHTML = 그림(d.result); return; }
        if (d && d.status === "failed") { 칸.innerHTML = '<p class="msg">' + esc(d.error || "처리하지 못했습니다.") + "</p>"; return; }
        if (++n < 120) setTimeout(묻기, 10000);
        else 칸.innerHTML = '<p class="msg ok">시간이 더 걸리고 있습니다. 나중에 이 화면을 다시 열면 지난 결과가 보입니다.</p>';
      });
    })();
  }
  function 지난결과(tool, 칸id, 그림) {
    sb.from("tool_jobs").select("status,result,created_at").eq("tool", tool).eq("status", "done")
      .order("created_at", { ascending: false }).limit(1).then(function (r) {
        var 칸 = document.getElementById(칸id);
        if (칸 && r.data && r.data[0] && !칸.innerHTML) {
          칸.innerHTML = '<p class="note">지난 결과 ' + esc(r.data[0].created_at.slice(0, 10)) + "</p>" + 그림(r.data[0].result);
        }
      });
  }
  function 폼(id, 칸들, 글자) {
    return '<form id="' + id + '" class="card">' + 칸들.map(function (c) {
      return "<label for=\"" + c[0] + "\">" + esc(c[1]) + "</label>" + (c[3] ? '<small class="why">' + esc(c[3]) + "</small>" : "") +
        (c[4] === "area" ? '<textarea id="' + c[0] + '" rows="3" placeholder="' + esc(c[2] || "") + '"></textarea>'
          : '<input id="' + c[0] + '" placeholder="' + esc(c[2] || "") + '" autocomplete="off">');
    }).join("") + '<button class="go">' + esc(글자) + "</button></form>";
  }

  function 진단화면() {
    그리기(머리("내 블로그 진단서", "아이디를 넣으면 지금 고칠 순서가 나옵니다.") +
      폼("f", [["blog", "블로그 주소나 아이디", "blog.naver.com/아이디"], ["kw", "노리는 키워드 (선택)", "원주 PT"]], "진단받기") + '<div id="r"></div>');
    function 그림(d) {
      return '<div class="card"><h2>' + esc(d.블로그) + "</h2><p>방문 " + (d.방문 || 0).toLocaleString() + " · 이웃 " + (d.이웃 || 0).toLocaleString() + " · 최근 30일 글 " + d.글30일 + "건</p>" +
        (d.소견.length ? d.소견.map(function (x) { return '<p><span class="dot ' + esc(x.색) + '"></span>' + esc(x.말) + "</p>"; }).join("") : "<p>지금 걸리는 곳이 없습니다.</p>") +
        '<p class="note">우리 기준입니다. 네이버 공식 지표가 아닙니다.</p></div>';
    }
    document.getElementById("f").onsubmit = function (e) { e.preventDefault(); 일넣기("blogdiag", { blog: 값("blog"), keyword: 값("kw") }, "r", 그림); };
    지난결과("blogdiag", "r", 그림);
  }

  function 체급화면() {
    그리기(머리("블로그 체급 판정", "상위 글 체급과 내 블로그를 맞대 바로 답합니다.") +
      폼("f", [["blog", "내 블로그 주소나 아이디", "blog.naver.com/아이디"], ["kw", "도전할 키워드", "원주 PT"]], "판정받기") + '<div id="r"></div>');
    function 그림(d) {
      var 색 = d.답 === "도전 가능" ? "도전" : (d.답 === "아직" ? "아직" : "빠듯");
      return '<div class="card"><p class="note">「' + esc(d.키워드 || "") + '」</p><p class="answer ' + 색 + '">' + esc(d.답) + "</p><p>" + esc(d.이유) + "</p>" +
        (d.표준글자수 ? "<p>이 판의 표준은 " + d.표준글자수.toLocaleString() + "자 · 사진 " + (d.표준사진 || 0) + "장입니다.</p>" : "") +
        (d.표 && d.표.length ? '<div class="scroll"><table><tr><th>순위</th><th>내 체급 이하</th><th>글자</th><th>사진</th></tr>' + d.표.map(function (x) {
          return "<tr><td>" + x.순위 + "위</td><td>" + (x.내체급이하 ? "예" : "-") + "</td><td>" + (x.글자수 == null ? "-" : x.글자수.toLocaleString()) + "</td><td>" + (x.사진 == null ? "-" : x.사진) + "</td></tr>";
        }).join("") + "</table></div>" : "") + '<p class="note">' + esc(d.기준 || "") + "</p></div>";
    }
    document.getElementById("f").onsubmit = function (e) { e.preventDefault(); 일넣기("tier", { blog: 값("blog"), keyword: 값("kw") }, "r", 그림); };
    지난결과("tier", "r", 그림);
  }

  function 검수화면() {
    그리기(머리("블로그 검수기", "글 주소를 넣으면 고칠 곳을 한 줄씩 돌려줍니다.") +
      폼("f", [["url", "글 주소", "https://blog.naver.com/아이디/글번호"], ["kw", "메인 키워드", "원주 PT"]], "검수받기") + '<div id="r"></div>');
    function 그림(d) {
      return '<div class="card"><h2>' + esc(d.글제목 || "") + "</h2>" +
        (d.통과 ? '<p class="msg ok">기계로 보는 항목은 고칠 곳이 없습니다.</p>' : "<p>고칠 곳 " + d.고칠곳.length + '개</p><ul class="fix">' + d.고칠곳.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>") +
        (d.사람확인 ? '<p class="note">문장 품질 같은 ' + d.사람확인 + "개 항목은 기계로 판단하지 않았습니다.</p>" : "") + "</div>";
    }
    document.getElementById("f").onsubmit = function (e) { e.preventDefault(); 일넣기("review", { url: 값("url"), keyword: 값("kw") }, "r", 그림); };
    지난결과("review", "r", 그림);
  }

  function 순위화면() {
    그리기(머리("내 블로그 순위판", "키워드 순위를 매주 재서 올랐는지 내렸는지 보여 줍니다. 레벨과 지킨 자리도 여기에 나옵니다.") + 쓰는법("24", "순위판에 키워드 등록하는 법") + '<div id="r"></div>' +
      폼("f", [["name", "이름", "리뷰·블로그에 쓰는 이름"], ["blog", "블로그 주소나 아이디", "blog.naver.com/아이디"], ["kws", "추적할 키워드", "원주 PT, 원주 헬스장", "쉼표로 나눠 10개까지", "area"]], "등록하기"));
    function 그림(d) {
      return '<div class="card"><p><a href="' + esc(d.주소) + '" target="_blank" rel="noopener">내 순위판 열기</a></p><p class="note">주소는 나만 아는 긴 주소입니다. 매주 월요일에 갱신됩니다.</p></div>';
    }
    document.getElementById("f").onsubmit = function (e) {
      e.preventDefault();
      var n = 키워드수(값("kws"));   /* 12-25 — 10개가 넘으면 서버가 말없이 앞의 10개만 잡던 것을 먼저 알린다 */
      if (n > 10) { document.getElementById("r").innerHTML = '<p class="msg">키워드가 ' + n + "개입니다. 10개까지 잴 수 있어요. 10개로 줄여서 다시 눌러 주세요.</p>"; return; }
      일넣기("rank_register", { name: 값("name"), blog: 값("blog"), keywords: 값("kws") }, "r", 그림);
    };
    지난결과("rank_register", "r", 그림);
  }

  function 키워드수(v) { return String(v || "").split(/[,\n]/).map(function (x) { return x.trim(); }).filter(Boolean).length; }

  function 내센터() { return sb.from("center_profiles").select("*").maybeSingle(); }

  function 등록화면() {
    그리기(머리("센터 등록", "한 번만 넣으면 추적기와 월별 진단이 이 정보로 돕니다.") + 쓰는법("07", "센터 등록하는 법") +
      폼("f", [["pid", "플레이스 주소나 번호", "https://map.naver.com/... 또는 숫자", "이름으로 받지 않습니다. 같은 이름 지점이 겹치기 때문입니다. 센터 진단표를 받으셨다면 그때 넣은 짧은 주소(naver.me)도 됩니다."],
        ["pname", "센터 이름", "화면과 메일에 쓰는 이름"], ["region", "지역", "원주 또는 서울 강남구", "시·군·구까지"],
        ["kws", "검색 키워드", "원주 PT, 원주 헬스장, 원주 필라테스", "손님이 검색하는 말 · 쉼표로 나눠 10개까지", "area"],
        ["comps", "경쟁 센터 플레이스 번호 (선택)", "1234567, 7654321", "번호나 네이버 지도 주소 · 10곳까지 · 앞의 3곳은 리뷰 사라짐 감시도 함께 봅니다", "area"],
        ["trs", "선생님 블로그 (선택)", "김선생 kimpt01\n이선생 leept02", "한 줄에 이름과 블로그 아이디", "area"]], "저장하기") + '<div id="r"></div>');
    내센터().then(function (r) {
      var c = r.data;
      if (!c) {   /* 11-27 처음 등록 — 센터 진단표를 받은 적이 있으면 그 센터 번호를 미리 넣어 둔다 */
        진단번호("").then(function (x) {
          var p = document.getElementById("pid");
          if (x && p && !p.value) { p.value = x.pid; document.getElementById("r").innerHTML = '<p class="msg ok">센터 진단표를 받으신 센터 번호를 넣어 두었습니다. 다른 센터면 바꿔 주세요.</p>'; }
        });
        return;
      }
      document.getElementById("pid").value = c.place_id; document.getElementById("pname").value = c.place_name;
      document.getElementById("region").value = c.region; document.getElementById("kws").value = (c.keywords || []).join(", ");
      document.getElementById("comps").value = (c.competitors || []).join(", ");
      document.getElementById("trs").value = (c.trainers || []).map(function (t) { return t.name + " " + t.blog; }).join("\n");
    });
    /* 11-27 짧은 주소(naver.me)에는 번호가 없다 — 센터 진단표 신청 기록에서 같은 주소의 번호를 찾아 쓴다(없으면 안내) */
    function 진단번호(주소) {
      return sb.from("report_requests").select("pid,place_url").eq("kind", "center").not("pid", "is", null)
        .order("created_at", { ascending: false }).limit(20).then(function (r) {
          var L = (r && r.data) || [];
          if (!주소) return L[0] || null;
          var 고름 = function (u) { return String(u || "").trim().replace(/^https?:\/\//i, "").replace(/[\/?#].*$/, function (x) { return x.split("?")[0].replace(/\/$/, ""); }).toLowerCase(); };
          return L.filter(function (x) { return 고름(x.place_url) === 고름(주소); })[0] || null;
        }, function () { return null; });
    }
    document.getElementById("f").onsubmit = function (e) {
      e.preventDefault();
      var 칸 = document.getElementById("r");
      /* 12-25 — 경쟁 센터 칸의 짧은 주소(naver.me)는 번호가 없어 말없이 빠지던 것을 안내한다 */
      if (/naver\.me\//i.test(값("comps"))) {
        칸.innerHTML = '<p class="msg">경쟁 센터 칸의 짧은 주소(naver.me)에는 플레이스 번호가 들어 있지 않아 읽지 못합니다. 그 주소를 인터넷 주소창에 붙여 열고, 열린 화면의 주소(…/place/숫자)나 그 숫자를 넣어 주세요.</p>';
        return;
      }
      if (키워드수(값("kws")) > 10) { 칸.innerHTML = '<p class="msg">검색 키워드가 ' + 키워드수(값("kws")) + "개입니다. 10개까지 잴 수 있어요. 10개로 줄여 주세요.</p>"; return; }
      if (/naver\.me\//i.test(값("pid"))) {
        진단번호(값("pid")).then(function (x) {
          if (x) { document.getElementById("pid").value = x.pid; 저장(); }
          else 칸.innerHTML = '<p class="msg">짧은 주소(naver.me)에는 플레이스 번호가 들어 있지 않습니다. 그 주소를 인터넷 주소창에 붙여 열고, 열린 화면의 주소(…/place/숫자)를 복사해 넣어 주세요.</p>';
        });
        return;
      }
      저장();
    };
    function 저장() {
      var 칸 = document.getElementById("r");
      var 나눔 = function (v) { return v.split(/[,\n]/).map(function (x) { return x.trim(); }).filter(Boolean); };
      var 원 = 값("pid"); try { 원 = decodeURIComponent(원); } catch (e2) {}
      var m = 원.match(/\/place\/(\d{4,15})/) || 원.replace(/[?#].*$/, "").match(/(\d{4,15})(?!.*\d{4,15})/);   /* 11-28 주소 뒤 timestamp 를 번호로 잡지 않게 */
      var 번호들 = function (v) {   /* 경쟁 센터: 번호든 지도 주소든 받는다 */
        var out = [];
        v = v.replace(/https?:\/\/\S+/g, function (u) { var d = u; try { d = decodeURIComponent(u); } catch (e3) {} var k = d.match(/\/place\/(\d{4,15})/); if (k) out.push(k[1]); return " "; });
        (v.match(/\d{4,15}/g) || []).forEach(function (x) { out.push(x); });
        return out.filter(function (x, i) { return out.indexOf(x) === i; });
      };
      if (!m) { 칸.innerHTML = '<p class="msg">플레이스 번호를 찾지 못했습니다. 주소에 있는 숫자를 넣어 주세요.</p>'; return; }
      var 줄 = { user_id: 나.id, place_id: m[1], place_name: 값("pname"), region: 값("region"),
        keywords: 나눔(값("kws")).slice(0, 10), competitors: 번호들(값("comps")).slice(0, 10),
        trainers: 값("trs").split("\n").map(function (s) { var p = s.trim().split(/\s+/); return p.length >= 2 ? { name: p.slice(0, -1).join(" "), blog: p[p.length - 1] } : null; }).filter(Boolean),
        updated_at: new Date().toISOString() };
      if (!줄.place_name || !줄.region) { 칸.innerHTML = '<p class="msg">센터 이름과 지역을 넣어 주세요.</p>'; return; }
      sb.from("center_profiles").upsert(줄).then(function (x) {
        칸.innerHTML = x.error ? '<p class="msg">' + esc(HB.kr(x.error) || "저장하지 못했습니다.") + "</p>" : '<p class="msg ok">플레이스 번호 ' + esc(줄.place_id) + ' 로 저장했습니다. 다음 월요일 리포트부터 이 정보로 잽니다.</p>';
      });
    };
  }

  function 결과목록(kind, 빈말, 그림) {
    var 칸 = document.getElementById("r");
    sb.from("center_reports").select("*").eq("kind", kind).order("period", { ascending: false }).limit(12).then(function (r) {
      if (!r.data || !r.data.length) { 칸.innerHTML = '<div class="card"><p>' + esc(빈말) + "</p></div>"; return; }
      칸.innerHTML = r.data.map(그림).join("");
      r.data.forEach(function (d, i) { (d.files || []).length && 카드넣기(d, i); });
    });
  }
  function 카드넣기(d, i) {
    var 칸 = document.getElementById("cards" + i); if (!칸) return;
    sb.storage.from("center-reports").createSignedUrls(d.files, 3600).then(function (r) {
      칸.innerHTML = (r.data || []).map(function (x) { return x.signedUrl ? '<a href="' + esc(x.signedUrl) + '" target="_blank" rel="noopener"><img loading="lazy" alt="진단 카드" src="' + esc(x.signedUrl) + '"></a>' : ""; }).join("");
    });
  }
  function 재진단화면() {
    그리기(머리("센터 플레이스 월별 진단", "매달 초 다시 재서 지난번과 무엇이 달라졌는지 보여 줍니다.") + '<div id="r"></div>');
    결과목록("rediag", "아직 결과가 없습니다. 센터를 등록하면 이번 달 월별 진단부터 여기에 올라옵니다.", function (d, i) {
      return '<div class="card"><h2>' + esc(d.title) + "</h2><p>" + esc(d.payload.전진단 || "") + " 이후 변화 · 카드 " + (d.payload.장수 || d.files.length) + '장</p><div class="cards" id="cards' + i + '"></div></div>';
    });
  }
  function 추적화면() {
    그리기(머리("센터 플레이스 추적기", "매주 월요일 메일로 보내고, 지난 기록은 여기에 쌓입니다.") + '<div id="r"></div>');
    결과목록("place_weekly", "아직 결과가 없습니다. 센터 등록을 마치면 다음 월요일부터 올라옵니다.", function (d) {
      var p = d.payload;
      var 표 = function (줄) { return '<div class="scroll"><table><tr><th>검색어</th><th>순위</th><th>변화</th></tr>' + 줄.map(function (x) { return "<tr><td>" + esc(x.키워드) + "</td><td>" + esc(x.순위) + "</td><td>" + esc(x.변화) + "</td></tr>"; }).join("") + "</table></div>"; };
      return '<div class="card"><h2>' + esc(d.title) + '</h2><p class="note">측정일 ' + esc(p.기준일) + "</p>" + 표(p.내순위) + (p.경쟁 || []).map(function (c) { return "<h3>" + esc(c.이름) + "</h3>" + 표(c.줄); }).join("") + '<p class="note">공개 화면을 잰 값입니다. 위치·시각에 따라 달라질 수 있습니다.</p></div>';
    });
  }

  /* 12-03 리뷰 사라짐 감시 — PC 일꾼(리뷰사라짐감시)이 매일 08:20·13:10 뒤 center_reports(review_watch, latest)를 덮어쓴다. 읽기만 한다 */
  function 사라짐화면() {
    그리기(머리("리뷰 사라짐 감시", "우리 센터와 경쟁 센터의 플레이스 리뷰를 매일 찍어 두고, 개수가 줄면 어떤 리뷰가 빠졌는지 찾아봅니다.") + '<div id="r"><div class="hb-sk"><i></i><i></i><i></i></div></div>');
    var 칸 = document.getElementById("r");
    var 수 = function (n) { return n == null ? "-" : Number(n).toLocaleString("ko-KR"); };
    sb.from("center_reports").select("payload,created_at").eq("kind", "review_watch").eq("period", "latest").maybeSingle().then(function (r) {
      var p = r.data && r.data.payload;
      if (!p) {
        칸.innerHTML = '<div class="card"><p>아직 감시 기록이 없습니다.</p><p class="note"><a href="#center">센터 등록</a>에 플레이스 번호와 경쟁 센터를 넣으면, 다음 감시 시각(매일 오전 8시 20분·오후 1시 10분)부터 켜집니다. 경쟁 센터는 등록한 순서대로 앞의 3곳을 봅니다.</p></div>';
        return;
      }
      var h = '<div class="card"><p style="margin:0">' + esc(p.판정) + '</p><p class="note">기준 ' + esc(String(p.기준시각 || "").replace("T", " ")) + " · " + esc(p.말 || "") + "</p></div>";
      (p.센터 || []).forEach(function (c) {
        var 추 = c.추이 || [], 첫 = 추[0] || {}, 끝 = 추[추.length - 1] || {};
        var 차 = function (a, b) { if (a == null || b == null || 추.length < 2) return ""; var d = b - a; return d ? '<em class="' + (d < 0 ? "dn" : "up") + '">' + (d > 0 ? "+" : "") + d + "</em>" : ""; };
        var 덮 = c.블로그.덮은비율;
        h += '<div class="card"><div class="rw-head"><h2 style="margin:0"><span class="rw-tag' + (c.역할 === "우리" ? " us" : "") + '">' + (c.역할 === "우리" ? "우리 센터" : "경쟁") + "</span>" + esc(c.이름) + '</h2><span class="rw-st' + (c.상태 === "감시 중" ? "" : " wait") + '">' + esc(c.상태) + (c.시작일 ? " · " + esc(c.시작일) + "부터" : "") + "</span></div>" +
          '<div class="rw-num"><div><span>영수증 리뷰</span><b>' + 수(c.영수증.네이버) + 차(첫.영수증, 끝.영수증) + '</b><span>찍어 둔 것 ' + 수(c.영수증.모음) + '건</span></div>' +
          '<div><span>블로그 리뷰</span><b>' + 수(c.블로그.네이버) + 차(첫.블로그, 끝.블로그) + '</b><span>찍어 둔 것 ' + 수(c.블로그.모음) + '편</span></div>' +
          '<div><span>블로그 덮은 비율</span><b>' + (덮 == null ? "-" : 덮 + "%") + '</b><span class="rw-bar"><s style="width:' + Math.min(100, 덮 || 0) + '%"></s></span><span>' + (c.블로그.옛글모으는중 ? "옛 글을 나눠 모으는 중" : "네이버가 보여 주는 만큼") + "</span></div></div>";
        var L = c.사라진 || [];
        /* 12-25 — 줄었는데 어떤 리뷰인지 못 찾은 것이 있으면 「사라진 리뷰가 없습니다」로만 보이지 않게 한 줄 */
        (c.못찾음 || []).forEach(function (x) { h += '<p class="note">' + esc(x.날짜 || "") + " " + esc(x.종류) + " 리뷰가 줄었는데, 그중 " + x.개수 + "개는 어떤 리뷰가 빠졌는지 이번에 찾지 못했습니다.</p>"; });
        if (!L.length) h += '<p class="rw-none">' + (c.상태 === "감시 중" ? "아직 사라진 리뷰가 없습니다." : "감시가 켜지면 여기에 쌓입니다.") + "</p>";
        else {
          h += '<h3>사라진 리뷰 ' + L.length + "건</h3><ul class=\"rw-list\">" + L.map(function (x) {
            var 머 = x.종류 === "영수증"
              ? "영수증 리뷰 · " + esc(x.작성자 || "") + (x.방문일 ? " · 방문 " + esc(x.방문일) : "") + (x.사진 ? " · 사진 " + x.사진 + "장" : "")
              : "블로그 리뷰 · " + esc(x.작성자 || "") + (x.글날짜 ? " · 글 " + esc(x.글날짜) : "");
            var 제 = x.종류 === "블로그" ? '<p class="t">' + (x.주소 ? '<a href="' + esc(x.주소) + '" target="_blank" rel="noopener">' + esc(x.제목 || "(제목 없음)") + "</a>" : esc(x.제목 || "")) + "</p>" : "";
            var 본 = x.본문 ? '<p class="b">' + esc(x.본문) + "</p>" : "";
            return '<li><p class="k">' + esc(x.사라진날 || "") + " 사라짐 · " + 머 + "</p>" + 제 + 본 + (x.판정 ? '<p class="j">' + esc(x.판정) + "</p>" : "") + "</li>";
          }).join("") + "</ul>";
        }
        h += "</div>";
      });
      h += '<p class="note">네이버 플레이스에 공개된 목록만 읽습니다. 리뷰를 쓰거나 지우거나 답글을 다는 기능은 없습니다. 「무엇 때문에 빠졌나」는 사라진 리뷰가 10건 넘게 쌓인 뒤에만 말합니다. 경쟁 센터 리뷰는 작성자를 가리고 앞부분만 보여 줍니다.</p>';
      칸.innerHTML = h;
      칸.querySelectorAll(".rw-list p.b").forEach(function (p) {   /* 화면 폭에서 실제로 잘린 글에만 단추를 단다 */
        if (p.scrollHeight <= p.clientHeight + 2) return;
        var b = document.createElement("button"); b.type = "button"; b.className = "more"; b.textContent = "전체 보기";
        b.onclick = function () { var 열림 = p.classList.toggle("open"); b.textContent = 열림 ? "접기" : "전체 보기"; };
        p.after(b);
      });
    });
  }

  var 채널 = ["네이버 플레이스", "블로그", "인스타그램", "지인 소개", "회원 소개", "전단·현수막", "지나가다", "기타"];
  function 유입화면() {
    그리기(머리("유입경로 추적기", "문의 한 건을 10초에 적으면 어느 채널이 회원을 데려오는지 나옵니다.") + 쓰는법("25", "문의 한 건 적는 법") +
      '<form id="f" class="card"><label for="d">문의 날짜</label><input id="d" type="date"><label for="c">어디서 알고 왔나</label><select id="c">' + 채널.map(function (x) { return "<option>" + x + "</option>"; }).join("") +
      '</select><label for="i">관심 (선택)</label><input id="i" placeholder="PT, 필라테스"><label for="o">결과</label><select id="o"><option value="진행">진행 중</option><option>등록</option><option>미등록</option></select><label for="t">담당 (선택)</label><input id="t"><label for="m">메모 (선택)</label><small class="why">회원 이름과 연락처는 적지 말아 주세요.</small><input id="m" maxlength="200"><button class="go" id="go">기록하기</button> <button type="button" class="sub" id="그만" hidden>고치기 그만두기</button><p id="s" class="msg"></p></form><div id="r"></div>');
    document.getElementById("d").value = new Date(Date.now() + 324e5).toISOString().slice(0, 10);
    var 고칠번호 = null, 보일수 = 20;   /* 12-25 적은 문의를 나중에 고치고 지울 수 있게. 저장 값은 '진행' 그대로, 보이는 글자만 「진행 중」 */
    function 오늘() { return new Date(Date.now() + 324e5).toISOString().slice(0, 10); }
    function 결과말(o) { return o === "진행" ? "진행 중" : o; }
    function 알림(글, 됨) { var s = document.getElementById("s"); if (s) { s.textContent = 글; s.className = "msg" + (됨 ? " ok" : ""); } }
    function 폼비우기() {   /* 날짜만 남기고 나머지는 처음 값으로 — 앞 문의의 채널·결과·담당이 다음 문의에 그대로 들어가던 것 */
      ["i", "t", "m"].forEach(function (k) { document.getElementById(k).value = ""; });
      document.getElementById("c").selectedIndex = 0; document.getElementById("o").selectedIndex = 0;
      if (고칠번호) document.getElementById("d").value = 오늘();   /* 옛 문의를 고친 뒤엔 그 날짜가 다음 새 문의에 남지 않게 */
      고칠번호 = null; document.getElementById("go").textContent = "기록하기"; document.getElementById("그만").hidden = true;
    }
    function 고치기(x) {
      고칠번호 = x.id;
      [["d", "asked_on"], ["c", "channel"], ["i", "interest"], ["o", "outcome"], ["t", "trainer"], ["m", "memo"]].forEach(function (k) { document.getElementById(k[0]).value = x[k[1]] || ""; });
      document.getElementById("go").textContent = "고친 내용 저장"; document.getElementById("그만").hidden = false;
      알림("적은 문의를 고치는 중입니다. 다 고치면 「고친 내용 저장」을 눌러 주세요.", true);
      var 폼 = document.getElementById("f"); 폼.style.scrollMarginTop = "84px"; 폼.scrollIntoView({ block: "start" }); document.getElementById("c").focus({ preventScroll: true });
    }
    /* 바뀐 줄이 돌아와야 된 것이다 — 다른 창에서 이미 지운 줄은 오류 없이 0줄로 온다 */
    function 바꿈(일, 못함) {
      return 일.select("id").then(function (x) {
        if (x.error) { 알림(HB.kr(x.error) || 못함, false); return false; }
        if (!(x.data || []).length) { 알림("이미 지워진 문의입니다. 목록을 새로 불러왔습니다.", false); return false; }
        return true;
      }, function () { 알림(못함, false); return false; });
    }
    function 적은문의(줄) {
      if (!줄.length) return "";
      return '<div class="card" id="적은문의"><h2>적은 문의 ' + 줄.length + '건</h2><p class="note" style="margin-top:0">잘못 적었으면 언제든 고치거나 지울 수 있습니다.</p><ul style="list-style:none;margin:0;padding:0">' +
        줄.slice(0, 보일수).map(function (x) {
          var 덧 = [x.interest, x.trainer ? "담당 " + x.trainer : "", x.memo].filter(Boolean).map(esc).join(" · ");
          return '<li data-줄="' + x.id + '" style="border-bottom:1px solid var(--line);padding:14px 0"><b>' + esc(x.asked_on) + " · " + esc(x.channel) + " · " + esc(결과말(x.outcome)) + "</b>" +
            (덧 ? '<small class="why" style="margin:4px 0 0;overflow-wrap:anywhere">' + 덧 + "</small>" : "") + '<div class="칸" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px">' + 단추둘(x.id) + "</div></li>";
        }).join("") + "</ul>" + (줄.length > 보일수 ? '<button type="button" class="sub" id="더">더 보기 (' + (줄.length - 보일수) + "건 남음)</button>" : "") + "</div>";
    }
    function 단추(글, 속성) { return '<button type="button" class="sub" style="margin:0;min-height:44px" ' + 속성 + ">" + 글 + "</button>"; }
    function 단추둘(id) { return 단추("고치기", 'data-고침="' + id + '"') + 단추("지우기", 'data-지움="' + id + '"'); }
    function 목록달기(칸, 줄) {
      var 더 = document.getElementById("더"); if (더) 더.onclick = function () { 보일수 += 50; 표그리기(); };
      칸.querySelectorAll("[data-줄]").forEach(function (li) {
        var x = 줄.filter(function (y) { return String(y.id) === li.getAttribute("data-줄"); })[0], 자리 = li.querySelector(".칸");
        function 달기() {
          자리.querySelector("[data-고침]").onclick = function () { 고치기(x); };
          자리.querySelector("[data-지움]").onclick = function () {   /* 한 번 더 묻는다 */
            자리.innerHTML = '<span style="flex-basis:100%">이 문의를 지울까요? 되돌릴 수 없습니다.</span>' + 단추("지우기", 'data-정말="1"') + 단추("그대로 두기", 'data-아니="1"');
            자리.querySelector("[data-아니]").onclick = function () { 자리.innerHTML = 단추둘(x.id); 달기(); };
            자리.querySelector("[data-아니]").focus();
            자리.querySelector("[data-정말]").onclick = function () {
              this.disabled = true;
              바꿈(sb.from("center_inflow").delete().eq("id", x.id), "지우지 못했습니다. 잠시 뒤 다시 해 주세요.").then(function (됨) {
                if (고칠번호 === x.id) 폼비우기();
                if (됨) 알림("문의 한 건을 지웠습니다.", true);
                표그리기();
              });
            };
          };
        }
        달기();
      });
    }
    function 표그리기() {
      sb.from("center_inflow").select("id,asked_on,channel,interest,outcome,trainer,memo").order("asked_on", { ascending: false }).order("id", { ascending: false }).limit(2000).then(function (r) {
        var 줄 = r.data || [], 칸 = document.getElementById("r");
        if (!칸) return;
        if (r.error) { 칸.innerHTML = '<p class="msg">적은 문의를 불러오지 못했습니다. 새로고침해 주세요.</p>'; return; }
        var 진행 = 줄.filter(function (x) { return x.outcome === "진행"; }).slice(0, 40);
        칸.innerHTML = 유입요약(줄) + (진행.length ? '<div class="card"><h2>아직 「진행 중」인 문의 ' + 진행.length + '건</h2><p class="note">등록 여부가 정해지면 눌러서 바꿔 주세요. 어느 채널이 등록까지 가는지가 여기서 나옵니다.</p><div class="scroll"><table><tr><th>날짜</th><th>채널</th><th>담당</th><th>결과 바꾸기</th></tr>' +
          진행.map(function (x) { return "<tr><td>" + esc(x.asked_on) + "</td><td>" + esc(x.channel) + (x.memo ? '<br><small class="why" style="display:block;margin:4px 0 0;word-break:keep-all">' + esc(x.memo) + "</small>" : "") + "</td><td>" + esc(x.trainer || "") + '</td><td><button type="button" class="go" style="width:auto;padding:8px 14px;margin:0 6px 0 0" data-io="' + x.id + '|등록">등록</button><button type="button" class="go" style="width:auto;padding:8px 14px;margin:0;background:none;color:inherit;box-shadow:inset 0 0 0 1px #33435E" data-io="' + x.id + '|미등록">미등록</button></td></tr>'; }).join("") + "</table></div></div>" : "") + 적은문의(줄);
        목록달기(칸, 줄);
        칸.querySelectorAll("[data-io]").forEach(function (b) {
          b.onclick = function () {
            var p = b.getAttribute("data-io").split("|"); b.disabled = true;
            바꿈(sb.from("center_inflow").update({ outcome: p[1] }).eq("id", Number(p[0])), "바꾸지 못했습니다. 잠시 뒤 다시 해 주세요.").then(function (됨) {
              if (됨) { 알림("「" + p[1] + "」으로 바꿨습니다. 잘못 눌렀으면 아래 「적은 문의」에서 고칠 수 있습니다.", true); if (고칠번호 === Number(p[0])) document.getElementById("o").value = p[1]; }
              표그리기();
            });
          };
        });
      });
    }
    document.getElementById("f").onsubmit = function (e) {
      e.preventDefault();
      var 낸것 = { asked_on: 값("d"), channel: 값("c"), interest: 값("i") || null, outcome: 값("o"), trainer: 값("t") || null, memo: 값("m") || null };
      var 단 = document.getElementById("go"), 고침 = 고칠번호, 표 = sb.from("center_inflow"); 단.disabled = true;
      바꿈(고침 ? 표.update(낸것).eq("id", 고침) : 표.insert(낸것), "저장하지 못했습니다. 잠시 뒤 다시 해 주세요.").then(function (됨) {
        단.disabled = false;
        if (됨) { 폼비우기(); 알림(고침 ? "고쳤습니다." : "기록했습니다.", true); }
        if (됨 || 고침) 표그리기();
      });
    };
    document.getElementById("그만").onclick = function () { 폼비우기(); 알림("", true); };
    표그리기();
  }
  function 유입요약(줄) {
    if (!줄.length) return '<div class="card"><p>첫 문의를 적으면 표가 나옵니다.</p></div>';
    var 분기 = function (d) { return d.slice(0, 4) + "년 " + (Math.floor((+d.slice(5, 7) - 1) / 3) + 1) + "분기"; };
    var 묶음 = {};
    줄.forEach(function (x) { var q = 분기(x.asked_on); (묶음[q] = 묶음[q] || {})[x.channel] = 묶음[q][x.channel] || { 문의: 0, 등록: 0 }; 묶음[q][x.channel].문의++; if (x.outcome === "등록") 묶음[q][x.channel].등록++; });
    return Object.keys(묶음).sort().reverse().map(function (q) {
      var 줄들 = Object.keys(묶음[q]).map(function (c) { return { c: c, v: 묶음[q][c] }; }).sort(function (a, b) { return b.v.문의 - a.v.문의; });
      return '<div class="card"><h2>' + q + '</h2><div class="scroll"><table><tr><th>채널</th><th>문의</th><th>등록</th><th>등록률</th></tr>' + 줄들.map(function (x) {
        return "<tr><td>" + esc(x.c) + "</td><td>" + x.v.문의 + "</td><td>" + x.v.등록 + "</td><td>" + Math.round(x.v.등록 / x.v.문의 * 100) + "%</td></tr>";
      }).join("") + "</table></div></div>";
    }).join("");
  }

  /* 프로그램이 만든 글을 그대로 안전하게 보여 준다(HTML 은 전부 이스케이프) */
  function 글그림(md) {
    var 줄 = String(md || "").split("\n"), h = "", 표 = false;
    줄.forEach(function (l) {
      if (/^\|/.test(l)) {
        if (/^\|[\s:|-]+\|$/.test(l)) return;
        if (!표) { h += '<div class="scroll"><table>'; 표 = true; }
        h += "<tr>" + l.split("|").slice(1, -1).map(function (c) { return "<td>" + 글(c.trim()) + "</td>"; }).join("") + "</tr>"; return;
      }
      if (표) { h += "</table></div>"; 표 = false; }
      if (/^## /.test(l)) h += "<h2>" + 글(l.slice(3)) + "</h2>";
      else if (/^# /.test(l)) h += "<h1>" + 글(l.slice(2)) + "</h1>";
      else if (/^> /.test(l)) h += "<blockquote>" + 글(l.slice(2)) + "</blockquote>";
      else if (/^---/.test(l)) h += "";
      else if (l.trim()) h += "<p>" + 글(l) + "</p>";
    });
    return h + (표 ? "</table></div>" : "");
  }
  function 글(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`/g, ""); }

  // 틀 높이는 내용에 맞춘다. 재기 전에 높이를 0 으로 내려야 넓어져 짧아진 내용에도 줄어든다(11-20)
  function 틀높이() {
    [].forEach.call(document.querySelectorAll("iframe.kwr"), function (f) {
      if (!f._잼) { f._잼 = 1; f.addEventListener("load", 틀높이); }
      try {
        var 문서 = f.contentDocument; if (!문서 || !문서.body) return;
        f.style.height = "0px";
        f.style.height = (Math.max(문서.documentElement.scrollHeight, 문서.body.scrollHeight) + 8) + "px";
      } catch (e) {}
    });
  }
  var 틀높이대기;
  function 틀높이늦게() { clearTimeout(틀높이대기); 틀높이대기 = setTimeout(틀높이, 200); }
  window.addEventListener("resize", 틀높이늦게);
  window.addEventListener("orientationchange", 틀높이늦게);

  function 상권틀(html) {
    // 글꼴이 늦게 들어오면 높이가 바뀌므로 처음 몇 번은 시간으로도 다시 잰다
    setTimeout(function 맞추기(n) {
      n = n || 0;
      틀높이();
      if (n < 6) setTimeout(function () { 맞추기(n + 1); }, 700);
    }, 150);
    return '<iframe class="kwr" title="플레이스 상위 센터 리뷰·블로그 비교 결과" sandbox="allow-same-origin" loading="lazy" ' +
      'style="width:100%;min-height:900px;border:0;border-radius:16px;background:#f3f1ea" srcdoc="' + esc(html) + '"></iframe>';
  }

  function 상권화면() {
    그리기(머리("플레이스 상위 센터 리뷰·블로그 비교", "손님이 검색하는 말 하나로, 휴대폰 검색 1~10위가 리뷰와 블로그 글을 한 달에 얼마나 받고 있는지와 우리 센터의 차이를 봅니다.") +
      폼("f", [["kw", "키워드", "당산pt", "지역 이름 + pt·헬스장처럼 손님이 검색하는 말 하나"],
        ["ct", "우리 센터 이름", "네이버 플레이스에 적힌 이름", "플레이스에 적힌 이름 그대로 넣어야 찾습니다"]], "진단 받기") +
      '<p class="note">한 번에 3~5분쯤 걸리고, 신청이 겹치면 순서대로 잽니다. 하루 2번까지 쓸 수 있고, 못 잰 것은 횟수에서 뺍니다. ' +
      '순위를 약속하는 자료가 아니라 「1~10위가 지금 이 속도로 가고 있다」는 기준선입니다.</p><div id="r"></div><div id="past"></div>');

    function 그림(d) {
      if (!d || !d.html) return '<p class="msg">결과를 읽지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>';
      return 상권틀(d.html);
    }
    function 지난목록() {
      // 숫자 요약만 가져온다(구운 화면은 누를 때 한 건씩) — 목록을 열 때마다 화면 열두 장을 받지 않게
      sb.from("tool_jobs").select("id,created_at,summary:result->summary").eq("tool", "keyword").eq("status", "done")
        .order("created_at", { ascending: false }).limit(12).then(function (r) {
          var 칸 = document.getElementById("past");
          if (!칸 || !r.data || !r.data.length) return;
          칸.innerHTML = '<div class="card"><h2>지난 진단</h2>' + r.data.map(function (x) {
            var s = x.summary || {};
            return '<p><a href="#" data-job="' + x.id + '">' + esc(x.created_at.slice(0, 10)) + " · " + esc(s["키워드"] || "") + " · " + esc(s["센터"] || "") +
              (s["자리"] ? " · " + s["자리"] + "위" : "") + "</a></p>";
          }).join("") + "</div>";
          [].forEach.call(칸.querySelectorAll("a[data-job]"), function (a) {
            a.onclick = function (e) {
              e.preventDefault();
              var 결과칸 = document.getElementById("r");
              결과칸.innerHTML = '<p class="msg ok">불러오는 중입니다.</p>';
              sb.from("tool_jobs").select("result").eq("id", a.getAttribute("data-job")).single().then(function (q) {
                결과칸.innerHTML = 그림(q.data && q.data.result);
                결과칸.scrollIntoView({ behavior: "smooth", block: "start" });
              });
            };
          });
          // 처음 들어오면 가장 최근 것을 바로 보여 준다
          if (!document.getElementById("r").innerHTML) 칸.querySelector("a[data-job]").click();
        });
    }
    document.getElementById("f").onsubmit = function (e) {
      e.preventDefault();
      일넣기("keyword", { keyword: 값("kw"), center: 값("ct") }, "r", function (d) { setTimeout(지난목록, 300); return 그림(d); });
    };
    내센터().then(function (r) {
      if (!r.data) return;
      if (r.data.place_name) document.getElementById("ct").value = r.data.place_name;
      if ((r.data.keywords || []).length) document.getElementById("kw").value = r.data.keywords[0];
    });
    지난목록();
  }

  function 시세화면() {
    그리기(머리("동네 시세표", "우리 동네 값과 영업시간, 새로 생기고 닫은 곳의 수를 봅니다.") +
      폼("f", [["reg", "지역", "원주 또는 서울 강남구", "시·군·구 단위"], ["our", "우리 센터 이름 (선택)", "표에서 우리 자리를 함께 봅니다"]], "시세표 받기") + '<div id="r"></div>');
    function 그림(d) {
      var o = d.개업폐업 && d.개업폐업.표;
      return '<div class="card md">' + (o ? "<h2>개업 · 폐업 (인허가 파일 " + esc(d.개업폐업.기준파일일) + " 기준)</h2><p>영업 중 " + o.영업중 + "곳 · 최근 90일 개업 " + o.최근90일개업 + "곳 · 폐업 " + o.최근90일폐업 + "곳</p>" : "") +
        글그림(d.단가) + 글그림(d.운영시간) + '<p class="note">' + esc(d.기준 || "") + "</p></div>";
    }
    document.getElementById("f").onsubmit = function (e) { e.preventDefault(); 일넣기("market", { region: 값("reg"), our: 값("our") }, "r", 그림); };
    지난결과("market", "r", 그림);
    내센터().then(function (r) { if (r.data) { document.getElementById("reg").value = r.data.region; document.getElementById("our").value = r.data.place_name; } });
  }

  /* 12-25 — 등장률을 올리려고 우리 센터(원주 비브레)가 한 일. 효과가 보인 일이 생기면 이 목록과 고친날만 바꾼다.
     퍼센트는 적지 않는다(시간이 지나면 달라진다). 「하면 오른다」는 약속으로 쓰지 않는다. 재료: AI등장률\_개입.json · _실험대장.md */
  var AI한일 = {
    고친날: "2026-12-25",
    목록: [
      ["구글 비즈니스 프로필을 끝까지 채웠습니다", "업종, 정확한 주소, 수업 종류와 가격, 영업시간, 사진까지 넣고 인증을 받았습니다."],
      ["당근 비즈프로필을 열고 꾸준히 고쳤습니다", "가격을 총액과 회당으로 나눠 적고, 소개글에 위치·주차·체험 안내를 넣었습니다. 모집 글도 올렸습니다."],
      ["센터 홈페이지를 열었습니다", "첫 화면에 「다이어트」「PT가 처음인 분」「체형교정」「직장인 저녁 PT」처럼 사람들이 실제로 묻는 말을 넣었습니다."],
      ["운동 시설을 모아 보여 주는 사이트에 센터를 올렸습니다", "클래스업·다짐 같은 곳에 센터 정보를 올리고, 소개글에 자주 묻는 질문과 답을 넣었습니다."],
      ["ChatGPT 비즈니스 프로필을 등록했습니다", "웹사이트와 전화로 인증했습니다."],
      ["홈페이지에서 다른 곳을 이어 두었습니다", "센터가 올라 있는 다른 사이트 주소를 홈페이지에 함께 적어, 같은 센터라는 것이 보이게 했습니다."],
      ["구글 리뷰를 꾸준히 받습니다", "선생님마다 한 달에 한 개씩 받기로 정했습니다."]
    ]
  };
  function AI한일그림() {
    return '<div class="card"><h3>등장률을 올리려고 우리 센터가 한 일</h3>' +
      '<p class="note">허봇스가 운영하는 센터 한 곳이 9월부터 한 일입니다. 같은 기간에 여러 가지를 함께 해서 어느 일이 얼마나 도왔는지는 가를 수 없습니다. 따라 하면 오른다는 약속이 아니라, 해 볼 만한 목록입니다.</p><ol>' +
      AI한일.목록.map(function (x) { return "<li><b>" + esc(x[0]) + "</b><br>" + esc(x[1]) + "</li>"; }).join("") +
      '</ol><p class="note">이 목록은 효과가 보인 일이 생길 때마다 고칩니다. 고친 날 ' + esc(AI한일.고친날) + "</p></div>";
  }
  function AI화면() {
    그리기(머리("AI 등장률", "「우리 지역 PT 추천해 줘」라고 물었을 때 우리 센터가 답에 나오는 비율입니다. 분기에 한 번 잽니다.") +
      '<div class="card"><p>등록한 센터와 지역으로 잽니다.</p><button class="go" id="go">이번 분기 재기</button></div><div id="r"></div>' + AI한일그림());
    var 앞 = null;   /* 지난번 결과 — 이번 결과와 견줄 때 쓴다 */
    function 견주기(d) {
      if (!앞 || 앞.잰날 === d.잰날 || 앞.전체비율 == null || d.전체비율 == null) return "";
      var 차 = d.전체비율 - 앞.전체비율;
      var 말 = 차 > 0 ? 차 + "포인트 늘었습니다" : (차 < 0 ? (-차) + "포인트 줄었습니다" : "같습니다");
      var 엔진앞 = {}; (앞.엔진별 || []).forEach(function (x) { 엔진앞[x.엔진] = x.비율; });
      return '<h3>지난번과 견주기</h3><p>지난번 ' + esc(앞.잰날) + " " + 앞.전체비율 + "% → 이번 " + d.전체비율 + "%, " + 말 + '</p><div class="scroll"><table><tr><th>엔진</th><th>지난번</th><th>이번</th></tr>' +
        d.엔진별.map(function (x) { return "<tr><td>" + esc(x.엔진) + "</td><td>" + (엔진앞[x.엔진] == null ? "-" : 엔진앞[x.엔진] + "%") + "</td><td>" + x.비율 + "%</td></tr>"; }).join("") +
        '</table></div><p class="note">한 번 잴 때마다 답이 조금씩 달라서, 몇 포인트 차이는 우연일 수 있습니다. 두세 번 연달아 같은 쪽으로 움직이는지 보세요.</p>';
    }
    function 그림(d) {
      return '<div class="card"><h2>' + esc(d.지역) + " · " + esc(d.잰날) + '</h2><p class="answer">' + (d.전체비율 == null ? "-" : d.전체비율 + "%") + "</p><p>" + d.전체질문 + "번 물어 " + d.전체등장 + '번 나왔습니다.</p><div class="scroll"><table><tr><th>엔진</th><th>질문</th><th>등장</th><th>비율</th></tr>' +
        d.엔진별.map(function (x) { return "<tr><td>" + esc(x.엔진) + "</td><td>" + x.질문 + "</td><td>" + x.등장 + "</td><td>" + x.비율 + "%</td></tr>"; }).join("") + "</table></div>" +
        견주기(d) +
        (d.자주나온출처.length ? "<h3>AI가 자주 근거로 든 사이트</h3><p>" + d.자주나온출처.map(function (x) { return esc(x.사이트); }).join(" · ") + "</p>" : "") + '<p class="note">' + esc(d.말) + "</p></div>";
    }
    document.getElementById("go").onclick = function () { this.disabled = true; 일넣기("ai", {}, "r", 그림); };
    /* 지난 결과 두 개를 받아, 가장 최근 것을 보여 주고 그 앞 것과 견준다. 새로 재면 가장 최근 것이 「지난번」이 된다 */
    sb.from("tool_jobs").select("result,created_at").eq("tool", "ai").eq("status", "done")
      .order("created_at", { ascending: false }).limit(2).then(function (r) {
        var 칸 = document.getElementById("r"), 줄 = (r && r.data) || [];
        if (!칸) return;
        if (!칸.innerHTML && 줄[0]) {
          앞 = 줄[1] ? 줄[1].result : null;
          칸.innerHTML = '<p class="note">지난 결과 ' + esc(줄[0].created_at.slice(0, 10)) + "</p>" + 그림(줄[0].result);
        }
        앞 = 줄[0] ? 줄[0].result : null;
      });
  }

  function 레벨화면() {
    그리기(머리("센터 블로그 레벨표", "선생님들 블로그 레벨과 글이 멈춘 사람을 한 표로 봅니다.") +
      '<div class="card"><p>센터 등록에 넣은 선생님 블로그로 잽니다. 순위판에 따로 등록하지 않아도 됩니다.</p><button class="go" id="go">지금 표 받기</button></div><div id="r"></div>');
    function 그림(d) {
      if (!d.표.length) return '<div class="card"><p>센터 등록에 선생님 블로그를 넣어 주세요.</p></div>';
      return '<div class="card"><div class="scroll"><table><tr><th>선생님</th><th>레벨</th><th>마지막 글</th><th>상태</th></tr>' + d.표.map(function (x) {
        return "<tr><td>" + esc(x.이름) + "</td><td>" + (x.레벨 != null ? "LV" + x.레벨 : x.확인 === false ? "우리 센터 지도가 든 글이 없어요" : x.확인 === null ? "확인 못 함" : "측정 중") + "</td><td>" + (x.마지막글경과일 == null ? "-" : x.마지막글경과일 + "일 전") + "</td><td>" + esc(x.상태) + "</td></tr>";
      }).join("") + '</table></div><p class="note">최근 글 3편 중 하나라도 우리 센터 지도가 들어 있으면 레벨이 나옵니다. 처음 넣은 블로그는 월요일에 재고, 그때까지 「측정 중」으로 보입니다. 처음 레벨은 최근 2주 글로만 재서 실제보다 낮을 수 있습니다. 우리 기준이며 네이버 공식 지표가 아닙니다.</p></div>';
    }
    document.getElementById("go").onclick = function () { 일넣기("levels", {}, "r", 그림); };
    지난결과("levels", "r", 그림);
  }

  function 길찾기() {
    var id = location.hash.slice(1);
    var d = 도구.filter(function (x) { return x.id === id; })[0];
    if (d && d.그림) {
      if (!쓸수있나(d)) { 그리기(머리(d.이름, d.층 === "center" ? "센터 멤버십에서 씁니다." : "멤버십에서 씁니다.") + '<p><a href="/plan/">플랜 보기</a></p>'); return; }
      d.그림(); return;
    }
    목록();
  }

  HB.session().then(function (s) {
    나 = s && s.user;
    if (!나) {
      그리기('<h1>내 프로그램</h1><p class="lead">수업일지·강의실과 같은 계정으로 들어옵니다.</p><div id="authBox"></div>');
      HB.mountAuth(document.getElementById("authBox"), function () { location.reload(); }, {});
      return;
    }
    return sb.rpc("tool_tiers").then(function (r) {
      층 = (!r.error && r.data) || { member: false, center: false };
      window.addEventListener("hashchange", 길찾기);
      길찾기();
    });
  }).catch(function () { 그리기('<p class="msg">불러오지 못했습니다. 새로고침해 주세요.</p>'); });

  /* 시험용으로만 노출 */
  window.__도구 = { 유입요약: 유입요약, 글그림: 글그림 };
})();
