/* Escenas de la semana 4 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  function rieles(E, C, res) {
    E.w = 1280; E.h = 720; var z = E.p('z', res ? [1, 1, 1, .2] : [1]), c0 = [900, 340], a = 5.2 / 1000, T = function (x, y) { return function () { return [c0[0] + (x - c0[0]) * z() - (1 - z()) * 270, c0[1] + (y - c0[1]) * z()]; }; };
    var f = function (x) { return 220 + 1.6 * (x - 590) / 32; }, h = function (x) { return 470 - 1.6 * (x - 590) / 32; };
    E.seg(T(590, f(590)), T(res ? 4100 : 1262, f(res ? 4100 : 1262)), { c: C.v, w: 6 }); E.seg(T(590, h(590)), T(res ? 4100 : 1262, h(res ? 4100 : 1262)), { c: C.t, w: 6 }); E.txt(T(640, 188), '$\\ell$', { c: C.v, k: 1.2 }); E.txt(T(640, 505), '$m$', { c: C.t, k: 1.2 });
    if (!res) return;
    var P = T(980, f(980)), Q = T(820, h(820)); E.recta(Q, function () { return dir(Q(), P()); }, 110, function () { return 390 * z() + 40; }, { c: C.a, w: 5, de: 1 }); E.pt(P, { de: 1 }); E.pt(Q, { de: 1 });
    E.ang(P, T(590, f(590)), Q, { c: C.r, r: 50, lee: 1, lejos: 92, de: 2, a: 2 }); E.ang(Q, T(1262, h(1262)), P, { c: C.r, r: 50, lee: 1, lejos: 92, de: 2, a: 2 });
    var X = T(3090, 345); E.pt(X, { color: C.r, r: 12, de: 3 }); E.txt(X, '$\\text{se cortan}$', { c: C.r, dy: -44, dx: -20, de: 3 }); E.rect(function () { return T(590, 0)()[0]; }, function () { return T(0, 150)()[1]; }, function () { return 690 * z(); }, function () { return 400 * z(); }, { c: C.g, w: 3, relleno: '#fff', op: .05, de: 3 }); E.txt(function () { return [T(930, 0)()[0], T(0, 560)()[1]]; }, '$\\text{el tablero}$', { c: C.g, dy: 22, k: .85, de: 3 });
  }
  REG.rieles = function (E, C) { rieles(E, C, 0); };
  REG.rieles2 = function (E, C) { rieles(E, C, 1); };
  REG.playfair = function (E, C) {
    var P = [380, 170], g = E.p('g', [18, 18, 0]), y = 420; E.dur = 1600; E.seg([30, y], [730, y], { c: C.v, w: 5 }); E.txt([712, y + 30], '$\\ell$', { c: C.v });
    [-28, -18, -9, 9, 18, 28].forEach(function (a) { E.recta(P, a, 330, 330, { c: '#d3dcd6', w: 2.4, de: 1 }); }); E.recta(P, g, 340, 340, { c: C.a, w: 6 }); E.pt(P, { r: 9 }); E.txt(P, '$P$', { dy: -30 }); E.txt(function () { return polar(P, 330, g)(); }, '$m$', { c: C.a, dy: -24 }); E.txt([380, 510], '$m\\paralelo\\ell$', { c: C.a, k: 1.3, de: 2 });
    E.mueve(polar(P, 200, g), function (x, q) { E.pon('g', E.dentro(dir(P, [x, q]), -50, 50)); });
  };
  REG.papel = function (E, C) {
    E.w = 1280; E.h = 720; var Q = [[610, 330], [1200, 330], [800, 70]], K = [C.v, C.t, C.a], N = ['$A$', '$B$', '$C$'], t = E.p('t', [0, 0, 0, 1, 1]), F = [900, 590], ang = [], ini = [], fin, k; E.dur = 2200;
    for (k = 0; k < 3; k++) { var a = dir(Q[k], Q[(k + 1) % 3]), b = dir(Q[k], Q[(k + 2) % 3]), d = ((b - a) % 360 + 360) % 360; ini[k] = d <= 180 ? a : b; ang[k] = d <= 180 ? d : 360 - d; }
    fin = [0, ang[0] + ang[2], ang[0]]; E.pol(Q, { relleno: '#f3e3c3', op: 1, c: '#fff8e6', w: 4, a: 2 }); E.pol(Q, { relleno: '#f3e3c3', op: .25, c: '#f3e3c3', w: 2, de: 3 });
    [0, 1, 2].forEach(function (k) { var O = function () { return [Q[k][0] + (F[0] - Q[k][0]) * t(), Q[k][1] + (F[1] - Q[k][1]) * t()]; }, g = function () { var x = ((fin[k] - ini[k]) % 360 + 540) % 360 - 180; return ini[k] + x * t(); }; E.arc(O, 105, g, function () { return g() + ang[k]; }, { relleno: K[k], op: .95, c: '#063b25', w: 3, pastel: 1, de: 2, capa: 1 }); E.txt(polar(O, 66, function () { return g() + ang[k] / 2; }), N[k], { c: '#063b25', cls: 'plana', de: 2 }); });
    E.seg([700, 592], [1100, 592], { c: C.n, w: 4, de: 4 }); E.txt([900, 630], '$180\\grado$', { c: C.a, k: 1.5, de: 4 });
  };
  function fuente(E, C, res) {
    E.w = 1280; E.h = 720; var y = 470, A = [700, 250], B = [1060, 130], xo = (B[0] * B[0] + (B[1] - y) * (B[1] - y) - A[0] * A[0] - (A[1] - y) * (A[1] - y)) / (2 * (B[0] - A[0])), x = E.p('x', res ? [700, 700, 700, xo] : [700]), F = function () { return [x(), y]; };
    E.libre({ relleno: '#2f8fb3', op: .85 }, 0, function (e) { e.setAttribute('d', 'M560 470H1280V600Q1100 575 920 600T560 600Z'); }); function casa(p, t) { E.libre({ relleno: '#f3e3c3', op: 1, c: '#fff', w: 3 }, 1, function (e) { e.setAttribute('d', 'M' + (p[0] - 24) + ' ' + p[1] + 'v-34l24 -24l24 24v34z'); }); E.txt([p[0], p[1] - 84], t, { k: 1.2 }); } casa(A, '$A$'); casa(B, '$B$');
    E.seg(F, A, { c: C.v, w: 5 }); E.seg(F, B, { c: C.a, w: 5 }); function L(p) { return function () { return (Math.hypot(F()[0] - p[0], F()[1] - p[1]) / 50).toFixed(1).replace('.', ','); }; } E.txt(medio(F, A), L(A), { c: C.v, dx: -34 }); E.txt(medio(F, B), L(B), { c: C.a, dx: 36, dy: 14 });
    if (res) { var M = medio(A, B); E.seg(A, B, { c: C.n, raya: 1, de: 1 }); E.pt(M, { de: 1 }); E.recta(M, dir(A, B) + 90, 420, 70, { c: C.r, w: 5, de: 2 }); E.recto(M, B, F, { c: C.r, de: 2 }); E.tic(A, M, 1, { c: C.n, de: 1 }); E.tic(M, B, 1, { c: C.n, de: 1 }); }
    E.txt(F, '$F$', { dy: 42, k: 1.2 }); E.mueve(F, function (q) { E.pon('x', E.dentro(q, 590, 1240)); });
  }
  REG.fuente = function (E, C) { fuente(E, C, 0); };
  REG.fuente2 = function (E, C) { fuente(E, C, 1); };
  REG.bisagra = function (E, C) {
    var O = [130, 400], g = E.p('g', [35, 35, 80]), A = [480, 400], B = polar(O, 330, g); E.dur = 1500; E.pol([O, A, B], { relleno: C.v, op: .12 }); E.seg(O, A, { c: C.v, w: 13 }); E.seg(O, B, { c: C.v, w: 13 }); E.seg(A, B, { c: C.r, w: 5, raya: '14 9' }); E.ang(O, A, B, { c: C.a, r: 66, lee: 1, lejos: 104, k: 1.1 }); E.pt(O, { r: 13, color: C.n });
    E.txt(medio(A, B), function () { return (2 * Math.sqrt(1.1155 - 1.1136 * Math.cos(g() * R))).toFixed(1).replace('.', ',').replace(/^/, '') && (Math.hypot(A[0] - B()[0], A[1] - B()[1]) / 40).toFixed(1).replace('.', ','); }, { c: C.r, dx: 46, k: 1.3 }); E.mueve(B, function (x, y) { E.pon('g', E.dentro(dir(O, [x, y]), 12, 165)); });
  };
  REG.oblicuas = function (E, C) {
    E.w = 640; E.h = 480; var P = [250, 70], H = [250, 380], x = E.p('x', [470, 470, 560]), Q = function () { return [x(), 380]; }, S = function () { return [250 + (x() - 250) * .5, 380]; }; E.seg([20, 380], [620, 380], { c: C.v, w: 5 }); E.txt([612, 408], '$\\ell$', { c: C.v });
    function L(q) { return function () { return (Math.hypot(P[0] - V(q)[0], P[1] - V(q)[1]) / 50).toFixed(1).replace('.', ','); }; } E.seg(P, H, { c: C.r, w: 6 }); E.recto(H, P, Q, {}); E.txt(medio(P, H), L(H), { c: C.r, dx: -34 }); E.seg(P, Q, { c: C.a, w: 5 }); E.txt(medio(P, Q), L(Q), { c: C.a, dx: 32, dy: -14 });
    E.seg(P, S, { c: C.t, w: 4, de: 2 }); E.pt(S, { color: C.t, de: 2 }); E.txt(S, '$R$', { c: C.t, dy: 30, de: 2 }); E.pt(P); E.pt(H); E.txt(P, '$P$', { dy: -28 }); E.txt(H, '$H$', { dy: 30 }); E.txt(Q, '$Q$', { dy: 34 }); E.mueve(Q, function (q) { E.pon('x', E.dentro(Math.abs(q - 250) < 14 ? 250 : q, 40, 600)); });
  };
  ESC.monta();
})();
