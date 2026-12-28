/* Escenas de la semana 12 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  function elip(E, c, rx, ry, o, capa) { return E.libre(o, capa == null ? 1 : capa, function (e) { var p = V(c), a = V(rx), b = V(ry); e.setAttribute('d', 'M' + n1(p[0] - a) + ' ' + n1(p[1]) + 'A' + n1(a) + ' ' + n1(b) + ' 0 1 0 ' + n1(p[0] + a) + ' ' + n1(p[1]) + 'A' + n1(a) + ' ' + n1(b) + ' 0 1 0 ' + n1(p[0] - a) + ' ' + n1(p[1]) + 'Z'); }); }
  function pilas(E, C, res) {
    E.w = 1280; E.h = 720; var s = E.p('s', res ? [0, 1] : [0]), N = 13, h = 34; E.seg([560, 640 - 22], [1262, 640 - 22], { c: C.g, w: 4 });
    function des(k, tipo) { return tipo ? s() * (k * 17 - 20) : 0; }
    [[720, 0], [980, 1]].forEach(function (z) { for (var k = 0; k < N; k++) (function (k) { var c = function () { return [z[0] + des(k, z[1]), 590 - k * h]; }, hl = res && k === 7; E.libre({ relleno: '#d9a53c', op: 1, c: '#7a5514', w: 2 }, 1, function (e) { var p = c(); e.setAttribute('d', 'M' + n1(p[0] - 92) + ' ' + n1(p[1] - h) + 'v' + h + 'a92 24 0 0 0 184 0v-' + h + 'z'); }); elip(E, function () { var p = c(); return [p[0], p[1] - h]; }, 92, 24, { relleno: hl ? '#ff9a8a' : '#f3cd74', op: 1, c: '#7a5514', w: 2 }); if (hl) E.piezas[E.piezas.length - 1].e._hl = 1; })(k); });
    if (res) { E.seg([600, 590 - 8 * h], [1255, 590 - 8 * h], { c: C.r, w: 4, raya: '12 8', de: 2 }); E.txt([905, 262], '$\\text{misma área}$', { c: C.r, de: 2, k: .95 }); }
    E.mueve(function () { return [980 + des(N - 1, 1), 590 - N * h]; }, function (x) { E.pon('s', E.dentro((x - 980) / (12 * 17 - 20), -1.05, 1.02)); });
  }
  REG.pila = function (E, C) { pilas(E, C, 0); };
  REG.pila2 = function (E, C) { pilas(E, C, 1); };
  REG.conos = function (E, C) {
    E.w = 1280; E.h = 720; var n = E.p('n', [0, 1, 2, 3]), y0 = 600, H = 300, r = 110, x1 = 720, x2 = 1060; E.dur = 1500;
    E.libre({ relleno: '#4fb3d9', op: .75, c: '#bfe9f7', w: 3 }, 0, function (e) { var l = n() / 3 * H; e.setAttribute('d', l < 1 ? '' : 'M' + (x2 - r) + ' ' + n1(y0 - l) + 'V' + y0 + 'a' + r + ' 30 0 0 0 ' + 2 * r + ' 0V' + n1(y0 - l) + 'a' + r + ' 30 0 0 0 -' + 2 * r + ' 0Z'); }); elip(E, function () { return [x2, y0 - n() / 3 * H]; }, r, 30, { relleno: '#8fd6ef', op: .8, de: 1 }, 0);
    E.libre({ c: C.n, w: 4 }, 1, function (e) { e.setAttribute('d', 'M' + (x2 - r) + ' ' + (y0 - H) + 'V' + y0 + 'a' + r + ' 30 0 0 0 ' + 2 * r + ' 0V' + (y0 - H)); }); elip(E, [x2, y0 - H], r, 30, { c: C.n, w: 4 });
    E.libre({ relleno: '#4fb3d9', op: .75, c: C.n, w: 4 }, 1, function (e) { e.setAttribute('d', 'M' + (x1 - r) + ' ' + (y0 - H) + 'L' + x1 + ' ' + y0 + 'L' + (x1 + r) + ' ' + (y0 - H) + 'a' + r + ' 30 0 0 1 -' + 2 * r + ' 0Z'); }); elip(E, [x1, y0 - H], r, 30, { relleno: '#8fd6ef', op: .9, c: C.n, w: 4 });
    [1, 2].forEach(function (k) { E.seg([x2 + r - 34, y0 - k * 100], [x2 + r, y0 - k * 100], { c: C.a, w: 3 }); }); E.txt([x1, 110], '$\\text{cono}$', { c: C.a, dy: 130 }); E.txt([x2, 110], '$\\text{cilindro}$', { c: C.a, dy: 130 }); E.txt([890, 440], function () { return Math.round(n()) + ' ×'; }, { k: 1.6, c: C.a, de: 1 });
  };
  REG.corte = function (E, C) {
    var O = [330, 270], r = 215, d = E.p('d', [120, 120, 0, 180]), q = function () { return Math.sqrt(r * r - d() * d()); }, c = function () { return [O[0], O[1] - d()]; }; E.arc(O, r, 0, 359.9, { relleno: C.t, op: .13, cierra: 1, c: C.t, w: 4, capa: 0 }); elip(E, O, r, 46, { c: C.g, w: 2, raya: 1 }, 0);
    E.libre({ relleno: C.v, op: .12, c: C.v, w: 2.4 }, 0, function (e) { var y = O[1] - d(); e.setAttribute('d', 'M10 ' + n1(y + 50) + 'L90 ' + n1(y - 50) + 'H700L640 ' + n1(y + 50) + 'Z'); }); elip(E, c, q, function () { return q() * .21; }, { relleno: C.a, op: .5, c: C.a, w: 5 });
    E.seg(O, c, { c: C.r, w: 5, de: 1 }); E.txt(medio(O, c), '$d$', { c: C.r, dx: -20, de: 1 }); E.seg(c, function () { return [O[0] + q(), O[1] - d()]; }, { c: C.n, w: 4, de: 1 }); E.seg(O, function () { return [O[0] + q(), O[1] - d()]; }, { c: C.t, w: 5, de: 1 }); E.txt(function () { return [O[0] + q() / 2, O[1] - d() / 2]; }, '$r$', { c: C.t, dx: 14, dy: 20, de: 1 }); E.pt(O); E.txt(O, '$O$', { dy: 28 }); E.mueve(c, function (x, y) { E.pon('d', E.dentro(O[1] - y, -205, 205)); }); E.txt([330, 530], '$\\sqrt{r^2-d^2}$', { c: C.a, k: 1.2, de: 1 });
  };
  REG.naranja = function (E, C) {
    var n = E.p('n', [0, 4]); E.dur = 3200; E.arc([170, 270], 105, 0, 359.9, { relleno: '#f39a2b', op: 1, cierra: 1, c: '#b86a0b', w: 4, capa: 0 }); E.libre({ relleno: '#ffc677', op: .8 }, 0, function (e) { e.setAttribute('d', 'M95 235q30 -65 90 -60q-55 15 -90 60Z'); }); E.txt([170, 410], '$\\text{la naranja}$', { c: C.a });
    [[430, 150], [645, 150], [430, 385], [645, 385]].forEach(function (c, k) { var f = function () { return E.dentro(n() - k, 0, 1); }; E.arc(c, 105, 90, function () { return 90 + 359.9 * f(); }, { relleno: '#f39a2b', op: .8, pastel: 1, capa: 0, de: 1 }); E.arc(c, 105, 0, 360, { c: C.n, w: 4 }); E.txt(c, String(k + 1), { cls: 'num', k: 1.5 }); }); E.txt([538, 530], '$4\\cdot\\pi r^2$', { c: C.a, k: 1.3, de: 1 });
  };
  REG.desenrolla = function (E, C) {
    var t = E.p('t', [0, 0, 1]), r = 62, H = 250, y = 120, x0 = 215; E.dur = 2400; elip(E, [120, y], r, 18, { c: C.v, w: 4, relleno: C.v, op: .2 }); E.libre({ c: C.v, w: 4, relleno: C.v, op: .15 }, 1, function (e) { e.setAttribute('d', 'M' + (120 - r) + ' ' + y + 'V' + (y + H) + 'a' + r + ' 18 0 0 0 ' + 2 * r + ' 0V' + y); }); E.seg([120, y], [120 + r, y], { c: C.r, w: 4 }); E.txt([150, y - 34], '$r$', { c: C.r }); E.txt([38, y + H / 2], '$h$', { c: C.a });
    E.seg([120 + r, y], [120 + r, y + H], { c: C.r, w: 5, raya: '12 8', de: 1 }); E.rect(x0 + 60, y, function () { return 2 * Math.PI * r * t(); }, H, { relleno: C.v, op: .25, c: C.v, w: 4, de: 2 }); E.txt([x0 + 60 + Math.PI * r, y + H + 34], '$2\\pi r$', { c: C.r, k: 1.2, de: 2 }); E.txt([x0 + 60 + 2 * Math.PI * r + 26, y + H / 2], '$h$', { c: C.a, k: 1.2, de: 2 }); E.txt([x0 + 60 + Math.PI * r, y + H / 2], '$2\\pi r\\,h$', { c: C.v, k: 1.5, de: 2 });
  };
  ESC.monta();
})();
