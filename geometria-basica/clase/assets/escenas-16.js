/* Escenas de la semana 16 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  REG.mano = function (E, C) {
    E.w = 1280; E.h = 720; E.dur = 2200; var T = E.tres(905, 400, 100, [30, 65], 24), O = T(0, 0, 0); E.pol([T(-2.6, -2.6, 0), T(2.6, -2.6, 0), T(2.6, 2.6, 0), T(-2.6, 2.6, 0)], { relleno: '#c98a45', op: .55, c: '#f0c48a', w: 3 }); E.flecha(O, T(2.2, .3, 0), { c: C.t, w: 9 }); E.flecha(O, T(.5, 2.1, 0), { c: C.v, w: 9 }); E.txt(T(2.2, .3, 0), '$\\vv u$', { c: C.t, dy: 32, k: 1.3 }); E.txt(T(.5, 2.1, 0), '$\\vv v$', { c: C.v, dy: 32, k: 1.3 });
    E.flecha(O, T(0, 0, 2.5), { c: C.a, w: 9, de: 1 }); E.flecha(O, T(0, 0, -2.3), { c: C.r, w: 9, de: 1 }); E.txt(T(0, 0, 2.5), '$\\vv u\\times\\vv v$', { c: C.a, dx: 72, k: 1.2, de: 1 }); E.txt(T(0, 0, -2.3), '$\\vv v\\times\\vv u$', { c: C.r, dx: 72, k: 1.2, de: 1 }); E.pt(O, { r: 9 });
  };
  function puerta(E, C, res) {
    E.w = 1280; E.h = 720; var O = [640, 230], s = E.p('s', res ? [.25, .25, 1, 1, 1] : [.25]), g = E.p('g', res ? [90, 90, 90, 40, 0] : [90]), P = function () { return [O[0] + 540 * s(), O[1]]; }, Q = polar(P, 190, function () { return -90 - 0 + (90 - g()); }); E.dur = 1500; var B = polar(P, 190, function () { return 270 - (90 - g()); });
    E.seg([O[0], 60], O, { c: C.g, w: 24 }); E.seg(O, [O[0] + 560, O[1]], { c: '#d99a55', w: 22 }); E.pt(O, { r: 18, color: C.n, borde: C.f }); E.txt(O, '$O$', { dy: 46, k: 1.2 }); E.arc(O, 560, 300, 360, { c: C.g, raya: 1, w: 3 }); E.flecha(B, P, { c: C.a, w: 9 }); E.txt(B, '$\\vv F$', { c: C.a, dx: -34, dy: 10, k: 1.3 });
    if (res) { E.seg(O, P, { c: C.t, w: 8, de: 1 }); E.txt(function () { return [(O[0] + P()[0]) / 2, O[1] - 36]; }, '$\\vv r$', { c: C.t, k: 1.3, de: 1 }); E.txt([760, 640], '$\\text{giro}$', { c: C.r, k: 1.1, de: 1 }); E.rect(820, 620, function () { return 420 * s() * Math.sin(g() * R); }, 38, { relleno: C.r, op: .95, de: 1 }); }
    E.mueve(P, function (x) { E.pon('s', E.dentro((x - O[0]) / 540, .06, 1)); }); if (res) E.mueve(B, function (x, y) { var a = (dir(P(), [x, y]) + 360) % 360; E.pon('g', E.dentro(a - 180, 0, 90)); }, { de: 2 });
  }
  REG.puerta = function (E, C) { puerta(E, C, 0); };
  REG.puerta2 = function (E, C) { puerta(E, C, 1); };
  REG.cuelga = function (E, C) {
    E.w = 640; E.h = 520; var P = [330, 215], t = E.p('t', [0, 0, 1]), a = 170, W = a, T1 = a / 2, T2 = a * Math.sqrt(3) / 2, A = [330 - 175 / Math.tan(30 * R), 40], B = [330 + 175 / Math.tan(60 * R), 40]; E.dur = 1900; E.seg([10, 40], [620, 40], { c: C.g, w: 10 }); E.seg(A, P, { c: '#a58a5c', w: 4 }); E.seg(B, P, { c: '#a58a5c', w: 4 }); E.arc(A, 60, 330, 360, { c: C.t, relleno: C.t, op: .25, pastel: 1, w: 2, capa: 0 }); E.txt(polar(A, 96, 345), '$30\\grado$', { c: C.t }); E.arc(B, 44, 180, 240, { c: C.v, relleno: C.v, op: .25, pastel: 1, w: 2, capa: 0 }); E.txt(polar(B, 78, 212), '$60\\grado$', { c: C.v });
    var X = [330, 215], w = function () { return [X[0], X[1] + W]; }; E.flecha(X, w, { c: C.r, w: 8 }); E.txt([330, 305], '$100$', { c: C.r, dx: -36, k: 1.1 });
    var o2 = function () { return [X[0], X[1] + W * t()]; }, e2 = function () { var p = o2(); return [p[0] + T2 * Math.cos(60 * R), p[1] - T2 * Math.sin(60 * R)]; }, o1 = function () { var q = [X[0] + T2 * Math.cos(60 * R), X[1] + W - T2 * Math.sin(60 * R)]; return [X[0] + (q[0] - X[0]) * t(), X[1] + (q[1] - X[1]) * t()]; }, e1 = function () { var p = o1(); return [p[0] - T1 * Math.cos(30 * R), p[1] - T1 * Math.sin(30 * R)]; };
    E.flecha(o2, e2, { c: C.v, w: 7, de: 1 }); E.flecha(o1, e1, { c: C.t, w: 7, de: 1 }); E.txt(e2, '$\\vv T_2$', { c: C.v, dx: 34, dy: 6, de: 1 }); E.txt(medio(o1, e1), '$\\vv T_1$', { c: C.t, dx: -6, dy: -30, de: 1 }); E.txt([490, 470], '$\\vv T_1+\\vv T_2+\\vv P=\\cero$', { c: C.r, de: 2, dx: 10 }); E.pt(P, { r: 9 });
  };
  REG.trabajo = function (E, C) {
    var g = E.p('g', [0, 0, 60, 90]), O = [300, 330], F = polar(O, 200, g); E.dur = 1500; E.seg([40, 430], [730, 430], { c: C.g, w: 5 }); E.rect(180, 300, 120, 124, { relleno: C.a, op: .5, c: C.a, w: 4, rx: 8 }); E.flecha([200, 470], [560, 470], { c: C.n, w: 5 }); E.txt([590, 470], '$\\vv d$', {}); E.ang(O, [700, 330], F, { c: C.r, r: 50, de: 2 }); E.flecha(O, F, { c: C.v, w: 8 }); E.txt(F, '$\\vv F$', { c: C.v, dy: -42, k: 1.2 }); E.seg(F, function () { return [F()[0], O[1]]; }, { c: C.g, w: 3, raya: 1, de: 2 }); E.seg(O, function () { return [F()[0], O[1]]; }, { c: C.t, w: 9, de: 1 });
    E.txt([600, 60], '$W$', { c: C.t, k: 1.3, dx: -190 }); E.rect(450, 44, function () { return 270 * Math.cos(g() * R); }, 32, { relleno: C.t, op: .9 }); E.mueve(F, function (x, y) { E.pon('g', E.dentro(dir(O, [x, y]), 0, 90)); });
  };
  REG.planovec = function (E, C) {
    var T = E.tres(370, 300, 104, [35], 26), s = E.p('s', [0, 1.8, 1.8, -1]), t = E.p('t', [0, 0, 1.5, 1.2]), O = T(0, 0, 0), P = T(function () { return [s(), t(), 0]; }), H = T(function () { return [s(), 0, 0]; }); E.dur = 1600; E.pol([T(-2.2, -2.2, 0), T(2.3, -2.2, 0), T(2.3, 2.3, 0), T(-2.2, 2.3, 0)], { relleno: C.v, op: .2, c: C.v, w: 3, de: 3 }); E.flecha(O, T(1, 0, 0), { c: C.t, w: 7 }); E.flecha(O, T(0, 1, 0), { c: C.a, w: 7 }); E.txt(T(1, 0, 0), '$\\vv u$', { c: C.t, dy: 28 }); E.txt(T(0, 1, 0), '$\\vv v$', { c: C.a, dy: 28 }); E.seg(O, H, { c: C.t, w: 5, raya: '10 8', de: 1 }); E.seg(H, P, { c: C.a, w: 5, raya: '10 8', de: 2 }); E.pt(O, { r: 9 }); E.txt(O, '$P_0$', { dx: -30, dy: -16 }); E.pt(P, { color: C.r, r: 12, de: 1 }); E.txt(P, '$P$', { c: C.r, dy: -30, de: 1 });
  };
  ESC.monta();
})();
