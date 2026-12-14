/* Geometría Básica — ejemplitos: ejercicios cortos con figura, números que cambian,
   autocorrección, pista y solución paso a paso. Cada .ejemplitos[data-sec] se llena con los
   modelos de su sección (clave = título de la sección sin tildes). */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var M = {};   // sección -> [modelos]

  /* ---------- azar y formato ---------- */
  function mcd(a, b) { return b ? mcd(b, a % b) : a; }
  function fr(a, b) { var g = mcd(a, b); a /= g; b /= g; return b === 1 ? String(a) : a + '/' + b; }
  function ent(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function elige(l) { return l[Math.floor(Math.random() * l.length)]; }
  function f(x, d) { d = d == null ? 2 : d; var s = (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toString(); return s.replace('.', ','); }
  function v(t) { return '<i>' + t + '</i>'; }
  var ANG = '∡', TRI = '△';

  /* ---------- dibujo de las figuras ---------- */
  function Fig() { this.el = []; this.pts = []; }
  Fig.prototype.p = function (q) { this.pts.push(q); return q; };
  Fig.prototype.poly = function (pts, o) { o = o || {}; pts.forEach(this.p, this); this.el.push('<polygon points="' + pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="' + (o.fill || 'rgba(0,102,51,.10)') + '" stroke="' + (o.stroke || '#1d2420') + '" stroke-width="' + (o.w || 2) + '" stroke-linejoin="round"' + (o.sombra === false ? '' : ' filter="url(#ej-sombra)"') + '/>'); return this; };
  Fig.prototype.seg = function (a, b, o) { o = o || {}; this.p(a); this.p(b); this.el.push('<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + (o.col || '#1d2420') + '" stroke-width="' + (o.w || 2) + '" stroke-linecap="round"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>'); return this; };
  Fig.prototype.recta = function (a, b, o) { var d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]), e = (o && o.ext) || 40; return this.seg([a[0] - d[0] / l * e, a[1] - d[1] / l * e], [b[0] + d[0] / l * e, b[1] + d[1] / l * e], o); };
  Fig.prototype.circ = function (c, r, o) { o = o || {}; this.p([c[0] - r, c[1] - r]); this.p([c[0] + r, c[1] + r]); this.el.push('<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + (o.fill || 'rgba(0,110,120,.07)') + '" stroke="' + (o.col || '#1d2420') + '" stroke-width="' + (o.w || 2) + '"' + (o.sombra === false ? '' : ' filter="url(#ej-sombra)"') + '/>'); return this; };
  Fig.prototype.pt = function (q, col) { this.p(q); this.el.push('<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.4" fill="' + (col || '#1d2420') + '" stroke="#fff" stroke-width="1.2"/>'); return this; };
  Fig.prototype.lbl = function (t, q, o) { o = o || {}; this.p(q); this.el.push('<text x="' + q[0].toFixed(1) + '" y="' + q[1].toFixed(1) + '" class="ej-lbl' + (o.dato ? ' dato' : '') + (o.inc ? ' inc' : '') + '" text-anchor="middle" dominant-baseline="central">' + String(t).replace(/<i>/g, '<tspan font-style="italic">').replace(/<\/i>/g, '</tspan>') + '</text>'); return this; };
  /* etiqueta de un vértice, hacia afuera del centro c */
  Fig.prototype.vert = function (n, q, c, d) { var u = [q[0] - c[0], q[1] - c[1]], l = Math.hypot(u[0], u[1]) || 1; return this.lbl(n, [q[0] + u[0] / l * (d || 16), q[1] + u[1] / l * (d || 16)]); };
  /* dato sobre un lado, del lado de afuera */
  Fig.prototype.lado = function (t, a, b, c, o) { var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(n[0], n[1]); if ((c[0] - m[0]) * n[0] + (c[1] - m[1]) * n[1] > 0) { n = [-n[0], -n[1]]; } return this.lbl(t, [m[0] + n[0] / l * 15, m[1] + n[1] / l * 15], o || { dato: true }); };
  Fig.prototype.ang = function (vv, a, b, t, o) {
    o = o || {}; var r = o.r || 24, a0 = Math.atan2(a[1] - vv[1], a[0] - vv[0]), a1 = Math.atan2(b[1] - vv[1], b[0] - vv[0]), d = a1 - a0;
    while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
    var p0 = [vv[0] + r * Math.cos(a0), vv[1] + r * Math.sin(a0)], p1 = [vv[0] + r * Math.cos(a0 + d), vv[1] + r * Math.sin(a0 + d)];
    var col = o.inc ? '#c47800' : '#006e78';
    this.el.push('<path d="M' + vv[0].toFixed(1) + ' ' + vv[1].toFixed(1) + ' L' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 ' + (d > 0 ? 1 : 0) + ' ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' Z" fill="' + col + '" fill-opacity=".16" stroke="' + col + '" stroke-width="1.6"/>');
    if (t) { var am = a0 + d / 2, rr = r + (o.lejos || 14); this.lbl(t, [vv[0] + rr * Math.cos(am), vv[1] + rr * Math.sin(am)], { dato: !o.inc, inc: o.inc }); }
    return this;
  };
  Fig.prototype.recto = function (vv, a, b) { var u = unit(a, vv, 11), w = unit(b, vv, 11); this.el.push('<path d="M' + (vv[0] + u[0]) + ' ' + (vv[1] + u[1]) + ' L' + (vv[0] + u[0] + w[0]) + ' ' + (vv[1] + u[1] + w[1]) + ' L' + (vv[0] + w[0]) + ' ' + (vv[1] + w[1]) + '" fill="none" stroke="#1d2420" stroke-width="1.4"/>'); return this; };
  Fig.prototype.marca = function (a, b, n) { var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(b, a, 1), w = [-u[1] * 6, u[0] * 6]; for (var i = 0; i < (n || 1); i++) { var o = (i - ((n || 1) - 1) / 2) * 5; this.el.push('<line x1="' + (m[0] + u[0] * o - w[0]) + '" y1="' + (m[1] + u[1] * o - w[1]) + '" x2="' + (m[0] + u[0] * o + w[0]) + '" y2="' + (m[1] + u[1] * o + w[1]) + '" stroke="#1d2420" stroke-width="1.5"/>'); } return this; };
  Fig.prototype.svg = function () {
    var xs = this.pts.map(function (q) { return q[0]; }), ys = this.pts.map(function (q) { return q[1]; });
    var x0 = Math.min.apply(null, xs) - 22, y0 = Math.min.apply(null, ys) - 22, w = Math.max.apply(null, xs) - x0 + 22, h = Math.max.apply(null, ys) - y0 + 22;
    return '<svg class="ej-svg" viewBox="' + [x0, y0, w, h].map(function (x) { return x.toFixed(0); }).join(' ') + '" style="max-width:' + Math.min(340, w * 1.15).toFixed(0) + 'px" role="img">' +
      '<defs><filter id="ej-sombra" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="3" stdDeviation="2.2" flood-color="#2b2010" flood-opacity=".18"/></filter></defs>' + this.el.join('') + '</svg>';
  };
  function unit(b, a, k) { var d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l * k, d[1] / l * k]; }
  /* triángulo con ángulos B y C dados (grados), base BC de largo L, B a la izquierda, vértice arriba */
  function triAng(B, Cg, L) { var b = B * Math.PI / 180, c = Cg * Math.PI / 180, x = L * Math.tan(c) / (Math.tan(b) + Math.tan(c)); return [[x, -x * Math.tan(b)], [0, 0], [L, 0]]; }
  function centro(ps) { return [ps.reduce(function (s, q) { return s + q[0]; }, 0) / ps.length, ps.reduce(function (s, q) { return s + q[1]; }, 0) / ps.length]; }
  function triFig(A, B, C, n) { var F = new Fig(), c = centro([A, B, C]); F.poly([A, B, C]); n = n || 'ABC'; F.vert(n[0], A, c); F.vert(n[1], B, c); F.vert(n[2], C, c); return F; }

  /* ================= Capítulo 3 ================= */
  M['el-triangulo-y-sus-elementos'] = [
    function () { var b = ent(4, 12), l = ent(Math.ceil(b / 2) + 1, 15), P = b + 2 * l; var T = triAng(70, 70, 150), F = triFig(T[0], T[1], T[2]); F.marca(T[0], T[1]); F.marca(T[0], T[2]); F.lado('base ' + b, T[1], T[2], T[0]);
      return { t: 'El ' + TRI + 'ABC es isósceles con ' + v('AB') + ' = ' + v('AC') + '. Su perímetro es ' + P + ' cm y la base ' + v('BC') + ' mide ' + b + ' cm. ¿Cuánto mide ' + v('AB') + '?', fig: F, r: l, u: 'cm', pista: 'Los dos lados iguales suman el perímetro menos la base.', pasos: ['Perímetro = ' + v('AB') + ' + ' + v('AC') + ' + ' + v('BC') + ' = 2·' + v('AB') + ' + ' + b + '.', '2·' + v('AB') + ' = ' + P + ' − ' + b + ' = ' + (P - b) + '.', v('AB') + ' = ' + l + ' cm.'] }; }
  ];
  M['congruencia-de-triangulos'] = [
    function () { var a = ent(35, 75), b = ent(35, 75), c = 180 - a - b, s = ent(4, 12); var T = triAng(b, c, 150), F = triFig(T[0], T[1], T[2]); F.ang(T[1], T[2], T[0], b + '°'); F.lado(s + ' cm', T[0], T[1], T[2]);
      return { t: TRI + 'ABC ≅ ' + TRI + 'DEF (en ese orden). En el ' + TRI + 'ABC, ' + v('AB') + ' = ' + s + ' cm y m(' + ANG + 'B) = ' + b + '°. ¿Cuánto mide ' + ANG + 'E, en grados?', fig: F, r: b, u: '°', pista: 'En «' + TRI + 'ABC ≅ ' + TRI + 'DEF» el orden dice qué corresponde a qué: A↔D, B↔E, C↔F.', pasos: ['La correspondencia es A↔D, B↔E, C↔F.', 'Los ángulos correspondientes de triángulos congruentes son congruentes: ' + ANG + 'E ≅ ' + ANG + 'B.', 'm(' + ANG + 'E) = ' + b + '°.'] }; },
    function () { var s = ent(5, 15); var T = triAng(55, 65, 150), F = triFig(T[0], T[1], T[2]); F.lado(v('AC') + ' = ' + s, T[0], T[2], T[1]);
      return { t: TRI + 'ABC ≅ ' + TRI + 'PQR. Si ' + v('AC') + ' = ' + s + ' cm, ¿cuánto mide ' + v('PR') + '?', fig: F, r: s, u: 'cm', pista: 'A↔P y C↔R, así que el lado AC corresponde al lado PR.', pasos: ['A↔P, B↔Q, C↔R.', v('AC') + ' corresponde a ' + v('PR') + '.', v('PR') + ' = ' + s + ' cm.'] }; }
  ];
  M['el-teorema-del-angulo-exterior'] = [
    function () { var a = ent(30, 80), b = ent(30, 80); if (a + b > 160) b = 160 - a; var T = triAng(b, 180 - a - b, 150), F = triFig(T[0], T[1], T[2]); var D = [T[2][0] + 70, 0]; F.seg(T[2], D); F.vert('D', D, [D[0] - 10, -10]); F.ang(T[0], T[1], T[2], a + '°'); F.ang(T[1], T[2], T[0], b + '°'); F.ang(T[2], D, T[0], v('x'), { inc: true, r: 26 });
      return { errores: [[180 - a - b, 'Ese es el ángulo interior en C. El exterior es su suplemento… o, más rápido, la suma de los dos interiores lejanos.']], t: 'En el ' + TRI + 'ABC se prolonga ' + v('BC') + ' hasta ' + v('D') + '. Si m(' + ANG + 'A) = ' + a + '° y m(' + ANG + 'B) = ' + b + '°, ¿cuánto mide el ángulo exterior ' + v('x') + ' = ' + ANG + 'ACD?', fig: F, r: a + b, u: '°', pista: 'El ángulo exterior es igual a la suma de los dos interiores no adyacentes.', pasos: ['El ángulo exterior en C mide lo que suman los ángulos interiores en A y en B.', v('x') + ' = ' + a + '° + ' + b + '° = ' + (a + b) + '°.'] }; }
  ];
  M['rectas-paralelas'] = [
    function () { var x = ent(35, 145), tipo = elige(['alterno interno', 'correspondiente', 'conjugado interno']); var r = tipo === 'conjugado interno' ? 180 - x : x;
      var F = new Fig(), y1 = 0, y2 = 90, t0 = [40, -40], t1 = [40 + 130 / Math.tan(x * Math.PI / 180) * 0 + 160 * Math.cos(x * Math.PI / 180) * 0, 0];
      var k = 1 / Math.tan(x * Math.PI / 180), P1 = [120, y1], P2 = [120 - 90 * k, y2];
      F.seg([0, y1], [260, y1]); F.seg([0, y2], [260, y2]); F.recta(P1, P2, { ext: 40 });
      F.lbl('ℓ', [270, y1]); F.lbl(v('m'), [270, y2]);
      F.ang(P1, [260, y1], P2, x + '°', { r: 22 });
      if (tipo === 'alterno interno') F.ang(P2, [0, y2], P1, v('y'), { inc: true, r: 22 });
      else if (tipo === 'correspondiente') F.ang(P2, [260, y2], [P2[0] - (P1[0] - P2[0]), P2[1] - (P1[1] - P2[1])], v('y'), { inc: true, r: 22 });
      else F.ang(P2, [260, y2], P1, v('y'), { inc: true, r: 22 });
      return { t: 'ℓ ∥ ' + v('m') + ' y una transversal las corta. El ángulo marcado mide ' + x + '°. ¿Cuánto mide el ángulo ' + v('y') + ', que es su ' + tipo + '?', fig: F, r: r, u: '°', pista: tipo === 'conjugado interno' ? 'Los conjugados internos entre paralelas son suplementarios.' : 'Entre paralelas, los ' + tipo + 's son congruentes.', pasos: tipo === 'conjugado interno' ? ['Los ángulos conjugados internos suman 180°.', v('y') + ' = 180° − ' + x + '° = ' + r + '°.'] : ['Por ser ℓ ∥ ' + v('m') + ', los ángulos ' + tipo + 's son congruentes.', v('y') + ' = ' + x + '°.'] }; }
  ];
  M['los-angulos-del-triangulo'] = [
    function () { var a = ent(25, 90), b = ent(25, 150 - a); var T = triAng(b, 180 - a - b, 150), F = triFig(T[0], T[1], T[2]); F.ang(T[0], T[1], T[2], a + '°'); F.ang(T[1], T[2], T[0], b + '°'); F.ang(T[2], T[0], T[1], v('x'), { inc: true });
      return { t: 'En el ' + TRI + 'ABC, m(' + ANG + 'A) = ' + a + '° y m(' + ANG + 'B) = ' + b + '°. ¿Cuánto mide ' + ANG + 'C?', fig: F, r: 180 - a - b, u: '°', pista: 'Los tres ángulos de un triángulo suman 180°.', pasos: ['m(' + ANG + 'A) + m(' + ANG + 'B) + m(' + ANG + 'C) = 180°.', 'm(' + ANG + 'C) = 180° − ' + a + '° − ' + b + '° = ' + (180 - a - b) + '°.'] }; },
    function () { var a = 2 * ent(10, 60); var r = (180 - a) / 2; var T = triAng(r, r, 150), F = triFig(T[0], T[1], T[2]); F.marca(T[0], T[1]); F.marca(T[0], T[2]); F.ang(T[0], T[1], T[2], a + '°'); F.ang(T[1], T[2], T[0], v('x'), { inc: true });
      return { errores: [[180 - a, 'Eso es lo que suman los DOS ángulos de la base. Cada uno es la mitad.'], [a, 'Los ángulos iguales son los de la base, no el del vértice.']], t: 'El ' + TRI + 'ABC es isósceles con ' + v('AB') + ' = ' + v('AC') + ' y m(' + ANG + 'A) = ' + a + '°. ¿Cuánto mide cada ángulo de la base?', fig: F, r: r, u: '°', pista: 'Los ángulos de la base de un isósceles son iguales, y los tres suman 180°.', pasos: ['' + ANG + 'B ≅ ' + ANG + 'C por ser isósceles.', '2·' + v('x') + ' + ' + a + '° = 180°.', v('x') + ' = ' + r + '°.'] }; }
  ];
  M['desigualdades-en-el-triangulo'] = [
    function () { var a = ent(3, 12), b = ent(3, 12); var T = triAng(50, 60, 150), F = triFig(T[0], T[1], T[2]); F.lado(a + ' cm', T[0], T[1], T[2]); F.lado(b + ' cm', T[0], T[2], T[1]); F.lado('?', T[1], T[2], T[0], { inc: true });
      return { errores: [[a + b, 'Con ' + (a + b) + ' el triángulo se aplasta en un segmento: la desigualdad es estricta.']], t: 'Dos lados de un triángulo miden ' + a + ' cm y ' + b + ' cm, y el tercero mide un número entero de centímetros. ¿Cuál es el mayor valor posible del tercer lado?', fig: F, r: a + b - 1, u: 'cm', pista: 'Desigualdad triangular: cada lado es menor que la suma de los otros dos.', pasos: ['El tercer lado ' + v('c') + ' cumple ' + v('c') + ' < ' + a + ' + ' + b + ' = ' + (a + b) + '.', 'El mayor entero menor que ' + (a + b) + ' es ' + (a + b - 1) + '.'] }; }
  ];
  M['distancia-de-un-punto-a-una-recta'] = [
    function () { var d = ent(3, 9), k = ent(1, 3); var F = new Fig(), P = [100, -d * 12], H = [100, 0], Q = [100 + k * 40, 0]; F.seg([0, 0], [240, 0]); F.seg(P, H, { col: '#006633', w: 2.5 }); F.seg(P, Q, { dash: '5 4' }); F.recto(H, Q, P); F.pt(P); F.pt(H); F.pt(Q); F.lbl(v('P'), [P[0] - 14, P[1]]); F.lbl(v('H'), [H[0] - 12, 14]); F.lbl(v('Q'), [Q[0] + 2, 14]); F.lado(d + ' cm', P, H, Q);
      return { t: 'La perpendicular desde ' + v('P') + ' a la recta ℓ mide ' + v('PH') + ' = ' + d + ' cm. ¿Cuál es la distancia de ' + v('P') + ' a ℓ?', fig: F, r: d, u: 'cm', pista: 'La distancia de un punto a una recta se mide por la perpendicular: es el segmento más corto.', pasos: ['Cualquier oblicua ' + v('PQ') + ' es más larga que ' + v('PH') + ' (cateto contra hipotenusa).', 'La distancia es ' + v('PH') + ' = ' + d + ' cm.'] }; }
  ];
  M['bisectriz-y-mediatriz-como-lugares-geometricos'] = [
    function () { var x = ent(2, 9), a = ent(2, 5), b = a + ent(1, 3), c = ent(1, 9), dd = (b - a) * x + c; var F = new Fig(), A = [0, 0], B = [180, 0], P = [90, -110]; F.seg(A, B); F.seg(P, A); F.seg(P, B); F.seg(P, [90, 20], { col: '#c47800', dash: '6 4' }); F.recto([90, 0], B, P); F.pt(A); F.pt(B); F.pt(P); F.lbl(v('A'), [-12, 10]); F.lbl(v('B'), [192, 10]); F.lbl(v('P'), [90, -126]);
      F.lado(b + v('x') + ' − ' + (b * x - a * x - c), P, B, A); F.lado(a + v('x') + ' + ' + c, P, A, B);
      return { t: v('P') + ' está en la mediatriz de ' + v('AB') + '. Si ' + v('PA') + ' = ' + a + v('x') + ' + ' + c + ' y ' + v('PB') + ' = ' + b + v('x') + ' − ' + (b * x - a * x - c) + ', ¿cuánto mide ' + v('PA') + '?', fig: F, r: a * x + c, u: '', pista: 'Todo punto de la mediatriz equidista de los extremos: PA = PB.', pasos: [a + v('x') + ' + ' + c + ' = ' + b + v('x') + ' − ' + (b * x - a * x - c) + '.', (b - a) + v('x') + ' = ' + (b * x - a * x) + ', así que ' + v('x') + ' = ' + x + '.', v('PA') + ' = ' + a + '·' + x + ' + ' + c + ' = ' + (a * x + c) + '.'] }; }
  ];

  /* ================= Capítulo 4 ================= */
  function regular(n, r, c) { var ps = []; for (var i = 0; i < n; i++) { var t = -Math.PI / 2 + i * 2 * Math.PI / n; ps.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); } return ps; }
  M['poligonos'] = [
    function () { var n = ent(5, 12); var F = new Fig(); F.poly(regular(n, 70, [0, 0]).map(function (q, i) { return [q[0] * (1 + .12 * Math.sin(i * 2.1)), q[1] * (1 + .1 * Math.cos(i * 1.7))]; }));
      return { t: '¿Cuánto suman los ángulos interiores de un polígono convexo de ' + n + ' lados?', fig: F, r: (n - 2) * 180, u: '°', pista: 'Desde un vértice, las diagonales lo parten en n − 2 triángulos.', pasos: ['Se parte en ' + n + ' − 2 = ' + (n - 2) + ' triángulos.', 'Suma = ' + (n - 2) + ' · 180° = ' + (n - 2) * 180 + '°.'] }; },
    function () { var n = ent(5, 12); var F = new Fig(), ps = regular(n, 70, [0, 0]); F.poly(ps); for (var j = 2; j < n - 1; j++) F.seg(ps[0], ps[j], { col: '#c47800', w: 1.2, dash: '4 3' });
      return { t: '¿Cuántas diagonales tiene un polígono de ' + n + ' lados?', fig: F, r: n * (n - 3) / 2, u: '', pista: 'Cada vértice se une con los n − 3 vértices que no son él ni sus vecinos; cada diagonal se cuenta dos veces.', pasos: ['Desde cada vértice salen ' + n + ' − 3 = ' + (n - 3) + ' diagonales.', 'Contando desde los ' + n + ' vértices, cada una aparece dos veces.', n + '·' + (n - 3) + '/2 = ' + n * (n - 3) / 2 + '.'] }; }
  ];
  function paralelogramo(ang, a, b) { var t = ang * Math.PI / 180; var A = [0, 0], B = [a, 0], D = [b * Math.cos(t), -b * Math.sin(t)], C = [a + D[0], D[1]]; return [A, B, C, D]; }
  M['paralelogramos'] = [
    function () { var x = ent(40, 140); var Q = paralelogramo(x, 170, 100), F = new Fig(), c = centro(Q); F.poly(Q); ['A', 'B', 'C', 'D'].forEach(function (n, i) { F.vert(v(n), Q[i], c); }); F.ang(Q[0], Q[1], Q[3], x + '°'); F.ang(Q[1], Q[2], Q[0], v('y'), { inc: true });
      return { t: 'En el paralelogramo ABCD, m(' + ANG + 'A) = ' + x + '°. ¿Cuánto mide ' + ANG + 'B?', fig: F, r: 180 - x, u: '°', pista: 'Dos ángulos consecutivos de un paralelogramo son suplementarios.', pasos: [ANG + 'A y ' + ANG + 'B son consecutivos: suman 180°.', v('y') + ' = 180° − ' + x + '° = ' + (180 - x) + '°.'] }; },
    function () { var x = ent(2, 9), a = ent(2, 6), b = a + ent(1, 4), c = ent(1, 8), d = (b - a) * x + c; var Q = paralelogramo(65, 170, 100), F = new Fig(), cc = centro(Q); F.poly(Q); ['A', 'B', 'C', 'D'].forEach(function (n, i) { F.vert(v(n), Q[i], cc); }); F.lado(a + v('x') + ' + ' + d, Q[0], Q[1], cc); F.lado(b + v('x') + ' + ' + c, Q[2], Q[3], cc);
      return { tt: 'En el paralelogramo ' + v('ABCD'), t: 'En el paralelogramo ABCD, ' + v('AB') + ' = ' + a + v('x') + ' + ' + d + ' y ' + v('CD') + ' = ' + b + v('x') + ' + ' + c + '. ¿Cuánto mide ' + v('AB') + '?', fig: F, r: a * x + d, u: '', pista: 'Los lados opuestos de un paralelogramo son iguales.', pasos: [a + v('x') + ' + ' + d + ' = ' + b + v('x') + ' + ' + c + '.', (b - a) + v('x') + ' = ' + (d - c) + ', así que ' + v('x') + ' = ' + x + '.', v('AB') + ' = ' + (a * x + d) + '.'] }; }
  ];
  M['rectangulos-rombos-y-cuadrados'] = [
    function () { var d = 2 * ent(4, 15); var Q = paralelogramo(90, 170, 100), F = new Fig(), c = centro(Q); F.poly(Q); ['A', 'B', 'C', 'D'].forEach(function (n, i) { F.vert(v(n), Q[i], c); }); F.seg(Q[0], Q[2], { col: '#006e78' }); F.seg(Q[1], Q[3], { col: '#006e78' }); F.pt(c); F.lbl(v('O'), [c[0], c[1] - 14]);
      return { t: 'En el rectángulo ' + v('ABCD') + ' las diagonales se cortan en ' + v('O') + '. Si ' + v('AC') + ' = ' + d + ' cm, ¿cuánto mide ' + v('OB') + '?', fig: F, r: d / 2, u: 'cm', pista: 'En un rectángulo las diagonales son iguales y se bisecan.', pasos: [v('BD') + ' = ' + v('AC') + ' = ' + d + ' cm (rectángulo).', v('O') + ' es punto medio de ' + v('BD') + ': ' + v('OB') + ' = ' + d / 2 + ' cm.'] }; },
    function () { var x = ent(20, 70); var t = x * Math.PI / 180, F = new Fig(), A = [-90, 0], C = [90, 0], B = [0, 90 * Math.tan(t)], D = [0, -90 * Math.tan(t)], O = [0, 0]; F.poly([A, B, C, D]); F.seg(A, C, { col: '#006e78' }); F.seg(B, D, { col: '#006e78' }); F.vert(v('A'), A, O); F.vert(v('B'), B, O); F.vert(v('C'), C, O); F.vert(v('D'), D, O); F.ang(A, C, B, x + '°', { r: 30 }); F.ang(B, O, A, v('y'), { inc: true, r: 26 });
      return { t: 'En el rombo ' + v('ABCD'), tt: '', t: 'En el rombo ABCD, la diagonal ' + v('AC') + ' forma con el lado ' + v('AB') + ' un ángulo de ' + x + '°. ¿Cuánto mide ' + ANG + 'ABO, donde ' + v('O') + ' es el corte de las diagonales?', fig: F, r: 90 - x, u: '°', pista: 'Las diagonales de un rombo son perpendiculares.', pasos: ['En el ' + TRI + 'ABO el ángulo en ' + v('O') + ' es recto (diagonales perpendiculares).', 'm(' + ANG + 'ABO) = 90° − ' + x + '° = ' + (90 - x) + '°.'] }; }
  ];
  M['trapecios'] = [
    function () { var a = ent(6, 16), b = ent(a + 2, 26); if ((a + b) % 2) b++; var F = new Fig(), s = 9, A = [0, 0], B = [b * s, 0], D = [(b - a) / 2 * s - 8, -70], C = [D[0] + a * s, -70]; F.poly([A, B, C, D]); var M1 = [(A[0] + D[0]) / 2, -35], M2 = [(B[0] + C[0]) / 2, -35]; F.seg(M1, M2, { col: '#c47800', w: 2.5 }); F.pt(M1); F.pt(M2); F.lado(b + '', A, B, [0, -50]); F.lado(a + '', D, C, [0, 10]);
      return { t: 'Las bases de un trapecio miden ' + a + ' y ' + b + '. ¿Cuánto mide su base media (el segmento que une los puntos medios de los lados no paralelos)?', fig: F, r: (a + b) / 2, u: '', pista: 'La base media del trapecio es la semisuma de las bases.', pasos: ['Base media = (' + a + ' + ' + b + ')/2.', '= ' + f((a + b) / 2) + '.'] }; },
    function () { var x = ent(50, 80); var F = new Fig(), A = [0, 0], B = [220, 0], h = 80, k = h / Math.tan(x * Math.PI / 180), D = [k, -h], C = [220 - k, -h], c = centro([A, B, C, D]); F.poly([A, B, C, D]); F.marca(A, D); F.marca(B, C); F.vert(v('A'), A, c); F.vert(v('B'), B, c); F.vert(v('C'), C, c); F.vert(v('D'), D, c); F.ang(A, B, D, x + '°'); F.ang(C, D, B, v('y'), { inc: true });
      return { t: 'El trapecio ' + v('ABCD') + ' (' + v('AB') + ' ∥ ' + v('CD') + ') es isósceles y m(' + ANG + 'A) = ' + x + '°. ¿Cuánto mide ' + ANG + 'C?', fig: F, r: 180 - x, u: '°', pista: 'En el isósceles ' + ANG + 'A ≅ ' + ANG + 'B; y entre las paralelas, ' + ANG + 'B y ' + ANG + 'C son conjugados.', pasos: ['m(' + ANG + 'B) = m(' + ANG + 'A) = ' + x + '° (isósceles).', ANG + 'B y ' + ANG + 'C son conjugados internos: suman 180°.', 'm(' + ANG + 'C) = ' + (180 - x) + '°.'] }; }
  ];
  M['poligonos-regulares'] = [
    function () { var n = elige([5, 6, 8, 9, 10, 12, 15, 18, 20]); var F = new Fig(); F.poly(regular(Math.min(n, 12), 70, [0, 0]));
      return { t: '¿Cuánto mide cada ángulo interior de un polígono regular de ' + n + ' lados?', fig: F, r: (n - 2) * 180 / n, u: '°', pista: 'Suma de los interiores dividida entre el número de ángulos.', pasos: ['Suma = (' + n + ' − 2)·180° = ' + (n - 2) * 180 + '°.', 'Cada uno: ' + (n - 2) * 180 + '° / ' + n + ' = ' + f((n - 2) * 180 / n) + '°.'] }; },
    function () { var n = elige([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]), e = 360 / n; var F = new Fig(), ps = regular(8, 70, [0, 0]); F.poly(ps); F.seg(ps[1], [ps[1][0] + (ps[1][0] - ps[0][0]) * .8, ps[1][1] + (ps[1][1] - ps[0][1]) * .8], { dash: '5 4' }); F.ang(ps[1], [ps[1][0] + (ps[1][0] - ps[0][0]), ps[1][1] + (ps[1][1] - ps[0][1])], ps[2], f(e) + '°', { r: 20 });
      return { t: 'Cada ángulo exterior de un polígono regular mide ' + f(e) + '°. ¿Cuántos lados tiene?', fig: F, r: n, u: 'lados', pista: 'Los ángulos exteriores de cualquier polígono convexo suman 360°.', pasos: ['n · ' + f(e) + '° = 360°.', 'n = 360 / ' + f(e) + ' = ' + n + '.'] }; }
  ];
  M['la-base-media'] = [
    function () { var a = 2 * ent(4, 15); var T = triAng(55, 60, 170), F = triFig(T[0], T[1], T[2]), M1 = [(T[0][0] + T[1][0]) / 2, (T[0][1] + T[1][1]) / 2], N1 = [(T[0][0] + T[2][0]) / 2, (T[0][1] + T[2][1]) / 2]; F.seg(M1, N1, { col: '#c47800', w: 2.5 }); F.pt(M1); F.pt(N1); F.lbl(v('M'), [M1[0] - 14, M1[1]]); F.lbl(v('N'), [N1[0] + 14, N1[1]]); F.lado(a + ' cm', T[1], T[2], T[0]); F.marca(T[0], M1); F.marca(M1, T[1]); F.marca(T[0], N1, 2); F.marca(N1, T[2], 2);
      return { t: v('M') + ' y ' + v('N') + ' son los puntos medios de ' + v('AB') + ' y ' + v('AC') + '. Si ' + v('BC') + ' = ' + a + ' cm, ¿cuánto mide ' + v('MN') + '?', fig: F, r: a / 2, u: 'cm', pista: 'La base media es paralela al tercer lado y mide la mitad.', pasos: ['Por el teorema de la base media, ' + v('MN') + ' = ' + v('BC') + '/2.', v('MN') + ' = ' + a / 2 + ' cm.'] }; }
  ];
  M['el-baricentro'] = [
    function () { var m = 3 * ent(3, 12); var T = triAng(60, 55, 170), F = triFig(T[0], T[1], T[2]), Mb = [(T[1][0] + T[2][0]) / 2, 0], G = [(T[0][0] + T[1][0] + T[2][0]) / 3, T[0][1] / 3]; F.seg(T[0], Mb, { col: '#006e78' }); F.pt(Mb); F.pt(G, '#c47800'); F.lbl(v('M'), [Mb[0], 14]); F.lbl(v('G'), [G[0] + 14, G[1]]);
      return { t: 'La mediana ' + v('AM') + ' del ' + TRI + 'ABC mide ' + m + ' cm y ' + v('G') + ' es el baricentro. ¿Cuánto mide ' + v('AG') + '?', fig: F, r: 2 * m / 3, u: 'cm', pista: 'El baricentro está a dos tercios de cada mediana, contando desde el vértice.', pasos: [v('AG') + ' = (2/3)·' + v('AM') + '.', v('AG') + ' = (2/3)·' + m + ' = ' + 2 * m / 3 + ' cm.'] }; }
  ];

  /* ================= Capítulo 5 ================= */
  M['el-postulado-del-area'] = [
    function () { var a = ent(6, 12), b = ent(5, 10), c = ent(2, a - 2), d = ent(2, b - 2); var s = 14, F = new Fig(), P = [[0, 0], [a * s, 0], [a * s, -d * s], [c * s, -d * s], [c * s, -b * s], [0, -b * s]]; F.poly(P); F.seg([c * s, -d * s], [0, -d * s], { dash: '5 4', col: '#c47800' }); F.lado(a + '', P[0], P[1], [0, -50]); F.lado(b + '', P[5], P[0], [50, 0]); F.lado(c + '', P[4], P[5], [0, 50]); F.lado(d + '', P[1], P[2], [-50, 0]);
      return { t: 'Halle el área de la figura en forma de L (todas las esquinas son rectas; medidas en metros).', fig: F, r: a * d + c * (b - d), u: 'm²', pista: 'Pártala en dos rectángulos: el postulado de adición dice que las áreas se suman.', pasos: ['Rectángulo de abajo: ' + a + ' · ' + d + ' = ' + a * d + '.', 'Rectángulo de arriba: ' + c + ' · (' + b + ' − ' + d + ') = ' + c * (b - d) + '.', 'Total: ' + (a * d + c * (b - d)) + ' m².'] }; }
  ];
  M['rectangulos-triangulos-y-paralelogramos'] = [
    function () { var b = ent(4, 16), h = ent(3, 12); var T = [[60 + ent(-40, 60), -h * 10], [0, 0], [b * 12, 0]], F = triFig(T[0], T[1], T[2]), H = [T[0][0], 0]; F.seg(T[0], H, { dash: '5 4', col: '#c47800' }); if (H[0] < 0 || H[0] > b * 12) F.seg([Math.min(0, H[0]), 0], [Math.max(b * 12, H[0]), 0], { dash: '3 3' }); F.recto(H, T[2], T[0]); F.lado('b = ' + b, T[1], T[2], T[0]); F.lbl('h = ' + h, [H[0] + 22, -h * 5], { dato: true });
      return { errores: [[b * h, 'Eso es base por altura: el área del paralelogramo. El triángulo es la mitad.']], t: 'Un triángulo tiene base ' + b + ' y altura ' + h + '. ¿Cuál es su área?', fig: F, r: b * h / 2, u: '', pista: 'Área del triángulo = base · altura / 2.', pasos: ['A = (1/2)·' + b + '·' + h + '.', 'A = ' + f(b * h / 2) + '.'] }; },
    function () { var b = ent(5, 15), h = ent(3, 10), k = ent(2, 5); var Q = paralelogramo(90 - k * 6, b * 11, h * 11 / Math.sin((90 - k * 6) * Math.PI / 180)), F = new Fig(), c = centro(Q); F.poly(Q); var H = [Q[3][0], 0]; F.seg(Q[3], H, { dash: '5 4', col: '#c47800' }); F.recto(H, Q[1], Q[3]); F.lado('b = ' + b, Q[0], Q[1], c); F.lbl('h = ' + h, [H[0] + 24, Q[3][1] / 2], { dato: true });
      return { t: 'Un paralelogramo tiene base ' + b + ' y altura ' + h + '. ¿Cuál es su área?', fig: F, r: b * h, u: '', pista: 'Área del paralelogramo = base · altura (no base · lado oblicuo).', pasos: ['A = ' + b + ' · ' + h + ' = ' + b * h + '.'] }; },
    function () { var a = ent(4, 10), b = ent(a + 2, 18), h = ent(3, 9); var s = 10, F = new Fig(), A = [0, 0], B = [b * s, 0], D = [ent(5, (b - a) * s - 5), -h * s], C = [D[0] + a * s, -h * s]; F.poly([A, B, C, D]); F.seg(D, [D[0], 0], { dash: '5 4', col: '#c47800' }); F.lado(b + '', A, B, [0, -40]); F.lado(a + '', D, C, [0, 40]); F.lbl('h = ' + h, [D[0] + 24, -h * s / 2], { dato: true });
      return { t: 'Un trapecio tiene bases ' + a + ' y ' + b + ' y altura ' + h + '. ¿Cuál es su área?', fig: F, r: (a + b) * h / 2, u: '', pista: 'Área del trapecio = (B + b)·h/2.', pasos: ['A = (' + b + ' + ' + a + ')·' + h + '/2.', 'A = ' + f((a + b) * h / 2) + '.'] }; }
  ];
  M['razones-entre-areas-de-triangulos'] = [
    function () { var p = ent(1, 6), q = ent(1, 6), Ar = (p + q) * ent(2, 8); var s = 25, F = new Fig(), A = [70, -100], B = [0, 0], D = [p * s, 0], C = [(p + q) * s, 0]; F.poly([A, B, C]); F.seg(A, D, { col: '#006e78' }); F.pt(D); F.vert(v('A'), A, [70, 0]); F.lbl(v('B'), [-12, 10]); F.lbl(v('C'), [C[0] + 12, 10]); F.lbl(v('D'), [D[0], 14]); F.lado(p + '', B, D, A); F.lado(q + '', D, C, A);
      return { t: 'En el ' + TRI + 'ABC, ' + v('D') + ' está en ' + v('BC') + ' con ' + v('BD') + ' = ' + p + ' y ' + v('DC') + ' = ' + q + '. Si el área del ' + TRI + 'ABC es ' + Ar + ', ¿cuál es el área del ' + TRI + 'ABD?', fig: F, r: Ar * p / (p + q), u: '', pista: 'Los triángulos ABD y ABC tienen la misma altura desde A: sus áreas están en la razón de sus bases.', pasos: ['Misma altura ⟹ área(ABD)/área(ABC) = ' + v('BD') + '/' + v('BC') + ' = ' + p + '/' + (p + q) + '.', 'área(ABD) = ' + Ar + '·' + p + '/' + (p + q) + ' = ' + f(Ar * p / (p + q)) + '.'] }; }
  ];
  M['areas-y-medianas'] = [
    function () { var Ar = 2 * ent(6, 40); var T = triAng(55, 50, 170), F = triFig(T[0], T[1], T[2]), Mb = [85, 0]; F.seg(T[0], Mb, { col: '#006e78' }); F.pt(Mb); F.lbl(v('M'), [85, 14]); F.marca(T[1], Mb); F.marca(Mb, T[2]);
      return { t: 'El área del ' + TRI + 'ABC es ' + Ar + ' y ' + v('AM') + ' es una mediana. ¿Cuál es el área del ' + TRI + 'ABM?', fig: F, r: Ar / 2, u: '', pista: 'Una mediana parte al triángulo en dos de bases iguales y la misma altura.', pasos: [v('BM') + ' = ' + v('MC') + ' y la altura desde A es la misma.', 'área(ABM) = ' + Ar + '/2 = ' + Ar / 2 + '.'] }; }
  ];
  var TERNAS = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 16, 20], [20, 21, 29]];
  M['el-teorema-de-pitagoras-por-areas'] = [
    function () { var t = elige(TERNAS), a = t[0], b = t[1]; var s = 90 / t[2], F = new Fig(), C = [0, 0], A = [0, -a * s], B = [b * s, 0];
      F.poly([[0, 0], [-a * s, 0], [-a * s, -a * s], [0, -a * s]], { fill: 'rgba(0,110,120,.18)' }); F.poly([[0, 0], [b * s, 0], [b * s, b * s], [0, b * s]], { fill: 'rgba(196,120,0,.18)' });
      var d = [B[0] - A[0], B[1] - A[1]], n = [d[1], -d[0]]; F.poly([A, B, [B[0] + n[0], B[1] + n[1]], [A[0] + n[0], A[1] + n[1]]], { fill: 'rgba(0,102,51,.16)' });
      F.poly([A, B, C], { fill: '#fff' }); F.lbl(a * a + '', [-a * s / 2, -a * s / 2], { dato: true }); F.lbl(b * b + '', [b * s / 2, b * s / 2], { dato: true }); F.lbl('?', [(A[0] + B[0] + n[0]) / 2, (A[1] + B[1] + n[1]) / 2], { inc: true });
      return { t: 'Sobre los catetos de un triángulo rectángulo se construyen cuadrados de áreas ' + a * a + ' y ' + b * b + '. ¿Cuál es el área del cuadrado construido sobre la hipotenusa?', fig: F, r: t[2] * t[2], u: '', pista: 'El cuadrado de la hipotenusa tiene el área de los otros dos juntos.', pasos: ['Por Pitágoras (con áreas): ' + a * a + ' + ' + b * b + '.', '= ' + t[2] * t[2] + '. (La hipotenusa mide ' + t[2] + '.)'] }; }
  ];
  M['areas-por-triangulacion'] = [
    function () { var d = ent(6, 14), h1 = ent(2, 8), h2 = ent(2, 8); var s = 14, F = new Fig(), A = [0, 0], C = [d * s, 0], B = [ent(2, d - 2) * s, -h1 * s], D = [ent(2, d - 2) * s, h2 * s]; F.poly([A, B, C, D]); F.seg(A, C, { col: '#006e78' }); F.seg(B, [B[0], 0], { dash: '4 3', col: '#c47800' }); F.seg(D, [D[0], 0], { dash: '4 3', col: '#c47800' }); F.lado(v('AC') + ' = ' + d, A, C, [0, -200]); F.lbl(h1 + '', [B[0] + 12, -h1 * s / 2], { dato: true }); F.lbl(h2 + '', [D[0] + 12, h2 * s / 2], { dato: true }); F.vert(v('A'), A, [d * s / 2, 0]); F.vert(v('C'), C, [d * s / 2, 0]); F.lbl(v('B'), [B[0], B[1] - 14]); F.lbl(v('D'), [D[0], D[1] + 14]);
      return { t: 'La diagonal ' + v('AC') + ' = ' + d + ' parte al cuadrilátero ' + v('ABCD') + ' en dos triángulos, de alturas ' + h1 + ' y ' + h2 + ' sobre ella. ¿Cuál es el área del cuadrilátero?', fig: F, r: d * (h1 + h2) / 2, u: '', pista: 'Sume las áreas de los dos triángulos que tienen a AC como base.', pasos: ['área(ABC) = ' + d + '·' + h1 + '/2 = ' + f(d * h1 / 2) + '.', 'área(ACD) = ' + d + '·' + h2 + '/2 = ' + f(d * h2 / 2) + '.', 'Total = ' + f(d * (h1 + h2) / 2) + '.'] }; }
  ];

  /* ================= Capítulo 6 ================= */
  M['razones-y-proporciones'] = [
    function () { var a = ent(2, 9), b = ent(2, 9), k = ent(2, 6), c = a * k; return { t: 'Halle ' + v('x') + ' en la proporción ' + a + '/' + b + ' = ' + c + '/' + v('x') + '.', fig: null, r: b * k, u: '', pista: 'En una proporción, el producto de los extremos es igual al de los medios.', pasos: [a + '·' + v('x') + ' = ' + b + '·' + c + ' = ' + b * c + '.', v('x') + ' = ' + b * c + '/' + a + ' = ' + b * k + '.'] }; }
  ];
  M['el-teorema-de-tales'] = [
    function () { var a = ent(2, 8), b = ent(2, 8), k = ent(2, 4), c = a * k; var F = new Fig(), O = [0, 0], s = 16, u1 = [1, -0.25], u2 = [1, 0.45];
      function pt1(t) { return [O[0] + u1[0] * t * s, O[1] + u1[1] * t * s]; } function pt2(t) { return [O[0] + u2[0] * t * s * .9, O[1] + u2[1] * t * s * .9]; }
      var A1 = pt1(a), B1 = pt1(a + b), A2 = pt2(c), B2 = pt2(c + b * k); F.seg(O, pt1(a + b + 2)); F.seg(O, pt2(c + b * k + 2)); F.recta(A1, A2, { col: '#006e78', ext: 20 }); F.recta(B1, B2, { col: '#006e78', ext: 20 }); F.lado(a + '', O, A1, A2); F.lado(b + '', A1, B1, B2); F.lado(c + '', O, A2, A1); F.lado(v('x'), A2, B2, B1, { inc: true });
      return { t: 'Dos rectas paralelas cortan a dos transversales que salen de un mismo punto. En una quedan segmentos de ' + a + ' y ' + b + '; en la otra, ' + c + ' y ' + v('x') + '. Halle ' + v('x') + '.', fig: F, r: b * k, u: '', pista: 'Tales: las paralelas determinan segmentos proporcionales.', pasos: [a + '/' + b + ' = ' + c + '/' + v('x') + '.', v('x') + ' = ' + b + '·' + c + '/' + a + ' = ' + b * k + '.'] }; }
  ];
  M['semejanza-de-triangulos'] = [
    function () { var k = elige([2, 3, 1.5, 2.5]), a = ent(3, 9), b = ent(3, 9); var T = triAng(55, 50, 110), F = triFig(T[0], T[1], T[2]), T2 = T.map(function (q) { return [q[0] * k * .6 + 160, q[1] * k * .6]; }), c = centro(T2); F.poly(T2); F.vert(v('D'), T2[0], c); F.vert(v('E'), T2[1], c); F.vert(v('F'), T2[2], c); F.lado(a + '', T[1], T[2], T[0]); F.lado(b + '', T[0], T[1], T[2]); F.lado(f(a * k), T2[1], T2[2], T2[0]); F.lado(v('x'), T2[0], T2[1], T2[2], { inc: true });
      return { t: TRI + 'ABC ∼ ' + TRI + 'DEF, con ' + v('BC') + ' = ' + a + ', ' + v('AB') + ' = ' + b + ' y ' + v('EF') + ' = ' + f(a * k) + '. ¿Cuánto mide ' + v('DE') + '?', fig: F, r: b * k, u: '', pista: 'En triángulos semejantes los lados correspondientes son proporcionales.', pasos: ['Razón de semejanza: ' + v('EF') + '/' + v('BC') + ' = ' + f(a * k) + '/' + a + ' = ' + f(k) + '.', v('DE') + ' = ' + f(k) + '·' + v('AB') + ' = ' + f(b * k) + '.'] }; },
    function () { var k = ent(2, 4), A1 = ent(3, 15); return { errores: [[A1 * k, 'Las longitudes se multiplican por ' + k + ', pero las áreas por ' + k + '²: piense en un cuadrado que duplica su lado.']], t: 'Dos triángulos semejantes tienen razón de semejanza ' + k + '. Si el área del pequeño es ' + A1 + ' cm², ¿cuál es el área del grande?', fig: null, r: A1 * k * k, u: 'cm²', pista: 'Las áreas de figuras semejantes están en la razón del cuadrado de la razón de semejanza.', pasos: ['Razón de áreas = ' + k + '² = ' + k * k + '.', 'Área grande = ' + A1 + '·' + k * k + ' = ' + A1 * k * k + ' cm².'] }; }
  ];
  M['el-teorema-de-la-bisectriz'] = [
    function () { var c = ent(4, 12), b = ent(4, 12); while (b === c) b = ent(4, 12); var a = ent(Math.abs(b - c) + 1, b + c - 1); var T = triAng(60, 50, 180), F = triFig(T[0], T[1], T[2]), D = [180 * c / (b + c), 0]; F.seg(T[0], D, { col: '#006e78' }); F.pt(D); F.lbl(v('D'), [D[0], 14]); F.lado(c + '', T[0], T[1], T[2]); F.lado(b + '', T[0], T[2], T[1]); F.ang(T[0], T[1], D, '', { r: 22 }); F.ang(T[0], D, T[2], '', { r: 26 });
      return { t: 'En el ' + TRI + 'ABC, ' + v('AB') + ' = ' + c + ', ' + v('AC') + ' = ' + b + ' y ' + v('BC') + ' = ' + a + '. La bisectriz de ' + ANG + 'A corta a ' + v('BC') + ' en ' + v('D') + '. ¿Cuánto mide ' + v('BD') + '?', fig: F, r: a * c / (b + c), u: '', pista: 'La bisectriz divide al lado opuesto en la razón de los lados adyacentes: BD/DC = AB/AC.', pasos: [v('BD') + '/' + v('DC') + ' = ' + c + '/' + b + ', y ' + v('BD') + ' + ' + v('DC') + ' = ' + a + '.', v('BD') + ' = ' + a + '·' + c + '/(' + c + ' + ' + b + ') = ' + f(a * c / (b + c)) + '.'] }; }
  ];
  M['los-teoremas-de-menelao-y-de-ceva'] = [
    function () { var p = ent(1, 5), q = ent(1, 5), r = ent(1, 5), s = ent(1, 5), u = p * r, w = q * s; var T = triAng(60, 55, 180), F = triFig(T[0], T[1], T[2]);
      var Fp = [T[0][0] + (T[1][0] - T[0][0]) * p / (p + q), T[0][1] + (T[1][1] - T[0][1]) * p / (p + q)], Dp = [180 * r / (r + s), 0], E = [T[2][0] + (T[0][0] - T[2][0]) * u / (u + w), T[2][1] + (T[0][1] - T[2][1]) * u / (u + w)];
      // ojo: con estos números la condición de Ceva se cumple con CE/EA = (q·s)/(p·r)
      E = [T[2][0] + (T[0][0] - T[2][0]) * (q * s) / (q * s + p * r), T[2][1] + (T[0][1] - T[2][1]) * (q * s) / (q * s + p * r)];
      F.seg(T[2], Fp, { col: '#006e78' }); F.seg(T[0], Dp, { col: '#006e78' }); F.seg(T[1], E, { col: '#006e78' }); [Fp, Dp, E].forEach(function (q2) { F.pt(q2); }); F.lbl(v('F'), [Fp[0] - 14, Fp[1]]); F.lbl(v('D'), [Dp[0], 14]); F.lbl(v('E'), [E[0] + 14, E[1]]);
      return { t: 'Las cevianas ' + v('AD') + ', ' + v('BE') + ' y ' + v('CF') + ' del ' + TRI + 'ABC concurren. Si ' + v('AF') + '/' + v('FB') + ' = ' + fr(p, q) + ' y ' + v('BD') + '/' + v('DC') + ' = ' + fr(r, s) + ', ¿cuánto vale ' + v('CE') + '/' + v('EA') + '? (Escriba el número decimal.)', fig: F, r: q * s / (p * r), u: '', tol: 0.01, pista: 'Ceva: (AF/FB)·(BD/DC)·(CE/EA) = 1.', pasos: ['(' + fr(p, q) + ')·(' + fr(r, s) + ')·(' + v('CE') + '/' + v('EA') + ') = 1.', v('CE') + '/' + v('EA') + ' = ' + fr(q * s, p * r) + ' ≈ ' + f(q * s / (p * r), 3) + '.'] }; }
  ];
  M['el-teorema-de-pitagoras'] = [
    function () { var t = elige(TERNAS), k = ent(1, 3), a = t[0] * k, b = t[1] * k, c = t[2] * k, hip = Math.random() < .5; var s = 130 / c, F = new Fig(), C = [0, 0], A = [0, -a * s], B = [b * s, 0]; F.poly([A, B, C]); F.recto(C, B, A); F.vert(v('A'), A, [b * s / 3, -a * s / 3]); F.vert(v('B'), B, [b * s / 3, -a * s / 3]); F.vert(v('C'), C, [b * s / 3, -a * s / 3]);
      if (hip) { F.lado(a + '', C, A, B); F.lado(b + '', C, B, A); F.lado(v('x'), A, B, C, { inc: true }); } else { F.lado(a + '', C, A, B); F.lado(v('x'), C, B, A, { inc: true }); F.lado(c + '', A, B, C); }
      return { t: hip ? 'Los catetos de un triángulo rectángulo miden ' + a + ' y ' + b + '. ¿Cuánto mide la hipotenusa?' : 'La hipotenusa de un triángulo rectángulo mide ' + c + ' y un cateto ' + a + '. ¿Cuánto mide el otro cateto?', fig: F, r: hip ? c : b, u: '', pista: 'a² + b² = c², con c la hipotenusa.', pasos: hip ? [v('x') + '² = ' + a + '² + ' + b + '² = ' + (a * a + b * b) + '.', v('x') + ' = ' + c + '.'] : [v('x') + '² = ' + c + '² − ' + a + '² = ' + (c * c - a * a) + '.', v('x') + ' = ' + b + '.'] }; }
  ];
  M['heron-el-paralelogramo-y-las-desigualdades-cuadraticas'] = [
    function () { var tr = elige([[13, 14, 15, 84], [5, 5, 6, 12], [5, 5, 8, 12], [10, 13, 13, 60], [7, 15, 20, 42], [9, 10, 17, 36], [6, 25, 29, 60]]); var a = tr[0], b = tr[1], c = tr[2], sp = (a + b + c) / 2;
      return { t: 'Los lados de un triángulo miden ' + a + ', ' + b + ' y ' + c + '. Use la fórmula de Herón para hallar su área.', fig: null, r: tr[3], u: '', pista: 's = semiperímetro; área = √(s(s−a)(s−b)(s−c)).', pasos: ['s = (' + a + ' + ' + b + ' + ' + c + ')/2 = ' + sp + '.', 'Área = √(' + sp + '·' + (sp - a) + '·' + (sp - b) + '·' + (sp - c) + ') = √' + sp * (sp - a) * (sp - b) * (sp - c) + '.', '= ' + tr[3] + '.'] }; }
  ];

  /* ================= Capítulo 7 ================= */
  M['definicion-y-elementos'] = [
    function () { var r = ent(3, 20); var F = new Fig(), O = [0, 0]; F.circ(O, 70); F.seg([-70, 0], [70, 0], { col: '#006e78' }); F.pt(O); F.lbl(v('O'), [0, -14]); F.seg(O, [49.5, -49.5], { col: '#c47800' }); F.lbl(v('r') + ' = ' + r, [36, -22], { dato: true });
      return { t: 'Una circunferencia tiene radio ' + r + '. ¿Cuánto mide la cuerda más larga que se puede trazar en ella?', fig: F, r: 2 * r, u: '', pista: 'La cuerda más larga es un diámetro.', pasos: ['La cuerda más larga es el diámetro.', 'Diámetro = 2·' + r + ' = ' + 2 * r + '.'] }; }
  ];
  M['la-circunferencia-y-las-rectas'] = [
    function () { var t = elige(TERNAS), k = ent(1, 2), r = t[0] * k, tg = t[1] * k, d = t[2] * k; var s = 150 / d, F = new Fig(), O = [0, 0], P = [d * s, 0], ang = Math.acos(r / d), T = [r * s * Math.cos(ang), -r * s * Math.sin(ang)]; F.circ(O, r * s); F.seg(O, P, { dash: '5 4' }); F.seg(O, T, { col: '#006e78' }); F.recta(P, T, { ext: 30 }); F.recto(T, O, P); F.pt(O); F.pt(P); F.pt(T); F.lbl(v('O'), [-12, 10]); F.lbl(v('P'), [P[0] + 12, 10]); F.lbl(v('T'), [T[0], T[1] - 14]); F.lado(r + '', O, T, P); F.lado(d + '', O, P, T);
      return { t: 'Desde un punto ' + v('P') + ' a distancia ' + d + ' del centro se traza una tangente a una circunferencia de radio ' + r + '. ¿Cuánto mide el segmento tangente ' + v('PT') + '?', fig: F, r: tg, u: '', pista: 'El radio al punto de tangencia es perpendicular a la tangente: hay un triángulo rectángulo.', pasos: [ANG + 'OTP es recto.', v('PT') + '² = ' + d + '² − ' + r + '² = ' + (d * d - r * r) + '.', v('PT') + ' = ' + tg + '.'] }; }
  ];
  M['circunferencias-y-triangulos'] = [
    function () { var t = elige(TERNAS), k = ent(1, 2), c = t[2] * k; var s = 140 / c, F = new Fig(), A = [-c * s / 2, 0], B = [c * s / 2, 0], th = ent(30, 150) * Math.PI / 180, C = [c * s / 2 * Math.cos(th), -c * s / 2 * Math.sin(th)]; F.circ([0, 0], c * s / 2, { fill: 'rgba(0,110,120,.05)' }); F.poly([A, B, C]); F.recto(C, A, B); F.pt([0, 0]); F.lado(c + '', A, B, C);
      return { t: 'Un triángulo rectángulo tiene hipotenusa ' + c + '. ¿Cuál es el radio de su circunferencia circunscrita?', fig: F, r: c / 2, u: '', pista: 'El ángulo recto está inscrito en una semicircunferencia: la hipotenusa es un diámetro.', pasos: ['La hipotenusa es diámetro de la circunferencia circunscrita.', 'Radio = ' + c + '/2 = ' + f(c / 2) + '.'] }; }
  ];
  M['arcos-y-cuerdas'] = [
    function () { var t = elige(TERNAS), k = ent(1, 2), r = t[2] * k, d = t[0] * k, m = t[1] * k; var s = 80 / r, F = new Fig(), O = [0, 0]; F.circ(O, r * s); var A = [-m * s, -d * s], B = [m * s, -d * s], H = [0, -d * s]; F.seg(A, B, { col: '#006e78', w: 2.5 }); F.seg(O, H, { dash: '5 4' }); F.seg(O, B, { col: '#c47800' }); F.recto(H, B, O); F.pt(O); F.lbl(v('O'), [0, 14]); F.lado(r + '', O, B, H); F.lbl(d + '', [-12, -d * s / 2], { dato: true });
      return { t: 'En una circunferencia de radio ' + r + ' se traza una cuerda a distancia ' + d + ' del centro. ¿Cuánto mide la cuerda?', fig: F, r: 2 * m, u: '', pista: 'La perpendicular desde el centro biseca la cuerda.', pasos: ['Media cuerda: √(' + r + '² − ' + d + '²) = √' + (r * r - d * d) + ' = ' + m + '.', 'Cuerda = 2·' + m + ' = ' + 2 * m + '.'] }; }
  ];
  M['angulos-en-la-circunferencia'] = [
    function () { var c = 2 * ent(20, 80); var F = new Fig(), O = [0, 0], R = 75, a0 = -Math.PI / 2 - c / 2 * Math.PI / 180, a1 = -Math.PI / 2 + c / 2 * Math.PI / 180, A = [R * Math.cos(a0), R * Math.sin(a0)], B = [R * Math.cos(a1), R * Math.sin(a1)], P = [R * Math.cos(Math.PI / 2 + .5), R * Math.sin(Math.PI / 2 + .5)];
      F.circ(O, R); F.seg(O, A, { col: '#006e78' }); F.seg(O, B, { col: '#006e78' }); F.seg(P, A); F.seg(P, B); F.ang(O, A, B, c + '°', { r: 18 }); F.ang(P, A, B, v('x'), { inc: true, r: 26 }); [A, B, P].forEach(function (q) { F.pt(q); }); F.pt(O); F.lbl(v('A'), [A[0] - 12, A[1] - 8]); F.lbl(v('B'), [B[0] + 12, B[1] - 8]); F.lbl(v('P'), [P[0] - 8, P[1] + 14]);
      return { errores: [[c, 'Ese es el central. El inscrito, con el vértice en la circunferencia, mide la mitad.'], [2 * c, 'Al revés: el inscrito es la mitad del central, no el doble.']], t: 'El ángulo central ' + ANG + 'AOB mide ' + c + '°. ¿Cuánto mide el ángulo inscrito ' + ANG + 'APB que abarca el mismo arco?', fig: F, r: c / 2, u: '°', pista: 'Un ángulo inscrito mide la mitad del central que abarca el mismo arco.', pasos: ['m(' + ANG + 'APB) = m(' + ANG + 'AOB)/2.', '= ' + c / 2 + '°.'] }; }
  ];
  M['cuadrilateros-ciclicos'] = [
    function () { var x = ent(50, 130); var F = new Fig(), R = 75, ang = [200, 290, 350, 110].map(function (g) { return g * Math.PI / 180; }), P = ang.map(function (t) { return [R * Math.cos(t), R * Math.sin(t)]; }); F.circ([0, 0], R, { fill: 'rgba(0,110,120,.04)' }); F.poly(P); ['A', 'B', 'C', 'D'].forEach(function (n, i) { F.vert(v(n), P[i], [0, 0]); }); F.ang(P[0], P[1], P[3], x + '°', { r: 22 }); F.ang(P[2], P[3], P[1], v('y'), { inc: true, r: 22 });
      return { t: v('ABCD') + ' está inscrito en una circunferencia y m(' + ANG + 'A) = ' + x + '°. ¿Cuánto mide ' + ANG + 'C?', fig: F, r: 180 - x, u: '°', pista: 'En un cuadrilátero cíclico los ángulos opuestos son suplementarios.', pasos: [ANG + 'A y ' + ANG + 'C son opuestos: suman 180°.', 'm(' + ANG + 'C) = ' + (180 - x) + '°.'] }; }
  ];
  M['posiciones-relativas-de-dos-circunferencias'] = [
    function () { var r1 = ent(2, 9), r2 = ent(2, 9), caso = elige([0, 1, 2, 3, 4]), d; if (caso === 0) d = r1 + r2 + ent(1, 5); else if (caso === 1) d = r1 + r2; else if (caso === 2) d = ent(Math.abs(r1 - r2) + 1, r1 + r2 - 1); else if (caso === 3) d = Math.abs(r1 - r2); else d = 0; if (r1 === r2 && (caso === 3 || caso === 4)) { r2 = r1 + 2; d = caso === 3 ? 2 : 0; }
      var pts = (d > r1 + r2 || d < Math.abs(r1 - r2)) ? 0 : (d === r1 + r2 || d === Math.abs(r1 - r2)) ? 1 : 2; if (d === 0 && r1 === r2) pts = 0;
      var s = 9, F = new Fig(); F.circ([0, 0], r1 * s); F.circ([d * s, 0], r2 * s, { fill: 'rgba(196,120,0,.07)' }); F.pt([0, 0]); F.pt([d * s, 0]);
      return { t: 'Dos circunferencias tienen radios ' + r1 + ' y ' + r2 + ', y la distancia entre sus centros es ' + d + '. ¿Cuántos puntos tienen en común?', fig: F, r: pts, u: 'puntos', pista: 'Compare d con r₁ + r₂ y con |r₁ − r₂|.', pasos: ['r₁ + r₂ = ' + (r1 + r2) + ', |r₁ − r₂| = ' + Math.abs(r1 - r2) + ', d = ' + d + '.', pts === 2 ? 'Como |r₁ − r₂| < d < r₁ + r₂, se cortan en dos puntos.' : pts === 1 ? 'd es igual a ' + (d === r1 + r2 ? 'r₁ + r₂: tangentes exteriores' : '|r₁ − r₂|: tangentes interiores') + ', un punto.' : 'd está fuera del intervalo: no se tocan, 0 puntos.'] }; }
  ];
  M['longitud-de-la-circunferencia-y-area-del-circulo'] = [
    function () { var r = ent(2, 15); var F = new Fig(); F.circ([0, 0], 60); F.seg([0, 0], [60, 0], { col: '#c47800' }); F.pt([0, 0]); F.lbl(v('r') + ' = ' + r, [30, -12], { dato: true });
      return { t: 'Halle el área de un círculo de radio ' + r + ' (use π ≈ 3,1416; dos decimales).', fig: F, r: Math.PI * r * r, u: '', tol: 0.05, pista: 'A = π r².', pasos: ['A = π·' + r + '² = ' + r * r + 'π.', '≈ ' + f(Math.PI * r * r) + '.'] }; },
    function () { var r = ent(3, 12), g = elige([30, 45, 60, 72, 90, 120, 135, 150]); var F = new Fig(), t = g * Math.PI / 180; F.circ([0, 0], 70, { fill: 'none' }); F.el.push('<path d="M0 0 L70 0 A70 70 0 ' + (g > 180 ? 1 : 0) + ' 0 ' + (70 * Math.cos(t)).toFixed(1) + ' ' + (-70 * Math.sin(t)).toFixed(1) + ' Z" fill="rgba(0,102,51,.18)" stroke="#006633" stroke-width="2"/>'); F.ang([0, 0], [70, 0], [70 * Math.cos(t), -70 * Math.sin(t)], g + '°', { r: 20 });
      return { t: 'Un sector circular de radio ' + r + ' tiene ángulo central de ' + g + '°. ¿Cuál es la longitud de su arco? (dos decimales)', fig: F, r: 2 * Math.PI * r * g / 360, u: '', tol: 0.05, pista: 'El arco es la fracción g/360 de la circunferencia 2πr.', pasos: ['Fracción de vuelta: ' + g + '/360.', 'Arco = 2π·' + r + '·' + g + '/360 ≈ ' + f(2 * Math.PI * r * g / 360) + '.'] }; }
  ];

  /* ---------- la tarjeta ---------- */
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function Tarjeta(cont, modelos, clave) {
    var racha = 0, k = 0, actual = null, intentos = 0, mejor = 0;
    try { mejor = +localStorage.getItem('ej-' + clave) || 0; } catch (e) {}
    cont.innerHTML = '';
    var cab = h('div', 'ej-cab', '<span>✏️ Ejemplitos</span><small>Números nuevos cada vez · tres seguidos bien y queda dominado</small><b class="ej-racha"></b>');
    var cuerpo = h('div', 'ej-cuerpo');
    var enun = h('div', 'ej-enun'), fig = h('div', 'ej-fig'), resp = h('div', 'ej-resp');
    resp.innerHTML = '<input type="text" inputmode="decimal" placeholder="Su respuesta"><em></em><button type="button" class="ej-btn">Comprobar</button><button type="button" class="ej-sec ej-pista">Pista</button><button type="button" class="ej-sec ej-sol">Ver la solución</button><button type="button" class="ej-sec ej-otro">Otro ↻</button>';
    var fb = h('div', 'ej-fb'), pasos = h('ol', 'ej-pasos'), opc = h('div', 'ej-opc');
    var izq = h('div', 'ej-izq'); izq.appendChild(enun); izq.appendChild(opc); izq.appendChild(resp); izq.appendChild(fb); izq.appendChild(pasos);
    cuerpo.appendChild(izq); cuerpo.appendChild(fig);
    cont.appendChild(cab); cont.appendChild(cuerpo);
    var inp = resp.querySelector('input'), uni = resp.querySelector('em');
    function poner() {
      var m = modelos[k % modelos.length]; k++;
      actual = m(); intentos = 0;
      enun.innerHTML = actual.t;
      fig.innerHTML = actual.fig ? actual.fig.svg() : '';
      fig.hidden = !actual.fig;
      uni.textContent = actual.u || '';
      inp.value = ''; inp.className = ''; fb.innerHTML = ''; fb.className = 'ej-fb'; pasos.innerHTML = '';
      opc.innerHTML = '';
      var conOp = !!actual.op;
      inp.hidden = conOp; uni.hidden = conOp; resp.querySelector('.ej-btn').hidden = conOp;
      if (conOp) actual.op.forEach(function (t, i) {
        var b = h('button', 'ej-op', t); b.type = 'button';
        b.addEventListener('click', function () {
          if (opc.dataset.fin) return;
          intentos++;
          if (i === actual.r) { b.classList.add('ok'); opc.dataset.fin = '1'; acierto(); }
          else { b.classList.add('mal'); fallo(actual.opx && actual.opx[i]); }
        });
        opc.appendChild(b);
      });
      delete opc.dataset.fin;
      marcador();
    }
    function marcador() { cab.querySelector('.ej-racha').textContent = (racha >= 3 || mejor >= 3 ? '★ dominado · ' : '') + 'racha ' + racha; cont.classList.toggle('dominado', racha >= 3 || mejor >= 3); }
    function comprobar() {
      var x = parseFloat(String(inp.value).replace(/\s/g, '').replace(',', '.'));
      if (!isFinite(x)) { fb.textContent = 'Escriba un número.'; fb.className = 'ej-fb mal'; return; }
      var tol = actual.tol != null ? actual.tol : Math.max(0.011, Math.abs(actual.r) * 0.001);
      intentos++;
      if (Math.abs(x - actual.r) <= tol) { inp.className = 'ok'; acierto(); return; }
      inp.className = 'mal';
      var tipico = (actual.errores || []).filter(function (e) { return Math.abs(x - e[0]) <= tol; })[0];
      fallo(tipico && tipico[1]);
    }
    function acierto() {
      racha = intentos === 1 ? racha + 1 : racha; if (racha > mejor) { mejor = racha; try { localStorage.setItem('ej-' + clave, mejor); } catch (e) {} }
      fb.innerHTML = intentos === 1 ? '¡Correcto! ' + (racha >= 3 ? '¡Tres seguidos: dominado!' : 'Pida otro para seguir la racha.') : 'Correcto. (La racha cuenta solo los aciertos al primer intento.)'; fb.className = 'ej-fb ok';
      marcador();
    }
    function fallo(msg) {
      racha = 0;
      fb.innerHTML = msg ? '🔎 ' + msg : (intentos === 1 ? 'No es eso. Pida una pista o inténtelo otra vez.' : 'Todavía no. Puede ver la solución paso a paso.');
      fb.className = 'ej-fb mal';
      marcador();
    }
    resp.querySelector('.ej-btn').addEventListener('click', comprobar);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') comprobar(); });
    resp.querySelector('.ej-pista').addEventListener('click', function () { fb.innerHTML = '💡 ' + actual.pista; fb.className = 'ej-fb pista'; });
    resp.querySelector('.ej-sol').addEventListener('click', function () {
      var n = pasos.children.length;
      if (n < actual.pasos.length) { var li = h('li', null, actual.pasos[n]); pasos.appendChild(li); racha = 0; marcador(); }
      this.textContent = pasos.children.length < actual.pasos.length ? 'Siguiente paso' : 'Ver la solución';
    });
    resp.querySelector('.ej-otro').addEventListener('click', function () { poner(); resp.querySelector('.ej-sol').textContent = 'Ver la solución'; });
    poner();
  }
  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll('.ejemplitos[data-sec]'), function (el) {
      var clave = el.getAttribute('data-sec'), ms = M[clave];
      if (!ms || el.dataset.listo) return;
      el.dataset.listo = '1';
      Tarjeta(el, ms, clave);
    });
  }
  window.EJEMPLITOS = M;
  window.EJ = { Fig: Fig, ent: ent, elige: elige, f: f, fr: fr, v: v, ANG: ANG, TRI: TRI, triAng: triAng, centro: centro, triFig: triFig, regular: regular, paralelogramo: paralelogramo, TERNAS: TERNAS, mcd: mcd };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
