/* Escenas de la semana 10 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  var QA = [90 + 128, 90, -32], QO = [905, 300], QR = 222;
  function cuatro(E, C, res) {
    E.w = 1280; E.h = 720; var r = E.p('r', res ? [1, .55, 1.12, 1] : [.62]), g = E.p('g', [262]), A = polar(QO, QR, 170)(), B = polar(QO, QR, 95)(), D = polar(QO, QR, 10)(), F = polar(QO, function () { return QR * r(); }, g);
    E.arc(QO, QR, 0, 360, { c: C.t, w: 4, raya: '12 9' }); E.pol([A, B, D, F], { relleno: C.v, op: .18, c: C.v, w: 5 }); [[A, '$A$'], [B, '$B$'], [D, '$C$']].forEach(function (z) { E.pt(z[0], { r: 8 }); E.txt(z[0], z[1], { desde: QO, sep: 34 }); }); E.txt(F, '$D$', { desde: QO, sep: 46 });
    if (res) { var a = E.ang(B, A, D, { c: C.a, r: 48 }), b = E.ang(F, D, A, { c: C.r, r: 48 }); E.txt([905, 628], function () { var x = Math.round(a()), y = Math.round(b()); return x + '° + ' + y + '° = ' + (x + y) + '°'; }, { c: C.a, k: 1.45 }); }
    E.mueve(F, function (x, y) { var d = Math.hypot(x - QO[0], y - QO[1]) / QR; E.pon('r', Math.abs(d - 1) < .035 ? 1 : E.dentro(d, .2, 1.18)); E.pon('g', E.dentro((dir(QO, [x, y]) + 360) % 360, 200, 335)); });
  }
  REG.cuatrop = function (E, C) { cuatro(E, C, 0); };
  REG.cuatrop2 = function (E, C) { cuatro(E, C, 1); };
  REG.monedas = function (E, C) {
    var O = [250, 260], r1 = 135, r2 = 75, d = E.p('d', [265, 265, 210, 130, 60, 28]), O2 = function () { return [250 + d(), 260]; }; E.arc(O, r1, 0, 360, { c: C.v, w: 5 }); E.arc(O, r1, 0, 359.9, { relleno: C.v, op: .13, cierra: 1, capa: 0 }); E.arc(O2, r2, 0, 360, { c: C.a, w: 5 }); E.arc(O2, r2, 0, 359.9, { relleno: C.a, op: .2, cierra: 1, capa: 0 }); E.seg(O, O2, { c: C.r, w: 4 }); E.pt(O); E.txt(O, '$O_1$', { dx: -26, dy: 26 }); E.txt(medio(O, O2), '$d$', { c: C.r, dy: -22 });
    ['', '$d>r_1+r_2$', '$d=r_1+r_2$', '$r_1-r_2<d<r_1+r_2$', '$d=r_1-r_2$', '$d<r_1-r_2$'].forEach(function (t, k) { if (k) E.txt([380, 480], t, { c: C.r, k: 1.35, de: k, a: k }); }); E.mueve(O2, function (x) { E.pon('d', E.dentro(x - 250, 0, 420)); });
  };
  REG.tierra = function (E, C) {
    E.w = 1280; E.h = 720; var O = [905, 360]; E.arc(O, 210, 0, 359.9, { relleno: '#3f93c2', op: 1, cierra: 1, capa: 0, c: '#bfe3f5', w: 3 }); [['M800 230q60 -50 110 -20q10 50 -40 70q-10 60 -50 40q-50 -30 -20 -90Z'], ['M930 340q70 -30 100 20q0 80 -50 120q-50 -20 -40 -70q-40 -30 -10 -70Z'], ['M760 420q40 -10 50 30q-10 40 -40 30Z']].forEach(function (q) { E.libre({ relleno: '#5fae6e', op: 1 }, 0, function (e) { e.setAttribute('d', q[0]); }); });
    var r = E.p('r', [214, 236]); E.arc(O, r, 0, 360, { c: C.a, w: 6, raya: '16 8' }); E.seg(function () { return [O[0] + 210, O[1]]; }, function () { return [O[0] + r(), O[1]]; }, { c: C.r, w: 6, de: 1 }); E.txt([1190, 330], '$?$', { c: C.r, de: 1 });
  };
  REG.rueda = function (E, C) {
    E.w = 1280; E.h = 720; var r = 80, x0 = 650, y = 470, t = E.p('t', [0, 1]), O = function () { return [x0 + 2 * Math.PI * r * t(), y - r]; }, M = polar(O, r, function () { return -90 - 360 * t(); }); E.dur = 3600;
    E.seg([580, y], [1262, y], { c: C.g, w: 4 }); E.arc(O, r, 0, 360, { c: C.v, w: 6 }); E.arc(O, r, 0, 359.9, { relleno: C.v, op: .15, cierra: 1, capa: 0 }); [0, 60, 120].forEach(function (a) { E.seg(polar(O, r, function () { return a - 90 - 360 * t(); }), polar(O, r, function () { return a + 90 - 360 * t(); }), { c: C.g, w: 2 }); }); E.pt(M, { color: C.r, r: 12 });
    E.seg([x0, y + 14], function () { return [x0 + 2 * Math.PI * r * t(), y + 14]; }, { c: C.r, w: 9, de: 1 }); E.txt([930, y + 48], '$\\text{una vuelta}$', { c: C.r, de: 1 });
    [0, 1, 2].forEach(function (k) { E.seg([x0 + 2 * r * k + 3, y + 88], [x0 + 2 * r * (k + 1) - 3, y + 88], { c: C.a, w: 11, de: 2 }); }); E.seg([x0 + 6 * r + 3, y + 88], [x0 + 2 * Math.PI * r, y + 88], { c: C.t, w: 11, de: 3 }); E.txt([x0 + 3 * r, y + 122], '$3\\text{ diámetros}$', { c: C.a, de: 2 }); E.txt([x0 + 6.2 * r, y + 122], '$\\text{y un poco}$', { c: C.t, dx: 10, de: 3 }); E.txt([930, 130], '$\\pi=3{,}14159\\ldots$', { c: C.a, k: 1.6, de: 4 });
  };
  REG.radian = function (E, C) {
    E.w = 640; E.h = 500; var O = [290, 270], r = 185, t = E.p('t', [0, 1]); E.dur = 1800; E.arc(O, r, 0, 360, { c: C.g, w: 4 }); E.seg(O, [O[0] + r, O[1]], { c: C.v, w: 5 }); E.txt([382, 296], '$r$', { c: C.v });
    E.libre({ c: C.r, w: 9 }, 1, function (e) { var s = '', k, q = t(); for (k = 0; k <= 24; k++) { var u = k / 24, x, y; if (q < .02) { x = O[0] + r; y = O[1] - r * u; } else { x = O[0] + r - r / q * (1 - Math.cos(u * q)); y = O[1] - r / q * Math.sin(u * q); } s += (k ? 'L' : 'M') + n1(x) + ' ' + n1(y); } e.setAttribute('d', s); });
    var B = polar(O, r, 57.296); E.seg(O, B, { c: C.v, w: 5, de: 1 }); E.arc(O, 60, 0, 57.296, { c: C.a, relleno: C.a, op: .3, pastel: 1, w: 2, de: 1, capa: 0 }); E.txt(polar(O, 104, 28), '$1\\text{ rad}$', { c: C.a, de: 1 }); E.txt([505, 170], '$r$', { c: C.r, k: 1.2 }); E.txt([290, 482], '$1\\text{ rad}\\approx57{,}3\\grado$', { c: C.a, k: 1.15, de: 1 }); E.pt(O); E.txt(O, '$O$', { dx: -22, dy: 18 });
  };
  ESC.monta();
})();
