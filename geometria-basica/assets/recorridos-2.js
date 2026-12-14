/* Geometría Básica — motor de recorridos (pregunta → explore → descubra → teorema → retos)
   y los recorridos de 3.5, 5.5, 6.2 y 4.6. Requiere recorridos.js (que los monta). */
(function () {
  'use strict';
  var R = window.RECORRIDOS = window.RECORRIDOS || {};
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var PI = Math.PI;

  /* ---------------- utilidades ---------------- */
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fmt(x, d) { if (d == null) d = 1; var f = Math.pow(10, d), s = (Math.round(x * f) / f).toFixed(d); if (/^-0(\.0*)?$/.test(s)) s = s.slice(1); return s.replace('.', ',').replace('-', '−'); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(t) { t = clamp(t, 0, 1); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(function (x) { return x + x; }).join(''); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mezcla(c1, c2, t) { var a = hex(c1), b = hex(c2); return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * t); }).join(',') + ')'; }
  function rgba(c, al) { return 'rgba(' + hex(c).join(',') + ',' + al + ')'; }
  var G = {
    d: function (a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); },
    m: function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; },
    l: function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; },
    s: function (a, b) { return [a[0] - b[0], a[1] - b[1]]; },
    a: function (a, b) { return [a[0] + b[0], a[1] + b[1]]; },
    k: function (a, k) { return [a[0] * k, a[1] * k]; },
    u: function (v) { var n = Math.hypot(v[0], v[1]) || 1; return [v[0] / n, v[1] / n]; },
    dir: function (V, X) { return Math.atan2(X[1] - V[1], X[0] - V[0]); },
    giro: function (a) { a = a % (2 * PI); if (a > PI) a -= 2 * PI; if (a <= -PI) a += 2 * PI; return a; },
    ang: function (V, X, Y) { var u = [X[0] - V[0], X[1] - V[1]], v = [Y[0] - V[0], Y[1] - V[1]]; var c = (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1])) || 1); return Math.acos(clamp(c, -1, 1)) * 180 / PI; },
    area: function (P) { var s = 0; for (var i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; },
    proy: function (p, a, b) { var v = [b[0] - a[0], b[1] - a[1]]; return ((p[0] - a[0]) * v[0] + (p[1] - a[1]) * v[1]) / (v[0] * v[0] + v[1] * v[1]); },
    pie: function (p, a, b) { return G.l(a, b, G.proy(p, a, b)); },
    cg: function (P) { return [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3]; }
  };

  /* ---------------- pincel ---------------- */
  var SERIF = '"Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif', SANS = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var D = {
    camino: function (g, P) { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); },
    pol: function (g, P, col, o) {
      o = o || {};
      var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; });
      if (o.sombra !== false) { g.save(); g.shadowColor = o.sc || 'rgba(40,25,10,.3)'; g.shadowBlur = o.blur || 14; g.shadowOffsetY = o.dy == null ? 6 : o.dy; g.shadowOffsetX = o.dx || 0; D.camino(g, P); g.fillStyle = col; g.fill(); g.restore(); }
      var gr = g.createLinearGradient(Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys));
      gr.addColorStop(0, mezcla(col, '#ffffff', .3)); gr.addColorStop(1, mezcla(col, '#000000', .08));
      D.camino(g, P); g.fillStyle = o.plano ? col : gr; g.fill();
      if (o.borde !== false) { g.lineJoin = 'round'; g.strokeStyle = o.borde || mezcla(col, '#000000', .38); g.lineWidth = o.lw || 2; g.stroke(); }
    },
    tinte: function (g, P, c) { D.camino(g, P); g.fillStyle = c; g.fill(); },
    seg: function (g, a, b, col, lw, dash) { g.save(); g.strokeStyle = col; g.lineWidth = lw || 2; g.lineCap = 'round'; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.restore(); },
    punto: function (g, p, col, r) { g.save(); g.fillStyle = col || '#222'; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.arc(p[0], p[1], r || 4.5, 0, 2 * PI); g.fill(); g.stroke(); g.restore(); },
    etq: function (g, t, x, y, col, tam, halo) { g.save(); g.font = 'italic ' + (tam || 20) + 'px ' + SERIF; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4.5; g.strokeStyle = halo || 'rgba(255,255,255,.92)'; g.strokeText(t, x, y); g.fillStyle = col || '#222'; g.fillText(t, x, y); g.restore(); },
    rotulo: function (g, t, x, y, col, tam, peso, halo) { g.save(); g.font = (peso || 600) + ' ' + (tam || 13) + 'px ' + SANS; g.textAlign = 'center'; g.textBaseline = 'middle'; if (halo) { g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = halo; g.strokeText(t, x, y); } g.fillStyle = col || '#333'; g.fillText(t, x, y); g.restore(); },
    burbuja: function (g, t, x, y, col, tinta) {
      g.save(); g.font = '700 14px ' + SANS; var w = g.measureText(t).width + 16;
      g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
      g.beginPath(); if (g.roundRect) g.roundRect(x - w / 2, y - 12, w, 24, 12); else g.rect(x - w / 2, y - 12, w, 24); g.fill();
      g.shadowColor = 'transparent'; g.fillStyle = tinta || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + .5); g.restore();
    },
    sector: function (g, c, r, a0, sw, fill, stroke, lw, dash) {
      g.save(); g.beginPath(); g.moveTo(c[0], c[1]); g.arc(c[0], c[1], r, a0, a0 + sw, sw < 0); g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { if (dash) g.setLineDash(dash); g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); }
      g.restore();
    },
    ang: function (g, V, X, Y, r, col, o) {
      o = o || {};
      var a0 = G.dir(V, X), sw = G.giro(G.dir(V, Y) - a0);
      if (o.recto) {
        var u = G.k(G.u(G.s(X, V)), r * .55), v = G.k(G.u(G.s(Y, V)), r * .55);
        g.save(); g.beginPath(); g.moveTo(V[0] + u[0], V[1] + u[1]); g.lineTo(V[0] + u[0] + v[0], V[1] + u[1] + v[1]); g.lineTo(V[0] + v[0], V[1] + v[1]); g.strokeStyle = col; g.lineWidth = 2; g.stroke(); g.restore();
      } else D.sector(g, V, r, a0, sw, rgba(col, o.alfa || .28), col, 2.2);
      if (o.txt) { var am = a0 + sw / 2, rr = r + (o.sep || 15), x = V[0] + rr * Math.cos(am), y = V[1] + rr * Math.sin(am); if (o.burbuja) D.burbuja(g, o.txt, x, y, col, '#fff'); else D.etq(g, o.txt, x, y, col, o.tam || 17); }
    },
    marcas: function (g, a, b, n, col) {
      var m = G.m(a, b), u = G.u(G.s(b, a)), p = [-u[1], u[0]];
      g.save(); g.strokeStyle = col || '#333'; g.lineWidth = 2;
      for (var i = 0; i < n; i++) { var c = G.a(m, G.k(u, (i - (n - 1) / 2) * 5)); g.beginPath(); g.moveTo(c[0] - p[0] * 7, c[1] - p[1] * 7); g.lineTo(c[0] + p[0] * 7, c[1] + p[1] * 7); g.stroke(); }
      g.restore();
    },
    flecha: function (g, a, b, col, lw) {
      var u = G.u(G.s(b, a)), p = [-u[1], u[0]], s = 6 + (lw || 2) * 2;
      D.seg(g, a, G.a(b, G.k(u, -s * .6)), col, lw || 2);
      g.save(); g.fillStyle = col; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - u[0] * s + p[0] * s * .55, b[1] - u[1] * s + p[1] * s * .55); g.lineTo(b[0] - u[0] * s - p[0] * s * .55, b[1] - u[1] * s - p[1] * s * .55); g.closePath(); g.fill(); g.restore();
    },
    manija: function (g, p, col) {
      var s = 1 + 0.1 * Math.sin(performance.now() / 280);
      g.save(); g.strokeStyle = col; g.lineWidth = 2.2; g.fillStyle = rgba(col, .16);
      g.beginPath(); g.arc(p[0], p[1], 15 * s, 0, 2 * PI); g.fill(); g.stroke();
      g.globalAlpha = .45; g.beginPath(); g.arc(p[0], p[1], 21 * s, 0, 2 * PI); g.stroke(); g.restore();
    },
    estrella: function (g, c, r, col) { g.save(); g.beginPath(); for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)); } g.closePath(); g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 6; g.fill(); g.restore(); },
    persona: function (g, p, haciaDonde, ropa, pelo) {
      var t = Math.atan2(haciaDonde[1] - p[1], haciaDonde[0] - p[0]);
      g.save(); g.translate(p[0], p[1]); g.rotate(t);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(3, 3, 12, 15, 0, 0, 7); g.fill();
      g.fillStyle = ropa || '#2f6e8f'; g.beginPath(); g.ellipse(0, 0, 9, 14, 0, 0, 7); g.fill();
      g.fillStyle = '#e8b48c'; g.beginPath(); g.arc(1, 0, 6.5, 0, 7); g.fill();
      g.fillStyle = pelo || '#3b2a1e'; g.beginPath(); g.arc(-1, 0, 6.5, PI / 2, PI * 1.5); g.fill();
      g.restore();
    },
    fondo: function (g, W, H, tipo, o) {
      o = o || {};
      var i, j, gr;
      if (tipo === 'papel') {
        g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(60,110,190,.13)'; g.lineWidth = 1;
        for (i = 24; i < H; i += 24) { g.beginPath(); g.moveTo(0, i + .5); g.lineTo(W, i + .5); g.stroke(); }
        for (i = 24; i < W; i += 24) { g.beginPath(); g.moveTo(i + .5, 0); g.lineTo(i + .5, H); g.stroke(); }
        g.strokeStyle = 'rgba(220,80,80,.35)'; g.beginPath(); g.moveTo(54.5, 0); g.lineTo(54.5, H); g.stroke();
      } else if (tipo === 'mapa') {
        g.fillStyle = '#ece5d3'; g.fillRect(0, 0, W, H);
        for (i = 0; i < 150; i++) {
          var x = rnd(i) * W, y = rnd(i + 500) * H, w = 14 + rnd(i + 900) * 16, hh = 12 + rnd(i + 1300) * 12;
          g.fillStyle = ['#d8c9ae', '#cdbb9c', '#e2d4ba', '#c9a98a'][i % 4]; g.fillRect(x, y, w, hh);
          g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(x + 2, y + hh, w, 3);
        }
        (o.parques || []).forEach(function (p, k) {
          g.save(); g.fillStyle = '#c7dea6'; g.strokeStyle = '#a9c784'; g.lineWidth = 2; g.beginPath(); if (g.roundRect) g.roundRect(p[0], p[1], p[2], p[3], 14); else g.rect(p[0], p[1], p[2], p[3]); g.fill(); g.stroke();
          for (var t = 0; t < 9; t++) { var tx = p[0] + 12 + rnd(k * 40 + t) * (p[2] - 24), ty = p[1] + 12 + rnd(k * 40 + t + 20) * (p[3] - 24); g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.arc(tx + 3, ty + 3, 8, 0, 7); g.fill(); g.fillStyle = ['#7fb35b', '#6aa34a', '#8cc068'][t % 3]; g.beginPath(); g.arc(tx, ty, 8, 0, 7); g.fill(); }
          g.restore();
        });
      } else if (tipo === 'cielo') {
        var S = o.suelo || H * .8;
        gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#9fd3f2'); gr.addColorStop(1, '#eaf6fc'); g.fillStyle = gr; g.fillRect(0, 0, W, S);
        var sol = g.createRadialGradient(W - 90, 70, 10, W - 90, 70, 90); sol.addColorStop(0, 'rgba(255,240,170,1)'); sol.addColorStop(.3, 'rgba(255,225,120,.8)'); sol.addColorStop(1, 'rgba(255,225,120,0)'); g.fillStyle = sol; g.fillRect(W - 190, 0, 190, 170);
        [[120, 70, 1], [330, 45, .8], [520, 95, .7]].forEach(function (n) { g.fillStyle = 'rgba(255,255,255,.9)'; [[0, 0, 26], [24, -10, 22], [48, 0, 24], [22, 8, 22]].forEach(function (b) { g.beginPath(); g.arc(n[0] + b[0] * n[2], n[1] + b[1] * n[2], b[2] * n[2], 0, 7); g.fill(); }); });
        gr = g.createLinearGradient(0, S, 0, H); gr.addColorStop(0, '#8cc56a'); gr.addColorStop(1, '#5f9a45'); g.fillStyle = gr; g.fillRect(0, S, W, H - S);
        g.strokeStyle = 'rgba(40,90,30,.45)'; g.lineWidth = 1.4;
        for (i = 0; i < 120; i++) { var gx = rnd(i) * W, gy = S + 34 + rnd(i + 99) * (H - S - 36); g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx - 2, gy - 6); g.moveTo(gx, gy); g.lineTo(gx + 3, gy - 7); g.stroke(); }
      } else if (tipo === 'cuarto') {
        var P = o.suelo || H * .85;
        gr = g.createLinearGradient(0, 0, 0, P); gr.addColorStop(0, '#f4ead8'); gr.addColorStop(1, '#e6d5b8'); g.fillStyle = gr; g.fillRect(0, 0, W, P);
        for (i = 0; i < W; i += 36) { g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(i, 0, 14, P); }
        g.fillStyle = '#fbf3e4'; g.fillRect(0, P - 26, W, 20); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, P - 6, W, 6);
        for (j = 0, i = P; i < H; i += 20, j++) {
          g.fillStyle = j % 2 ? '#b98352' : '#c28d5a'; g.fillRect(0, i, W, 20);
          g.fillStyle = 'rgba(70,40,15,.35)'; g.fillRect(0, i, W, 1.5);
          for (var x2 = (j * 97) % 160 - 160; x2 < W; x2 += 160) g.fillRect(x2, i, 1.5, 20);
        }
        gr = g.createLinearGradient(0, P, 0, H); gr.addColorStop(0, 'rgba(0,0,0,.18)'); gr.addColorStop(.4, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, P, W, H - P);
      } else if (tipo === 'madera') {
        gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#c08a55'); gr.addColorStop(1, '#9c6a3c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        for (i = 0; i < 46; i++) { var y0 = rnd(i) * H, a = 3 + rnd(i + 7) * 9, f = .004 + rnd(i + 3) * .01; g.strokeStyle = 'rgba(80,45,15,' + (.08 + rnd(i + 11) * .14) + ')'; g.lineWidth = .8 + rnd(i + 5) * 1.6; g.beginPath(); for (var xx = 0; xx <= W; xx += 8) g.lineTo(xx, y0 + a * Math.sin(xx * f + i)); g.stroke(); }
        for (i = 0; i < 5; i++) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, (i + 1) * H / 5.2, W, 2); }
      } else if (tipo === 'salon') {
        gr = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, Math.max(W, H) * .7); gr.addColorStop(0, '#5a3f2c'); gr.addColorStop(1, '#1d130d'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        for (i = 0; i < W + H; i += 28) { g.strokeStyle = 'rgba(255,220,180,.035)'; g.lineWidth = 10; g.beginPath(); g.moveTo(i, 0); g.lineTo(i - H, H); g.stroke(); }
      }
      var v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .45, W / 2, H / 2, Math.max(W, H) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(60,35,10,.16)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    }
  };

  /* ---------------- motor ---------------- */
  var NOMBRES = ['La pregunta', 'Explore', 'Descubra', 'El teorema', 'Retos'];
  function dist(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i]); return Math.sqrt(s); }

  function crear(raiz, cfg) {
    var W = cfg.W || 720, H = cfg.H || 480;
    var st = cfg.estado ? cfg.estado() : {};
    st.etapa = 0; st.prueba = 0; st.notas = [];
    var clave = 'rec-' + cfg.id, mem = {};
    try { mem = JSON.parse(localStorage.getItem(clave) || '{}') || {}; } catch (e) { mem = {}; }
    mem.retos = mem.retos || {};
    function guardar() { try { localStorage.setItem(clave, JSON.stringify(mem)); } catch (e) {} }
    if (cfg.tema) Object.keys(cfg.tema).forEach(function (k) { raiz.style.setProperty('--rc-' + k, cfg.tema[k]); });
    raiz.innerHTML = '';
    var cab = h('div', 'rc2-cab', '<div class="rc2-tit"><span>' + cfg.icono + '</span><div><b>' + cfg.titulo + '</b><small>' + cfg.sub + '</small></div></div>');
    var nav = h('ol', 'rc2-nav');
    NOMBRES.forEach(function (t, i) { var li = h('li', null, '<span>' + (i + 1) + '</span>' + t); li.addEventListener('click', function () { ir(i); }); nav.appendChild(li); });
    cab.appendChild(nav); raiz.appendChild(cab);
    var cuerpo = h('div', 'rc2-cuerpo'), marco = h('div', 'rc2-marco'), cv = h('canvas', 'rc2-canvas'), texto = h('div', 'rc2-texto');
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', cfg.titulo);
    marco.appendChild(cv); cuerpo.appendChild(marco); cuerpo.appendChild(texto); raiz.appendChild(cuerpo);
    var g = cv.getContext('2d'), esc = 1;
    var E = { st: st, W: W, H: H, g: g, texto: texto, raiz: raiz, mem: mem };

    function ajustar() {
      var w = Math.min(marco.clientWidth || W, W); esc = w / W;
      cv.style.width = w + 'px'; cv.style.height = Math.round(H * esc) + 'px';
      cv.width = Math.round(w * DPR); cv.height = Math.round(H * esc * DPR);
      g.setTransform(DPR * esc, 0, 0, DPR * esc, 0, 0);
    }
    var fondoImg = null;
    function fondo() {
      if (!cfg.fondo) return;
      if (!fondoImg) { fondoImg = document.createElement('canvas'); fondoImg.width = W * 2; fondoImg.height = H * 2; var c = fondoImg.getContext('2d'); c.scale(2, 2); D.fondo(c, W, H, cfg.fondo, cfg.fondoOp || {}); }
      g.drawImage(fondoImg, 0, 0, W, H);
    }
    function manijas() { return (cfg.manijas && !st.animando) ? (cfg.manijas(st, E) || []) : []; }
    E.dibujar = function () {
      g.clearRect(0, 0, W, H); fondo();
      g.save(); cfg.dibujar(g, st, E); g.restore();
      manijas().forEach(function (m) { D.manija(g, m.p, m.col || '#e8a317'); });
    };

    /* arrastre */
    var arr = -1;
    function evPt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / esc, (e.clientY - r.top) / esc]; }
    function cual(p) { var ms = manijas(), best = -1, bd = Math.max(24, 20 / esc); ms.forEach(function (m, i) { var d = G.d(p, m.p); if (d < bd) { bd = d; best = i; } }); return best; }
    cv.addEventListener('pointerdown', function (e) { arr = cual(evPt(e)); if (arr >= 0) { cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
    cv.addEventListener('pointermove', function (e) {
      var p = evPt(e);
      if (arr < 0) { cv.style.cursor = cual(p) >= 0 ? 'grab' : 'default'; return; }
      var m = manijas()[arr]; if (m) { m.mover(p); E.alMover(); E.dibujar(); }
    });
    function soltar() { arr = -1; }
    cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
    E._hooks = [];
    E.alMover = function () { E._hooks.forEach(function (f) { f(); }); };
    E.enMover = function (f) { E._hooks.push(f); };

    /* animaciones */
    var anim = 0;
    E.animar = function (ms, f, fin) {
      var tok = ++anim, t0 = performance.now(); st.animando = true;
      function paso(now) { if (tok !== anim) return; var t = clamp((now - t0) / ms, 0, 1); f(t); E.dibujar(); if (t < 1) requestAnimationFrame(paso); else { st.animando = false; E.dibujar(); if (fin) fin(); } }
      requestAnimationFrame(paso);
    };

    /* piezas de las etapas */
    E.p = function (html, cls) { var d = h('div', 'rc2-p' + (cls ? ' ' + cls : ''), html); texto.appendChild(d); return d; };
    E.boton = function (txt, fn, cls, padre) { var b = h('button', 'rc2-btn' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; b.addEventListener('click', fn); (padre || texto).appendChild(b); return b; };
    E.fila = function () { var d = h('div', 'rc2-fila'); texto.appendChild(d); return d; };
    E.siguiente = function (txt) { return E.boton(txt || 'Siguiente →', function () { ir(st.etapa + 1); }, 'prim'); };
    E.apuesta = function (preg, ops) {
      E.p('<p><b>' + preg + '</b></p>');
      var c = h('div', 'rc2-ops'); texto.appendChild(c);
      ops.forEach(function (o) { E.boton(o[1], function () { mem.apuesta = o[0]; mem.apuestaTxt = o[1]; guardar(); ir(1); }, 'op' + (mem.apuesta === o[0] ? ' elegida' : ''), c); });
      E.p('<p class="rc2-nota">Apueste sin pensarlo mucho: enseguida lo va a comprobar.</p>');
    };
    E.recordarApuesta = function () { if (mem.apuestaTxt) E.p('<p class="rc2-nota">Usted apostó: «' + mem.apuestaTxt + '».</p>'); };
    E.pregunta = function (txt, ops, o) {
      E.p('<p><b>' + txt + '</b></p>');
      var c = h('div', 'rc2-ops'), msg = h('div', 'rc2-aviso'), hecho = false; texto.appendChild(c); texto.appendChild(msg);
      ops.forEach(function (op) {
        E.boton(op[1], function () {
          if (op[0] === o.correcta) {
            msg.className = 'rc2-ok'; msg.innerHTML = typeof o.ok === 'function' ? o.ok(st) : o.ok; this.classList.add('elegida');
            if (!hecho) { hecho = true; if (o.alAcertar) o.alAcertar(); }
          } else {
            var m = o.mal; msg.className = 'rc2-aviso';
            msg.innerHTML = (typeof m === 'function' ? m(op[0], st) : (m && typeof m === 'object' ? (m[op[0]] || m.otro) : m)) || 'No es eso. Mire otra vez el dibujo.';
          }
        }, 'op', c);
      });
      return msg;
    };
    E.anotar = function (o) {
      var min = o.min || 3, insistio = false;
      var tabla = h('table', 'rc2-tabla', '<thead><tr>' + o.cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody></tbody>'), tb = tabla.querySelector('tbody');
      var aviso = h('p', 'rc2-aviso');
      var fila = E.fila();
      E.boton(o.boton || '📌 Anotar', function () {
        var err = o.valido && o.valido(st); if (err) { aviso.textContent = err; return; }
        var k = o.sep ? o.sep(st) : null;
        if (k && st.notas.some(function (n) { return n.k && dist(n.k, k) < (o.minSep || 1); })) { aviso.textContent = o.cerca || 'Eso se parece mucho a algo ya anotado: cambie más el dibujo.'; return; }
        st.notas.push({ k: k, f: o.fila(st) }); aviso.textContent = ''; pintar();
      }, '', fila);
      var wrap = h('div', 'rc2-tablawrap'); wrap.appendChild(tabla); texto.appendChild(wrap); texto.appendChild(aviso);
      function pintar() { tb.innerHTML = st.notas.map(function (n) { return '<tr>' + n.f.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join(''); wrap.hidden = !st.notas.length; }
      pintar();
      E.boton(o.siguiente || '¿Qué observa? →', function () {
        if (st.notas.length < min && !insistio) { insistio = true; aviso.textContent = 'Conviene anotar al menos ' + min + ' casos (lleva ' + st.notas.length + '). Si quiere seguir de todos modos, pulse otra vez.'; return; }
        ir(2);
      }, 'prim', fila);
    };
    E.prueba = function (pasos, fin) {
      var caja = h('div', 'rc2-porque', '<ol></ol>'), ol = caja.querySelector('ol'), k = 0; texto.appendChild(caja);
      var b = E.boton('Siguiente paso de la prueba ▸', paso, 'prim', caja);
      function paso() {
        if (k < pasos.length) { ol.appendChild(h('li', null, pasos[k])); k++; st.prueba = k; E.dibujar(); }
        if (k >= pasos.length) { b.remove(); if (fin) fin(caja); else E.boton('Ver el teorema →', function () { ir(3); }, 'prim', caja); }
      }
      paso();
    };
    E.teorema = function (id, html) {
      var caja = document.getElementById(id), num = '', nom = '';
      if (caja) { var bn = caja.querySelector('.bnum'), bm = caja.querySelector('.bnom'); num = bn ? bn.textContent : ''; nom = bm ? bm.textContent.replace(/^\s*·\s*/, '') : ''; }
      E.p('<div class="rc2-teorema"><div class="rc2-tt">' + (nom || num || 'El resultado') + (caja ? ' <a href="#' + id + '">(' + num + ' en el texto)</a>' : '') + '</div><p>' + html + '</p></div>');
    };
    E.retos = function (lista) {
      var cont = h('div', 'rc2-retos'); texto.appendChild(cont);
      var fin = h('p', 'rc2-ok'); fin.hidden = true; texto.appendChild(fin);
      function todos() { if (lista.every(function (r, i) { return mem.retos[i]; })) { fin.hidden = false; fin.innerHTML = '🏆 ¡Recorrido completo! Siga con los ejemplitos al final de la sección.'; } }
      function marcar(i, d, msg) { mem.retos[i] = 1; guardar(); d.classList.add('hecho'); d.querySelector('b').textContent = '✔ ' + lista[i].t; if (msg) d.appendChild(h('p', 'rc2-ok', msg)); todos(); }
      lista.forEach(function (r, i) {
        var d = h('div', 'rc2-reto' + (mem.retos[i] ? ' hecho' : ''), '<b>' + (mem.retos[i] ? '✔ ' : '') + r.t + '</b><p>' + r.txt + '</p>'); cont.appendChild(d);
        var okTxt = function () { return typeof r.ok === 'function' ? r.ok(st) : (r.ok || ''); };
        if (r.accion) { var ba = E.boton(r.accion, function () { r.al(st, E); ba.remove(); E.alMover(); E.dibujar(); }, '', d); }
        if (r.check) E.enMover(function () { if (d.dataset.ok) return; if ((!r.listo || r.listo(st)) && r.check(st)) { d.dataset.ok = 1; marcar(i, d, okTxt()); } });
        if (r.pedir) {
          var lab = h('label', 'rc2-resp', r.pedir + ' <input type="text" inputmode="decimal" autocomplete="off"> ' + (r.unidad || '') + ' ');
          var fb = h('p', 'rc2-aviso');
          var bt = E.boton('Comprobar', function () {
            var x = parseFloat(lab.querySelector('input').value.replace(/\s/g, '').replace('−', '-').replace(',', '.'));
            if (isNaN(x)) { fb.className = 'rc2-aviso'; fb.textContent = 'Escriba un número.'; return; }
            if (Math.abs(x - r.resp) <= (r.tol == null ? 0.01 : r.tol)) { fb.className = 'rc2-ok'; fb.innerHTML = '¡Correcto! ' + okTxt(); if (!d.dataset.ok) { d.dataset.ok = 1; marcar(i, d); } }
            else { fb.className = 'rc2-aviso'; fb.innerHTML = (typeof r.pista === 'function' ? r.pista(x) : r.pista) || 'Todavía no. Revise la cuenta.'; }
          }, 'prim', lab);
          lab.querySelector('input').addEventListener('keydown', function (e) { if (e.key === 'Enter') bt.click(); });
          d.appendChild(lab); d.appendChild(fb);
        }
      });
      todos();
    };

    function ir(i) {
      anim++; st.etapa = i; st.prueba = 0; st.animando = false; E._hooks = [];
      Array.prototype.forEach.call(nav.children, function (li, k) { li.className = k === i ? 'actual' : (k <= (mem.vista || 0) ? 'visto' : ''); });
      mem.vista = Math.max(mem.vista || 0, i); mem.etapa = i; guardar();
      texto.innerHTML = '';
      if (cfg.alEntrar) cfg.alEntrar(i, st, E);
      cfg.etapas[i](E, st);
      E.dibujar();
    }
    E.ir = ir;

    ajustar();
    window.addEventListener('resize', function () { ajustar(); E.dibujar(); });
    ir(clamp(mem.etapa || 0, 0, 4));
    var visible = false;
    function bucle() { if (!visible) return; if (arr < 0 && !st.animando && manijas().length) E.dibujar(); setTimeout(function () { requestAnimationFrame(bucle); }, 90); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { var antes = visible; visible = e.isIntersecting; if (visible && !antes) bucle(); }); }).observe(cv);
    return E;
  }
  window.RC = { crear: crear, G: G, D: D, fmt: fmt, clamp: clamp, ease: ease, rgba: rgba, mezcla: mezcla, rnd: rnd, h: h };

  /* =====================================================================
     3.5 · Las tres esquinas
     ===================================================================== */
  R['los-angulos-del-triangulo'] = function (raiz) {
    var W = 720, H = 440, COL = { a: '#d1495b', b: '#2e86ab', c: '#3c9d5d' }, NOM = { a: 'α', b: 'β', c: 'γ' };
    function angs(st) { return { a: G.ang(st.A, st.B, st.C), b: G.ang(st.B, st.C, st.A), c: G.ang(st.C, st.A, st.B) }; }
    crear(raiz, {
      id: '3-5', icono: '✂️', titulo: 'Recorrido: las tres esquinas', sub: 'Descubra cuánto suman los ángulos de un triángulo · unos 8 minutos',
      tema: { osc: '#12304a', osc2: '#1d4a6e', lienzo: '#e9e1cf', acento: '#1f5f8b', oro: '#d98e04' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { A: [130, 360], B: [600, 372], C: [350, 96], junta: 0 }; },
      alEntrar: function (i, st) { st.junta = 0; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return ['A', 'B', 'C'].map(function (k) {
          return { p: st[k], col: '#1f5f8b', mover: function (q) {
            var v = st[k]; st[k] = [clamp(q[0], 40, W - 40), clamp(q[1], 40, H - 40)];
            if (Math.abs(G.area([st.A, st.B, st.C])) < 1500 || Math.min(G.d(st.A, st.B), G.d(st.B, st.C), G.d(st.C, st.A)) < 70) st[k] = v;
          } };
        });
      },
      dibujar: function (g, st) {
        var A = st.A, B = st.B, C = st.C, an = angs(st), t = ease(st.junta);
        D.pol(g, [A, B, C], '#f6b26b', { borde: '#c0782f', lw: 2.5 });
        var r = Math.min(46, 0.3 * Math.min(G.d(A, B), G.d(B, C), G.d(C, A)));
        var cunas = [['a', A, B, C], ['b', B, C, A], ['c', C, A, B]];
        var u = G.u(G.s(A, B));
        if (st.junta > 0) {
          [cunas[0], cunas[1]].forEach(function (w) { var a0 = G.dir(w[1], w[2]), sw = G.giro(G.dir(w[1], w[3]) - a0); D.sector(g, w[1], r, a0, sw, '#fbf6ea', '#c0782f', 1.5, [4, 4]); });
          if (st.junta >= 1) D.seg(g, G.a(C, G.k(u, 280)), G.a(C, G.k(u, -280)), '#4a4a4a', 1.8, [8, 6]);
        }
        if (st.prueba >= 2) { D.seg(g, A, C, COL.a, 4); D.seg(g, C, G.a(C, G.k(u, 130)), COL.a, 4); D.seg(g, A, G.l(A, B, .35), COL.a, 4); D.ang(g, A, B, C, r + 10, COL.a, { alfa: .12 }); }
        if (st.prueba >= 3) { D.seg(g, B, C, COL.b, 4); D.seg(g, C, G.a(C, G.k(u, -130)), COL.b, 4); D.seg(g, B, G.l(B, A, .35), COL.b, 4); D.ang(g, B, C, A, r + 10, COL.b, { alfa: .12 }); }
        cunas.forEach(function (w) {
          var k = w[0], V = w[1], a0 = G.dir(V, w[2]), sw = G.giro(G.dir(V, w[3]) - a0), c = V, rot = 0;
          if (k !== 'c' && st.junta > 0) { c = G.l(V, C, t); rot = PI * t; }
          if (k !== 'c' && st.junta > 0 && st.junta < 1) { g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 12; g.shadowOffsetY = 8; D.sector(g, c, r, a0 + rot, sw, COL[k]); g.restore(); }
          D.sector(g, c, r, a0 + rot, sw, rgba(COL[k], .9), mezcla(COL[k], '#000000', .3), 1.5);
          var am = a0 + rot + sw / 2;
          D.etq(g, NOM[k], c[0] + r * .6 * Math.cos(am), c[1] + r * .6 * Math.sin(am), '#fff', 17, 'rgba(0,0,0,.35)');
        });
        var cg = G.cg([A, B, C]);
        [['A', A], ['B', B], ['C', C]].forEach(function (v) { var dv = G.u(G.s(v[1], cg)); D.etq(g, v[0], v[1][0] + dv[0] * 24, v[1][1] + dv[1] * 24, '#333', 22); });
        if (st.etapa >= 1 && st.junta === 0) cunas.forEach(function (w) {
          var V = w[1], a0 = G.dir(V, w[2]), sw = G.giro(G.dir(V, w[3]) - a0), am = a0 + sw / 2, rr = r + 26;
          D.burbuja(g, fmt(an[w[0]], 1) + '°', V[0] + rr * Math.cos(am), V[1] + rr * Math.sin(am), COL[w[0]], '#fff');
        });
        if (st.junta >= 1) D.burbuja(g, 'α + β + γ = 180°', C[0], Math.max(18, C[1] - r - 30), '#3d3d3d', '#fff');
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Este triángulo es de cartulina. Arrastre sus vértices para cambiarle la forma.</p>');
          E.apuesta('Si lo estira hasta dejarlo muy alargado, casi plano, ¿qué le pasa a la suma de sus tres ángulos?', [['crece', 'Crece'], ['baja', 'Disminuye'], ['igual', 'No cambia']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Las burbujas miden cada ángulo. Pruebe triángulos bien distintos: uno puntudo, uno obtuso, uno muy alargado. <b>Anote al menos tres.</b></p>');
          E.anotar({ boton: '📌 Anotar este triángulo', cols: ['α', 'β', 'γ', 'α + β + γ'],
            fila: function (st) { var a = angs(st); return [fmt(a.a, 1) + '°', fmt(a.b, 1) + '°', fmt(a.c, 1) + '°', '<b>' + fmt(a.a + a.b + a.c, 1) + '°</b>']; },
            sep: function (st) { var a = angs(st); return [a.a, a.b]; }, minSep: 10 });
        },
        function (E, st) {
          E.p('<p>En todos sus triángulos la suma dio <b>180°</b>. ¿Casualidad? Haga lo que haría con un triángulo de papel: <b>rasgue las esquinas y júntelas</b>.</p>');
          var b = E.boton('✂️ Rasgar y juntar las esquinas', function () {
            b.remove();
            E.animar(1900, function (t) { st.junta = t; }, function () {
              st.junta = 1;
              E.pregunta('¿Qué forman las tres esquinas juntas?', [['llano', 'Un ángulo llano: media vuelta, una línea recta'], ['recto', 'Un ángulo recto'], ['vuelta', 'Una vuelta completa']], {
                correcta: 'llano', ok: '¡Eso! Juntas caben justo sobre una recta: 180°. Veamos por qué pasa con <b>cualquier</b> triángulo.',
                mal: 'Mire la línea punteada que pasa por C: las esquinas encajan sobre ella.',
                alAcertar: function () {
                  E.prueba(['Por C se traza la recta paralela a AB (la punteada). Por el postulado de las paralelas, hay una sola.',
                    'α y el ángulo entre la paralela y CA son <b>alternos internos</b> (la «Z» roja): son iguales.',
                    'Lo mismo pasa con β (la «Z» azul).',
                    'En C quedan α, γ y β uno al lado del otro sobre la paralela: forman un ángulo llano. Por tanto, <b>α + β + γ = 180°</b>.']);
                } });
            });
          }, 'prim');
        },
        function (E) {
          E.teorema('e3-5-1', 'En todo triángulo, la suma de las medidas de los tres ángulos interiores es 180°.');
          E.p('<p>De aquí salen cosas que usará todo el tiempo: cada ángulo de un equilátero mide 60°, los dos agudos de un triángulo rectángulo suman 90° y el ángulo exterior es la suma de los dos interiores no adyacentes.</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Un ángulo recto en C', txt: 'Mueva los vértices hasta que γ mida 90°. Fíjese entonces en α + β.', check: function (st) { return Math.abs(angs(st).c - 90) < 0.8; }, ok: '¡Recto! Ahora α + β = 90°: los agudos de un triángulo rectángulo son complementarios.' },
            { t: 'Isósceles de 120°', txt: 'Logre que γ mida 120° y que α y β sean iguales.', check: function (st) { var a = angs(st); return Math.abs(a.c - 120) < 1.2 && Math.abs(a.a - a.b) < 1.2; }, ok: 'Cada uno de los otros dos mide 30°: (180° − 120°) ÷ 2.' },
            { t: 'Sin transportador', txt: 'En un triángulo, α = 48° y β = 67°. ¿Cuánto mide γ?', pedir: 'γ =', unidad: '°', resp: 65, ok: '180° − 48° − 67° = 65°.', pista: 'Los tres suman 180°.' },
            { t: 'El ángulo exterior', txt: 'Si α = 50° y β = 70°, ¿cuánto mide el ángulo exterior en C (entre BC prolongado y CA)?', pedir: 'exterior =', unidad: '°', resp: 120, ok: 'El exterior es α + β = 120°: suplementario de γ = 60°.', pista: 'Primero halle γ; el exterior es su suplemento.' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     5.5 · Pitágoras con baldosas
     ===================================================================== */
  R['el-teorema-de-pitagoras-por-areas'] = function (raiz) {
    var W = 720, H = 600, u = 26, C = [300, 382];
    var CA = { a: ['#d9734e', '#c9623e'], b: ['#4f86c6', '#3f74b3'], c: ['#5fae7a', '#4c9867'] };
    function pts(st) { return { A: [C[0] + st.a * u, C[1]], B: [C[0], C[1] - st.b * u], n: [st.b * u, -st.a * u], c: Math.hypot(st.a, st.b) }; }
    function piso(g, P, O, ex, ey, nn, cols) {
      g.save(); g.shadowColor = 'rgba(60,40,20,.3)'; g.shadowBlur = 14; g.shadowOffsetY = 6; D.camino(g, P); g.fillStyle = cols[0]; g.fill(); g.restore();
      g.save(); D.camino(g, P); g.clip();
      for (var i = 0; i < nn; i++) for (var j = 0; j < nn; j++) {
        var q = G.a(O, G.a(G.k(ex, i), G.k(ey, j))), Q = [q, G.a(q, ex), G.a(G.a(q, ex), ey), G.a(q, ey)];
        D.camino(g, Q); g.fillStyle = mezcla((i + j) % 2 ? cols[0] : cols[1], '#ffffff', rnd(i * 7 + j * 13 + nn) * .14); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.stroke();
      }
      var gr = g.createLinearGradient(P[0][0], P[0][1], P[2][0], P[2][1]); gr.addColorStop(0, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(0,0,0,.08)'); D.camino(g, P); g.fillStyle = gr; g.fill();
      g.restore(); D.camino(g, P); g.strokeStyle = mezcla(cols[0], '#000000', .35); g.lineWidth = 2; g.stroke();
    }
    function patio(g, st) {
      var p = pts(st), A = p.A, B = p.B, n = p.n, a = st.a, b = st.b, c = p.c;
      piso(g, [C, A, [A[0], A[1] + a * u], [C[0], C[1] + a * u]], C, [u, 0], [0, u], Math.ceil(a), CA.a);
      piso(g, [C, B, [B[0] - b * u, B[1]], [C[0] - b * u, C[1]]], C, [0, -u], [-u, 0], Math.ceil(b), CA.b);
      piso(g, [A, B, G.a(B, n), G.a(A, n)], A, G.k(G.u(G.s(B, A)), u), G.k(G.u(n), u), Math.ceil(c), CA.c);
      D.pol(g, [C, A, B], '#fff7e6', { borde: '#5b4636', lw: 2.5, blur: 10 });
      D.ang(g, C, A, B, 22, '#5b4636', { recto: true });
      D.etq(g, 'a', (C[0] + A[0]) / 2, C[1] - 15, '#7a3418', 20, 'rgba(255,247,230,.95)');
      D.etq(g, 'b', C[0] + 14, (C[1] + B[1]) / 2, '#1d4b80', 20, 'rgba(255,247,230,.95)');
      var mAB = G.m(A, B), haciaC = G.u(G.s(C, mAB));
      D.etq(g, 'c', mAB[0] + haciaC[0] * 16, mAB[1] + haciaC[1] * 16, '#22603a', 20, 'rgba(255,247,230,.95)');
      D.etq(g, 'A', A[0] + 16, A[1] + 16, '#333', 19); D.etq(g, 'B', B[0] - 16, B[1] - 14, '#333', 19); D.etq(g, 'C', C[0] - 14, C[1] + 16, '#333', 19);
      var ini = st.etapa === 0;
      D.burbuja(g, ini ? 'a²' : 'a² = ' + fmt(a * a, 1), C[0] + a * u / 2, C[1] + a * u / 2, '#9c3d1e', '#fff');
      D.burbuja(g, ini ? 'b²' : 'b² = ' + fmt(b * b, 1), C[0] - b * u / 2, C[1] - b * u / 2, '#1d4b80', '#fff');
      var cc = G.a(mAB, G.k(n, .5));
      D.burbuja(g, ini ? 'c²' : 'c² = ' + fmt(c * c, 1), cc[0], cc[1], '#22603a', '#fff');
      if (!ini) D.rotulo(g, 'cada baldosa = 1 unidad de área', 610, 584, 'rgba(60,40,20,.65)', 12, 500);
    }
    function marco(g, st) {
      var a = st.a, b = st.b, s = a + b, L = 340, k = L / s, O = [(W - L) / 2, 150];
      function P(x, y) { return [O[0] + x * k, O[1] + y * k]; }
      var M = [P(0, 0), P(s, 0), P(s, s), P(0, s)], t = st.mov;
      g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.fillStyle = '#fffaf0'; D.camino(g, M); g.fill(); g.restore();
      if (t < 0.02) { D.tinte(g, [P(a, 0), P(s, a), P(b, s), P(0, b)], rgba(CA.c[0], .6)); D.burbuja(g, 'c²', O[0] + L / 2, O[1] + L / 2, '#22603a'); }
      if (t > 0.98) {
        D.tinte(g, [P(0, 0), P(a, 0), P(a, a), P(0, a)], rgba(CA.a[0], .65)); D.burbuja(g, 'a²', P(a / 2, a / 2)[0], P(a / 2, a / 2)[1], '#9c3d1e');
        D.tinte(g, [P(a, a), P(s, a), P(s, s), P(a, s)], rgba(CA.b[0], .65)); D.burbuja(g, 'b²', P(a + b / 2, a + b / 2)[0], P(a + b / 2, a + b / 2)[1], '#1d4b80');
      }
      var T = [[[0, 0], [a, 0], [0, b]], [[s, 0], [s, a], [a, 0]], [[s, s], [s, a], [b, s]], [[0, s], [b, s], [0, b]]];
      var mov = [[0, a], [0, 0], [-b, 0], [a, -b]];
      var tt = [ease(t * 3), 0, ease(t * 3 - 1), ease(t * 3 - 2)];
      T.forEach(function (tri, i) { var d = [mov[i][0] * tt[i], mov[i][1] * tt[i]]; D.pol(g, tri.map(function (p) { return P(p[0] + d[0], p[1] + d[1]); }), '#f6c177', { borde: '#9a6a2a', lw: 1.8, blur: tt[i] > 0 && tt[i] < 1 ? 16 : 6, dy: tt[i] > 0 && tt[i] < 1 ? 9 : 3 }); });
      g.save(); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#8a5a2b'; D.camino(g, [P(0, 0), P(s, 0), P(s, s), P(0, s)]); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#c08a55'; g.stroke(); g.restore();
      D.etq(g, 'a', P(a / 2, 0)[0], O[1] - 22, '#7a3418', 20); D.etq(g, 'b', P(a + b / 2, 0)[0], O[1] - 22, '#1d4b80', 20);
      D.seg(g, [O[0], O[1] - 10], [P(a, 0)[0] - 3, O[1] - 10], '#7a3418', 1.5); D.seg(g, [P(a, 0)[0] + 3, O[1] - 10], [O[0] + L, O[1] - 10], '#1d4b80', 1.5);
      D.rotulo(g, 'Marco cuadrado de lado a + b, con cuatro copias del triángulo', W / 2, 92, '#4a3a2a', 15, 600);
      if (st.prueba >= 3) D.burbuja(g, 'c² = a² + b²', W / 2, O[1] + L + 46, '#22603a');
    }
    function snap(x) { x = clamp(x, 1.5, 7); return Math.abs(x - Math.round(x)) < 0.12 ? Math.round(x) : Math.round(x * 10) / 10; }
    crear(raiz, {
      id: '5-5', icono: '🧱', titulo: 'Recorrido: las baldosas de Pitágoras', sub: 'Descubra la relación entre los tres cuadrados · unos 10 minutos',
      tema: { osc: '#3a2016', osc2: '#5a3322', lienzo: '#f1e8d6', acento: '#9c3d1e', oro: '#d98e04' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { a: 5.2, b: 3.6, mov: 0 }; },
      alEntrar: function (i, st) { st.mov = 0; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var p = pts(st);
        return [{ p: p.A, col: '#9c3d1e', mover: function (q) { st.a = snap((q[0] - C[0]) / u); } }, { p: p.B, col: '#1d4b80', mover: function (q) { st.b = snap((C[1] - q[1]) / u); } }];
      },
      dibujar: function (g, st) { if (st.etapa === 2) marco(g, st); else patio(g, st); },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Sobre cada lado de este triángulo rectángulo hay un piso cuadrado de baldosas. Los catetos miden <i>a</i> y <i>b</i>; la hipotenusa, <i>c</i>.</p>');
          E.apuesta('Si junta las baldosas de los dos pisos pequeños, ¿alcanzan para cubrir el piso grande?', [['sobran', 'Sobran baldosas'], ['faltan', 'Faltan baldosas'], ['justas', 'Alcanzan exactamente']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Mueva los extremos <i>A</i> y <i>B</i> para cambiar los catetos. Las burbujas cuentan las baldosas de cada piso (su área). <b>Anote tres triángulos distintos.</b></p>');
          E.anotar({ boton: '📌 Anotar este triángulo', cols: ['a²', 'b²', 'a² + b²', 'c²'],
            fila: function (st) { var c2 = st.a * st.a + st.b * st.b; return [fmt(st.a * st.a, 1), fmt(st.b * st.b, 1), '<b>' + fmt(c2, 1) + '</b>', '<b>' + fmt(c2, 1) + '</b>']; },
            sep: function (st) { return [st.a, st.b]; }, minSep: 0.8 });
        },
        function (E, st) {
          E.p('<p>Siempre <i>a</i>² + <i>b</i>² = <i>c</i>². Para ver <b>por qué</b>, mire este marco cuadrado de lado <i>a</i> + <i>b</i>. Adentro hay cuatro copias del triángulo; el espacio libre (verde) es el cuadrado <i>c</i>².</p>');
          var fila = E.fila();
          var b = E.boton('▶ Mover las piezas', function () {
            b.remove();
            E.animar(2600, function (t) { st.mov = t; }, function () {
              st.mov = 1;
              E.boton('↺ Verlo otra vez', function () { E.animar(900, function (t) { st.mov = 1 - t; }, function () { E.animar(2600, function (t) { st.mov = t; }); }); }, '', fila);
              E.pregunta('¿Qué espacio quedó libre ahora?', [['ab', 'a² + b²: los dos cuadrados pequeños'], ['suma', '(a + b)²'], ['2ab', '2ab']], {
                correcta: 'ab', ok: '¡Así es! Ahora lo libre son los cuadrados <i>a</i>² y <i>b</i>².',
                mal: { suma: '(a + b)² es todo el marco, con las piezas incluidas.', '2ab': '2ab es lo que ocupan las cuatro piezas, no lo libre.' },
                alAcertar: function () { E.prueba(['El marco es el mismo antes y después: su área no cambió.', 'Las cuatro piezas son las mismas: ocupan lo mismo antes y después.', 'Entonces el espacio libre también es igual: <b><i>c</i>² = <i>a</i>² + <i>b</i>²</b>.']); } });
            });
          }, 'prim', fila);
        },
        function (E) {
          E.teorema('e5-5-1', 'En todo triángulo rectángulo, el cuadrado de la hipotenusa es igual a la suma de los cuadrados de los catetos: <i>c</i>² = <i>a</i>² + <i>b</i>².');
          E.p('<p>Y al revés también vale: si <i>c</i>² = <i>a</i>² + <i>b</i>², el ángulo opuesto a <i>c</i> es recto. Así comprobaban los constructores que una esquina estaba a escuadra.</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Una terna entera', txt: 'Ajuste los catetos (se pegan a los enteros) para que la hipotenusa también sea entera.', check: function (st) { var c = Math.hypot(st.a, st.b); return Number.isInteger(st.a) && Number.isInteger(st.b) && Math.abs(c - Math.round(c)) < 1e-9; }, ok: function (st) { return '¡' + st.a + ', ' + st.b + ' y ' + Math.round(Math.hypot(st.a, st.b)) + '! Una terna pitagórica.'; } },
            { t: 'Un piso de 50 baldosas', txt: 'Con los dos catetos iguales, logre que el piso grande tenga 50 baldosas.', check: function (st) { return Math.abs(st.a - st.b) < 0.05 && Math.abs(st.a * st.a + st.b * st.b - 50) < 0.6; }, ok: 'Cada cateto mide 5: 25 + 25 = 50.' },
            { t: 'Calcule', txt: 'Los catetos miden 5 y 12. ¿Cuánto mide la hipotenusa?', pedir: 'c =', resp: 13, ok: '25 + 144 = 169 = 13².', pista: 'Sume los cuadrados y saque la raíz.' },
            { t: 'La escalera', txt: 'Una escalera de 10 m se apoya en un muro con el pie a 6 m del muro. ¿A qué altura toca el muro?', pedir: 'altura =', unidad: 'm', resp: 8, ok: '10² − 6² = 64 = 8².', pista: 'Aquí la hipotenusa es la escalera: altura² = 10² − 6².' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     6.2 · Tales en el mapa del barrio
     ===================================================================== */
  R['el-teorema-de-tales'] = function (raiz) {
    var W = 720, H = 480;
    function pos(st) { return { D: G.l(st.A, st.B, st.t), E: G.l(st.A, st.C, st.libre ? st.s : st.t) }; }
    function q(x) { return x / 50; }
    function via(g, a, b, ancho, col, rayas) {
      g.save(); g.lineCap = 'round';
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = ancho + 6; g.beginPath(); g.moveTo(a[0], a[1] + 3); g.lineTo(b[0], b[1] + 3); g.stroke();
      g.strokeStyle = '#f7f3ea'; g.lineWidth = ancho + 5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      g.strokeStyle = col || '#6b6f76'; g.lineWidth = ancho; g.stroke();
      if (rayas !== false) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; g.setLineDash([10, 9]); g.stroke(); }
      g.restore();
    }
    function paral(st) { var p = pos(st); return Math.abs(G.giro(G.dir(p.D, p.E) - G.dir(st.B, st.C))) * 180 / PI; }
    function afuera(st, a, b) { var n = G.u([-(b[1] - a[1]), b[0] - a[0]]), m = G.m(a, b), cg = G.cg([st.A, st.B, st.C]); if ((cg[0] - m[0]) * n[0] + (cg[1] - m[1]) * n[1] > 0) n = G.k(n, -1); return n; }
    crear(raiz, {
      id: '6-2', icono: '🗺️', titulo: 'Recorrido: la calle nueva', sub: 'Descubra el teorema de Tales en el mapa de un barrio · unos 10 minutos',
      tema: { osc: '#1e3b2c', osc2: '#2c5a40', lienzo: '#ece5d3', acento: '#2c6e49', oro: '#e0a100' },
      W: W, H: H, fondo: 'mapa', fondoOp: { parques: [[20, 330, 170, 130], [430, 200, 150, 90], [230, 18, 160, 80], [560, 10, 150, 70]] },
      estado: function () { return { A: [110, 245], B: [610, 70], C: [630, 430], t: .38, s: .38, libre: false }; },
      alEntrar: function (i, st) { st.libre = i === 4; if (i === 4) { st.t = .34; st.s = .62; } else st.s = st.t; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        var p = pos(st), m = [{ p: p.D, col: '#c47800', mover: function (x) { st.t = clamp(G.proy(x, st.A, st.B), .12, .88); } }];
        if (st.libre) m.push({ p: p.E, col: '#c47800', mover: function (x) { st.s = clamp(G.proy(x, st.A, st.C), .12, .88); } });
        if (st.etapa !== 0) {
          m.push({ p: st.B, col: '#2c6e49', mover: function (x) { st.B = [clamp(x[0], 330, 690), clamp(x[1], 25, st.A[1] - 90)]; } });
          m.push({ p: st.C, col: '#2c6e49', mover: function (x) { st.C = [clamp(x[0], 330, 690), clamp(x[1], st.A[1] + 90, 455)]; } });
        }
        return m;
      },
      dibujar: function (g, st) {
        var A = st.A, B = st.B, C = st.C, p = pos(st), Dd = p.D, Ee = p.E;
        via(g, A, G.l(A, B, 1.12), 24); via(g, A, G.l(A, C, 1.12), 24); via(g, B, C, 18);
        var par = paral(st) < 0.7;
        via(g, G.l(Dd, Ee, -.08), G.l(Dd, Ee, 1.08), 16, '#d08c1f', false);
        g.save(); g.fillStyle = '#c7dea6'; g.strokeStyle = '#f7f3ea'; g.lineWidth = 5; g.beginPath(); g.arc(A[0], A[1], 22, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#7fb35b'; g.beginPath(); g.arc(A[0], A[1], 9, 0, 7); g.fill(); g.restore();
        // prueba por áreas
        if (st.prueba >= 1) {
          var az = 'rgba(46,134,171,.42)', na = 'rgba(230,126,34,.42)', ve = 'rgba(60,157,93,.45)';
          if (st.prueba === 1) {
            D.tinte(g, [Dd, Ee, B], az); D.tinte(g, [Dd, Ee, C], na);
            D.seg(g, G.l(Dd, Ee, -.6), G.l(Dd, Ee, 1.6), 'rgba(0,0,0,.4)', 1.2, [5, 5]);
            D.seg(g, B, G.pie(B, Dd, Ee), '#1d6f94', 2, [6, 4]); D.seg(g, C, G.pie(C, Dd, Ee), '#b35d12', 2, [6, 4]);
          } else if (st.prueba === 2) { D.tinte(g, [A, Dd, Ee], ve); D.tinte(g, [Dd, B, Ee], az); D.seg(g, Ee, G.pie(Ee, A, B), '#2a7a45', 2, [6, 4]); }
          else if (st.prueba === 3) { D.tinte(g, [A, Dd, Ee], ve); D.tinte(g, [Ee, C, Dd], na); D.seg(g, Dd, G.pie(Dd, A, C), '#2a7a45', 2, [6, 4]); }
          else { D.tinte(g, [A, Dd, Ee], ve); D.tinte(g, [Dd, B, Ee], az); D.tinte(g, [Ee, C, Dd], na); }
        }
        [['A', A, [-26, 0]], ['B', B, [0, -24]], ['C', C, [0, 26]]].forEach(function (v) { D.punto(g, v[1], '#2f3b2f', 5); D.etq(g, v[0], v[1][0] + v[2][0], v[1][1] + v[2][1], '#1e2e22', 22); });
        D.punto(g, Dd, '#c47800', 6); D.punto(g, Ee, '#c47800', 6);
        var nAB = afuera(st, A, B), nAC = afuera(st, A, C);
        D.etq(g, 'D', Dd[0] + nAB[0] * 24, Dd[1] + nAB[1] * 24, '#7a4a00', 22); D.etq(g, 'E', Ee[0] + nAC[0] * 24, Ee[1] + nAC[1] * 24, '#7a4a00', 22);
        if (st.etapa >= 1) {
          var o = 34;
          [[A, Dd, nAB, 'AD'], [Dd, B, nAB, 'DB'], [A, Ee, nAC, 'AE'], [Ee, C, nAC, 'EC']].forEach(function (s) { var m = G.m(s[0], s[1]); D.burbuja(g, s[3] + ' = ' + fmt(q(G.d(s[0], s[1])), 1), m[0] + s[2][0] * o, m[1] + s[2][1] * o, s[3] === 'AD' || s[3] === 'AE' ? '#2c6e49' : '#5a5f66'); });
        }
        if (st.libre && par) { var mm = G.m(Dd, Ee); D.burbuja(g, 'DE ∥ BC', mm[0] + 50, mm[1], '#c47800'); }
        D.rotulo(g, '1 cuadra = 50 m', 640, 466, 'rgba(40,40,40,.6)', 12, 500);
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Dos avenidas salen de la glorieta <i>A</i>. La calle <i>BC</i> las une. Ahora el barrio va a abrir una calle nueva <i>DE</i>, paralela a <i>BC</i>.</p>');
          E.apuesta('Si D queda a un tercio del camino de A a B, ¿dónde queda E en la otra avenida?', [['tercio', 'También a un tercio del camino de A a C'], ['incl', 'Depende de lo inclinada que esté la avenida'], ['larga', 'Depende de lo larga que sea la avenida']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Arrastre <i>D</i>: la calle nueva se corre paralela a <i>BC</i>. También puede mover <i>B</i> y <i>C</i> para cambiar las avenidas. Las burbujas dan las distancias en cuadras. <b>Anote tres posiciones.</b></p>');
          E.anotar({ boton: '📌 Anotar esta calle', cols: ['AD : DB', 'AD ÷ DB', 'AE : EC', 'AE ÷ EC'],
            fila: function (st) { var p = pos(st), ad = G.d(st.A, p.D), db = G.d(p.D, st.B), ae = G.d(st.A, p.E), ec = G.d(p.E, st.C); return [fmt(q(ad), 1) + ' : ' + fmt(q(db), 1), '<b>' + fmt(ad / db, 2) + '</b>', fmt(q(ae), 1) + ' : ' + fmt(q(ec), 1), '<b>' + fmt(ae / ec, 2) + '</b>']; },
            sep: function (st) { return [st.t * 10, st.B[1] / 20, st.C[1] / 20]; }, minSep: 0.8 });
        },
        function (E) {
          E.pregunta('¿Qué muestra la tabla?', [['iguales', 'AD ÷ DB = AE ÷ EC: los cocientes son iguales'], ['lados', 'AD = AE'], ['resto', 'DB = EC']], {
            correcta: 'iguales', ok: '¡Eso! La calle paralela corta las dos avenidas <b>en la misma proporción</b>. Euclides lo explicó con áreas de triángulos:',
            mal: 'Mire las columnas de los cocientes, no las distancias sueltas.',
            alAcertar: function () {
              E.prueba(['Los triángulos <i>DEB</i> (azul) y <i>DEC</i> (naranja) tienen la misma base <i>DE</i> y la misma altura, porque <i>DE</i> ∥ <i>BC</i>: <b>tienen la misma área</b>.',
                '<i>ADE</i> (verde) y <i>DBE</i> (azul) comparten la altura desde <i>E</i>; sus áreas están en la razón de sus bases: <i>ADE</i> ÷ <i>DBE</i> = <i>AD</i> ÷ <i>DB</i>.',
                'Del mismo modo, con la altura desde <i>D</i>: <i>ADE</i> ÷ <i>DEC</i> = <i>AE</i> ÷ <i>EC</i>.',
                'Como <i>DBE</i> y <i>DEC</i> tienen la misma área, los dos cocientes son iguales: <b><i>AD</i> ÷ <i>DB</i> = <i>AE</i> ÷ <i>EC</i></b>.']);
            } });
        },
        function (E) {
          E.teorema('e6-2-1', 'Toda recta paralela a un lado de un triángulo corta los otros dos lados en segmentos proporcionales: <i>AD</i> ÷ <i>DB</i> = <i>AE</i> ÷ <i>EC</i>.');
          E.p('<p>Y al revés (el recíproco, Teorema 6.2.2): si los segmentos son proporcionales, la recta es paralela. En los retos lo va a comprobar.</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Paralela a ojo', txt: 'Ahora <i>D</i> y <i>E</i> se mueven cada uno por su avenida. Colóquelos de modo que la calle <i>DE</i> quede paralela a <i>BC</i>.', check: function (st) { return paral(st) < 0.7; }, ok: function (st) { var p = pos(st); return '¡Paralela! Y mire: <i>AD</i> ÷ <i>DB</i> = ' + fmt(G.d(st.A, p.D) / G.d(p.D, st.B), 2) + ' y <i>AE</i> ÷ <i>EC</i> = ' + fmt(G.d(st.A, p.E) / G.d(p.E, st.C), 2) + '.'; } },
            { t: 'La calle del medio', txt: 'Ponga <i>D</i> y <i>E</i> en los puntos medios de sus avenidas.', check: function (st) { return Math.abs(st.t - .5) < .015 && Math.abs(st.s - .5) < .015; }, ok: 'Esa calle es la <b>base media</b>: paralela a <i>BC</i> y de la mitad de su largo.' },
            { t: 'Calcule', txt: 'Con <i>DE</i> ∥ <i>BC</i>: <i>AD</i> = 6, <i>DB</i> = 4 y <i>AE</i> = 9. ¿Cuánto mide <i>EC</i>?', pedir: 'EC =', resp: 6, ok: '6 ÷ 4 = 9 ÷ <i>EC</i>, así que <i>EC</i> = 6.', pista: 'Plantee 6 ÷ 4 = 9 ÷ EC.' }
          ]);
        }
      ]
    });
  };

  /* =====================================================================
     4.6 · La escalera de tijera (base media)
     ===================================================================== */
  R['la-base-media'] = function (raiz) {
    var W = 720, H = 470, PISO = 412;
    function cm(x) { return x / 2; }
    function MN(st) { return { M: G.m(st.A, st.B), N: G.m(st.A, st.C) }; }
    function pata(g, a, b, w) {
      var d = G.u(G.s(b, a)), n = [-d[1], d[0]], P = [G.a(a, G.k(n, w / 2)), G.a(b, G.k(n, w / 2)), G.a(b, G.k(n, -w / 2)), G.a(a, G.k(n, -w / 2))];
      g.save(); g.shadowColor = 'rgba(40,20,5,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 6; g.shadowOffsetY = 4; D.camino(g, P); g.fillStyle = '#b9783d'; g.fill(); g.restore();
      var gr = g.createLinearGradient(P[0][0], P[0][1], P[3][0], P[3][1]); gr.addColorStop(0, '#e6b073'); gr.addColorStop(.5, '#c4844a'); gr.addColorStop(1, '#94592a');
      D.camino(g, P); g.fillStyle = gr; g.fill(); g.strokeStyle = '#6e4420'; g.lineWidth = 1.5; g.stroke();
      g.save(); D.camino(g, P); g.clip(); g.strokeStyle = 'rgba(90,50,15,.3)'; g.lineWidth = 1;
      [-.2, .15].forEach(function (f) { g.beginPath(); g.moveTo(a[0] + n[0] * w * f, a[1] + n[1] * w * f); g.lineTo(b[0] + n[0] * w * f, b[1] + n[1] * w * f); g.stroke(); });
      var L = G.d(a, b); for (var s = 60; s < L - 30; s += 58) { var c = G.a(a, G.k(d, s)); g.fillStyle = 'rgba(60,30,8,.35)'; g.fillRect(c[0] - 3, c[1] - 3, 6, 6); }
      g.restore();
      var pie = [G.a(b, G.k(n, w / 2 + 1)), G.a(b, G.k(n, -w / 2 - 1)), G.a(G.a(b, G.k(d, -14)), G.k(n, -w / 2 - 1)), G.a(G.a(b, G.k(d, -14)), G.k(n, w / 2 + 1))];
      D.tinte(g, pie, '#2d2d2d');
    }
    crear(raiz, {
      id: '4-6', icono: '🪜', titulo: 'Recorrido: la escalera de tijera', sub: 'Descubra el teorema de la base media · unos 8 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: PISO },
      estado: function () { return { A: [360, 92], B: [195, PISO], C: [535, PISO] }; },
      manijas: function (st) {
        if (st.etapa === 2) return [];
        return [
          { p: st.A, col: '#2e86ab', mover: function (x) { st.A = [clamp(x[0], st.B[0] + 30, st.C[0] - 30), clamp(x[1], 60, PISO - 110)]; } },
          { p: st.B, col: '#2e86ab', mover: function (x) { st.B = [clamp(x[0], 40, Math.min(st.A[0] - 40, st.C[0] - 120)), PISO]; } },
          { p: st.C, col: '#2e86ab', mover: function (x) { st.C = [clamp(x[0], Math.max(st.A[0] + 40, st.B[0] + 120), 680), PISO]; } }
        ];
      },
      dibujar: function (g, st) {
        var A = st.A, B = st.B, C = st.C, m = MN(st), M = m.M, N = m.N;
        [B, C].forEach(function (f) { g.save(); g.fillStyle = 'rgba(30,15,0,.28)'; g.beginPath(); g.ellipse(f[0] + 10, f[1] + 4, 26, 6, 0, 0, 7); g.fill(); g.restore(); });
        pata(g, A, B, 20); pata(g, A, C, 20);
        // abertura en el piso
        D.seg(g, [B[0], PISO + 22], [C[0], PISO + 22], '#3a2a14', 1.5, [6, 5]);
        D.flecha(g, G.m([B[0], PISO + 22], [C[0], PISO + 22]), [B[0] + 4, PISO + 22], '#3a2a14', 1.5); D.flecha(g, G.m([B[0], PISO + 22], [C[0], PISO + 22]), [C[0] - 4, PISO + 22], '#3a2a14', 1.5);
        // tirante metálico
        g.save(); g.lineCap = 'round'; g.strokeStyle = '#5c636b'; g.lineWidth = 11; g.beginPath(); g.moveTo(M[0], M[1]); g.lineTo(N[0], N[1]); g.stroke();
        var gr = g.createLinearGradient(M[0], M[1] - 5, M[0], M[1] + 5); gr.addColorStop(0, '#eef1f4'); gr.addColorStop(1, '#9aa3ad'); g.strokeStyle = gr; g.lineWidth = 7; g.stroke(); g.restore();
        [M, N].forEach(function (p) { g.save(); g.fillStyle = '#3d4248'; g.beginPath(); g.arc(p[0], p[1], 6.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(p[0] - 2, p[1] - 2, 2, 0, 7); g.fill(); g.restore(); });
        // bisagra
        g.save(); g.fillStyle = '#3d4248'; g.beginPath(); g.arc(A[0], A[1], 10, 0, 7); g.fill(); g.fillStyle = '#c9ced6'; g.beginPath(); g.arc(A[0], A[1], 4.5, 0, 7); g.fill(); g.restore();
        if (st.prueba >= 1) {
          var P = G.a(N, G.s(N, M));
          if (st.prueba >= 3) D.tinte(g, [M, B, C, P], 'rgba(230,126,34,.3)');
          if (st.prueba >= 2) { D.tinte(g, [A, M, N], 'rgba(60,157,93,.45)'); D.tinte(g, [C, P, N], 'rgba(60,157,93,.45)'); D.marcas(g, A, N, 1, '#1e6b3a'); D.marcas(g, N, C, 1, '#1e6b3a'); D.marcas(g, M, N, 2, '#1e6b3a'); D.marcas(g, N, P, 2, '#1e6b3a'); }
          D.seg(g, N, P, '#b35d12', 3, [7, 5]); if (st.prueba >= 3) D.seg(g, C, P, '#b35d12', 3);
          D.punto(g, P, '#b35d12', 5.5); D.etq(g, 'P', P[0] + 16, P[1] - 12, '#b35d12', 21);
          if (st.prueba >= 4) D.burbuja(g, 'MP = BC  ⇒  MN = BC ÷ 2', (M[0] + P[0]) / 2, M[1] - 48, '#b35d12');
        }
        D.etq(g, 'A', A[0], A[1] - 24, '#2b1d0e', 22); D.etq(g, 'B', B[0] - 20, PISO - 14, '#2b1d0e', 22); D.etq(g, 'C', C[0] + 20, PISO - 14, '#2b1d0e', 22);
        var dm = G.u(G.s(M, N)); D.etq(g, 'M', M[0] + dm[0] * 24, M[1] + dm[1] * 24 - 6, '#2b1d0e', 21); D.etq(g, 'N', N[0] - dm[0] * 24, N[1] - dm[1] * 24 - 6, '#2b1d0e', 21);
        if (st.etapa >= 1) {
          D.burbuja(g, 'BC = ' + fmt(cm(G.d(B, C)), 0) + ' cm', (B[0] + C[0]) / 2, PISO + 44, '#5c421f');
          if (st.prueba < 4) D.burbuja(g, 'MN = ' + fmt(cm(G.d(M, N)), 0) + ' cm', (M[0] + N[0]) / 2, M[1] - 24, '#2e86ab');
        }
      },
      etapas: [
        function (E) {
          E.p('<p class="rc2-gran">Una escalera de tijera tiene un tirante metálico que une los <b>puntos medios</b> de sus dos patas, para que no se abra más de la cuenta.</p>');
          E.apuesta('Si en el piso las patas quedan a 160 cm una de otra, ¿cuánto mide el tirante?', [['80', '80 cm: la mitad'], ['dep', 'Depende de lo alta que sea la escalera'], ['mas', 'Más de 80 cm']]);
        },
        function (E) {
          E.recordarApuesta();
          E.p('<p>Abra o cierre la escalera moviendo las patas <i>B</i> y <i>C</i>, y súbala o bájela moviendo <i>A</i>. <b>Anote tres posiciones bien distintas.</b></p>');
          E.anotar({ boton: '📌 Anotar esta posición', cols: ['BC', 'MN', 'MN ÷ BC'],
            fila: function (st) { var m = MN(st), bc = G.d(st.B, st.C), mn = G.d(m.M, m.N); return [fmt(cm(bc), 0) + ' cm', fmt(cm(mn), 0) + ' cm', '<b>' + fmt(mn / bc, 2) + '</b>']; },
            sep: function (st) { return [st.A[0] / 10, st.A[1] / 10, (st.C[0] - st.B[0]) / 10]; }, minSep: 4 });
        },
        function (E) {
          E.pregunta('¿Qué relación tiene el tirante MN con la abertura BC?', [['mitad', 'MN es la mitad de BC, siempre'], ['tercio', 'MN es un tercio de BC'], ['dep', 'Depende de la altura de la escalera']], {
            correcta: 'mitad', ok: '¡Siempre la mitad, y además el tirante queda paralelo al piso! Veamos por qué.',
            mal: { dep: 'Mire la última columna de su tabla: ¿cambió cuando subió la escalera?', otro: 'Divida MN entre BC en su tabla.' },
            alAcertar: function () {
              E.prueba(['Prolongue <i>MN</i> una longitud igual, hasta <i>P</i>: <i>NP</i> = <i>MN</i>.',
                'Los triángulos <i>AMN</i> y <i>CPN</i> son congruentes (LAL): <i>AN</i> = <i>NC</i>, <i>MN</i> = <i>NP</i> y los ángulos en <i>N</i> son opuestos por el vértice.',
                'Entonces <i>CP</i> = <i>AM</i> = <i>MB</i> y <i>CP</i> ∥ <i>AB</i>: el cuadrilátero <i>MBCP</i> es un paralelogramo.',
                'En un paralelogramo los lados opuestos son iguales y paralelos: <i>MP</i> = <i>BC</i>. Como <i>MN</i> es la mitad de <i>MP</i>, <b><i>MN</i> = <i>BC</i> ÷ 2 y <i>MN</i> ∥ <i>BC</i></b>.']);
            } });
        },
        function (E) {
          E.teorema('e4-6-1', 'El segmento que une los puntos medios de dos lados de un triángulo es paralelo al tercer lado y mide la mitad de él.');
          E.p('<p>Con tres bases medias se arma el <b>triángulo medial</b>: cuatro copias iguales, a escala 1/2, del triángulo grande.</p>');
          E.siguiente('A los retos →');
        },
        function (E) {
          E.retos([
            { t: 'Un tirante de 50 cm', txt: 'Ajuste la escalera para que el tirante mida 50 cm.', check: function (st) { var m = MN(st); return Math.abs(cm(G.d(m.M, m.N)) - 50) < 0.5; }, ok: 'Las patas quedaron a 100 cm en el piso.' },
            { t: 'Escalera equilátera', txt: 'Logre que el triángulo <i>AMN</i> (arriba del tirante) sea equilátero.', check: function (st) { var m = MN(st), a = G.d(st.A, m.M), b = G.d(st.A, m.N), c = G.d(m.M, m.N); return Math.abs(a - b) < 2 && Math.abs(a - c) < 2; }, ok: 'Entonces <i>ABC</i> también es equilátero: <i>AMN</i> es su copia a escala 1/2.' },
            { t: 'El triángulo medial', txt: 'Un triángulo tiene lados de 10, 14 y 18 cm. ¿Cuál es el perímetro del triángulo que forman sus tres puntos medios?', pedir: 'perímetro =', unidad: 'cm', resp: 21, ok: 'Cada lado del medial es la mitad: 5 + 7 + 9 = 21 cm.', pista: 'Cada lado del triángulo medial es una base media.' }
          ]);
        }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
