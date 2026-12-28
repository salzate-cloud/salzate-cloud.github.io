/* Escenas de la semana 5 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  function camina(E, C, res) {
    E.w = 1280; E.h = 720; var O = [905, 350], s = E.p('s', res ? [1, 1, 1, .02] : [1]), G = [250, 322, 30, 98, 172], RR = [240, 270, 235, 255, 262], Q0 = G.map(function (g, k) { return polar(O, RR[k], g)(); }), Q = Q0.map(function (q) { return function () { return [O[0] + (q[0] - O[0]) * s(), O[1] + (q[1] - O[1]) * s()]; }; }), u = 0, K = [C.a, C.t, C.r, C.m, C.v]; E.dur = 2600;
    E.pol(Q, { relleno: C.v, op: .14, c: C.v, w: 5 });
    for (var k = 0; k < 5; k++) (function (k) { var a = Q[k], b = Q[(k + 1) % 5], z = Q[(k + 4) % 5], g = function () { return dir(Q0[(k + 4) % 5], Q0[k]); }, h = function () { return dir(Q0[k], Q0[(k + 1) % 5]); }; E.recta(a, g(), 0, 105, { c: C.g, raya: 1, w: 3, de: res ? 1 : 1 }); if (res) { var ab = ((h() - g()) % 360 + 360) % 360; E.arc(a, 74, g(), g() + ab, { relleno: K[k], op: .75, c: '#063b25', w: 2, pastel: 1, de: 2, capa: 1 }); E.txt(polar(a, 104, g() + ab / 2), Math.round(ab) + '°', { c: K[k], cls: 'num', de: 2, k: .95 }); } })(k);
    if (res) { E.txt([905, 560], '$360\\grado$', { c: C.a, k: 2, de: 3 }); return; }
    var L = [], tot = 0; Q0.forEach(function (q, k) { var p = Q0[(k + 1) % 5], l = Math.hypot(p[0] - q[0], p[1] - q[1]); L.push([q, p, l]); tot += l; }); function pos() { var d = u * tot, k = 0; while (d > L[k][2] && k < 4) { d -= L[k][2]; k++; } var f = Math.min(1, d / L[k][2]); return [L[k][0][0] + (L[k][1][0] - L[k][0][0]) * f, L[k][0][1] + (L[k][1][1] - L[k][0][1]) * f, dir(L[k][0], L[k][1])]; }
    E.libre({ relleno: C.a, op: 1, c: '#fff', w: 3 }, 2, function (e) { var p = pos(), a = polar(p, 26, p[2])(), b = polar(p, 20, p[2] + 135)(), c = polar(p, 20, p[2] - 135)(); e.setAttribute('d', 'M' + [a, b, c].map(function (z) { return n1(z[0]) + ' ' + n1(z[1]); }).join('L') + 'Z'); });
    var ant = 0; if (!quieto) E.ciclo = function (t) { var dt = Math.min(.05, (t - ant) / 1000 || 0); ant = t; u = (u + dt / 11) % 1; };
  }
  REG.caminante = function (E, C) { camina(E, C, 0); };
  REG.caminante2 = function (E, C) { camina(E, C, 1); };
  REG.nombres = function (E, C) {
    var O = [380, 270], N = [3, 5, 6, 8, 12], T = ['$\\text{triángulo}$', '$\\text{pentágono}$', '$\\text{hexágono}$', '$\\text{octágono}$', '$\\text{dodecágono}$'], K = [C.v, C.t, C.a, C.r, C.m];
    N.forEach(function (n, k) { var Q = []; for (var j = 0; j < n; j++) Q.push(polar(O, 210, 90 + 180 / n * (n % 2 ? 0 : 1) + 360 * j / n)); E.pol(Q, { relleno: K[k], op: .2, c: K[k], w: 5, de: k, a: k }); Q.forEach(function (q) { E.pt(q, { de: k, a: k }); }); E.txt(O, T[k], { c: K[k], k: 1.3, de: k, a: k }); E.txt([380, 522], function () { return '<i>n</i> = ' + n; }, { c: K[k], k: 1.2, de: k, a: k }); });
  };
  REG.diagonales = function (E, C) {
    E.w = 640; E.h = 500; var O = [320, 235], Q = []; for (var k = 0; k < 6; k++) Q.push(polar(O, 205, 60 * k)()); E.pol(Q, { relleno: C.v, op: .13, c: C.v, w: 5 });
    [[0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 3, 2], [1, 4, 2], [1, 5, 2], [2, 4, 2], [2, 5, 2], [3, 5, 2]].forEach(function (z) { E.seg(Q[z[0]], Q[z[1]], { c: z[2] === 1 ? C.r : C.a, w: 4, de: z[2] }); }); Q.forEach(function (q, k) { E.pt(q, { r: k ? 7 : 11, color: k ? C.n : C.r }); });
    E.txt([320, 478], '$n-3=3$', { c: C.r, k: 1.15, de: 1, a: 1 }); E.txt([320, 478], '$\\frac{6\\cdot3}{2}=9$', { c: C.a, k: 1.2, de: 2 });
  };
  function palos(E, C, vals) {
    E.w = 1280; E.h = 720; var O = [905, 345], l = E.p('l', vals.l), g = E.p('g', vals.g), A = polar(O, 250, 200), D = polar(O, 250, 20), B = polar(O, l, function () { return 200 + g(); }), F = polar(O, l, function () { return 20 + g(); });
    E.pol([A, B, D, F], { relleno: C.a, op: .22, c: C.a, w: 5 }); E.seg(A, D, { c: '#d99a55', w: 15 }); E.seg(B, F, { c: '#f3e3c3', w: 15 }); E.pt(O, { r: 9, color: C.r }); [A, D].forEach(function (p) { E.pt(p, {}); });
    E.mueve(B, function (x, y) { E.pon('l', E.dentro(Math.hypot(x - O[0], y - O[1]), 110, 250)); if (l() > 240) E.pon('l', 250); var h = ((dir(O, [x, y]) - 200) % 360 + 360) % 360; h = E.dentro(h, 25, 155); E.pon('g', Math.abs(h - 90) < 4 ? 90 : h); }); E.pt(F, {});
    return { l: l, g: g, O: O, A: A, B: B };
  }
  REG.palos = function (E, C) { palos(E, C, { l: [250], g: [60] }); };
  REG.palos2 = function (E, C) { var z = palos(E, C, { l: [180, 250, 170, 250], g: [60, 60, 90, 90] }); E.recto(z.O, z.A, z.B, { c: C.r, w: 5, l: 32, de: 2 }); E.txt([905, 640], '$\\text{paralelogramo}$', { k: 1.4, c: C.a, a: 0 }); E.txt([905, 640], '$\\text{rectángulo}$', { k: 1.4, c: C.a, de: 1, a: 1 }); E.txt([905, 640], '$\\text{rombo}$', { k: 1.4, c: C.a, de: 2, a: 2 }); E.txt([905, 640], '$\\text{cuadrado}$', { k: 1.4, c: C.a, de: 3 }); };
  REG.familia = function (E, C) {
    E.rect(20, 40, 720, 470, { relleno: C.v, op: .1, c: C.v, w: 4, rx: 60 }); E.txt([380, 78], '$\\text{paralelogramos}$', { c: C.v, k: 1.1 }); E.pol([[70, 130], [150, 130], [125, 175], [45, 175]], { relleno: C.v, op: .4, c: C.v, w: 3 });
    E.libre({ relleno: C.t, op: .2, c: C.t, w: 4, de: 1 }, 0, function (e) { e.setAttribute('d', 'M60 300A200 145 0 1 0 460 300A200 145 0 1 0 60 300Z'); }); E.txt([165, 215], '$\\text{rectángulos}$', { c: C.t, dx: 42, de: 1 }); E.rect(115, 285, 110, 62, { relleno: C.t, op: .5, c: C.t, w: 3, de: 1 });
    E.libre({ relleno: C.a, op: .2, c: C.a, w: 4, de: 2 }, 0, function (e) { e.setAttribute('d', 'M300 300A200 145 0 1 0 700 300A200 145 0 1 0 300 300Z'); }); E.txt([570, 215], '$\\text{rombos}$', { c: C.a, de: 2 }); E.pol([[590, 268], [640, 318], [590, 368], [540, 318]].map(function (q) { return [590 + (q[0] - 590) * 1.25, 318 + (q[1] - 318) * .8]; }), { relleno: C.a, op: .5, c: C.a, w: 3, de: 2 });
    E.rect(350, 285, 60, 60, { relleno: C.r, op: .5, c: C.r, w: 4, de: 3 }); E.txt([380, 374], '$\\text{cuadrados}$', { c: C.r, k: .85, de: 3 });
  };
  REG.escalera = function (E, C) {
    E.w = 600; E.h = 480; var K = [90, 410], L = 340, g = E.p('g', [68, 50, 38, 18]), A = function () { return [90, 410 - L * Math.sin(g() * R)]; }, B = function () { return [90 + L * Math.cos(g() * R), 410]; }, M = medio(A, B); E.dur = 1500;
    E.seg([90, 30], K, { c: C.n, w: 7 }); E.seg(K, [560, 410], { c: C.n, w: 7 }); E.arc(K, L / 2, 0, 90, { c: C.r, w: 5, de: 3 }); E.seg(A, B, { c: C.a, w: 11 }); E.seg(K, M, { c: C.t, w: 4, de: 1 }); E.pt(M, { r: 11, color: C.r }); E.txt(M, '$M$', { dx: 26, dy: -20, c: C.r }); E.txt(K, '$C$', { dx: -26, dy: 14 }); E.txt(medio(K, M), '$2$', { c: C.t, dx: 4, dy: 26, de: 2 });
    E.mueve(B, function (x) { E.pon('g', Math.acos(E.dentro((x - 90) / L, .05, .999)) / R); });
  };
  ESC.monta();
})();
