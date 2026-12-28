/* Escenas de la semana 2 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  /* puntos en una circunferencia: 2, 4, 8, 16... ¿32? */
  var GR = [90, 38, 300, 236, 165, 340, 118];
  function regiones(E, C, vals, fin) {
    E.w = 1280; E.h = 720; var O = [900, 350], r = 265, Q = [88, 28, 312, 240, 168, 352].map(function (g) { return polar(O, r, g)(); });
    E.arc(O, r, 0, 359.9, { relleno: C.v, op: .16, cierra: 1, capa: 0 }); E.arc(O, r, 0, 360, { c: C.n, w: 4 });
    Q.forEach(function (q, k) { var de = vals[k]; E.pt(q, { r: 9, color: C.a, de: de }); for (var j = 0; j < k; j++) E.seg(Q[j], q, { c: C.a, w: 3, de: de }); });
    var N = [1, 2, 4, 8, 16, 31]; E.txt([1190, 70], function () { var n = vals.filter(function (v) { return v <= E.paso; }).length; return n === 6 && !fin ? '?' : N[n - 1]; }, { k: 2.6, c: C.a }); E.txt([1190, 124], '$\\text{regiones}$', { c: C.a });
  }
  REG.regiones = function (E, C) { regiones(E, C, [0, 0, 1, 2, 3, 4]); };
  REG.regiones2 = function (E, C) { regiones(E, C, [0, 0, 0, 0, 0, 1], 1); };
  REG.cuatro = function (E, C) {
    var Q = [[380, 60], [110, 470], [650, 470], [380, 325]], L = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
    L.forEach(function (q, k) { E.seg(Q[q[0]], Q[q[1]], { c: [C.v, C.v, C.v, C.a, C.a, C.m][k], w: 5, de: k < 3 ? 2 : k < 5 ? 3 : 4 }); }); Q.forEach(function (q) { E.pt(q, { r: 13, color: C.n, de: 1 }); });
    E.txt([640, 90], function () { return [0, 0, 3, '3 + 2 = 5', '3 + 2 + 1 = 6'][Math.min(4, E.paso)]; }, { c: C.r, k: 1.3, de: 2 });
  };
  REG.impar = function (E, C) {
    E.w = 640; E.h = 520; var k = 3, K = [C.v, C.t, C.a, C.m], u = 58, x0 = 320, y0 = 262, s = E.p('s', [0, 0, 1, 1]);
    for (var i = -k; i <= k; i++) for (var j = -k; j <= k; j++) (function (i, j) {
      var z = i === 0 && j === 0 ? -1 : j < 0 && i <= 0 ? 0 : i > 0 && j <= 0 ? 1 : j > 0 && i >= 0 ? 2 : 3, D = [[-.35, -.35], [.35, -.35], [.35, .35], [-.35, .35]][z] || [0, 0];
      var p = function () { return [x0 + (i + D[0] * s()) * u, y0 + (j + D[1] * s()) * u]; }, e = E.pt(p, { r: 17, color: C.n }); E.piezas.push({ e: e, o: { siempre: 1 }, dib: function (q) { q.setAttribute('fill', E.paso < 2 ? C.v : z < 0 ? C.r : K[z]); } });
    })(i, j);
    E.txt([320, 505], '$n^2=4\\cdot k(k+1)+1$', { de: 2, c: C.r }); E.txt([320, 505], '$n=2k+1$', { a: 1, c: C.v });
  };
  REG.raiz = function (E, C) {
    E.w = 1280; E.h = 720; var u = 330, x0 = 590, y0 = 540, g = E.p('g', [45, 45, 0]), O = [x0, y0], K = [x0 + u, y0 - u], P = polar(O, u * Math.SQRT2, g);
    E.pol([O, [x0 + u, y0], K, [x0, y0 - u]], { relleno: C.v, op: .2, c: C.v, w: 4 }); E.txt([x0 - 26, y0 - u / 2], '$1$', { c: C.v, k: 1.2 }); E.txt([x0 + u / 2, y0 - u - 26], '$1$', { c: C.v, k: 1.2 });
    E.seg([560, y0], [1255, y0], { c: C.n, w: 4 }); [0, 1, 2].forEach(function (k) { E.seg([x0 + k * u, y0 - 11], [x0 + k * u, y0 + 11], { c: C.n, w: 4 }); }); E.txt([x0, y0 + 36], '$0$', {}); E.txt([x0 + u, y0 + 36], '$1$', {}); E.txt([x0 + 2 * u - 4, y0 + 36], '$2$', {});
    E.arc(O, u * Math.SQRT2, g, 45, { c: C.a, raya: 1, w: 3, de: 2 }); E.seg(O, P, { c: C.a, w: 6 }); E.pt(O); E.pt(P, { color: C.a, r: 10 }); E.txt([x0 + u * Math.SQRT2, y0 + 40], '$\\sqrt2\\approx1{,}41421356\\ldots$', { c: C.a, de: 2, dx: 26, k: 1.05 }); E.txt([x0 + u / 2 + 28, y0 - u / 2 + 26], '$\\sqrt2$', { c: C.a, k: 1.25, a: 1 });
  };
  REG.tablero = function (E, C) {
    E.w = 1280; E.h = 720; var x0 = 610, y0 = 34, u = 72;
    for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) (function (i, j) { var b = (i + j) % 2 === 0, esq = (i === 0 && j === 0) || (i === 7 && j === 7), e = E.rect(x0 + i * u, y0 + j * u, u - 2, u - 2, { relleno: '#ccc', op: 1, a: esq ? 0 : 99 }); E.piezas.push({ e: e, o: { siempre: 1 }, dib: function (q) { q.setAttribute('fill', E.paso >= 2 ? (b ? '#fff4d8' : '#2f8f6a') : '#cfe3d7'); } }); })(i, j);
    [[1, 0, 1, 0], [3, 2, 0, 1], [5, 4, 1, 0]].forEach(function (q) { E.rect(x0 + q[0] * u + 9, y0 + q[1] * u + 9, u * (1 + q[2]) - 20, u * (1 + q[3]) - 20, { relleno: C.a, op: .85, c: '#fff', w: 3, rx: 14, de: 2, capa: 1 }); });
    E.txt([898, 640], '$\\text{claras: }30\\qquad\\text{verdes: }32$', { c: C.a, k: 1.15, de: 3 });
  };
  REG.banco = function (E, C) {
    var K = [C.a, C.a, C.a, C.r]; E.pol([[60, 420], [560, 330], [720, 430], [230, 540]], { relleno: C.t, op: .18, c: C.t, w: 3 }); var P = [[230, 455], [455, 395], [500, 480]];
    E.pol(P, { relleno: C.a, op: .3, de: 1 }); P.forEach(function (p, k) { E.seg([330 + 55 * k, 190 + (k === 1 ? -18 : k === 2 ? 14 : 6)], p, { c: '#8a5a24', w: 13 }); E.pt(p, { color: C.r, r: 9, de: 1 }); });
    E.libre({ relleno: '#c98a45', op: 1, c: '#8a5a24', w: 4 }, 1, function (e) { e.setAttribute('d', 'M230 160A150 46 0 0 0 530 160V182A150 46 0 0 1 230 182Z'); }); E.libre({ relleno: '#e0a660', op: 1, c: '#8a5a24', w: 4 }, 1, function (e) { e.setAttribute('d', 'M230 160A150 46 0 0 1 530 160A150 46 0 0 1 230 160Z'); });
    [['$A$', -26, 8], ['$B$', 28, -6], ['$C$', 30, 12]].forEach(function (q, k) { E.txt(P[k], q[0], { dx: q[1], dy: q[2], de: 1 }); });
  };
  ESC.monta();
})();
