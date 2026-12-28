/* Escenas de la semana 14 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  function ejes3(E, T, C, l) { [['$x$', [l, 0, 0]], ['$y$', [0, l, 0]], ['$z$', [0, 0, l]]].forEach(function (z) { E.flecha(T(0, 0, 0), T(z[1][0], z[1][1], z[1][2]), { c: C.g, w: 3 }); E.txt(T(z[1][0] * 1.08, z[1][1] * 1.08, z[1][2] * 1.08), z[0], { c: C.g }); }); }
  function dron(E, C, res) {
    E.w = 1280; E.h = 720; var T = E.tres(840, 560, 37, [35], 16), O = T(0, 0, 0), P = T(3, 4, 12), H = T(3, 4, 0); E.pol([O, T(6, 0, 0), T(6, 7, 0), T(0, 7, 0)], { relleno: C.v, op: .18, c: C.v, w: 2 }); ejes3(E, T, C, 7.6); E.seg(P, H, { c: C.t, w: 4, raya: '12 8' }); E.pt(H, { color: C.t }); E.txt(medio(P, H), '$12$', { c: C.t, dx: 30, k: 1.2 }); E.seg(H, T(3, 0, 0), { c: C.g, w: 3, raya: 1 }); E.seg(H, T(0, 4, 0), { c: C.g, w: 3, raya: 1 }); E.txt(T(3, 0, 0), '$3$', { dy: 26 }); E.txt(T(0, 4, 0), '$4$', { dy: 26 });
    if (res) { E.seg(O, H, { c: C.a, w: 6, de: 1 }); E.txt(medio(O, H), '$5$', { c: C.a, dy: 26, k: 1.2, de: 1 }); E.pol([O, H, P], { relleno: C.a, op: .2, de: 2 }); E.seg(O, P, { c: C.r, w: 7, de: 2 }); E.txt(medio(O, P), '$13$', { c: C.r, dx: -36, k: 1.4, de: 2 }); }
    E.libre({ c: C.n, w: 6 }, 2, function (e) { var p = P(); e.setAttribute('d', 'M' + (p[0] - 40) + ' ' + (p[1] - 14) + 'h80M' + (p[0] - 56) + ' ' + (p[1] - 24) + 'h32M' + (p[0] + 24) + ' ' + (p[1] - 24) + 'h32M' + (p[0] - 40) + ' ' + (p[1] - 14) + 'v-10M' + (p[0] + 40) + ' ' + (p[1] - 14) + 'v-10'); }); E.pt(P, { r: 13, color: C.a }); E.txt(P, '$(3,4,12)$', { dx: 92, dy: 14, c: C.a }); E.pt(O, { r: 8 });
  }
  REG.dron = function (E, C) { dron(E, C, 0); };
  REG.dron2 = function (E, C) { dron(E, C, 1); };
  REG.aviones = function (E, C) {
    E.w = 1280; E.h = 720; E.dur = 2600; var T = E.tres(905, 350, 74, [20, 20, 70], [84, 84, 9]), s = 0; E.pol([T(-3, -3, -1), T(3, -3, -1), T(3, 3, -1), T(-3, 3, -1)], { relleno: C.v, op: .2, c: C.v, w: 2 }); var a = [-2.8, -2.4, .3], b = [2.8, 2.4, .3], c = [-2.6, 2.6, 1.8], d = [2.6, -2.6, 1.8]; function L(p, q, k) { return T(function () { var u = k == null ? s : k; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]; }); }
    E.seg(L(a, b, 0), L(a, b, 1), { c: C.a, w: 5 }); E.seg(L(c, d, 0), L(c, d, 1), { c: C.t, w: 5 }); E.pt(L(a, b), { r: 15, color: C.a, borde: '#fff' }); E.pt(L(c, d), { r: 15, color: C.t, borde: '#fff' }); E.seg(T(0, 0, .3), T(0, 0, 1.8), { c: C.r, w: 6, raya: '10 8', de: 2 }); var ant = 0; if (!quieto) E.ciclo = function (t) { var dt = Math.min(.05, (t - ant) / 1000 || 0); ant = t; s = (s + dt / 4.5) % 1; }; else s = .5;
  };
  REG.normal = function (E, C) {
    var T = E.tres(370, 350, 88, [30], 26), g = E.p('g', [20, 20, 140, 260]), P0 = T(0, 0, 0), P = T(function () { return [2 * Math.cos(g() * R), 2 * Math.sin(g() * R), 0]; }), N = T(0, 0, 2.6); E.dur = 1800; E.pol([T(-2.7, -2.7, 0), T(2.7, -2.7, 0), T(2.7, 2.7, 0), T(-2.7, 2.7, 0)], { relleno: C.v, op: .2, c: C.v, w: 3 }); E.flecha(P0, N, { c: C.r, w: 7 }); E.txt(N, '$N$', { c: C.r, dx: 26, k: 1.2 }); E.seg(P0, P, { c: C.a, w: 6, de: 1 }); E.pt(P, { color: C.a, r: 10, de: 1 }); E.txt(P, '$P$', { c: C.a, dy: -26, de: 1 }); E.libre({ c: C.r, w: 4, de: 1 }, 1, function (e) { var a = g() * R, x = [.4 * Math.cos(a), .4 * Math.sin(a)]; e.setAttribute('d', 'M' + T(x[0], x[1], 0)() + 'L' + T(x[0], x[1], .4)() + 'L' + T(0, 0, .4)()); }); E.pt(P0, { r: 9 }); E.txt(P0, '$P_0$', { dx: -26, dy: 22 });
  };
  function rio(E, C, res) {
    E.w = 1280; E.h = 720; var t = E.p('t', res ? [0, 0, 0, 1] : [0]), a = [680, 600], k = 105, v = [2.6, 0], u = [0, 4.2]; E.dur = 2600; E.rect(560, 110, 720, 500, { relleno: '#2f8fb3', op: .75 }); E.rect(560, 40, 720, 70, { relleno: '#8bbf7a', op: .9 }); E.rect(560, 610, 720, 110, { relleno: '#8bbf7a', op: .9 }); [180, 300, 420, 530].forEach(function (y, j) { E.flecha([1040 + 40 * (j % 2), y], [1130 + 40 * (j % 2), y], { c: 'rgba(255,255,255,.6)', w: 3 }); });
    var P = function (i, j) { return [a[0] + k * i, a[1] - k * j * 1.1]; }; E.flecha(a, P(0, 4.2), { c: C.a, w: 7, de: 0 }); E.txt(P(0, 2.4), '$\\vv u$', { c: C.a, dx: -28, k: 1.3 }); E.txt([1110, 260], '$\\vv v$', { c: '#fff', k: 1.3, dy: 80 });
    if (res) { E.flecha(a, P(2.6, 0), { c: C.t, w: 7, de: 1 }); E.txt(P(1.4, 0), '$\\vv v$', { c: C.t, dy: 32, k: 1.3, de: 1 }); E.seg(P(0, 4.2), P(2.6, 4.2), { c: C.t, w: 4, raya: 1, de: 2 }); E.seg(P(2.6, 0), P(2.6, 4.2), { c: C.a, w: 4, raya: 1, de: 2 }); E.flecha(a, P(2.6, 4.2), { c: C.r, w: 8, de: 2 }); E.txt(P(1.3, 2.1), '$\\vv u+\\vv v$', { c: '#fff', dx: 78, dy: 20, k: 1.2, de: 2 }); } else [['A', 0], ['B', 1.18], ['C', 2.39]].forEach(function (z) { E.pt([a[0] + 160 * z[1] / 1.4, 94], { r: 8 }); E.txt([a[0] + 160 * z[1] / 1.4, 62], z[0], { cls: 'num', c: '#063b25', k: 1.2 }); });
    E.libre({ relleno: '#f3e3c3', op: 1, c: '#7a4a24', w: 4 }, 2, function (e) { var p = P(2.6 * t(), 4.2 * t()); e.setAttribute('d', 'M' + p[0] + ' ' + (p[1] - 34) + 'q30 34 0 66q-30 -32 0 -66Z'); });
  }
  REG.rio = function (E, C) { rio(E, C, 0); };
  REG.rio2 = function (E, C) { rio(E, C, 1); };
  REG.flechas = function (E, C) {
    var O = [330, 430], t = E.p('t', [0, 0, 1]), v = [130, -95], K = [[60, 180], [250, 160], [470, 200], [560, 420], [90, 470], [420, 330]]; E.dur = 2000; K.forEach(function (q, k) { var a = function () { return [q[0] + (O[0] - q[0]) * t(), q[1] + (O[1] - q[1]) * t()]; }; E.flecha(a, function () { var p = a(); return [p[0] + v[0], p[1] + v[1]]; }, { c: [C.v, C.t, C.a, C.m, C.r, C.v][k], w: 6 }); }); E.flecha([675, 60], [712, 180], { c: C.g, w: 5, de: 1 }); E.txt([690, 208], '$\\text{esta no}$', { c: C.g, de: 1 }); E.pt(O, { r: 9, de: 2 }); E.txt(O, '$O$', { dx: -24, dy: 20, de: 2 }); E.txt([480, 330], '$\\vv u$', { k: 1.4, de: 2, dx: 14, dy: 14 });
  };
  REG.escala = function (E, C) {
    var O = [300, 330], u = [130, -70], l = E.p('l', [1, 2, .5, -1.5]), P = function () { return [O[0] + u[0] * l(), O[1] + u[1] * l()]; }; E.dur = 1300; E.recta(O, dir([0, 0], u), 320, 420, { c: C.g, raya: 1 }); E.flecha([O[0] + 26, O[1] + 60], [O[0] + 26 + u[0], O[1] + 60 + u[1]], { c: C.v, w: 6 }); E.txt([O[0] + 120, O[1] + 62], '$\\vv u$', { c: C.v, k: 1.3 }); E.flecha(O, P, { c: C.a, w: 8 }); E.txt(P, function () { return 'λ = ' + (Math.round(l() * 10) / 10).toString().replace('.', ',').replace('-', '−'); }, { c: C.a, dy: -48, k: 1.25 }); E.mueve(P, function (x, y) { E.pon('l', E.dentro(((x - O[0]) * u[0] + (y - O[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1]), -2, 2.7)); }); E.pt(O, { r: 8 });
  };
  ESC.monta();
})();
