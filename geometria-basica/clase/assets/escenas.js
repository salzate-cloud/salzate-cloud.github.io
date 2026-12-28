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
  /* marcas de congruencia, rectángulos, botones y cajas con texto */
  P.tic = function (a, b, n, o) {
    var E = this; o.c = o.c || this.C.a; o.w = o.w || 3;
    return this.pieza('path', o, 1, function (e) { var p = V(a), q = V(b), g = dir(p, q), s = '', j, m, u, v; for (j = 0; j < n; j++) { m = polar(medio(p, q), (j - (n - 1) / 2) * 8, g)(); u = polar(m, 9, g + 90)(); v = polar(m, -9, g + 90)(); s += 'M' + n1(u[0]) + ' ' + n1(u[1]) + 'L' + n1(v[0]) + ' ' + n1(v[1]); } e.setAttribute('d', s); });
  };
  P.rect = function (x, y, w, h, o) { return this.pieza('rect', o, o.capa == null ? 0 : o.capa, function (e) { e.setAttribute('x', n1(V(x))); e.setAttribute('y', n1(V(y))); e.setAttribute('width', n1(Math.max(0, V(w)))); e.setAttribute('height', n1(Math.max(0, V(h)))); if (o.rx) e.setAttribute('rx', o.rx); }); };
  P.boton = function (x, y, w, h, fn, o) {
    var E = this, e = this.rect(x, y, w, h, Object.assign({ relleno: '#000', op: 0, capa: 3 }, o || {})); e.style.pointerEvents = 'all'; e.style.cursor = 'pointer';
    e.addEventListener('click', function (ev) { ev.stopPropagation(); fn(E.lugar(ev)); E.pinta(); }); return e;
  };
  P.libre = function (o, capa, dib) { return this.pieza('path', o, capa == null ? 1 : capa, dib); };   /* trazo con forma propia */
  P.color = function (e, fn) { this.piezas.push({ e: e, o: { siempre: 1 }, dib: function (x) { var c = fn(); if (x._c !== c) { x._c = c; if (x.style.color) x.style.color = c; else { if (x.getAttribute('fill') !== 'none') x.setAttribute('fill', c); if (x.getAttribute('stroke')) x.setAttribute('stroke', c); } } } }); return e; };
  /* espacio: proyección que se gira arrastrando el fondo; T(x,y,z) da un punto de la figura */
  P.tres = function (cx, cy, k, y0, p0) {
    var E = this, yaw = this.p('yaw', y0.length ? y0 : [y0]), pit = this.p('pit', p0 != null && p0.length ? p0 : [p0 == null ? 22 : p0]), ini = null;
    var f = this.rect(0, 0, function () { return E.w; }, function () { return E.h; }, { relleno: '#000', op: 0 }); f.style.pointerEvents = 'all'; f.style.cursor = 'grab'; if (E.w > 1000) f.setAttribute('transform', 'translate(540 0)');
    f.addEventListener('pointerdown', function (ev) { ev.preventDefault(); f.setPointerCapture(ev.pointerId); E.tw = null; ini = [ev.clientX, ev.clientY, yaw(), pit()]; });
    f.addEventListener('pointermove', function (ev) { if (!ini) return; E.pon('yaw', ini[2] - (ev.clientX - ini[0]) * .4); E.pon('pit', E.dentro(ini[3] + (ev.clientY - ini[1]) * .3, 4, 86)); E.pinta(); });
    ['pointerup', 'pointercancel'].forEach(function (t) { f.addEventListener(t, function () { ini = null; }); }); f.addEventListener('click', function (e) { e.stopPropagation(); });
    return function (x, y, z) { return function () { var q = typeof x === 'function' ? x() : x.length ? x : [V(x), V(y), V(z)], a = yaw() * R, b = pit() * R, u = -q[0] * Math.sin(a) + q[1] * Math.cos(a), w = q[0] * Math.cos(a) + q[1] * Math.sin(a); return [cx + k * u, cy - k * (q[2] * Math.cos(b) - w * Math.sin(b))]; }; };
  };
  P.flecha = function (a, b, o) {
    var E = this; this.seg(a, function () { var p = V(a), q = V(b), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, m = Math.max(0, L - 12) / L; return [p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m]; }, o);
    return this.pieza('path', { relleno: o.c, op: 1, de: o.de, a: o.a }, 1, function (e) { var p = V(a), q = V(b), L = Math.hypot(q[0] - p[0], q[1] - p[1]), g = dir(p, q), s = Math.min(1, L / 24) * (12 + (o.w || 3)), x = polar(q, s * 1.25, g + 157)(), y = polar(q, s * 1.25, g - 157)(); e.setAttribute('d', L < 2 ? '' : 'M' + n1(q[0]) + ' ' + n1(q[1]) + 'L' + n1(x[0]) + ' ' + n1(x[1]) + 'L' + n1(y[0]) + ' ' + n1(y[1]) + 'Z'); });
  };
  P.dentro = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  P.pon = function (nom, v) { this.pr[nom].v = v; };
  P.lugar = function (ev) { var m = this.svg.getScreenCTM().inverse(), q = this.svg.createSVGPoint(); q.x = ev.clientX; q.y = ev.clientY; q = q.matrixTransform(m); return [q.x, q.y]; };
  P.pinta = function () {
    var W = this.caja.clientWidth, H = this.caja.clientHeight; if (!W || !H) return;
    this.k = Math.min(W / this.w, H / this.h); this.x0 = (W - this.k * this.w) / 2; this.y0 = (H - this.k * this.h) / 2;
    this.caja.style.setProperty('--ke', Math.max(0.8, this.k));
    var E = this; this.piezas.forEach(function (z) { z.dib(z.e, E); });
  };
  P.pasoActual = function () {
    var c = this.sl.querySelector('.idea-c, .prueba, .guia') ? '.idea-c .f, .prueba .f, .guia .f' : '.f', F = Array.prototype.filter.call(this.sl.querySelectorAll(c), function (e) { return !e.closest('.plegada') && e.classList.contains('vis'); });
    return F.length;
  };
  P.entra = function () {
    var E = this, n = this.pasoActual(), nuevo = this.paso < 0 || !this.vivo; this.vivo = 1;
    if (n !== this.paso || nuevo) {
      var ini = {}, fin = {}, k; this.paso = n;
      for (k in this.pr) { var q = this.pr[k]; ini[k] = q.v; fin[k] = q.vals[Math.min(n, q.vals.length - 1)]; }
      this.piezas.forEach(function (z) { var o = z.o; if (o.siempre) return; z.e.classList.toggle('on', n >= (o.de || 0) && n <= (o.a == null ? 99 : o.a)); });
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

  /* las frases del lado se achican lo justo para que quepan */
  function cabe(g) {
    var s = g.closest('.slide'), act = s.classList.contains('activa'), base; if (!act) s.classList.add('medir'); g.style.fontSize = ''; base = parseFloat(getComputedStyle(g).fontSize);
    for (var f = base; f > 18; f -= .5) { g.style.fontSize = f + 'px'; var h = 0; Array.prototype.forEach.call(g.children, function (c) { h += c.offsetHeight + 16; }); if (h - 16 <= g.clientHeight) break; }
    if (!act) s.classList.remove('medir');
  }
  function caben() { document.querySelectorAll('.guia').forEach(cabe); }
  window.addEventListener('load', caben); if (document.fonts && document.fonts.ready) document.fonts.ready.then(caben);
  window.ESC = { REG: REG, R: R, V: V, polar: polar, medio: medio, n1: n1, dir: dir, quieto: quieto, monta: function () { caben();
    document.querySelectorAll('[data-escena]').forEach(function (c) { var n = c.getAttribute('data-escena'); if (REG[n] && !c._escena) { c._escena = new Escena(c, n); if (c._escena.sl.classList.contains('activa')) c._escena.entra(); } });
  } };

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
