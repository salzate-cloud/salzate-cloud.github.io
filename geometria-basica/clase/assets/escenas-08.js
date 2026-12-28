/* Escenas de la semana 8 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  function sombra(E, C, res) {
    E.w = 1280; E.h = 720; var y = 540, g = E.p('g', [36.87]), hp = 260, hb = 74, P = [780, y - hp], Pb = [780, y], S = function () { return [780 + hp / Math.tan(g() * R), y]; }, X = 610, SB = function () { return [X + hb / Math.tan(g() * R), y]; };
    E.seg([555, y], [1270, y], { c: '#d9b36c', w: 6 }); E.pol([[650, y], [910, y], P], { relleno: '#e0b765', op: .85, c: '#fff1cf', w: 3 }); E.pt([600, 80], { r: 34, color: '#ffd45e', borde: '#ffe9a8' }); E.seg([X, y], [X, y - hb], { c: C.n, w: 9 });
    if (res) { E.seg(P, Pb, { c: C.r, w: 5, raya: '12 8', de: 1 }); E.pol([P, Pb, S], { relleno: C.t, op: .3, de: 1 }); E.pol([[X, y - hb], [X, y], SB], { relleno: C.a, op: .7, de: 1 }); E.txt([X, y - hb - 26], '$1{,}5$', { c: C.a, dx: -6, de: 2 }); E.txt(function () { return [(X + SB()[0]) / 2, y + 26]; }, '$2$', { c: C.a, de: 2 }); E.txt([780, y - 100], '$H$', { c: C.n, k: 1.3, dx: 30, de: 2 }); }
    E.seg(P, S, { c: '#ffd45e', w: 4 }); E.seg([X, y - hb], SB, { c: '#ffd45e', w: 4 }); E.seg(Pb, S, { c: '#04271a', w: 9 }); E.seg([X, y], SB, { c: '#04271a', w: 9 }); E.txt([1130, 100], '$H=\\ ?$', { c: C.r, k: 1.5, a: res ? 2 : 99 });
    if (res) E.txt(function () { return [(780 + S()[0]) / 2, y + 26]; }, '$36$', { c: C.t, k: 1.2, de: 2 }); else E.mueve(S, function (x) { E.pon('g', E.dentro(Math.atan2(hp, Math.max(40, x - 780)) / R, 30.5, 75)); });
  }
  REG.sombra = function (E, C) { sombra(E, C, 0); };
  REG.sombra2 = function (E, C) { sombra(E, C, 1); };
  REG.nosem = function (E, C) {
    E.rect(70, 50, 150, 150, { relleno: C.v, op: .25, c: C.v, w: 5 }); E.rect(370, 50, 320, 150, { relleno: C.a, op: .25, c: C.a, w: 5, de: 1 }); [[70, 50], [370, 50]].forEach(function (p, k) { E.recto([p[0], p[1] + 150], [p[0], 0], [p[0] + 90, p[1] + 150], { c: C.r, de: k }); }); E.txt([380, 236], '$\\text{ángulos iguales, lados no}$', { c: C.r, de: 1 });
    E.rect(70, 310, 150, 150, { relleno: C.v, op: .25, c: C.v, w: 5, de: 2 }); var b = E.p('b', [90, 90, 90, 55]), A = [430, 460], B = [580, 460], D = polar(A, 150, b), F = function () { var d = D(); return [d[0] + 150, d[1]]; }; E.pol([A, B, F, D], { relleno: C.t, op: .25, c: C.t, w: 5, de: 2 }); E.txt([380, 520], '$\\text{lados proporcionales, ángulos no}$', { c: C.r, de: 3 });
  };
  function nudos(E, C, vals) {
    E.w = 1280; E.h = 720; var t = E.p('t', vals), u = 88, T = [], O = [915, 330], k; E.dur = 2200; var a = [720, 150], c = [720, 414], b = [1072, 414]; for (k = 0; k < 3; k++) T.push([c[0], c[1] - k * u]); for (k = 0; k < 5; k++) T.push([a[0] + (b[0] - a[0]) * k / 5, a[1] + (b[1] - a[1]) * k / 5]); for (k = 0; k < 4; k++) T.push([b[0] - k * u, b[1]]);
    var Q = T.map(function (q, k) { var p = polar(O, 168, 215 - 30 * k)(); return function () { return [p[0] + (q[0] - p[0]) * t(), p[1] + (q[1] - p[1]) * t()]; }; });
    E.libre({ c: '#d99a55', w: 9 }, 1, function (e) { e.setAttribute('d', 'M' + Q.map(function (q) { q = q(); return n1(q[0]) + ' ' + n1(q[1]); }).join('L') + 'Z'); }); Q.forEach(function (q, k) { E.pt(q, { r: k % 12 === 0 || k === 3 || k === 8 ? 14 : 10, color: '#f3e3c3', borde: '#7a4a24' }); }); return { a: a, b: b, c: c, u: u };
  }
  REG.nudos = function (E, C) { nudos(E, C, [0]); };
  REG.nudos2 = function (E, C) { var z = nudos(E, C, [0, 1, 1, 1]); E.txt([680, 282], '$3$', { c: C.a, k: 1.4, de: 1 }); E.txt([896, 450], '$4$', { c: C.a, k: 1.4, de: 1 }); E.txt([915, 250], '$5$', { c: C.a, k: 1.4, de: 1 }); E.txt([915, 540], '$3^2+4^2=9+16=25=5^2$', { c: C.a, k: 1.35, de: 2 }); E.recto(z.c, z.a, z.b, { c: C.r, w: 6, l: 38, de: 3 }); };
  /* cuatro triángulos en el mismo marco: queda c² o quedan a² y b² */
  REG.arreglo = function (E, C) {
    E.w = 1280; E.h = 720; var a = 190, b = 330, s = a + b, x = 650, y = 70, t = E.p('t', [0, 0, 1, 1]); E.dur = 2600; E.rect(x, y, s, s, { relleno: C.a, op: .25, c: C.n, w: 5 });
    var ini = [[[0, 0], [a, 0], [0, b]], [[s, 0], [s, a], [a, 0]], [[s, s], [b, s], [s, a]], [[0, s], [0, b], [b, s]]];
    /* final: dos rectángulos a×b; el 0 se une al 2 y el 1 se une al 3 */
    var mov = [[b, a], [-a, b], [0, 0], [0, 0]];
    ini.forEach(function (Q, k) { E.pol(Q.map(function (q) { return function () { return [x + q[0] + mov[k][0] * t(), y + q[1] + mov[k][1] * t()]; }; }), { relleno: [C.v, C.t, C.v, C.t][k], op: .85, c: '#063b25', w: 4 }); });
    E.txt([x + s / 2, y + s / 2], '$c^2$', { k: 2.2, a: 1 }); E.txt([x + a / 2, y - 24], '$a$', { c: C.n, a: 1 }); E.txt([x + a + b / 2, y - 24], '$b$', { c: C.n, a: 1 }); E.txt([x + b / 2, y + b / 2], '$b^2$', { k: 2, de: 2 }); E.txt([x + b + a / 2, y + a / 2], '$a^2$', { k: 1.7, de: 2 });
  };
  REG.abre = function (E, C) {
    var K = [270, 420], a = 300, b = 200, g = E.p('g', [60, 60, 90, 120]), A = [K[0] + a, K[1]], B = polar(K, b, g), c2 = function () { return a * a + b * b - 2 * a * b * Math.cos(g() * R); }; E.pol([K, A, B], { relleno: C.v, op: .13 }); E.seg(K, A, { c: C.v, w: 8 }); E.seg(K, B, { c: C.v, w: 8 }); E.seg(A, B, { c: C.r, w: 7 }); E.txt([420, 450], '$a$', { c: C.v }); E.txt(medio(K, B), '$b$', { c: C.v, dx: -28 }); E.txt(medio(A, B), '$c$', { c: C.r, dx: 24, dy: -18 }); E.ang(K, A, B, { c: C.a, r: 54, lee: 1, lejos: 92 }); E.txt(K, '$C$', { dy: 32 });
    E.rect(40, 500, function () { return (a * a + b * b) / 260; }, 24, { relleno: C.v, op: .9 }); E.rect(40, 530, function () { return c2() / 260; }, 24, { relleno: C.r, op: .9 }); E.txt(function () { return [40 + (a * a + b * b) / 260, 512]; }, '$a^2+b^2$', { c: C.v, dx: 60, k: .85 }); E.txt(function () { return [40 + c2() / 260, 542]; }, '$c^2$', { c: C.r, dx: 26, k: .85 });
    E.mueve(B, function (x, y) { var h = E.dentro(dir(K, [x, y]), 20, 160); E.pon('g', Math.abs(h - 90) < 2 ? 90 : h); });
  };
  ESC.monta();
})();
