/* Escenas de la semana 11 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  function plano(E, T, a, b, z, c, o) { return E.pol([T(-a, -b, z), T(a, -b, z), T(a, b, z), T(-a, b, z)], Object.assign({ relleno: c, op: .2, c: c, w: 2.4 }, o || {})); }
  REG.cruces = function (E, C) {
    E.w = 1280; E.h = 720; E.dur = 2600; var T = E.tres(905, 380, 100, [0, 62], 12); plano(E, T, 2.6, 2.6, -1.6, C.v);
    E.seg(T(1.2, -2.5, .2), T(1.2, 2.5, 1.6), { c: C.a, w: 8 }); E.seg(T(-1.6, -2.4, 2.35), T(-1.6, 2.4, -.2), { c: C.t, w: 8 }); E.txt(T(1.2, 2.5, 1.6), '$\\ell$', { c: C.a, dy: -26, k: 1.2 }); E.txt(T(-1.6, 2.4, -.2), '$m$', { c: C.t, dy: 28, k: 1.2 });
    [[1.2, C.a, .2, 1.6], [-1.6, C.t, 2.35, -.2]].forEach(function (z) { E.seg(T(z[0], -2.5, -1.6), T(z[0], 2.5, -1.6), { c: z[1], w: 3, raya: 1, de: 1 }); });
  };
  REG.poste = function (E, C) {
    var a = E.p('a', [28, 28]), T = E.tres(370, 400, 92, [35, 35], 20), P = T(0, 0, 0); plano(E, T, 2.6, 2.6, 0, C.v); E.seg(T(-2.4, 0, 0), T(2.4, 0, 0), { c: C.t, w: 5 }); E.txt(T(2.4, 0, 0), '$m$', { c: C.t, dy: 26 });
    var S = function (l) { return T(function () { return [0, l * Math.sin(a() * R), l * Math.cos(a() * R)]; }); }; E.seg(P, S(3.1), { c: C.a, w: 11 }); E.txt(S(3.4), '$\\ell$', { c: C.a, k: 1.2 }); E.libre({ c: C.r, w: 4 }, 1, function (e) { var x = T(.4, 0, 0)(), z = S(.4)(), y = T(function () { return [.4, .4 * Math.sin(a() * R), .4 * Math.cos(a() * R)]; })(); e.setAttribute('d', 'M' + x + 'L' + y + 'L' + z); });
    E.seg(T(0, -2.4, 0), T(0, 2.4, 0), { c: C.m, w: 5, de: 1 }); E.txt(T(0, 2.4, 0), '$n$', { c: C.m, dy: 26, de: 1 }); E.ang(P, T(0, 2, 0), S(2), { c: C.m, r: 50, de: 1 }); E.pt(P, { r: 9 });
  };
  REG.proye = function (E, C) {
    var T = E.tres(380, 400, 92, [38], 24), P = [-1, -1.3, 2.9], Q = [1.4, 1.5, 1.4], p = T(-1, -1.3, 2.9), q = T(1.4, 1.5, 1.4), p1 = T(-1, -1.3, 0), q1 = T(1.4, 1.5, 0); plano(E, T, 2.7, 2.5, 0, C.v); E.txt(T(-2.7, 2.4, 0), '$\\alpha$', { c: C.v, dy: -20 });
    E.pt(p, { r: 9 }); E.txt(p, '$P$', { dy: -28 }); E.seg(p, p1, { c: C.r, w: 5, raya: '12 8', de: 1 }); E.pt(p1, { color: C.r, de: 1 }); E.txt(p1, '$P\'$', { c: C.r, dy: 28, de: 1 }); E.txt(medio(p, p1), '$d$', { c: C.r, dx: -20, de: 2 }); E.seg(p, q, { c: C.n, w: 6, de: 3 }); E.pt(q, { de: 3 }); E.txt(q, '$Q$', { dy: -28, de: 3 }); E.seg(q, q1, { c: C.r, w: 4, raya: '12 8', de: 3 }); E.seg(p1, q1, { c: C.a, w: 7, de: 3 }); E.txt(q1, '$Q\'$', { c: C.a, dy: 28, de: 3 });
  };
  REG.desarrollos = function (E, C) {
    E.w = 1280; E.h = 720; var u = 74; [[[605, 60], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], C.r, '$\\text{A}$'], [[965, 40], [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]], C.a, '$\\text{B}$'], [[690, 420], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1]], C.t, '$\\text{C}$']].forEach(function (z) { z[1].forEach(function (q) { E.rect(z[0][0] + q[0] * u, z[0][1] + q[1] * u, u, u, { relleno: z[2], op: .4, c: '#fff', w: 3 }); }); E.txt([z[0][0] - 26, z[0][1] + (z[2] === C.a ? 111 : 37)], z[3], { c: z[2], k: 1.4 }); });
    E.txt([1112, 292], '$\\text{se cierra}$', { c: C.v, de: 1 }); E.txt([716, 236], '$\\text{se montan dos caras}$', { c: C.r, de: 1, k: .9 }); E.txt([875, 596], '$\\text{se montan dos caras}$', { c: C.t, de: 1, k: .9 });
  };
  REG.cinco = function (E, C) {
    E.w = 1280; E.h = 720; var N = [[3, 3, 640, 120, 1], [3, 4, 860, 120, 1], [3, 5, 1080, 120, 1], [3, 6, 1080, 330, 2], [4, 3, 640, 330, 3], [5, 3, 860, 330, 4], [6, 3, 860, 545, 5]], K = { 3: C.v, 4: C.t, 5: C.a, 6: C.r };
    N.forEach(function (z) { var n = z[0], int = 180 - 360 / n, l = n === 3 ? 84 : n === 4 ? 78 : 56, r = l / 2 / Math.sin(Math.PI / n), O = [z[2], z[3]], mal = int * z[1] >= 360; for (var i = 0; i < z[1]; i++) { var c = polar(O, r, i * int)(), g = dir(c, O), Q = []; for (var k = 0; k < n; k++) Q.push(polar(c, r, g + 360 * k / n)); E.pol(Q, { relleno: mal ? '#ff7a66' : K[n], op: .42, c: '#fff', w: 2.4, de: z[4] }); } E.pt(O, { r: 6, de: z[4] }); E.txt([z[2] + (n === 6 ? 235 : 0), z[3] + (n === 6 ? 0 : 98)], z[1] + ' · ' + int + '° = ' + z[1] * int + '°', { cls: 'num', k: .92, c: mal ? C.r : C.n, de: z[4] }); });
  };
  REG.euler = function (E, C) {
    var L = 0, sol = [[[[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], 6, C.v], [[[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], 4, C.a], [[[-1.1, -1.1, -.8], [1.1, -1.1, -.8], [1.1, 1.1, -.8], [-1.1, 1.1, -.8], [0, 0, 1.3]], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]], 5, C.t]];
    var T = E.tres(380, 215, 118, [25], 24), y = E.p('yaw2', [0]); sol.forEach(function (s, k) { var o = k === 0 ? { de: 0, a: 1 } : k === 1 ? { de: 2, a: 2 } : { de: 3 }, P = s[0].map(function (q) { return T(q[0], q[1], q[2]); }); s[1].forEach(function (a) { E.seg(P[a[0]], P[a[1]], Object.assign({ c: s[3], w: 6 }, o)); }); P.forEach(function (p) { E.pt(p, Object.assign({ r: 9, color: C.r }, o)); }); E.txt([380, 490], s[0].length + ' − ' + s[1].length + ' + ' + s[2] + ' = 2', Object.assign({ cls: 'num', k: 1.7, c: s[3] }, k ? o : { de: 1, a: 1 })); });
    var ant = 0; if (!quieto) E.ciclo = function (t) { var dt = Math.min(.05, (t - ant) / 1000 || 0); ant = t; E.pon('yaw', E.pr.yaw.v + dt * 14); E.pr.yaw.vals = [E.pr.yaw.v]; };
  };
  ESC.monta();
})();
