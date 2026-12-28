/* Escenas de la semana 7 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  function terr(E, C, res) {
    E.w = 1280; E.h = 720; var B = [660, 520], D = [960, 520], x = E.p('x', res ? [760, 760, 1130, 1130] : [760]), A = function () { return [x(), 160]; }, H = function () { return [x(), 520]; }; E.dur = 1800;
    E.seg([575, 160], [1262, 160], { c: C.t, w: 5 }); E.seg([575, 520], [1262, 520], { c: C.t, w: 5 }); E.pol([A, B, D], { relleno: C.a, op: .4, c: C.a, w: 5 }); E.txt(B, '$B$', { dy: 34 }); E.txt(D, '$C$', { dy: 34 }); E.txt(A, '$P$', { dy: -42, k: 1.2 }); E.pt(B); E.pt(D);
    if (res) { E.seg(B, D, { c: C.r, w: 9, de: 1 }); E.txt([810, 552], '$b$', { c: C.r, k: 1.3, de: 1 }); E.seg(A, H, { c: C.n, raya: 1, w: 4, de: 1 }); E.txt(function () { return [x(), 340]; }, '$h$', { k: 1.3, dx: 24, de: 1 }); E.txt([1130, 610], '$\\area=\\frac{b\\,h}{2}$', { c: C.a, k: 1.3, de: 3 }); }
    E.mueve(A, function (q) { E.pon('x', E.dentro(q, 595, 1240)); });
  }
  REG.terreno = function (E, C) { terr(E, C, 0); };
  REG.terreno2 = function (E, C) { terr(E, C, 1); };
  REG.baldosas = function (E, C) {
    var u = 105, x0 = 110, y0 = 60, i, j; for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) E.rect(x0 + i * 130, y0 + j * 130, 126, 126, { relleno: (i + j) % 2 ? C.v : C.t, op: .3, c: '#fff', w: 3, a: 0 }); E.txt([370, 490], '$4\\cdot3=12$', { k: 1.3, a: 0 });
    var U = 150, X = 140, Y = 60; for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) { var w = Math.min(1, 3.2 - i), h = Math.min(1, 2.5 - j); E.rect(X + i * U, Y + j * U, w * U - 2, h * U - 2, { relleno: w < 1 || h < 1 ? C.a : C.v, op: w < 1 || h < 1 ? .5 : .25, c: '#fff', w: 3, de: 1 }); }
    E.libre({ c: C.r, w: 1.3, de: 2 }, 1, function (e) { var s = ''; for (var k = 0; k <= 32; k++) s += 'M' + (X + k * 15) + ' ' + Y + 'v375'; for (k = 0; k <= 25; k++) s += 'M' + X + ' ' + (Y + k * 15) + 'h480'; e.setAttribute('d', s); }); E.txt([380, 482], '$32\\cdot25=800\\text{ cuadritos}$', { c: C.r, k: 1.15, de: 2 }); E.txt([380, 526], '$800\\cdot0{,}01=8=3{,}2\\cdot2{,}5$', { k: 1.15, de: 2 });
    E.rect(X, Y, 480, 375, { relleno: C.m, op: .14, c: C.m, w: 5, de: 3 });
  };
  REG.herencia = function (E, C) {
    E.w = 640; E.h = 460; var A = [240, 50], B = [40, 390], D = [610, 390], p = function (k) { return [40 + 190 * k, 390]; }, K = [C.v, C.a, C.t]; E.pol([A, B, D], { relleno: C.v, op: .1, c: C.n, w: 4 }); [0, 1, 2].forEach(function (k) { E.pol([A, p(k), p(k + 1)], { relleno: K[k], op: .35, c: C.n, w: 3, de: 2 }); E.tic(p(k), p(k + 1), 1, { c: C.r, de: 2 }); }); E.txt(A, '$A$', { dy: -26 }); E.txt(B, '$B$', { dy: 32 }); E.txt(D, '$C$', { dy: 32 }); E.seg(A, [240, 390], { c: C.r, raya: 1, de: 1 }); E.txt([240, 250], '$h$', { c: C.r, dx: -20, de: 1 });
  };
  REG.varilla = function (E, C) {
    E.w = 1280; E.h = 720; var g = E.p('g', [0, 0, -Math.asin(5 * 84 / 610) / R]), O = [600, 110], L = 610, u = 84; for (var k = 0; k <= 6; k++) E.seg([575, 110 + k * u], [1262, 110 + k * u], { c: C.t, w: 3 });
    var F = polar(O, L, g); E.libre({ relleno: '#d99a55', op: 1, c: '#fff', w: 3 }, 1, function (e) { var a = -g(), n = [Math.sin(a * R) * 15, -Math.cos(a * R) * 15], f = F(); e.setAttribute('d', 'M' + n1(O[0] + n[0]) + ' ' + n1(O[1] + n[1]) + 'L' + n1(f[0] + n[0]) + ' ' + n1(f[1] + n[1]) + 'L' + n1(f[0] - n[0]) + ' ' + n1(f[1] - n[1]) + 'L' + n1(O[0] - n[0]) + ' ' + n1(O[1] - n[1]) + 'Z'); });
    for (k = 1; k < 7; k++) (function (k) { var p = function () { var s = Math.sin(-g() * R) * L; return s < k * u - 4 ? [-99, -99] : polar(O, k * u / Math.max(.01, Math.sin(-g() * R)), g)(); }; E.pt(p, { r: 11, color: C.r }); })(k);
    E.mueve(F, function (x, y) { var h = E.dentro(dir(O, [x, y]), -62, 0), q = -Math.asin(5 * u / L) / R; E.pon('g', Math.abs(h - q) < 1.6 ? q : h); });
    E.txt([1180, 60], function () { return Math.sin(-g() * R) * L >= 5 * u - 3 && Math.sin(-g() * R) * L < 5 * u + 3 ? '5 partes' : ''; }, { c: C.a, k: 1.4 });
  };
  REG.tales = function (E, C) {
    var A = [300, 40], B = [90, 480], D = [680, 480], s = E.p('s', [.4, .4, .4, .7]), P = function () { return [A[0] + (B[0] - A[0]) * s(), A[1] + (B[1] - A[1]) * s()]; }, Q = function () { return [A[0] + (D[0] - A[0]) * s(), A[1] + (D[1] - A[1]) * s()]; }, c = 6, b = 7.2;
    function f(x) { return x.toFixed(1).replace('.', ','); } E.pol([A, B, D], { relleno: C.v, op: .1, c: C.n, w: 4 }); E.seg(P, Q, { c: C.a, w: 6 }); E.seg(A, P, { c: C.r, w: 7, de: 1 }); E.seg(P, B, { c: C.r, w: 4, de: 1 }); E.seg(A, Q, { c: C.t, w: 7, de: 1 }); E.seg(Q, D, { c: C.t, w: 4, de: 1 });
    E.txt(medio(A, P), function () { return f(c * s()); }, { c: C.r, dx: -36, de: 1 }); E.txt(medio(P, B), function () { return f(c * (1 - s())); }, { c: C.r, dx: -36, de: 1 }); E.txt(medio(A, Q), function () { return f(b * s()); }, { c: C.t, dx: 38, de: 1 }); E.txt(medio(Q, D), function () { return f(b * (1 - s())); }, { c: C.t, dx: 38, de: 1 });
    E.txt([600, 60], function () { var z = (s() / (1 - s())).toFixed(2).replace('.', ','); return '<span style="color:' + C.r + '">' + z + '</span> = <span style="color:' + C.t + '">' + z + '</span>'; }, { k: 1.3, de: 2 }); E.txt(A, '$A$', { dy: -22, dx: -20 }); E.txt(B, '$B$', { dx: -24, dy: 14 }); E.txt(D, '$C$', { dx: 24, dy: 14 }); E.txt(P, '$D$', { dx: -46 }); E.txt(Q, '$E$', { dx: 30, dy: -6 }); E.pt(Q);
    E.mueve(P, function (x, y) { E.pon('s', E.dentro((y - A[1]) / (B[1] - A[1]), .12, .88)); });
  };
  REG.dividir = function (E, C) {
    var A = [70, 440], B = [690, 440], g = 38, u = 96, X = polar(A, u * 5, g)(); E.seg(A, B, { c: C.v, w: 7 }); E.txt(A, '$A$', { dx: -26 }); E.txt(B, '$B$', { dx: 26 }); E.recta(A, g, 0, 560, { c: C.t, w: 4, de: 1 }); E.txt(polar(A, 585, g), '$X$', { c: C.t, de: 1 }); for (var k = 1; k <= 5; k++) { var p = polar(A, u * k, g)(), q = [70 + 124 * k, 440]; E.pt(p, { color: C.t, r: 8, de: 2 }); E.tic(polar(A, u * (k - 1), g), p, 1, { c: C.t, de: 2 }); E.seg(p, q, { c: k === 5 ? C.r : C.a, w: k === 5 ? 5 : 3.4, de: k === 5 ? 3 : 4 }); if (k < 5) E.pt(q, { color: C.r, r: 9, de: 4 }); } E.pt(A); E.pt(B); E.txt([380, 500], '$5\\text{ partes iguales}$', { c: C.r, k: 1.2, de: 4 });
  };
  ESC.monta();
})();
