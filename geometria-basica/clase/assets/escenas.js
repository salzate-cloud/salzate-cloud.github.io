/* Escenas de clase: figuras grandes que se construyen con cada clic y se pueden arrastrar.
   Santiago Alzate Suárez · santiagoalzates.com
   Cada escena declara sus piezas; «de» y «a» dicen en qué paso aparece y hasta cuál queda. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', TEX = {}, REG = {}, R = Math.PI / 180;
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CLARO = { v: '#006633', t: '#006e78', a: '#c47800', r: '#b3261e', m: '#664896', n: '#1d2420', g: '#8b9890', f: '#fcfcfa' };
  var OSCURO = { v: '#8fe0b4', t: '#7fd6de', a: '#ffc94d', r: '#ff9a8a', m: '#cdb6ff', n: '#f6f2e6', g: '#9dbdac', f: '#063b25' };
  document.querySelectorAll('#escenas-tex [data-k]').forEach(function (e) { TEX[e.getAttribute('data-k')] = e.innerHTML; });
  var apuestas = [];                       /* dónde creen los estudiantes que está el centro del plato */
  function V(x) { return typeof x === 'function' ? x() : x; }
  function polar(O, r, g) { return function () { var o = V(O), a = V(g) * R, q = V(r); return [o[0] + q * Math.cos(a), o[1] - q * Math.sin(a)]; }; }
  function medio(a, b) { return function () { var p = V(a), q = V(b); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }; }
  function n1(x) { return x.toFixed(1); }
  function dir(p, q) { return Math.atan2(p[1] - q[1], q[0] - p[0]) / R; }

  function Escena(caja, nombre) {
    var E = this, sl = caja.closest('.slide');
    this.caja = caja; this.sl = sl; this.piezas = []; this.pr = {}; this.paso = -1; this.w = 760; this.h = 560;
    this.C = sl.classList.contains('gran') ? OSCURO : CLARO;
    this.svg = document.createElementNS(NS, 'svg'); this.svg.setAttribute('aria-hidden', 'true');
    this.capas = [0, 1, 2, 3].map(function () { var g = document.createElementNS(NS, 'g'); E.svg.appendChild(g); return g; });
    caja.appendChild(this.svg);
    REG[nombre](this, this.C);
    this.svg.setAttribute('viewBox', '0 0 ' + this.w + ' ' + this.h);
    sl.addEventListener('entra', function () { E.entra(); });
    window.addEventListener('load', function () { E.pinta(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { E.pinta(); });
  }
  var P = Escena.prototype;
  /* parámetro con un valor por paso; al cambiar de paso se mueve suavemente */
  P.p = function (nom, vals) { this.pr[nom] = { v: vals[0], vals: vals }; var q = this.pr[nom]; return function () { return q.v; }; };
  P.pieza = function (tag, o, capa, dib) {
    var e = document.createElementNS(NS, tag); o = o || {};
    if (o.relleno) { e.setAttribute('fill', o.relleno); e.setAttribute('fill-opacity', o.op == null ? 0.18 : o.op); } else if (tag !== 'g') e.setAttribute('fill', 'none');
    if (o.c) { e.setAttribute('stroke', o.c); e.setAttribute('stroke-width', o.w || 3); e.setAttribute('stroke-linecap', 'round'); e.setAttribute('stroke-linejoin', 'round'); }
    e.setAttribute('class', 'pza ' + (o.raya ? 'aparece' : o.c && !o.relleno && tag !== 'circle' ? 'traza' : 'aparece'));
    if (o.raya) e.setAttribute('stroke-dasharray', o.raya === true ? '9 8' : o.raya); else if (/traza/.test(e.getAttribute('class'))) e.setAttribute('pathLength', '1');
    this.capas[capa].appendChild(e); this.piezas.push({ e: e, o: o, dib: dib }); return e;
  };
  P.seg = function (a, b, o) { return this.pieza('path', o, 1, function (e) { var p = V(a), q = V(b); e.setAttribute('d', 'M' + n1(p[0]) + ' ' + n1(p[1]) + 'L' + n1(q[0]) + ' ' + n1(q[1])); }); };
  P.recta = function (a, g, l1, l2, o) { return this.seg(polar(a, function () { return -V(l1); }, g), polar(a, l2, g), o); };
  P.circ = function (c, r, o) { return this.arc(c, r, 90, 450, o); };
  P.arc = function (c, r, g1, g2, o) {
    return this.pieza('path', o, o.capa == null ? 1 : o.capa, function (e) {
      var C = V(c), q = V(r), a = V(g1), b = V(g2), n = Math.max(1, Math.ceil(Math.abs(b - a) / 90)), s = '', k, z;
      for (k = 0; k <= n; k++) { z = polar(C, q, a + (b - a) * k / n)(); s += k ? 'A' + n1(q) + ' ' + n1(q) + ' 0 0 ' + (b > a ? 0 : 1) + ' ' + n1(z[0]) + ' ' + n1(z[1]) : 'M' + n1(z[0]) + ' ' + n1(z[1]); }
      e.setAttribute('d', s + (o.pastel ? 'L' + n1(C[0]) + ' ' + n1(C[1]) + 'Z' : o.cierra ? 'Z' : ''));
    });
  };
  P.pol = function (Q, o) { return this.pieza('path', o, 0, function (e) { e.setAttribute('d', 'M' + Q.map(function (q) { q = V(q); return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'Z'); }); };
  P.pt = function (p, o) {
    o = o || {}; var c = o.color || this.C.n;
    return this.pieza('circle', { relleno: c, op: 1, c: o.borde || this.C.f, w: 2, de: o.de, a: o.a }, 2, function (e) { var q = V(p); e.setAttribute('cx', n1(q[0])); e.setAttribute('cy', n1(q[1])); e.setAttribute('r', o.r || 7); });
  };
  /* ángulo con vértice p, de la dirección de a a la de b en sentido antihorario */
  P.ang = function (p, a, b, o) {
    var g1 = function () { return dir(V(p), V(a)); }, ab = function () { return ((dir(V(p), V(b)) - g1()) % 360 + 360) % 360; }, g2 = function () { return g1() + ab(); };
    o.relleno = o.relleno || o.c; o.op = o.op == null ? 0.25 : o.op; o.pastel = 1; o.w = o.w || 2.2; o.capa = 0; this.arc(p, o.r || 42, g1, g2, o);
    if (o.lee || o.tex) this.txt(polar(p, function () { return V(o.lejos || (o.r || 42) + 30); }, function () { return g1() + ab() / 2; }), o.tex || function () { return Math.round(ab()) + '°'; }, { c: o.cl || o.c, de: o.lde == null ? o.de : o.lde, a: o.a, k: o.k });
    return ab;
  };
  P.recto = function (p, a, b, o) {
    o.c = o.c || this.C.n; o.w = o.w || 2.4; var l = o.l || 18;
    return this.pieza('path', o, 1, function (e) { var P0 = V(p), u = dir(P0, V(a)), v = dir(P0, V(b)), x = polar(P0, l, u)(), y = polar(P0, l, v)(), z = [x[0] + y[0] - P0[0], x[1] + y[1] - P0[1]]; e.setAttribute('d', 'M' + n1(x[0]) + ' ' + n1(x[1]) + 'L' + n1(z[0]) + ' ' + n1(z[1]) + 'L' + n1(y[0]) + ' ' + n1(y[1])); });
  };
  /* etiqueta: '$...$' compuesta con LaTeX, o una función que da un número */
  P.txt = function (p, s, o) {
    o = o || {}; var d = document.createElement('div'), fn = typeof s === 'function'; d.className = 'et pza aparece' + (o.cls ? ' ' + o.cls : ''); d.style.color = o.c || this.C.n; d.style.setProperty('--k', o.k || 1);
    if (!fn) d.innerHTML = TEX[s] || s; else d.classList.add('num');
    this.caja.appendChild(d); this.piezas.push({ e: d, o: o, txt: 1, dib: function (e, E) {
      if (fn) { var x = s(); if (e._x !== x) { e.innerHTML = x; e._x = x; } }
      var q = V(p), u; if (o.desde) { u = V(o.desde); var L = Math.hypot(q[0] - u[0], q[1] - u[1]) || 1, m = o.sep || 28; q = [q[0] + (q[0] - u[0]) / L * m, q[1] + (q[1] - u[1]) / L * m]; }
      e.style.left = n1(E.x0 + E.k * (q[0] + (o.dx || 0))) + 'px'; e.style.top = n1(E.y0 + E.k * (q[1] + (o.dy || 0))) + 'px';
    } }); return d;
  };
  /* punto que se arrastra: cambia un parámetro */
  P.mueve = function (p, cambia, o) {
    var E = this; o = o || {}; this.pt(p, { r: 13, color: this.C.a, borde: '#fff', de: o.de });
    var h = this.pieza('circle', { relleno: '#000', op: 0, de: o.de }, 3, function (e) { var q = V(p); e.setAttribute('cx', n1(q[0])); e.setAttribute('cy', n1(q[1])); e.setAttribute('r', 34); });
    h.style.cursor = 'grab'; h.style.pointerEvents = 'all';
    h.addEventListener('pointerdown', function (ev) { ev.preventDefault(); ev.stopPropagation(); h.setPointerCapture(ev.pointerId); E.tw = null; h._on = 1; });
    h.addEventListener('pointermove', function (ev) { if (!h._on) return; var q = E.lugar(ev); cambia(q[0], q[1]); E.pinta(); });
    ['pointerup', 'pointercancel'].forEach(function (t) { h.addEventListener(t, function () { h._on = 0; }); });
  };
  P.pon = function (nom, v) { this.pr[nom].v = v; };
  P.lugar = function (ev) { var m = this.svg.getScreenCTM().inverse(), q = this.svg.createSVGPoint(); q.x = ev.clientX; q.y = ev.clientY; q = q.matrixTransform(m); return [q.x, q.y]; };
  P.pinta = function () {
    var W = this.caja.clientWidth, H = this.caja.clientHeight; if (!W || !H) return;
    this.k = Math.min(W / this.w, H / this.h); this.x0 = (W - this.k * this.w) / 2; this.y0 = (H - this.k * this.h) / 2;
    this.caja.style.setProperty('--ke', Math.max(0.8, this.k));
    var E = this; this.piezas.forEach(function (z) { z.dib(z.e, E); });
  };
  P.pasoActual = function () {
    var F = Array.prototype.filter.call(this.sl.querySelectorAll('.idea-c .f, .prueba .f, .guia .f'), function (e) { return !e.closest('.plegada') && e.classList.contains('vis'); });
    return F.length;
  };
  P.entra = function () {
    var E = this, n = this.pasoActual(), nuevo = this.paso < 0 || !this.vivo; this.vivo = 1;
    if (n !== this.paso || nuevo) {
      var ini = {}, fin = {}, k; this.paso = n;
      for (k in this.pr) { var q = this.pr[k]; ini[k] = q.v; fin[k] = q.vals[Math.min(n, q.vals.length - 1)]; }
      this.piezas.forEach(function (z) { var o = z.o; z.e.classList.toggle('on', n >= (o.de || 0) && n <= (o.a == null ? 99 : o.a)); });
      if (nuevo || quieto) { for (k in fin) this.pr[k].v = fin[k]; this.tw = null; } else this.tw = { t: performance.now(), ini: ini, fin: fin, d: this.dur || 1000 };
      if (this.alPaso) this.alPaso(n, performance.now());
    }
    this.pinta(); if (!this.raf) this.bucle();
  };
  P.bucle = function () {
    var E = this; this.raf = requestAnimationFrame(function f(t) {
      if (!E.sl.classList.contains('activa')) { E.raf = 0; E.vivo = 0; return; }
      var sigue = !!E.ciclo;
      if (E.tw) { var x = Math.min(1, Math.max(0, (t - E.tw.t) / E.tw.d)), y = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; for (var k in E.tw.fin) E.pr[k].v = E.tw.ini[k] + (E.tw.fin[k] - E.tw.ini[k]) * y; if (x >= 1) E.tw = null; else sigue = true; E.pinta(); }
      if (E.ciclo) { E.ciclo(t); E.pinta(); }
      E.raf = requestAnimationFrame(f);
    });
  };

  /* ================= semana 9 ================= */
  REG.compas = function (E, C) {
    var O = [380, 285], r = 200, g = E.p('g', [25, 25, 385, 385, 385]), Pp = polar(O, r, g);
    E.arc(O, r, 0, 359.9, { relleno: C.v, op: .13, de: 3, cierra: 1, capa: 0 });
    E.arc(O, r, 25, g, { c: C.v, w: 5, de: 2 });
    E.seg(O, Pp, { c: C.a, w: 4, de: 1 }); E.pt(O); E.txt(O, '$O$', { dx: -8, dy: 30 });
    E.pt(Pp, { de: 1 }); E.txt(Pp, '$P$', { desde: O, de: 1 }); E.txt(polar(O, 100, g), '$r$', { c: C.a, dy: -22, de: 1 });
    var Q = polar(O, 110, 215), X = polar(O, 268, 150);
    E.seg(O, Q, { c: C.v, raya: 1, de: 3 }); E.pt(Q, { color: C.v, de: 3 }); E.txt(Q, '$OQ<r$', { c: C.v, dy: 30, de: 3 });
    E.seg(O, X, { c: C.r, raya: 1, de: 4 }); E.pt(X, { color: C.r, de: 4 }); E.txt(X, '$OX>r$', { c: C.r, dy: -28, dx: -14, de: 4 });
  };
  REG.elementos = function (E, C) {
    var O = [380, 285], r = 210, h = E.p('h', [130, 130, 130, 0, 0]), m = function () { return Math.sqrt(r * r - h() * h()); };
    var A = function () { return [O[0] - m(), O[1] - h()]; }, B = function () { return [O[0] + m(), O[1] - h()]; };
    E.circ(O, r, { c: C.n, w: 4 }); E.pt(O); E.txt(O, '$O$', { dx: 16, dy: -22 });
    var T = polar(O, r, -58); E.seg(O, T, { c: C.v, w: 5, de: 1 }); E.pt(T, { de: 1 }); E.txt(polar(O, 120, -58), '$\\text{radio}$', { c: C.v, dx: 48, dy: 0, de: 1 });
    E.seg(A, B, { c: C.a, w: 5, de: 2 }); E.pt(A, { de: 2 }); E.pt(B, { de: 2 });
    E.txt(function () { return [O[0], O[1] - h()]; }, '$\\text{cuerda}$', { c: C.a, dy: -24, de: 2, a: 2 }); E.txt([O[0] - 105, O[1]], '$\\text{diámetro}=2r$', { c: C.a, dy: -26, de: 3 });
    var U = polar(O, r, 205), W = polar(O, r, 262);
    E.seg(O, U, { c: C.t, w: 4, de: 4 }); E.seg(O, W, { c: C.t, w: 4, de: 4 }); E.pt(U, { de: 4 }); E.pt(W, { de: 4 }); E.ang(O, U, W, { c: C.t, r: 62, de: 4 });
    E.txt(polar(O, 122, 233), '$\\text{ángulo}$', { c: C.t, dy: -8, dx: -4, de: 4, k: .85 }); E.txt(polar(O, 122, 233), '$\\text{central}$', { c: C.t, dy: 20, dx: -4, de: 4, k: .85 });
  };
  function rectaMovil(E, C, vals, conTri) {
    var O = [330, 225], r = 170, d = E.p('d', vals), y = function () { return O[1] + d(); }, m = function () { return Math.sqrt(Math.max(0, r * r - d() * d())); };
    var H = function () { return [O[0], y()]; }, A = function () { return [O[0] - m(), y()]; }, B = function () { return [O[0] + m(), y()]; };
    E.circ(O, r, { c: C.n, w: 4 }); E.pt(O); E.txt(O, '$O$', { dx: -26, dy: -8 });
    return { O: O, r: r, d: d, y: y, H: H, A: A, B: B, m: m };
  }
  REG.secante = function (E, C) {
    var z = rectaMovil(E, C, [232, 80, 170]); E.seg(function () { return [40, z.y()]; }, function () { return [690, z.y()]; }, { c: C.v, w: 5 }); E.txt(function () { return [712, z.y()]; }, '$\\ell$', { c: C.v });
    E.pt(z.A, { color: C.r, de: 1, a: 1 }); E.pt(z.B, { color: C.r, de: 1, a: 1 });
    E.txt(function () { return [590, z.y()]; }, '$\\text{secante}$', { c: C.v, dy: -26, de: 1, a: 1 }); E.txt(function () { return [590, z.y()]; }, '$\\text{tangente}$', { c: C.v, dy: -26, de: 2 });
    E.pt(z.H, { color: C.r, de: 2, r: 9 }); E.txt(z.H, '$T$', { dy: 30, de: 2, c: C.r }); E.txt(z.A, '$A$', { dx: -20, dy: 28, de: 1, a: 1 }); E.txt(z.B, '$B$', { dx: 20, dy: 28, de: 1, a: 1 });
  };
  REG.posicion = function (E, C) {
    E.w = 700; E.h = 510; var z = rectaMovil(E, C, [92, 222, 170, 92]);
    E.pol([z.O, z.H, z.B], { relleno: C.a, op: .22, de: 3 });
    E.seg(function () { return [70, z.y()]; }, function () { return [620, z.y()]; }, { c: C.v, w: 5 }); E.txt(function () { return [644, z.y()]; }, '$\\ell$', { c: C.v });
    E.seg(z.O, z.H, { c: C.a, w: 5 }); E.txt(medio(z.O, z.H), '$d$', { c: C.a, dx: -20 }); E.pt(z.H); E.txt(z.H, '$H$', { dy: 30 }); E.recto(z.H, z.O, function () { return [90, z.y()]; }, {});
    E.seg(z.O, z.B, { c: C.t, w: 4, de: 3 }); E.txt(medio(z.O, z.B), '$r$', { c: C.t, dx: 16, dy: -14, de: 3 }); E.pt(z.A, { color: C.r, de: 3 }); E.pt(z.B, { color: C.r, de: 3 }); E.txt(z.B, '$P$', { dx: 20, dy: 28, de: 3 });
    E.txt([590, 60], '$d>r$', { c: C.r, k: 1.3, de: 1, a: 1 }); E.txt([590, 60], '$d=r$', { c: C.r, k: 1.3, de: 2, a: 2 }); E.txt([590, 60], '$d<r$', { c: C.r, k: 1.3, de: 3 });
    E.mueve(function () { return [130, z.y()]; }, function (x, y) { E.pon('d', Math.max(20, Math.min(250, y - z.O[1]))); });
  };
  REG.arcos = function (E, C) {
    var O = [380, 285], r = 200, b = E.p('b', [100, 100, 100, 192]), A = polar(O, r, 12), B = polar(O, r, b);
    E.circ(O, r, { c: C.n, w: 4 }); E.arc(O, r, 12, b, { c: C.r, w: 9, de: 1 }); E.arc(O, r, function () { return b() - 360; }, 12, { c: C.m, w: 9, de: 2 });
    E.seg(O, A, { c: C.v, de: 1 }); E.seg(O, B, { c: C.v, de: 1 }); E.arc(O, r, 12, b, { relleno: C.v, op: .12, pastel: 1, de: 1, capa: 0 });
    E.pt(O, { de: 1 }); E.txt(O, '$O$', { dx: -4, dy: 32, de: 1 }); E.pt(A); E.pt(B); E.txt(A, '$A$', { desde: O }); E.txt(B, '$B$', { desde: O });
    E.txt(polar(O, r, function () { return (12 + b()) / 2; }), '$\\arco{AB}$', { c: C.r, desde: O, sep: 40, de: 1, a: 2 });
    var X = polar(O, r, 255); E.pt(X, { color: C.m, de: 2 }); E.txt(X, '$X$', { desde: O, c: C.m, de: 2 }); E.txt(polar(O, r, 312), '$\\arco{AXB}$', { c: C.m, desde: O, sep: 52, de: 2, a: 2 });
    E.txt(polar(O, 110, 102), '$180\\grado$', { c: C.r, de: 3 }); E.txt(polar(O, 110, 282), '$180\\grado$', { c: C.m, de: 3 });
  };
  REG.trozos = function (E, C) {
    var O = [350, 310], r = 210, s = E.p('s', [0, 46, 0]), q = E.p('q', [0, 0, 46]), a = 15, b = 105, O1 = polar(O, s, 60), O2 = polar(O, q, 60);
    E.circ(O, r, { c: C.g, w: 3 }); E.pt(O); E.txt(O, '$O$', { dx: -20, dy: 24 }); E.pt(polar(O, r, a)); E.pt(polar(O, r, b)); E.txt(polar(O, r, a), '$A$', { dx: 24, dy: 22 }); E.txt(polar(O, r, b), '$B$', { dx: -30, dy: -12 });
    E.arc(O1, r, a, b, { c: C.a, w: 4, relleno: C.a, op: .35, pastel: 1, de: 1, a: 1, capa: 1 }); E.txt(polar(O1, 120, 60), '$\\text{sector}$', { c: C.n, de: 1, a: 1 });
    E.arc(O2, r, a, b, { c: C.t, w: 4, relleno: C.t, op: .35, cierra: 1, de: 2, capa: 1 }); E.seg(O, polar(O, r, a), { c: C.g, raya: 1, de: 2 }); E.seg(O, polar(O, r, b), { c: C.g, raya: 1, de: 2 }); E.txt(polar(O2, 262, 60), '$\\text{segmento}$', { c: C.t, dx: 30, dy: -4, de: 2 });
  };
  REG.honda = function (E, C) {
    var O = [430, 340], r = 160, vel = 150, ang = 0, u = 0, pr = 0, t0 = 0; E.dur = 10;
    function S() { var T = polar(O, r, ang)(); return u ? polar(T, u, ang + 90)() : T; }
    E.arc(O, r, 0, 360, { c: C.g, raya: 1, w: 2.4 }); E.seg(O, function () { return polar(O, r, ang)(); }, { c: C.n, w: 4 }); E.pt(O, { r: 8 });
    E.seg(function () { return polar(O, r, ang)(); }, S, { c: C.a, w: 4, raya: 1, de: 1 }); E.pt(function () { return polar(O, r, ang)(); }, { de: 1, r: 6 });
    var rc = E.recto(function () { return polar(O, r, ang)(); }, O, function () { return polar(polar(O, r, ang)(), 40, ang + 90)(); }, { c: C.r, w: 3.4, l: 24, de: 1 });
    E.txt(function () { return polar(O, r, ang)(); }, '$T$', { desde: O, de: 1 }); E.txt(O, '$O$', { dy: 30, dx: -10 });
    E.pt(S, { r: 17, color: C.a, borde: '#fff' });
    E.alPaso = function (n, t) { pr = n ? 1 : 0; u = 0; t0 = 0; if (quieto) { ang = 50; u = n ? 270 : 0; } };
    var ant = 0;
    E.ciclo = function (t) {
      var dt = Math.min(.05, (t - ant) / 1000 || 0); ant = t; if (quieto) return;
      if (!pr) ang = (ang + vel * dt) % 360;
      else if (!t0) { var f = ((50 - ang) % 360 + 360) % 360; if (f <= vel * dt + .01) { ang = 50; t0 = 1; } else ang += vel * dt; }
      else u = Math.min(275, u + vel * R * r * dt);
      rc.style.visibility = t0 ? '' : 'hidden';
    };
  };
  REG.tangente = function (E, C) {
    E.w = 700; E.h = 500; var O = [350, 215], r = 175, T = [350, 390], f = E.p('f', [0, 0, 24]), H = function () { return polar(T, r * Math.sin(f() * R), f())(); }, S = function () { return polar(T, 2 * r * Math.sin(f() * R), f())(); };
    E.circ(O, r, { c: C.n, w: 4 }); E.recta(T, f, 280, 290, { c: C.v, w: 5 }); E.txt(polar(T, 312, f), '$\\ell$', { c: C.v });
    E.seg(O, T, { c: C.a, w: 4 }); E.txt([350, 300], '$r$', { c: C.a, dx: -18 }); E.pt(O); E.txt(O, '$O$', { dy: -26 });
    E.recto(T, O, polar(T, 50, 180), { de: 1, a: 1, c: C.r, w: 3.4, l: 24 });
    E.pol([O, H, T], { relleno: C.t, op: .18, de: 2 }); E.seg(O, H, { c: C.t, w: 4, de: 2 }); E.pt(H, { color: C.t, de: 2 }); E.txt(H, '$H$', { dx: 12, dy: 32, c: C.t, de: 2 }); E.recto(H, O, S, { c: C.t, de: 2 });
    E.pt(S, { color: C.r, de: 2 }); E.txt([600, 60], '$OH<r$', { c: C.t, k: 1.2, de: 2 }); E.pt(T); E.txt(T, '$T$', { dy: 30, dx: -4 });
    E.mueve(polar(T, 225, f), function (x, y) { E.pon('f', Math.max(0, Math.min(60, Math.atan2(T[1] - y, x - T[0]) / R))); }, { de: 2 });
  };
  /* el plato roto: r = 262, centro (862, 372) */
  var PO = [862, 372], PR = 262, TROZO = [[130, 1], [130, .72], [112, .8], [98, .58], [80, .74], [66, .55], [48, .7], [38, 1]];
  function trozo(E, C) {
    var d = ''; TROZO.forEach(function (q, k) { var z = polar(PO, PR * q[1], q[0])(); d += (k ? 'L' : 'M') + n1(z[0]) + ' ' + n1(z[1]); }); var f = polar(PO, PR, 130)(); d += 'A' + PR + ' ' + PR + ' 0 0 0 ' + n1(f[0]) + ' ' + n1(f[1]) + 'Z';
    d = d.replace(/A262 262 0 0 0/, 'A262 262 0 0 0');
    E.pieza('path', { relleno: '#f3e3c3', op: 1, c: '#fff8e6', w: 3 }, 0, function (e) { e.setAttribute('d', d); });
    E.arc(PO, PR - 20, 47, 124, { c: '#2f8f83', w: 5, capa: 0 }); E.arc(PO, PR - 32, 49, 122, { c: '#c8742c', w: 3, capa: 0 });
  }
  function cruces(E, C) { return E.pieza('g', {}, 3, function (e) { e.innerHTML = apuestas.map(function (q) { return '<path d="M' + (q[0] - 9) + ' ' + (q[1] - 9) + 'l18 18m0 -18l-18 18" stroke="' + C.r + '" stroke-width="4" stroke-linecap="round"/>'; }).join(''); }); }
  REG.platoroto = function (E, C) {
    E.w = 1280; E.h = 720; trozo(E, C); cruces(E, C);
    var z = E.pieza('path', { relleno: '#000', op: 0 }, 3, function (e) { e.setAttribute('d', 'M540 60H1270V665H540Z'); }); z.style.pointerEvents = 'all'; z.style.cursor = 'crosshair';
    z.addEventListener('click', function (ev) { ev.stopPropagation(); apuestas.push(E.lugar(ev)); if (apuestas.length > 12) apuestas.shift(); E.pinta(); });
  };
  REG.platoresuelto = function (E, C) {
    E.w = 1280; E.h = 720; var a = E.p('a', [122]), b = E.p('b', [86]), c = E.p('c', [50]), A = polar(PO, PR, a), B = polar(PO, PR, b), D = polar(PO, PR, c);
    E.arc(PO, PR, 0, 359.9, { relleno: '#f3e3c3', op: .16, de: 5, capa: 0, cierra: 1 }); trozo(E, C);
    E.arc(PO, PR, 50, 410, { c: '#f3e3c3', w: 6, de: 5 }); E.arc(PO, PR - 20, 124, 407, { c: '#2f8f83', w: 5, de: 5 }); E.arc(PO, PR - 32, 122, 409, { c: '#c8742c', w: 3, de: 5 });
    E.seg(A, B, { c: C.v, w: 4, de: 2 }); E.seg(B, D, { c: C.t, w: 4, de: 3 });
    function med(P, Q, col, de, t, k, dx) { var M = medio(P, Q), g = function () { return dir(M(), PO); }; E.recta(M, g, 60, 330, { c: col, w: 4, raya: '12 9', de: de }); E.recto(M, Q, PO, { c: col, de: de, l: 15 }); E.txt(polar(M, 312, g), t, { c: col, dx: dx, dy: 4, de: de }); }
    med(A, B, C.v, 2, '$m_1$', 0, 34); med(B, D, C.t, 3, '$m_2$', 0, -34);
    [A, B, D].forEach(function (Q) { E.seg(PO, Q, { c: C.a, w: 3.4, de: 4 }); }); E.pt(PO, { color: C.a, r: 11, de: 4 }); E.txt(PO, '$O$', { c: C.a, dx: 32, dy: 4, k: 1.2, de: 4 });
    [[A, '$A$', 'a', b, 1], [B, '$B$', 'b'], [D, '$C$', 'c']].forEach(function (q) { E.txt(q[0], q[1], { desde: PO, sep: 34, de: 1 }); });
    function gr(x, y) { return Math.atan2(PO[1] - y, x - PO[0]) / R; } function lim(v, m, M) { return Math.max(m, Math.min(M, v)); }
    E.mueve(A, function (x, y) { E.pon('a', lim(gr(x, y), b() + 12, 128)); }, { de: 1 }); E.mueve(B, function (x, y) { E.pon('b', lim(gr(x, y), c() + 12, a() - 12)); }, { de: 1 }); E.mueve(D, function (x, y) { E.pon('c', lim(gr(x, y), 40, b() - 12)); }, { de: 1 });
    cruces(E, C);
  };
  REG.tri345 = function (E, C) {
    E.w = 560; E.h = 460; var c = [110, 380], b = [470, 380], a = [110, 110], I = [200, 290];
    E.pol([a, b, c], { relleno: C.v, op: .12, c: C.v, w: 4 }); E.pol([a, b, c], { relleno: C.v, op: .2, de: 1, a: 1 }); E.recto(c, a, b, {}); E.circ(I, 90, { c: C.a, w: 4 }); E.pt(I); E.txt(I, '$I$', { dx: -16, dy: -16 });
    E.seg(I, [200, 380], { c: C.a, w: 4 }); E.txt([200, 335], '$r$', { c: C.a, dx: 18, a: 2 }); E.txt([200, 335], '$r=1$', { c: C.r, dx: 40, de: 3 });
    E.txt([290, 408], '$4$', { c: C.v }); E.txt([84, 245], '$3$', { c: C.v }); E.txt([306, 226], '$5$', { c: C.v });
  };
  /* el teatro circular: escenario AB; espectador C */
  var SO = [868, 366], SR = 250, SA = 230, SB = 310;
  function teatro(E, C, cv) {
    E.w = 1280; E.h = 720; var c = E.p('c', cv), A = polar(SO, SR, SA), B = polar(SO, SR, SB), K = polar(SO, SR, c);
    E.arc(SO, SR, 0, 359.9, { relleno: '#ffffff', op: .05, cierra: 1, capa: 0 });
    E.pol([K, A, B], { relleno: C.a, op: .3 });
    E.pieza('g', {}, 0, function (e) { if (e._l) return; e._l = 1; var s = ''; [18, 36, 54].forEach(function (d, j) { for (var g = -38 + j; g <= 218 - j; g += 5.2 - j * .4) { var q = polar(SO, SR + d, g)(); s += '<circle cx="' + n1(q[0]) + '" cy="' + n1(q[1]) + '" r="5" fill="' + ['#8fe0b4', '#6cc497', '#4fa57c'][j] + '" fill-opacity="' + (.75 - j * .2) + '"/>'; } }); e.innerHTML = s; });
    E.arc(SO, SR, -50, 230, { c: C.g, w: 3 }); E.arc(SO, SR, SA, SB, { relleno: C.a, op: .9, cierra: 1, c: C.a, w: 5 }); E.txt([868, 588], '$\\text{escenario}$', { c: '#3b2a00', cls: 'plana', k: .95 });
    E.seg(K, A, { c: C.a, w: 4 }); E.seg(K, B, { c: C.a, w: 4 }); E.pt(A); E.pt(B); E.txt(A, '$A$', { dx: -26, dy: 14 }); E.txt(B, '$B$', { dx: 26, dy: 14 });
    E.txt(K, '$C$', { desde: SO, sep: 80, c: C.n, k: 1.1 });
    return { c: c, A: A, B: B, K: K };
  }
  function espectador(E, z) { E.mueve(z.K, function (x, y) { var g = Math.atan2(SO[1] - y, x - SO[0]) / R; if (g < -90) g += 360; E.pon('c', Math.max(-38, Math.min(218, g))); }); }
  REG.estadio = function (E, C) { var z = teatro(E, C, [140, 140]); espectador(E, z); };
  REG.estadio2 = function (E, C) {
    var z = teatro(E, C, [140, 140, 30, 110, 110]); E.dur = 2600; E.ang(z.K, z.A, z.B, { c: C.r, op: .5, r: 60, lee: 1, lejos: 96, de: 1, k: 1.25 });
    [165, 60, 10].forEach(function (g) { var K = polar(SO, SR, g); E.seg(K, z.A, { c: C.n, w: 2, de: 3, a: 3 }); E.seg(K, z.B, { c: C.n, w: 2, de: 3, a: 3 }); E.ang(K, z.A, z.B, { c: C.r, op: .4, r: 44, lee: 1, lejos: 74, de: 3, a: 3 }); E.pt(K, { de: 3, a: 3 }); });
    E.seg(SO, z.A, { c: C.t, w: 4, de: 4 }); E.seg(SO, z.B, { c: C.t, w: 4, de: 4 }); E.pt(SO, { de: 4 }); E.txt(SO, '$O$', { dx: 30, dy: 0, de: 4 }); E.ang(SO, z.A, z.B, { c: C.t, op: .5, r: 60, lee: 1, lejos: 96, de: 4, k: 1.25 }); espectador(E, z);
  };
  REG.medidaarco = function (E, C) {
    var O = [370, 290], r = 195, b = E.p('b', [70, 70, 180, 110]), A = polar(O, r, 0), B = polar(O, r, b);
    E.circ(O, r, { c: C.g, w: 3 }); E.arc(O, r, 0, b, { c: C.r, w: 9 }); E.arc(O, r, b, 360, { c: C.m, w: 9, de: 3 });
    E.seg(O, A, { c: C.v, w: 4 }); E.seg(O, B, { c: C.v, w: 4 }); E.arc(O, 58, 0, b, { c: C.v, relleno: C.v, op: .25, pastel: 1, w: 2.2, capa: 0 });
    var L = function () { return Math.round(b()) + '°'; }; E.txt(polar(O, 92, function () { return b() / 2; }), L, { c: C.v }); E.txt(polar(O, r, function () { return b() / 2; }), L, { c: C.r, desde: O, sep: 44, k: 1.2, de: 1 }); E.txt(polar(O, r, function () { return 180 + b() / 2; }), function () { return 360 - Math.round(b()) + '°'; }, { c: C.m, desde: O, sep: 48, k: 1.2, de: 3 });
    E.pt(O); E.txt(O, '$O$', { dx: -6, dy: 32 }); E.pt(A); E.txt(A, '$A$', { desde: O }); E.txt(B, '$B$', { desde: O, sep: 34 });
    E.mueve(B, function (x, y) { var g = Math.atan2(O[1] - y, x - O[0]) / R; if (g < -90) g += 360; E.pon('b', Math.max(12, Math.min(180, g))); });
  };
  REG.congru = function (E, C) {
    var O1 = [170, 290], O2 = [500, 290], r = 132, m = 75;
    function uno(O, q, g, de, a) { var x = { de: de }; E.circ(O, q, { c: C.g, w: 3.4, de: de }); E.pt(O, { de: de }); return x; }
    uno(O1, r, 0, 0); uno(O2, r, 0, 0); E.seg(O1, polar(O1, r, -40), { c: C.a, w: 4 }); E.seg(O2, polar(O2, r, -40), { c: C.a, w: 4 }); E.txt(polar(O1, 75, -40), '$r$', { c: C.a, dx: 14, dy: -14 }); E.txt(polar(O2, 75, -40), '$r$', { c: C.a, dx: 14, dy: -14 });
    [[O1, 55, 1], [O2, 12, 1]].forEach(function (z) { E.arc(z[0], r, z[1], z[1] + m, { c: C.r, w: 9, de: 1 }); E.ang(z[0], polar(z[0], r, z[1]), polar(z[0], r, z[1] + m), { c: C.r, lee: 1, r: 40, lejos: 68, de: 1 }); E.seg(z[0], polar(z[0], r, z[1]), { c: C.g, w: 2, de: 1 }); E.seg(z[0], polar(z[0], r, z[1] + m), { c: C.g, w: 2, de: 1 }); });
    E.arc(O2, 215, 12, 12 + m, { c: C.m, w: 9, de: 2 }); E.seg(polar(O2, r, 12), polar(O2, 215, 12), { c: C.g, w: 2, raya: 1, de: 2 }); E.seg(polar(O2, r, 87), polar(O2, 215, 87), { c: C.g, w: 2, raya: 1, de: 2 }); E.txt(polar(O2, 215, 49), '$75\\grado$', { c: C.m, desde: O2, sep: 34, de: 2 });
  };
  REG.cuerdas = function (E, C) {
    E.w = 640; E.h = 520; var O = [300, 250], u = 42, r = 5 * u, d = E.p('d', [4, 4, 3]), m = function () { return Math.sqrt(25 - d() * d()) * u; }, y = function () { return O[1] + d() * u; };
    var M = function () { return [O[0], y()]; }, A = function () { return [O[0] - m(), y()]; }, B = function () { return [O[0] + m(), y()]; };
    E.circ(O, r, { c: C.n, w: 4 }); E.pol([O, M, B], { relleno: C.a, op: .22, de: 1 }); E.seg(A, B, { c: C.v, w: 6 }); E.seg(O, M, { c: C.a, w: 4 }); E.seg(O, B, { c: C.t, w: 4, de: 1 }); E.recto(M, O, A, {});
    E.txt(medio(O, B), '$r=5$', { c: C.t, dx: 40, dy: -16, de: 1 }); E.txt(function () { return [O[0], (O[1] + y()) / 2]; }, function () { return '<i>d</i> = ' + d().toFixed(1).replace('.0', '').replace('.', ','); }, { c: C.a, dx: -50 });
    E.pt(O); E.txt(O, '$O$', { dy: -26 }); E.pt(A); E.pt(B); E.txt(A, '$A$', { desde: O }); E.txt(B, '$B$', { desde: O }); E.txt(M, '$M$', { dx: -4, dy: 28 });
    E.txt([540, 40], function () { return '<i>AB</i> = ' + (2 * m() / u).toFixed(1).replace('.0', '').replace('.', ','); }, { c: C.v, k: 1.25 });
    E.mueve(M, function (x, y) { E.pon('d', Math.max(0, Math.min(4.7, Math.round((y - O[1]) / u * 10) / 10))); });
  };
  /* escuadra que se desliza entre dos clavos */
  REG.escuadra = function (E, C) {
    var A = [170, 325], B = [590, 325], O = [380, 325], r = 210, c = E.p('c', [125, 60]), K = polar(O, r, c), t0 = 0; E.dur = 1500;
    E.arc(O, r, 0, 180, { c: C.r, w: 6, de: 1 }); E.pol([K, function () { return polar(K, 430, dir(K(), A))(); }, function () { return polar(K, 430, dir(K(), B))(); }], { relleno: C.a, op: .16, c: C.a, w: 4 });
    E.recto(K, A, B, { c: C.a, l: 26, w: 3.4 }); E.pt(A, { r: 10, color: C.t }); E.pt(B, { r: 10, color: C.t }); E.txt(A, '$A$', { dx: -30 }); E.txt(B, '$B$', { dx: 30 }); E.txt(K, '$C$', { desde: O, sep: 34 });
    E.seg(A, B, { c: C.g, raya: 1, w: 2.4, de: 1 }); E.pt(O, { de: 1 }); E.txt(O, '$O$', { dy: 30, de: 1 });
    E.pieza('path', { relleno: C.f, op: 1 }, 0, function (e) { e.setAttribute('d', ''); });
    E.mueve(K, function (x, y) { E.pon('c', Math.max(12, Math.min(168, Math.atan2(Math.max(1, O[1] - y), x - O[0]) / R))); });
  };
  REG.semi = function (E, C) {
    E.w = 640; E.h = 520; var O = [320, 250], r = 200, w = E.p('w', [50, 50, 90]), A = polar(O, r, function () { return 270 - w(); }), B = polar(O, r, function () { return 270 + w(); });
    E.dur = 1600; E.circ(O, r, { c: C.n, w: 4 }); E.arc(O, r, function () { return 270 - w(); }, function () { return 270 + w(); }, { c: C.r, w: 9 });
    [[42, C.t], [92, C.v], [142, C.m]].forEach(function (q) { var K = polar(O, r, q[0]); E.seg(K, A, { c: q[1], w: 3.4 }); E.seg(K, B, { c: q[1], w: 3.4 }); E.ang(K, A, B, { c: q[1], r: 34, lee: 1, lejos: -32, lde: 1 }); E.pt(K, { color: q[1] }); });
    E.pt(A); E.pt(B); E.txt(A, '$A$', { desde: O }); E.txt(B, '$B$', { desde: O }); E.seg(A, B, { c: C.a, w: 4, de: 2 }); E.pt(O, { de: 2 }); E.txt(O, '$O$', { dy: 28, de: 2 });
  };
  REG.constr = function (E, C) {
    var O = [235, 285], q = [595, 285], M = [415, 285], r = 120, g = Math.acos(120 / 360) / R, T1 = polar(O, r, g), T2 = polar(O, r, -g);
    E.circ(O, r, { c: C.v, w: 5 }); E.pt(O); E.txt(O, '$O$', { dx: -24 }); E.pt(q); E.txt(q, '$P$', { dx: 28 }); E.txt(polar(O, r, 150), '$\\mathcal C$', { c: C.v, desde: O });
    E.seg(O, q, { c: C.g, w: 3, de: 1 }); E.pt(M, { color: C.a, de: 1 }); E.txt(M, '$M$', { c: C.a, dy: 30, de: 1 }); E.circ(M, 180, { c: C.a, w: 4, de: 2 }); E.txt(polar(M, 180, 40), '$\\mathcal C\'$', { c: C.a, desde: M, de: 2 });
    [[T1, '$T_1$', -24], [T2, '$T_2$', 26]].forEach(function (z) { E.pol([O, z[0], q], { relleno: C.t, op: .12, de: 4 }); E.seg(O, z[0], { c: C.n, w: 3, de: 4 }); E.seg(q, z[0], { c: C.t, w: 6, de: 4 }); E.recto(z[0], O, q, { c: C.r, w: 3.2, de: 4 }); E.pt(z[0], { color: C.r, r: 9, de: 3 }); E.txt(z[0], z[1], { c: C.r, dy: z[2], dx: -16, de: 3 }); });
  };

  document.querySelectorAll('[data-escena]').forEach(function (c) { var n = c.getAttribute('data-escena'); if (REG[n]) c._escena = new Escena(c, n); });

  /* votación: el salón escoge una opción; la respuesta sale con el siguiente clic */
  document.querySelectorAll('.voto').forEach(function (v) {
    v.querySelectorAll('.op').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); v.querySelectorAll('.op').forEach(function (x) { x.classList.toggle('dice', x === b && !b.classList.contains('dice')); }); b.blur(); }); });
  });

  /* cronómetro: clic en la etiqueta «Les toca · 4 min» o tecla C */
  var reloj = null, el = document.createElement('div'); el.className = 'reloj no-avanza'; el.hidden = true; el.setAttribute('role', 'timer');
  document.querySelector('.escena').appendChild(el);
  function para() { clearInterval(reloj); reloj = null; el.hidden = true; el.className = 'reloj no-avanza'; }
  function crono() {
    if (reloj || !el.hidden) return para();
    var ch = Clase.actual().querySelector('.crono'); if (!ch) return; var s = 60 * (+ch.getAttribute('data-min')), fin = Date.now() + 1000 * s;
    function tic() { var q = Math.max(0, Math.round((fin - Date.now()) / 1000)); el.textContent = Math.floor(q / 60) + ':' + ('0' + q % 60).slice(-2); el.style.setProperty('--q', q / s); el.classList.toggle('poco', q <= 30 && q > 0); if (!q) { el.textContent = '¡Tiempo!'; el.classList.add('ya'); clearInterval(reloj); reloj = null; } }
    el.hidden = false; tic(); reloj = setInterval(tic, 250);
  }
  el.addEventListener('click', function (e) { e.stopPropagation(); para(); });
  document.querySelectorAll('.crono').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); crono(); b.blur(); }); });
  document.addEventListener('keydown', function (e) { if ((e.key === 'c' || e.key === 'C') && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA/.test(e.target.tagName) && !document.body.classList.contains('pizarra-on')) crono(); });
})();
