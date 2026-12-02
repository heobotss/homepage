/* 홈 「우리가 이렇게 분석합니다」 — 전국 센터 지도 연출 (2026-12-02 대표님이 고른 v=3d 「처음부터 끝까지 한 번에 다가가기」)
   원본: 클로드 코드 작업물\홈페이지_전국센터_지도연출\전국센터_푸른빛.html (?v=3d). 연출(render(t))은 그대로, 크기만 칸에 맞췄다.
   - 칸이 가까워지면 /n/centers.js(좌표·점수 10,958곳)를 불러 둔다 → 첫 화면이 느려지지 않게
   - 칸이 화면에 들어오면 처음부터 한 번 재생하고 마지막 장면에서 멈춘다(반복 없음)
   - 숫자는 센터진단 프로그램 실제 결과(진단 23,225곳 · 세팅 비율은 점수에서 바로 계산) */
(function () {
  'use strict';
  var stage = document.getElementById('mx-stage');
  if (!stage) return;
  var still = document.documentElement.classList.contains('still');
  var loaded = false, started = false, booted = false, wantStart = false;

  function loadData(cb) {
    if (window.CENTERS) { cb(); return; }
    if (loaded) { document.addEventListener('mx-data', cb, { once: true }); return; }
    loaded = true;
    var s = document.createElement('script'); s.src = '/n/centers.js?v=1202'; s.async = true;
    s.onload = function () { document.dispatchEvent(new Event('mx-data')); cb(); };
    document.head.appendChild(s);
  }

  var api = null;
  function boot() {
    if (booted) return; booted = true;
    var D = window.CENTERS, P = D.pts, N = P.length;
    var SHOWN = 28200;   /* 34판: 홈 숫자 카드와 같은 수(전국 운동 시설 직접 집계). 진단 프로그램 결과 23,225곳(D.total)은 세팅 비율 계산에만 쓴다 */
    var LON0 = 127.8, LAT0 = 36.0, CL = Math.cos(36 * Math.PI / 180);
    var WX = (127.92 - LON0) * CL, WY = -(37.342 - LAT0);
    var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, seg = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
    var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
    // v=3d 설정 그대로
    var C = { DUR: 9.5, reveal: [0.4, 3.2], scan: [3.2, 5.4], zoom: [0.4, 7.6], txtOut: 6.1, fin: [6.9, 7.4], fast: true, calm: true, ring: 'once',
      cam: function (t) { var a = seg(t, 0, 7.8); var z = Math.pow(a, 3.4); return { rot: -6 + 16 * a, tilt: 28 + 16 * a, zoom: 1 + z * 4.6, cx: WX * z, cy: 0.1 * (1 - z) + WY * z, ox: .62 - .12 * z, oy: .55 + .05 * z }; } };
    var DUR = C.DUR;
    var cv = document.getElementById('mx-cv'), cx = cv.getContext('2d');
    var W = 0, H = 0, DPR = 1;
    function resize() { DPR = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    resize();
    var s = 20261202; var rnd = function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    var X = new Float32Array(N), Y = new Float32Array(N), SC = new Float32Array(N), ORD = new Float32Array(N), PH = new Float32Array(N), HUE = new Uint8Array(N);
    var i, j, k;
    for (i = 0; i < N; i++) { X[i] = (P[i][0] - LON0) * CL; Y[i] = -(P[i][1] - LAT0); SC[i] = P[i][2]; PH[i] = rnd() * 6.283; HUE[i] = Math.floor(rnd() * 5); }
    var idx = []; for (i = 0; i < N; i++) idx.push(i);
    for (i = N - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); var tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp; }
    for (k = 0; k < N; k++) ORD[idx[k]] = k / N;
    var NB = new Int32Array(N).fill(-1);
    (function () { var cell = 0.06, g = new Map(); for (var i = 0; i < N; i++) { var kk = Math.floor(X[i] / cell) + ',' + Math.floor(Y[i] / cell); (g.get(kk) || g.set(kk, []).get(kk)).push(i); }
      for (i = 0; i < N; i++) { var gx = Math.floor(X[i] / cell), gy = Math.floor(Y[i] / cell), best = 1e9, bj = -1;
        for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var L = g.get((gx + a) + ',' + (gy + b)); if (!L) continue; for (var q = 0; q < L.length; q++) { var jj = L[q]; if (jj === i) continue; var d = (X[i] - X[jj]) * (X[i] - X[jj]) + (Y[i] - Y[jj]) * (Y[i] - Y[jj]); if (d < best && d > 1e-9) { best = d; bj = jj; } } }
        NB[i] = bj; } })();
    var c1 = 0, c2 = 0, c3 = 0; for (i = 0; i < N; i++) { if (SC[i] >= 0.75) c1++; else if (SC[i] >= 0.5) c2++; else c3++; }
    var pct = function (v) { return Math.round(v / N * 100) + '%'; };
    var $ = function (id) { return document.getElementById(id); };
    $('mx-lg1').textContent = pct(c1); $('mx-lg2').textContent = pct(c2); $('mx-lg3').textContent = pct(c3);
    var BLUES = [[56, 214, 255], [74, 157, 255], [58, 92, 255], [120, 200, 255], [150, 140, 255]];
    var scoreRGB = function (v) { return v >= 0.75 ? [168, 240, 255] : (v >= 0.5 ? [74, 157, 255] : [123, 108, 255]); };
    function sprite(r, g, b) { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'); var gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',1)'); gr.addColorStop(0.25, 'rgba(' + r + ',' + g + ',' + b + ',.35)'); gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; }
    /* 34판: 네모 대신 가장자리가 부드러운 작은 원 */
    function dot(r, g, b) { var c = document.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d'); var gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(' + r + ',' + g + ',' + b + ',1)'); gr.addColorStop(0.62, 'rgba(' + r + ',' + g + ',' + b + ',.85)'); gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return c; }
    var DOT_B = BLUES.map(function (c) { return dot(c[0], c[1], c[2]); }), DOT_S = [[168, 240, 255], [74, 157, 255], [123, 108, 255]].map(function (c) { return dot(c[0], c[1], c[2]); });
    var SPR_B = BLUES.map(function (c) { return sprite(c[0], c[1], c[2]); }), SPR_S = [[168, 240, 255], [74, 157, 255], [123, 108, 255]].map(function (c) { return sprite(c[0], c[1], c[2]); }), SPR_W = sprite(220, 245, 255);
    var STARS = []; for (i = 0; i < 220; i++) STARS.push([rnd(), rnd(), rnd() * 1.2 + 0.2, rnd() * 6.283]);
    var LASERS = []; for (i = 0; i < 70; i++) LASERS.push({ j: Math.floor(rnd() * N), t: rnd(), len: 0.18 + rnd() * 0.22, side: rnd() < .5 ? -1 : 1 });
    function show(id, a, dy) { var e = $(id); e.style.opacity = a; if (dy !== undefined) e.style.translate = '0 ' + dy + 'px'; e.style.pointerEvents = a > 0.6 && id === 'mx-cta' ? 'auto' : ''; }
    var sx = new Float32Array(N), sy = new Float32Array(N), ss = new Float32Array(N);

    function render(t) {
      cx.clearRect(0, 0, W, H);
      var cam = C.cam(t);
      var rot = cam.rot * Math.PI / 180, tilt = cam.tilt * Math.PI / 180;
      var kk = Math.min(W, H) * 0.19 * cam.zoom, ox = W * (H > W ? 0.5 : cam.ox), oy = H * cam.oy, f = 3.2;   /* 세로 칸(휴대폰)에선 한반도가 오른쪽으로 잘려 가운데로만 옮긴다 */
      var cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt), zs = 1 / cam.zoom;
      var proj = function (x0, y0) { var x = x0 - cam.cx, y = y0 - cam.cy; var rx = x * cr - y * sr, ry = x * sr + y * cr; var p = f / (f + ry * st * zs); return [ox + rx * kk * p, oy + ry * ct * kk * p, p]; };
      var i, r;
      for (i = 0; i < N; i++) { r = proj(X[i], Y[i]); sx[i] = r[0]; sy[i] = r[1]; ss[i] = r[2]; }
      cx.globalCompositeOperation = 'lighter';
      for (i = 0; i < STARS.length; i++) { var s0 = STARS[i]; var a0 = 0.15 + 0.25 * (0.5 + 0.5 * Math.sin(t * 1.7 + s0[3])); cx.fillStyle = 'rgba(150,200,255,' + a0 + ')'; cx.fillRect(s0[0] * W, s0[1] * H, s0[2], s0[2]); }
      var reveal = seg(t, C.reveal[0], C.reveal[1]), revSpan = C.reveal[1] - C.reveal[0];
      var scan = seg(t, C.scan[0], C.scan[1]), scanY = -2.6 + scan * 5.6;
      var zoomFade = seg(t, C.zoom[0], C.zoom[1]);
      cx.lineWidth = 0.45; cx.strokeStyle = 'rgba(74,157,255,' + (0.2 * (1 - zoomFade * 0.4)) + ')'; cx.beginPath();
      for (i = 0; i < N; i++) { var jn = NB[i]; if (jn < 0 || ORD[i] > reveal || ORD[jn] > reveal) continue; cx.moveTo(sx[i], sy[i]); cx.lineTo(sx[jn], sy[jn]); }
      cx.stroke();
      var dotR = 0.75 * (0.9 + 0.18 * Math.log2(cam.zoom + 1));   /* 34판: 점을 작고 둥글게(대표님 「굵을수록 촌스럽다」) */
      for (i = 0; i < N; i++) {
        var o = ORD[i]; if (o > reveal) continue;
        if (sx[i] < -20 || sx[i] > W + 20 || sy[i] < -20 || sy[i] > H + 20) continue;
        var age = t - (C.reveal[0] + o * revSpan);
        var scanned = scan > 0 && Y[i] < scanY;
        var near = scan > 0 && scan < 1 && Math.abs(Y[i] - scanY) < 0.1;
        var tw = 0.62 + 0.38 * Math.sin(t * 1.9 + PH[i]) * Math.sin(t * 0.8 + PH[i] * 1.7);   /* 끝나도 하나하나 은은하게 반짝 */
        r = dotR * ss[i];
        var spr, ci;
        if (scanned) { ci = SC[i] >= 0.75 ? 0 : (SC[i] >= 0.5 ? 1 : 2); spr = SPR_S[ci]; } else { ci = HUE[i]; spr = SPR_B[ci]; }
        var gl = (near ? 7 : 4.2) * r * (scanned && ci === 0 ? 1.15 : 1);
        cx.globalAlpha = (near ? 0.34 : 0.13) * tw; cx.drawImage(spr, sx[i] - gl / 2, sy[i] - gl / 2, gl, gl);
        if (age >= 0 && age < 0.22) { var fl = 1 - age / 0.22; var g2 = r * 6 * fl + 2; cx.globalAlpha = 0.45 * fl; cx.drawImage(SPR_W, sx[i] - g2 / 2, sy[i] - g2 / 2, g2, g2); }
        var dd = r * 2.6; cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 0.95 * tw; cx.drawImage(scanned ? DOT_S[ci] : DOT_B[ci], sx[i] - dd / 2, sy[i] - dd / 2, dd, dd);
        cx.globalAlpha = 1; cx.globalCompositeOperation = 'lighter';
        if (near && (i % 3 === 0)) { var Lx = r * 7; cx.strokeStyle = 'rgba(200,240,255,.75)'; cx.lineWidth = 0.8; cx.beginPath(); cx.moveTo(sx[i] - Lx, sy[i]); cx.lineTo(sx[i] + Lx, sy[i]); cx.moveTo(sx[i], sy[i] - Lx); cx.lineTo(sx[i], sy[i] + Lx); cx.stroke(); }
      }
      if (scan > 0 && scan < 1) {
        var pts = []; for (var xx = -3.2; xx <= 3.2; xx += 0.2) pts.push(proj(xx, scanY));
        var path = function () { cx.beginPath(); pts.forEach(function (p, n) { if (n) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]); }); };
        path(); cx.strokeStyle = 'rgba(58,92,255,0.1)'; cx.lineWidth = 14; cx.stroke();
        path(); cx.strokeStyle = 'rgba(56,214,255,0.28)'; cx.lineWidth = 5; cx.stroke();
        path(); cx.strokeStyle = 'rgba(225,250,255,0.95)'; cx.lineWidth = 1; cx.stroke();
        for (i = 0; i < LASERS.length; i++) { var L = LASERS[i]; var ph = (t * 2.4 + L.t) % 1; if (ph > L.len) continue; var jj = L.j; if (Math.abs(Y[jj] - scanY) > 0.9 || ORD[jj] > reveal) continue;
          var a = 1 - ph / L.len; var src = proj(X[jj] + L.side * 0.5, scanY);
          cx.strokeStyle = 'rgba(120,220,255,' + (0.65 * a) + ')'; cx.lineWidth = 1.1; cx.beginPath(); cx.moveTo(src[0], src[1]); cx.lineTo(sx[jj], sy[jj]); cx.stroke();
          var g3 = 10 + 14 * a; cx.globalAlpha = a; cx.drawImage(SPR_W, sx[jj] - g3 / 2, sy[jj] - g3 / 2, g3, g3); cx.globalAlpha = 1; }
      }
      var showW = seg(t, C.zoom[0] + 1, C.zoom[1]);
      if (showW > 0) { var w = proj(WX, WY); var t0 = C.zoom[1] - 0.6, e = seg(t, t0, t0 + 1.1);
        if (e > 0 && e < 1) { cx.strokeStyle = 'rgba(168,240,255,' + (0.9 * (1 - e)) + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(w[0], w[1], 10 + 90 * easeOut(e), 0, 6.283); cx.stroke(); }
        cx.strokeStyle = 'rgba(120,210,255,' + (0.7 * showW) + ')'; cx.lineWidth = 1.4; cx.beginPath(); cx.arc(w[0], w[1], 14, 0, 6.283); cx.stroke();
        var g4 = 26; cx.globalAlpha = showW; cx.drawImage(SPR_W, w[0] - g4 / 2, w[1] - g4 / 2, g4, g4); cx.globalAlpha = 1; }
      cx.globalCompositeOperation = 'source-over';
      var out = 1 - seg(t, C.txtOut, C.txtOut + 0.6);
      var aI = seg(t, 0.15, 0.6) * out; show('mx-eyebrow', aI); show('mx-title', aI);
      show('mx-counter', seg(t, C.reveal[0] - 0.2, C.reveal[0] + 0.4) * out);
      if (scan <= 0) { $('mx-num').textContent = Math.floor(reveal * N).toLocaleString('ko-KR'); $('mx-lbl').textContent = '곳을 지도에 찍는 중'; }
      /* 훑기가 끝나기 전에 28,200에 닿고, 사라질 때까지 그대로 */
      else { $('mx-num').textContent = Math.round(easeOut(seg(t, C.scan[0], C.scan[1] - 0.5)) * SHOWN).toLocaleString('ko-KR'); $('mx-lbl').textContent = '곳 · 전국 운동 시설 직접 집계'; }
      show('mx-legend', seg(t, C.scan[0] + 0.4, C.scan[0] + 1.1) * out);
      var aF = seg(t, C.fin[0], C.fin[1]); show('mx-final', aF, (1 - aF) * 14);
      stage.style.setProperty('--veil', aF.toFixed(3));   /* 끝 문구가 뜰 때 위쪽을 어둡게 깔아 글씨가 점에 묻히지 않게 */
      show('mx-note', seg(t, 1, 2));
    }
    var lastT = 0;
    window.addEventListener('resize', function () { resize(); render(lastT); });
    /* 34판: 끝나도 멈춘 그림이 아니라 별·점이 반짝이며 살아 있다. 화면 밖이면 쉬고, 완전히 벗어났다 돌아오면 처음부터 다시 */
    var raf = 0, t0 = 0, vis = false;
    function loop() {
      if (!vis) { raf = 0; return; }
      /* 35판: 1.65배 빨리 감기 — 28,200은 약 3초, 끝 문구는 약 4.5초. 다 끝난 뒤의 반짝임은 원래 빠르기 */
      var real = (performance.now() - t0) / 1000, K = 1.65;
      var t = Math.min(real * K, DUR) + Math.max(0, real - DUR / K); lastT = t; render(t);
      if (t >= DUR) stage.classList.add('done');
      raf = requestAnimationFrame(loop);
    }
    api = {
      enter: function (fresh) {
        if (still) { lastT = DUR; render(DUR); return; }
        vis = true; if (fresh) { t0 = performance.now(); stage.classList.remove('done'); }
        if (!raf) raf = requestAnimationFrame(loop);
      },
      leave: function () { vis = false; },
      render: render, DUR: DUR
    };
    window.__mx = api;
    render(0);
    if (wantStart) start();
  }
  var gone = true;   /* 칸이 화면에서 완전히 벗어난 적이 있으면 다음에 들어올 때 처음부터 */
  function start() {
    wantStart = true;
    if (!api) return;
    api.enter(gone); gone = false;
  }
  if (!('IntersectionObserver' in window)) { loadData(function () { boot(); start(); }); return; }
  /* 칸이 첫 화면 바로 아래라, 처음 여는 순간이 아니라 화면이 다 뜬 뒤(+1.5초)부터 「가까워지면 불러 두기」를 켠다 */
  var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { near.disconnect(); loadData(boot); } }); }, { rootMargin: '300px 0px' });
  var arm = function () { setTimeout(function () { near.observe(stage); }, 1500); };
  if (document.readyState === 'complete') arm(); else window.addEventListener('load', arm, { once: true });
  var seen = new IntersectionObserver(function (es) { es.forEach(function (e) {
    if (e.isIntersecting && e.intersectionRatio >= 0.25) loadData(function () { boot(); start(); });   /* 35판: 칸이 1/4만 보여도 시작 → 스크롤하는 동안 이미 돌고 있다 */
    else if (!e.isIntersecting) { gone = true; wantStart = false; if (api) api.leave(); }
  }); }, { threshold: [0, 0.25] });
  seen.observe(stage);
})();
