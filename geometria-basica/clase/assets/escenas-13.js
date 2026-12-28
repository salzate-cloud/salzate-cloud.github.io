/* Escenas de la semana 13 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  function ejes(E, C, o) {
    var f = function (x, y) { return function () { return [o.x + o.u * V(x), o.y - o.u * V(y)]; }; }; E.libre({ c: o.g || '#dfe6e1', w: 1.4 }, 0, function (e) { var s = '', k; for (k = o.a; k <= o.b; k++) s += 'M' + (o.x + k * o.u) + ' ' + (o.y - o.d * o.u) + 'V' + (o.y - o.c * o.u); for (k = o.c; k <= o.d; k++) s += 'M' + (o.x + o.a * o.u) + ' ' + (o.y - k * o.u) + 'H' + (o.x + o.b * o.u); e.setAttribute('d', s); });
    E.flecha(f(o.a, 0), f(o.b + .4, 0), { c: C.g, w: 3 }); E.flecha(f(0, o.c), f(0, o.d + .4), { c: C.g, w: 3 }); return f;
  }
  function dd(x) { return (Math.round(x * 10) / 10).toString().replace('.', ',').replace('-', '−'); }
  REG.mosca = function (E, C) {
    E.w = 1280; E.h = 720; var o = { x: 640, y: 600, u: 64, a: 0, b: 9, c: 0, d: 8, g: 'rgba(255,255,255,.14)' }, f = ejes(E, C, o), x = E.p('x', [6]), y = E.p('y', [4.5]), M = f(x, y); E.seg(M, f(x, 0), { c: C.t, w: 4, raya: 1, de: 1 }); E.seg(M, f(0, y), { c: C.a, w: 4, raya: 1, de: 1 }); E.txt(f(x, 0), function () { return dd(x()); }, { c: C.t, dy: 28, k: 1.2, de: 1 }); E.txt(f(0, y), function () { return dd(y()); }, { c: C.a, dx: -32, k: 1.2, de: 1 });
    E.libre({ relleno: '#cfe9ff', op: .75, c: '#fff', w: 2 }, 2, function (e) { var p = M(); e.setAttribute('d', 'M' + p[0] + ' ' + p[1] + 'q-34 -46 -48 -14q0 22 48 14q34 -46 48 -14q0 22 -48 14Z'); }); E.mueve(M, function (a, b) { E.pon('x', E.dentro((a - o.x) / o.u, 0, 9)); E.pon('y', E.dentro((o.y - b) / o.u, 0, 8)); }); E.txt(M, function () { return '(' + dd(x()) + '; ' + dd(y()) + ')'; }, { dy: -54, k: 1.25, de: 1 });
  };
  REG.bus = function (E, C) {
    E.w = 1280; E.h = 720; var o = { x: 620, y: 610, u: 78, a: 0, b: 8, c: 0, d: 6, g: 'rgba(255,255,255,.14)' }, f = ejes(E, C, o), t = E.p('t', [0, .5, 1 / 3, .75]), P = f(function () { return 1 + 6 * t(); }, function () { return 2 + 3 * t(); }); E.dur = 1600; E.seg(f(1, 2), f(7, 5), { c: '#d9e6de', w: 12 }); E.pt(f(1, 2), { r: 9 }); E.pt(f(7, 5), { r: 9 }); E.txt(f(1, 2), '$A=(1,2)$', { dy: 36, dx: 20 }); E.txt(f(7, 5), '$B=(7,5)$', { dy: -36, dx: -10 });
    E.rect(function () { return P()[0] - 36; }, function () { return P()[1] - 48; }, 72, 40, { relleno: C.a, op: 1, c: '#fff', w: 3, rx: 9, capa: 2 }); E.mueve(P, function (x, y) { var a = f(1, 2)(), b = f(7, 5)(), d = [b[0] - a[0], b[1] - a[1]]; E.pon('t', E.dentro(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]), 0, 1)); });
    E.txt([1010, 60], function () { return '<i>t</i> = ' + (Math.round(t() * 100) / 100).toString().replace('.', ',') + ' &nbsp; (' + dd(1 + 6 * t()) + '; ' + dd(2 + 3 * t()) + ')'; }, { c: C.a, k: 1.35, dx: -90 });
  };
  REG.gira = function (E, C) {
    E.w = 640; E.h = 520; var o = { x: 320, y: 420, u: 58, a: -5, b: 5, c: -1, d: 6 }, f = ejes(E, C, o), g = E.p('g', [0, 90]), O = f(0, 0), L = Math.hypot(4, 2) * 58, a0 = Math.atan2(2, 4) / R; E.dur = 1900; E.pol([O, f(4, 0), f(4, 2)], { relleno: C.v, op: .25, c: C.v, w: 4 }); E.flecha(O, f(4, 2), { c: C.v, w: 5 });
    E.pol([O, polar(O, 4 * 58, g), polar(O, L, function () { return a0 + g(); })], { relleno: C.a, op: .35, c: C.a, w: 4 }); E.flecha(O, polar(O, L, function () { return a0 + g(); }), { c: C.a, w: 5 }); E.txt(f(4, 2), '$(a,b)$', { c: C.v, dx: 34, dy: -22 }); E.txt(f(-2, 4), '$(-b,a)$', { c: C.a, dx: -40, dy: -24, de: 1 }); E.txt(f(2, 0), '$a$', { c: C.v, dy: 24 }); E.txt(f(4, 1), '$b$', { c: C.v, dx: 20 }); E.txt(f(0, 2), '$a$', { c: C.a, dx: 20, de: 1 }); E.txt(f(-1, 4), '$b$', { c: C.a, dy: -20, de: 1 }); E.recto(O, f(4, 2), f(-2, 4), { c: C.r, w: 4, l: 24, de: 1 });
  };
  REG.rampa = function (E, C) {
    E.w = 1280; E.h = 720; [[1, 4, C.v, 'A', 200], [2, 5, C.t, 'B', 410], [3, 10, C.a, 'C', 630]].forEach(function (z) { var u = 58, x = 600, y = z[4]; E.pol([[x, y], [x + z[1] * u, y], [x + z[1] * u, y - z[0] * u]], { relleno: z[2], op: .35, c: z[2], w: 4 }); E.txt([x - 26, y - 14], z[3], { cls: 'num', c: z[2], k: 1.4 }); E.txt([x + z[1] * u / 2, y + 24], String(z[1]), { cls: 'num' }); E.txt([x + z[1] * u + 24, y - z[0] * u / 2], String(z[0]), { cls: 'num' }); E.txt([1130, y - z[0] * u - 8 + (z[3] === 'C' ? -20 : 40)], z[0] + '/' + z[1] + ' = ' + (z[0] / z[1]).toString().replace('.', ','), { cls: 'num', c: z[2], k: 1.4, de: 1, dx: z[3] === 'C' ? -120 : -40 }); });
  };
  REG.recto13 = function (E, C) {
    var o = { x: 330, y: 420, u: 92, a: -3, b: 4, c: 0, d: 4 }, f = ejes(E, C, o), O = f(0, 0); E.flecha(O, f(3, 1), { c: C.v, w: 6 }); E.flecha(O, f(-1, 3), { c: C.a, w: 6 }); E.txt(f(3, 1), '$(3,1)$', { c: C.v, dx: 34, dy: -18 }); E.txt(f(-1, 3), '$(-1,3)$', { c: C.a, dx: -44, dy: -18 }); E.seg(f(3, 1), f(-1, 3), { c: C.r, w: 5, raya: '12 8', de: 1 }); E.txt(f(1.5, .5), '$\\sqrt{10}$', { c: C.v, dy: 28, de: 1 }); E.txt(f(-.5, 1.5), '$\\sqrt{10}$', { c: C.a, dx: -40, de: 1 }); E.txt(f(1, 2), '$\\sqrt{20}$', { c: C.r, dy: -30, dx: 12, de: 1 }); E.recto(O, f(3, 1), f(-1, 3), { c: C.r, w: 5, l: 30, de: 1 }); E.txt([380, 520], '$10+10=20$', { c: C.r, k: 1.3, de: 1 });
  };
  REG.tparam = function (E, C) {
    var A = [230, 340], B = [450, 220], t = E.p('t', [.5, .5, 1.7, -.6]), q = function (s) { return function () { var k = V(s); return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]; }; }; E.dur = 1400; E.seg(q(-.9), q(0), { c: C.r, w: 6 }); E.seg(q(0), q(1), { c: C.v, w: 9 }); E.seg(q(1), q(2.2), { c: C.a, w: 6 }); E.pt(A, { r: 9 }); E.pt(B, { r: 9 }); E.txt(A, '$A$', { dy: 34, dx: 10 }); E.txt(B, '$B$', { dy: 34, dx: 10 }); E.mueve(q(t), function (x, y) { var d = [B[0] - A[0], B[1] - A[1]]; E.pon('t', E.dentro(((x - A[0]) * d[0] + (y - A[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]), -.88, 2.15)); });
    E.txt(q(t), function () { return '<i>t</i> = ' + dd(t()); }, { dy: -44, k: 1.25, c: C.r }); E.txt(q(.5), '$0\\leq t\\leq1$', { c: C.v, dx: 60, dy: 66, de: 1 }); E.txt(q(1.6), '$t>1$', { c: C.a, dx: 40, dy: 44, de: 2 }); E.txt(q(-.5), '$t<0$', { c: C.r, dx: 30, dy: 40, de: 3 });
  };
  ESC.monta();
})();
