/* Escenas de la semana 6 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  function regular(O, r, n, g) { var Q = []; for (var k = 0; k < n; k++) Q.push(polar(O, r, g + 360 * k / n)); return Q; }
  REG.panal = function (E, C) {
    E.w = 1280; E.h = 720; [[[745, 190], 3, C.v, '$\\text{A}$', 90, 110], [[1065, 190], 4, C.t, '$\\text{B}$', 45, 115], [[745, 480], 5, C.r, '$\\text{C}$', 90, 115], [[1065, 480], 6, C.a, '$\\text{D}$', 0, 118]].forEach(function (z) { E.pol(regular(z[0], z[5], z[1], z[4]), { relleno: z[2], op: .4, c: z[2], w: 5 }); E.txt([z[0][0], z[0][1] + (z[1] === 3 ? 8 : 0)], z[3], { k: 1.7, cls: 'plana' }); });
  };
  /* polígonos alrededor de un punto */
  REG.panal2 = function (E, C) {
    E.w = 1280; E.h = 720; var O = [905, 318];
    function rueda(n, cu, K, de, a, l) { var int = 180 - 360 / n, r = l / 2 / Math.sin(Math.PI / n), i; for (i = 0; i < cu; i++) { var c = polar(O, r, i * int + int / 2)(), g = dir(c, O); E.pol(regular(c, r, n, g), { relleno: K[i % 2], op: .42, c: '#fff', w: 3, de: de, a: a }); } E.pt(O, { r: 10, color: C.n, de: de, a: a }); E.arc(O, 46, 0, int, { c: '#fff', w: 4, de: de, a: a }); E.txt(polar(O, 86, int / 2), Math.round(int) + '°', { cls: 'num plana', k: 1.1, de: de, a: a }); }
    rueda(3, 6, [C.v, C.t], 1, 1, 230); rueda(4, 4, [C.t, C.v], 2, 2, 220); rueda(5, 3, [C.r, C.a], 3, 3, 156); rueda(6, 3, [C.a, C.v], 4, 99, 142);
    E.arc(O, 150, 324, 360, { relleno: '#ff7a66', op: .5, c: '#ff7a66', w: 4, pastel: 1, de: 3, a: 3 }); E.txt(polar(O, 196, 342), '$36\\grado$', { c: C.r, k: 1.2, de: 3, a: 3 });
    [['6 × 60° = 360°', 1, 1], ['4 × 90° = 360°', 2, 2], ['3 × 108° = 324°', 3, 3], ['3 × 120° = 360°', 4, 99]].forEach(function (z) { E.txt([905, 640], z[0], { cls: 'num', c: C.a, k: 1.4, de: z[1], a: z[2] }); });
  };
  REG.regular = function (E, C) {
    var O = [380, 270], Q = regular(O, 225, 6, 60), M = medio(Q[4], Q[5]); E.pol(Q, { relleno: C.v, op: .1, c: C.v, w: 5 }); E.arc(O, 225, 0, 360, { c: C.g, raya: 1, w: 2.4, de: 1 }); E.pt(O); E.txt(O, '$O$', { dx: -24, dy: -14 }); E.seg(O, Q[0], { c: C.t, w: 5, de: 1 }); E.txt(medio(O, Q[0]), '$r$', { c: C.t, dx: 22, dy: 8, de: 1 }); E.seg(O, M, { c: C.a, w: 5, de: 2 }); E.recto(M, O, Q[5], { de: 2 }); E.txt(medio(O, M), '$a$', { c: C.a, dx: 20, de: 2 }); E.tic(Q[4], M, 1, { c: C.r, de: 2 }); E.tic(M, Q[5], 1, { c: C.r, de: 2 });
    E.seg(O, Q[2], { c: C.r, w: 4, de: 3 }); E.seg(O, Q[3], { c: C.r, w: 4, de: 3 }); E.ang(O, Q[2], Q[3], { c: C.r, r: 60, lee: 1, lejos: 98, de: 3 }); Q.forEach(function (q) { E.pt(q); }); E.txt([380, 530], '$\\frac{360\\grado}{n}$', { c: C.r, k: 1.25, de: 3 });
  };
  var CU = [[640, 420], [760, 90], [1200, 170], [1090, 590]];
  function varig(E, C, res) {
    E.w = 1280; E.h = 720; var Q = CU.map(function (q, k) { return function () { return CU[k]; }; }), M = Q.map(function (q, k) { return medio(q, Q[(k + 1) % 4]); }), N = ['$A$', '$B$', '$C$', '$D$'], O = [920, 330];
    E.pol(Q, { relleno: C.v, op: .12, c: C.v, w: 5 }); if (res) { E.seg(Q[0], Q[2], { c: C.r, w: 5, raya: '14 9', de: 1 }); E.seg(Q[1], Q[3], { c: C.t, w: 5, raya: '14 9', de: 3 }); }
    E.pol(M, { relleno: C.a, op: .32, c: C.a, w: res ? 3 : 5, de: res ? 0 : 1 }); if (res) { [[0, 1, C.r, 1], [2, 3, C.r, 1], [1, 2, C.t, 3], [3, 0, C.t, 3]].forEach(function (z) { E.seg(M[z[0]], M[z[1]], { c: z[2], w: 8, de: z[3] }); }); }
    M.forEach(function (m) { E.pt(m, { r: 9, color: C.a }); }); Q.forEach(function (q, k) { E.txt(q, N[k], { desde: O, sep: 40 }); E.mueve(q, function (x, y) { CU[k] = [E.dentro(x, 590, 1235), E.dentro(y, 50, 630)]; }); });
  }
  REG.varignon = function (E, C) { varig(E, C, 0); };
  REG.varignon2 = function (E, C) { varig(E, C, 1); };
  REG.equilibrio = function (E, C) {
    E.w = 1280; E.h = 720; var A = [820, 60], B = [610, 480], D = [1220, 400], G = [(A[0] + B[0] + D[0]) / 3, (A[1] + B[1] + D[1]) / 3], K = [C.v, C.t, C.r];
    E.pol([A, B, D], { relleno: '#f3e3c3', op: .9, c: '#fff8e6', w: 5 }); [[A, medio(B, D), 1], [B, medio(A, D), 2], [D, medio(A, B), 3]].forEach(function (z, k) { E.seg(z[0], z[1], { c: ['#006633', '#006e78', '#b3261e'][k], w: 6, de: z[2] }); E.pt(z[1], { de: z[2], color: '#1d2420' }); });
    E.pt(G, { r: 13, color: '#c47800', de: 4 }); E.txt(G, '$G$', { dx: 34, dy: -14, c: '#063b25', cls: 'plana', k: 1.3, de: 4 }); E.libre({ relleno: '#e8b58c', op: 1, c: '#7a4a24', w: 4, de: 4 }, 0, function (e) { e.setAttribute('d', 'M' + n1(G[0] - 30) + ' 690V' + n1(G[1] + 210) + 'a30 34 0 0 1 60 0V690'); }); E.seg([G[0], G[1] + 12], [G[0], G[1] + 172], { c: C.a, raya: 1, w: 3, de: 4 });
    [[A, '$A$', 0, -30], [B, '$B$', -28, 14], [D, '$C$', 30, 8]].forEach(function (z) { E.txt(z[0], z[1], { dx: z[2], dy: z[3] }); });
  };
  REG.mediatrap = function (E, C) {
    E.w = 640; E.h = 480; var x = E.p('x', [480]), A = [60, 400], B = [600, 400], F = [170, 90], D = function () { return [x(), 90]; }, M = medio(A, F), N = medio(B, D), P = medio(A, D); E.pol([A, B, D, F], { relleno: C.v, op: .1, c: C.v, w: 5 }); E.seg(A, D, { c: C.t, w: 3.4, raya: 1, de: 1 }); E.seg(M, N, { c: C.a, w: 7 }); E.seg(M, P, { c: C.r, w: 8, de: 2 }); E.seg(P, N, { c: C.t, w: 8, de: 2 });
    function L(p, q) { return function () { return (Math.abs(V(q)[0] - V(p)[0]) / 60).toFixed(1).replace('.0', '').replace('.', ','); }; } E.txt(medio(F, D), L(F, D), { c: C.r, dy: -26, k: 1.2 }); E.txt(medio(A, B), L(A, B), { c: C.t, dy: 30, k: 1.2 }); E.txt(medio(M, N), L(M, N), { c: C.a, dy: -26, k: 1.3, a: 0 }); E.txt(medio(M, P), L(M, P), { c: C.r, dy: -26, k: 1.1, de: 2 }); E.txt(medio(P, N), L(P, N), { c: C.t, dy: -26, k: 1.1, de: 2 }); E.pt(M); E.pt(N); E.mueve(D, function (q) { E.pon('x', E.dentro(q, 230, 600)); });
  };
  ESC.monta();
})();
