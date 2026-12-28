/* Escenas de la semana 3 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  REG.pueblos = function (E, C) {
    E.w = 1280; E.h = 720; var y = 330, u = 46, xa = 610, xb = xa + 7 * u, x = E.p('x', [xb + 3 * u, xb + 3 * u, xb - 3 * u]);
    E.libre({ c: '#2b4a3c', w: 74 }, 0, function (e) { e.setAttribute('d', 'M600 ' + y + 'H1225'); }); E.seg([575, y], [1262, y], { c: '#ffe9a8', w: 4, raya: '26 22' });
    function casa(p, c, t) { E.libre({ relleno: c, op: 1, c: '#fff', w: 3 }, 1, function (e) { var q = V(p); e.setAttribute('d', 'M' + n1(q[0] - 26) + ' ' + (y - 52) + 'v-44l26 -26l26 26v44z'); }); E.txt(function () { return [V(p)[0], y - 150]; }, t, { k: 1.25 }); }
    casa([xa, y], C.v, '$A$'); casa([xb, y], C.t, '$B$'); casa(function () { return [x(), y]; }, C.a, '$C$');
    E.seg([xa, y + 80], [xb, y + 80], { c: C.t, w: 5 }); E.txt([(xa + xb) / 2, y + 108], '$AB=7$', { c: C.t }); E.arc([xb, y], 3 * u, 0, 360, { c: C.a, raya: 1, w: 3 }); E.txt(function () { return [(xb + x()) / 2, y - 62]; }, '$3$', { c: C.a, k: 1.1 });
    E.seg([xa, y + 170], function () { return [x(), y + 170]; }, { c: C.r, w: 6, de: 1 }); E.txt(function () { return [(xa + x()) / 2, y + 200]; }, function () { return '<i>AC</i> = ' + Math.round((x() - xa) / u); }, { c: C.r, k: 1.25, de: 1 });
  };
  REG.convexa = function (E, C) {
    var a = E.p('a', [150, 150]), b = E.p('b', [20, 20]), P2 = E.p('p', [540, 540, 505]), F = 'M480 90L700 90L700 200L570 200L570 330L700 330L700 440L480 440Z', O = [200, 265];
    E.arc(O, 150, 0, 359.9, { relleno: C.v, op: .2, c: C.v, w: 4, cierra: 1, capa: 0 }); E.libre({ relleno: C.a, op: .22, c: C.a, w: 4 }, 0, function (e) { e.setAttribute('d', F); });
    var A = polar(O, 118, a), B = polar(O, 118, b); E.seg(A, B, { c: C.v, w: 5, de: 1 }); E.mueve(A, function (x, y) { E.pon('a', dir(O, [x, y])); }); E.mueve(B, function (x, y) { E.pon('b', dir(O, [x, y])); }); E.txt(A, '$P$', { desde: O, sep: 58 }); E.txt(B, '$Q$', { desde: O, sep: 58 });
    var U = [650, 150], W = [650, 385]; E.seg(U, W, { c: C.r, w: 5, de: 2 }); E.pt(U, { color: C.a, r: 10 }); E.pt(W, { color: C.a, r: 10 }); E.txt(U, '$P$', { dx: -24 }); E.txt(W, '$Q$', { dx: -24 });
    E.txt([200, 495], '$\\text{convexa}$', { c: C.v, de: 1 }); E.txt([590, 495], '$\\text{no convexa}$', { c: C.r, de: 2 });
  };
  REG.pasch = function (E, C) {
    var A = [380, 60], B = [130, 450], D = [640, 450], g = E.p('g', [-12, -12]), M = [255, 255]; E.pol([A, B, D], { relleno: C.v, op: .13, c: C.v, w: 5 });
    E.recta(M, g, 170, 60, { c: C.a, w: 5 }); E.recta(M, g, 170, 480, { c: C.a, w: 5, de: 1 }); E.txt(polar(M, -192, g), '$\\ell$', { c: C.a }); E.txt(A, '$A$', { dy: -28 }); E.txt(B, '$B$', { dx: -26, dy: 12 }); E.txt(D, '$C$', { dx: 26, dy: 12 });
    function corte(P, Q) { return function () { var d = [Math.cos(g() * R), -Math.sin(g() * R)], e = [Q[0] - P[0], Q[1] - P[1]], w = [P[0] - M[0], P[1] - M[1]], den = d[0] * e[1] - d[1] * e[0], s = (w[0] * d[1] - w[1] * d[0]) / den; return s >= 0 && s <= 1 ? [P[0] + s * e[0], P[1] + s * e[1]] : null; }; }
    var c1 = corte(A, D), c2 = corte(B, D); E.pt(M, { color: C.r, r: 9 }); E.pt(function () { return c1() || c2() || [-99, -99]; }, { color: C.r, r: 11, de: 1 }); E.mueve(polar(M, 100, g), function (x, y) { E.pon('g', E.dentro(dir(M, [x, y]), -100, 40)); });
  };
  REG.clases = function (E, C) {
    var O = [300, 400], g = E.p('g', [50, 50, 90, 130]), B = polar(O, 330, g), A = [660, 400]; E.arc(O, 300, 0, 180, { c: '#d5ddd8', w: 2 });
    E.libre({ c: '#b9c6be', w: 2 }, 0, function (e) { var s = ''; for (var k = 0; k <= 180; k += 10) { var p = polar(O, 300, k)(), q = polar(O, k % 30 ? 288 : 278, k)(); s += 'M' + n1(p[0]) + ' ' + n1(p[1]) + 'L' + n1(q[0]) + ' ' + n1(q[1]); } e.setAttribute('d', s); });
    E.ang(O, A, B, { c: C.a, r: 80, lee: 1, lejos: 122, k: 1.5 }); E.seg(O, A, { c: C.v, w: 6 }); E.seg(O, B, { c: C.v, w: 6 }); E.pt(O); E.txt([560, 60], '$\\text{agudo}$', { c: C.v, k: 1.4, de: 1, a: 1 }); E.txt([560, 60], '$\\text{recto}$', { c: C.v, k: 1.4, de: 2, a: 2 }); E.txt([560, 60], '$\\text{obtuso}$', { c: C.v, k: 1.4, de: 3 });
    E.mueve(polar(O, 230, g), function (x, y) { E.pon('g', E.dentro(dir(O, [x, y]), 5, 175)); });
  };
  REG.pares = function (E, C) {
    var O = [370, 320], r = 280, b = E.p('b', [65, 65, 65, 65]), a = E.p('a', [0, 0, 0, 0]), d = E.p('d', [115, 115, 180, 180]), A = polar(O, r, a), B = polar(O, r, b), D = polar(O, r, d), B2 = polar(O, r * .72, function () { return b() + 180; });
    E.ang(O, A, B, { c: C.v, r: 74 }); E.ang(O, B, D, { c: C.a, r: 74, a: 2 }); E.ang(O, D, B2, { c: C.v, r: 74, de: 3 }); E.seg(O, A, { c: C.n, w: 5 }); E.seg(O, B, { c: C.r, w: 5 }); E.seg(O, D, { c: C.n, w: 5 }); E.seg(O, B2, { c: C.r, w: 5, de: 3 }); E.pt(O);
    E.txt(polar(O, 112, 32), '$1$', { c: C.v }); E.txt(polar(O, 112, function () { return (b() + d()) / 2; }), '$2$', { c: C.a, a: 2 }); E.txt(polar(O, 112, 212), '$3$', { c: C.v, de: 3 });
    E.txt([370, 520], '$\\text{adyacentes}$', { k: 1.25, de: 1, a: 1 }); E.txt([370, 520], '$\\text{par lineal: }180\\grado$', { k: 1.25, de: 2, a: 2 }); E.txt([430, 530], '$\\text{opuestos por el vértice}$', { k: 1.15, de: 3 });
  };
  REG.telefono = function (E, C) {
    E.w = 1280; E.h = 720; var A = [640, 470], B = [1010, 540], D = [860, 170]; E.pol([A, B, D], { relleno: C.v, op: .22, c: C.v, w: 6 }); E.txt(A, '$A$', { dx: -28 }); E.txt(B, '$B$', { dy: 32 }); E.txt(D, '$C$', { dy: -28 });
    E.ang(A, B, D, { c: C.a, r: 52 }); E.ang(B, D, A, { c: C.t, r: 52 }); E.ang(D, A, B, { c: C.m, r: 52 }); E.tic(A, B, 1, {}); E.tic(B, D, 2, {}); E.tic(D, A, 3, {}); E.txt([1140, 330], '$?$', { k: 5, c: C.a });
  };
  REG.telefono2 = function (E, C) {
    E.w = 1280; E.h = 720; var A = [620, 300], L = 330, g = 52, B = [A[0] + L, A[1]], D = polar(A, 250, g);
    E.seg(A, B, { c: C.v, w: 7, de: 1 }); E.txt([785, 328], '$\\text{lado}$', { c: C.v, de: 1 }); E.ang(A, B, D, { c: C.a, r: 70, de: 2 }); E.txt(polar(A, 128, 24), '$\\text{ángulo}$', { c: C.a, de: 2 }); E.recta(A, g, 0, 330, { c: C.g, raya: 1, de: 2 }); E.seg(A, D, { c: C.t, w: 7, de: 3 }); E.txt(polar(A, 150, g), '$\\text{lado}$', { c: C.t, dx: -40, de: 3 }); E.seg(D, B, { c: C.r, w: 7, de: 4 }); E.pol([A, B, D], { relleno: C.v, op: .2, de: 4 }); E.pt(A, { de: 1 }); E.pt(B, { de: 1 }); E.pt(D, { de: 3 });
    [[0, .55], [175, .85], [385, 1.15]].forEach(function (q) { var a = [625 + q[0], 640], s = q[1] * 150; E.pol([a, [a[0] + s, a[1]], polar(a, s * .86, 60)()], { relleno: C.m, op: .25, c: C.m, w: 4, de: 5 }); }); E.txt([1130, 420], '$\\text{tres ángulos: no basta}$', { c: C.m, de: 5, k: .9 });
  };
  REG.doblar = function (E, C) {
    var A = [380, 50], B = [150, 470], D = [610, 470], H = [380, 470], f = E.p('f', [1, 1, -1]), D2 = function () { return [380 + 230 * f(), 470 - 34 * Math.sin(Math.acos(f()))]; }; E.dur = 1900;
    E.pol([A, B, H], { relleno: C.v, op: .3, c: C.v, w: 5 }); E.pol([A, D, H], { relleno: C.g, op: .1, de: 2 }); E.pol([A, D2, H], { relleno: C.a, op: .4, c: C.a, w: 5 }); E.seg(A, H, { c: C.r, raya: 1, w: 4, de: 1 });
    E.tic(A, B, 1, { c: C.n }); E.tic(A, D, 1, { c: C.n, a: 1 }); E.txt(A, '$A$', { dy: -26 }); E.txt(B, '$B$', { dx: -26, dy: 10 }); E.txt(D, '$C$', { dx: 26, dy: 10 });
  };
  REG.lla = function (E, C) {
    E.w = 640; E.h = 500; var A = [50, 400], g = 34, AB = 360, B = polar(A, AB, g)(), r = 245, f = B[0], dx = Math.sqrt(r * r - (400 - B[1]) * (400 - B[1])), c = E.p('c', [f + dx]), D = function () { return [c(), 400]; };
    E.seg(A, [620, 400], { c: C.n, w: 4 }); E.seg(A, B, { c: C.v, w: 6 }); E.arc(B, r, 200, 340, { c: C.g, raya: 1, w: 2.4 }); [f - dx, f + dx].forEach(function (x, k) { E.pol([A, B, [x, 400]], { relleno: k ? C.a : C.t, op: .2 }); E.seg(B, [x, 400], { c: k ? C.a : C.t, w: 6 }); E.pt([x, 400], { color: k ? C.a : C.t, r: 9 }); E.txt([x, 432], k ? '$C\'$' : '$C$', {}); E.tic(B, [x, 400], 2, { c: C.r }); });
    E.ang(A, [620, 400], B, { c: C.r, r: 56 }); E.pt(A); E.pt(B); E.txt(A, '$A$', { dy: 32 }); E.txt(B, '$B$', { dy: -28 }); E.tic(A, B, 1, { c: C.r });
  };
  REG.notables = function (E, C) {
    var B = [90, 470], D = [670, 470], x = E.p('x', [250]), A = function () { return [x(), 80]; }, M = [380, 470], H = function () { return [x(), 470]; }, L = function () { var a = A(), c = Math.hypot(a[0] - B[0], a[1] - B[1]), b = Math.hypot(a[0] - D[0], a[1] - D[1]); return [B[0] + 580 * c / (b + c), 470]; };
    E.pol([A, B, D], { relleno: C.v, op: .1, c: C.n, w: 4 }); E.seg(A, M, { c: C.v, w: 5, de: 1 }); E.pt(M, { color: C.v, de: 1 }); E.txt(M, '$M$', { c: C.v, dy: 30, de: 1 }); E.tic(B, M, 1, { c: C.v, de: 1 }); E.tic(M, D, 1, { c: C.v, de: 1 });
    E.seg(A, L, { c: C.a, w: 5, de: 2 }); E.pt(L, { color: C.a, de: 2 }); E.txt(L, '$D$', { c: C.a, dy: 30, de: 2 }); E.ang(A, B, L, { c: C.a, r: 58, de: 2 }); E.ang(A, L, D, { c: C.a, r: 66, de: 2 });
    E.seg(A, H, { c: C.r, w: 5, de: 3 }); E.pt(H, { color: C.r, de: 3 }); E.txt(H, '$H$', { c: C.r, dy: 30, de: 3 }); E.recto(H, A, D, { c: C.r, de: 3 }); E.txt(B, '$B$', { dx: -26, dy: 12 }); E.txt(D, '$C$', { dx: 26, dy: 12 }); E.mueve(A, function (q) { E.pon('x', E.dentro(q, 100, 660)); }); E.txt(A, '$A$', { dy: -34 });
  };
  ESC.monta();
})();
