/* Escenas de la semana 15 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  function barrio(E, C, res) {
    E.w = 1280; E.h = 720; var O = [640, 560], u = [118, -22], v = [38, -112], f = function (a, b) { return function () { var x = V(a), y = V(b); return [O[0] + u[0] * x + v[0] * y, O[1] + u[1] * x + v[1] * y]; }; }; for (var k = 0; k <= 4; k++) { E.seg(f(-.3, k), f(4.3, k), { c: 'rgba(255,255,255,.28)', w: 11 }); E.seg(f(k, -.3), f(k, 4.2), { c: 'rgba(255,255,255,.28)', w: 11 }); }
    E.flecha(f(0, 0), f(1, 0), { c: C.t, w: 7 }); E.flecha(f(0, 0), f(0, 1), { c: C.v, w: 7 }); E.txt(f(.5, 0), '$\\vv u$', { c: C.t, dy: 34, k: 1.3 }); E.txt(f(0, .5), '$\\vv v$', { c: C.v, dx: -34, k: 1.3 }); E.pt(f(0, 0), { r: 10 });
    if (res) { var a = E.p('a', [0, 3, 3]), b = E.p('b', [0, 0, 2]); E.dur = 1700; E.seg(f(0, 0), f(a, 0), { c: C.t, w: 11, de: 1 }); E.seg(f(3, 0), f(3, b), { c: C.v, w: 11, de: 2 }); E.pt(f(a, b), { r: 15, color: C.a, borde: '#fff' }); E.txt(f(1.5, 0), '$3\\vv u$', { c: C.t, dy: 40, dx: 60, k: 1.3, de: 1 }); E.txt(f(3, 1), '$2\\vv v$', { c: C.v, dx: 48, k: 1.3, de: 2 }); E.flecha(f(0, 0), f(3, 2), { c: C.r, w: 6, de: 3 }); E.txt(f(1.5, 1), '$\\vv w$', { c: C.r, dy: -26, k: 1.3, de: 3 }); }
    E.libre({ relleno: '#f3e3c3', op: 1, c: '#7a4a24', w: 4 }, 2, function (e) { var p = f(3, 2)(); e.setAttribute('d', 'M' + (p[0] - 24) + ' ' + (p[1] - 6) + 'v-36l24 -24l24 24v36z'); });
  }
  REG.barrio = function (E, C) { barrio(E, C, 0); };
  REG.barrio2 = function (E, C) { barrio(E, C, 1); };
  REG.copl = function (E, C) {
    var T = E.tres(370, 360, 92, [35], 22), z = E.p('z', [0, 0, 2.2]), O = T(0, 0, 0), W = T(function () { return [1.3, 1.6, z()]; }); E.dur = 1600; E.pol([T(-2.5, -2.5, 0), T(2.7, -2.5, 0), T(2.7, 2.7, 0), T(-2.5, 2.7, 0)], { relleno: C.v, op: .16, c: C.v, w: 3 }); E.flecha(O, T(2.2, -.6, 0), { c: C.t, w: 7 }); E.flecha(O, T(-.6, 2.2, 0), { c: C.v, w: 7 }); E.flecha(O, W, { c: C.a, w: 7 }); E.txt(T(2.2, -.6, 0), '$\\vv u$', { c: C.t, dy: 28 }); E.txt(T(-.6, 2.2, 0), '$\\vv v$', { c: C.v, dy: 28 }); E.txt(W, '$\\vv w$', { c: C.a, dy: -26 }); E.seg(W, T(1.3, 1.6, 0), { c: C.r, w: 4, raya: 1, de: 2 }); E.pt(O, { r: 8 });
  };
  function maleta(E, C, res) {
    E.w = 1280; E.h = 720; var g = E.p('g', res ? [50, 50, 50, 15] : [50]), O = [760, 420], F = polar(O, 290, g), H = function () { return [F()[0], O[1]]; }; E.dur = 1600; E.seg([560, 612], [1262, 612], { c: C.g, w: 5 }); E.rect(620, 400, 140, 196, { relleno: '#c8742c', op: 1, c: '#fff', w: 4, rx: 16 }); E.pt([652, 602], { r: 14, color: '#1d2420', borde: '#fff' }); E.pt([728, 602], { r: 14, color: '#1d2420', borde: '#fff' }); E.flecha([830, 660], [1080, 660], { c: C.n, w: 5 }); E.txt([1110, 660], '$\\vv d$', { k: 1.2 });
    E.ang(O, [1200, 420], F, { c: C.r, r: 76, lee: 1, lejos: 118, k: 1.1 }); E.flecha(O, F, { c: C.a, w: 8 }); E.txt(F, '$\\vv F$', { c: C.a, dy: -44, k: 1.3 });
    if (res) { E.seg(F, H, { c: C.g, w: 4, raya: 1, de: 1 }); E.flecha(O, H, { c: C.t, w: 10, de: 1 }); E.txt(function () { return [(O[0] + H()[0]) / 2, O[1] + 40]; }, '$\\norma{\\vv F}\\cos\\theta$', { c: C.t, k: 1.1, de: 1 }); E.txt([1130, 520], function () { return Math.round(100 * Math.cos(g() * R)) + ' %'; }, { c: C.t, k: 1.6, de: 2 }); }
    E.mueve(F, function (x, y) { E.pon('g', E.dentro(dir(O, [x, y]), 0, 88)); });
  }
  REG.maleta = function (E, C) { maleta(E, C, 0); };
  REG.maleta2 = function (E, C) { maleta(E, C, 1); };
  REG.signo = function (E, C) {
    var O = [350, 320], g = E.p('g', [40, 40, 90, 140]), P = polar(O, 210, g); E.dur = 1500; E.arc(O, 210, 0, 180, { c: '#dfe6e1', w: 2 }); E.ang(O, [700, 320], P, { c: C.a, r: 56, lee: 1, lejos: 96 }); E.flecha(O, [600, 320], { c: C.v, w: 7 }); E.txt([600, 352], '$\\vv u$', { c: C.v, k: 1.2 }); E.flecha(O, P, { c: C.t, w: 7 }); E.txt(polar(O, 262, g), '$\\vv v$', { c: C.t, k: 1.2 }); E.seg(P, function () { return [P()[0], O[1]]; }, { c: C.g, w: 3, raya: 1 }); E.seg(O, function () { return [P()[0], O[1]]; }, { c: C.r, w: 9 });
    E.seg([350, 430], [350, 480], { c: C.n, w: 3 }); E.rect(function () { return Math.min(350, 350 + 260 * Math.cos(g() * R)); }, 440, function () { return Math.abs(260 * Math.cos(g() * R)); }, 30, { relleno: C.r, op: .85 }); E.txt([350, 515], '$\\vv u\\cdot\\vv v>0$', { c: C.r, k: 1.3, de: 1, a: 1 }); E.txt([350, 515], '$\\vv u\\cdot\\vv v=0$', { c: C.r, k: 1.3, de: 2, a: 2 }); E.txt([350, 515], '$\\vv u\\cdot\\vv v<0$', { c: C.r, k: 1.3, de: 3 }); E.mueve(P, function (x, y) { E.pon('g', E.dentro(dir(O, [x, Math.min(y, O[1])]), 0, 180)); });
  };
  REG.rombo = function (E, C) {
    E.w = 640; E.h = 480; var O = [90, 400], g = E.p('g', [62]), L = 300, A = polar(O, L, 6), B = polar(O, L, g), D = function () { var a = A(), b = B(); return [a[0] + b[0] - O[0], a[1] + b[1] - O[1]]; }; E.pol([O, A, D, B], { relleno: C.v, op: .13 }); E.flecha(O, A, { c: C.v, w: 6 }); E.flecha(O, B, { c: C.t, w: 6 }); E.seg(A, D, { c: C.g, w: 3 }); E.seg(B, D, { c: C.g, w: 3 }); E.flecha(O, D, { c: C.a, w: 5 }); E.flecha(B, A, { c: C.r, w: 5 }); E.recto(medio(A, B), D, A, { c: C.n, w: 4, l: 22 }); E.txt(medio(O, A), '$\\vv u$', { c: C.v, dy: 28 }); E.txt(medio(O, B), '$\\vv v$', { c: C.t, dx: -28 }); E.txt(D, '$\\vv u+\\vv v$', { c: C.a, dx: -20, dy: -30 }); E.txt(medio(A, B), '$\\vv u-\\vv v$', { c: C.r, dx: 78, dy: 56 }); E.mueve(B, function (x, y) { E.pon('g', E.dentro(dir(O, [x, y]), 30, 98)); });
  };
  ESC.monta();
})();
