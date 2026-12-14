/* Geometría Básica — construcciones con regla y compás, paso a paso.
   Cada caja.construccion[data-rc] recibe una pantallita SVG: en cada paso aparece el compás
   (se abre con la medida, se clava en el centro y traza el arco) o la regla (se apoya en los
   dos puntos y el lápiz traza). Los puntos azules (los datos) se pueden arrastrar. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var W = 640, H = 400;
  var C = { dato: '#1d2420', aux: '#4f8f95', res: '#006633', rojo: '#b22222', azul: '#1955a0' };
  var lento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- geometría ---------- */
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k]; }
  function len(a) { return Math.hypot(a[0], a[1]); }
  function dist(a, b) { return len(sub(a, b)); }
  function unit(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function ang(c, p) { return Math.atan2(p[1] - c[1], p[0] - c[0]); }
  function polar(c, r, t) { return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; }
  function perp(a) { return [-a[1], a[0]]; }
  function cross(a, b) { return a[0] * b[1] - a[1] * b[0]; }
  /* circunferencia ∩ circunferencia: [p, q] (p a la izquierda de c1→c2) o null */
  function cc(c1, r1, c2, r2) {
    var d = dist(c1, c2);
    if (d < 1e-9 || d > r1 + r2 || d < Math.abs(r1 - r2)) return null;
    var a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    var u = unit(sub(c2, c1)), m = add(c1, mul(u, a)), n = perp(u);
    return [add(m, mul(n, -h)), add(m, mul(n, h))];
  }
  /* recta pq ∩ circunferencia: puntos ordenados por el parámetro t (p + t(q-p)) */
  function lc(p, q, c, r) {
    var d = sub(q, p), f = sub(p, c);
    var A = d[0] * d[0] + d[1] * d[1], B = 2 * (f[0] * d[0] + f[1] * d[1]), Cc = f[0] * f[0] + f[1] * f[1] - r * r;
    var D = B * B - 4 * A * Cc;
    if (D < 0) return null;
    var s = Math.sqrt(D), t1 = (-B - s) / (2 * A), t2 = (-B + s) / (2 * A);
    return [{ t: t1, p: add(p, mul(d, t1)) }, { t: t2, p: add(p, mul(d, t2)) }];
  }
  function ll(p1, p2, p3, p4) {
    var r = sub(p2, p1), s = sub(p4, p3), den = cross(r, s);
    if (Math.abs(den) < 1e-9) return null;
    var t = cross(sub(p3, p1), s) / den;
    return add(p1, mul(r, t));
  }
  function pie(p, a, b) { var d = sub(b, a), t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return add(a, mul(d, t)); }
  function lado(p, a, b) { return cross(sub(b, a), sub(p, a)); }
  /* arco de centro c y radio r que cubre las direcciones hacia los puntos dados, con margen */
  function arcoQueCubre(c, pts, margen) {
    margen = margen == null ? 0.32 : margen;
    var as = pts.map(function (p) { return ang(c, p); });
    if (as.length === 1) return [as[0] - margen, as[0] + margen];
    // el menor arco que contiene todas las direcciones
    as.sort(function (x, y) { return x - y; });
    var mejor = null;
    for (var i = 0; i < as.length; i++) {
      var ini = as[i], fin = as[(i + as.length - 1) % as.length];
      if (fin < ini) fin += 2 * Math.PI;
      if (!mejor || fin - ini < mejor[1] - mejor[0]) mejor = [ini, fin];
    }
    return [mejor[0] - margen, mejor[1] + margen];
  }

  /* ---------- acciones (lo que se dibuja en cada paso) ---------- */
  function medir(a, b, txt) { return { t: 'medir', a: a, b: b, txt: txt }; }
  function arco(c, r, a0, a1, cls) { return { t: 'arco', c: c, r: r, a0: a0, a1: a1, cls: cls || 'aux' }; }
  function arcoEn(c, r, pts, margen, cls) { var a = arcoQueCubre(c, pts, margen); return arco(c, r, a[0], a[1], cls); }
  function circ(c, r, cls) { return arco(c, r, 0, 2 * Math.PI, cls); }
  function recta(p, q, cls) { return { t: 'recta', p: p, q: q, modo: 'recta', cls: cls || 'aux' }; }
  function rayo(p, q, cls) { return { t: 'recta', p: p, q: q, modo: 'rayo', cls: cls || 'aux' }; }
  function seg(p, q, cls) { return { t: 'recta', p: p, q: q, modo: 'seg', cls: cls || 'aux' }; }
  function pto(p, n, cls, dir) { return { t: 'punto', p: p, n: n, cls: cls || 'aux', dir: dir }; }
  function pol(pts, cls) { return { t: 'pol', pts: pts, cls: cls || 'res' }; }
  function mang(v, a, b, cls, n) { return { t: 'ang', v: v, a: a, b: b, cls: cls || 'res', n: n || 1 }; }
  function recto(v, a, b) { return { t: 'recto', v: v, a: a, b: b }; }
  function aviso(txt) { return { t: 'aviso', txt: txt }; }

  /* ---------- las construcciones ---------- */
  var RC = {};

  RC['transportar-un-segmento'] = {
    libres: { A: [80, 90], B: [250, 60], O: [130, 280], X: [560, 300] },
    nota: 'Arrastre A, B, O o X.',
    f: function (L) {
      var d = dist(L.A, L.B), u = unit(sub(L.X, L.O)), P = add(L.O, mul(u, d));
      return {
        dados: [seg(L.A, L.B, 'dato'), rayo(L.O, L.X, 'dato'), pto(L.A, 'A', 'dato'), pto(L.B, 'B', 'dato'), pto(L.O, 'O', 'dato', 225), pto(L.X, 'X', 'dato')],
        pasos: [
          [medir(L.A, L.B, 'abertura AB'), arcoEn(L.O, d, [P], 0.55)],
          [pto(P, 'P', 'res', -70), seg(L.O, P, 'res')]
        ]
      };
    }
  };

  RC['triangulo-dados-sus-tres-lados'] = {
    libres: { a1: [40, 40], a2: [250, 40], b1: [40, 80], b2: [200, 80], c1: [40, 120], c2: [170, 120], B: [250, 330] },
    nota: 'Arrastre los extremos de a, b y c para cambiar las longitudes, o B para mover el triángulo.',
    f: function (L) {
      var a = dist(L.a1, L.a2), b = dist(L.b1, L.b2), c = dist(L.c1, L.c2);
      var B = L.B, Cp = [B[0] + a, B[1]];
      var I = cc(B, c, Cp, b), A = I ? I[0] : null;
      var dados = [seg(L.a1, L.a2, 'dato'), seg(L.b1, L.b2, 'dato'), seg(L.c1, L.c2, 'dato'),
        { t: 'texto', p: add(lerp(L.a1, L.a2, 0.5), [0, -9]), txt: 'a' }, { t: 'texto', p: add(lerp(L.b1, L.b2, 0.5), [0, -9]), txt: 'b' },
        { t: 'texto', p: add(lerp(L.c1, L.c2, 0.5), [0, -9]), txt: 'c' }, pto(B, 'B', 'dato', 200)];
      var p3 = A ? [pto(A, 'A', 'res', 90), pol([A, B, Cp])] : [aviso('Las circunferencias no se cortan: con estas longitudes no hay triángulo (desigualdad triangular).')];
      return {
        dados: dados,
        pasos: [
          [rayo(B, [B[0] + 10, B[1]], 'aux'), medir(L.a1, L.a2, 'abertura a'), arcoEn(B, a, [Cp], 0.25), pto(Cp, 'C', 'aux', -20), seg(B, Cp, 'res')],
          [medir(L.c1, L.c2, 'abertura c'), A ? arcoEn(B, c, [A], 0.5) : circ(B, c),
            medir(L.b1, L.b2, 'abertura b'), A ? arcoEn(Cp, b, [A], 0.5) : circ(Cp, b)],
          p3
        ]
      };
    }
  };

  RC['transportar-un-angulo'] = {
    libres: { O: [70, 230], A: [250, 240], B: [170, 70], O2: [330, 340], X: [600, 350] },
    nota: 'Arrastre los puntos azules: cambie el ángulo dado o el rayo O′X.',
    f: function (L) {
      var r = 0.6 * Math.min(dist(L.O, L.A), dist(L.O, L.B), 150);
      var P = add(L.O, mul(unit(sub(L.A, L.O)), r)), Q = add(L.O, mul(unit(sub(L.B, L.O)), r));
      var P2 = add(L.O2, mul(unit(sub(L.X, L.O2)), r)), pq = dist(P, Q);
      var I = cc(L.O2, r, P2, pq);
      // el punto del lado "de arriba" del rayo, igual que en el ángulo dado
      var s = lado(L.B, L.O, L.A) > 0 ? 1 : -1;
      var Q2 = I ? (lado(I[0], L.O2, L.X) * s > 0 ? I[0] : I[1]) : null;
      return {
        dados: [seg(L.O, add(L.O, mul(sub(L.A, L.O), 1.18)), 'dato'), seg(L.O, add(L.O, mul(sub(L.B, L.O), 1.18)), 'dato'), rayo(L.O2, L.X, 'dato'), pto(L.O, 'O', 'dato', 225), pto(L.A, 'A', 'dato', -80),
          pto(L.B, 'B', 'dato'), pto(L.O2, 'O′', 'dato', 225), pto(L.X, 'X', 'dato')],
        pasos: [
          [medir(L.O, add(L.O, [r, 0]), 'radio r'), arcoEn(L.O, r, [P, Q], 0.3), pto(P, 'P', 'aux', -60), pto(Q, 'Q', 'aux', 150)],
          [arcoEn(L.O2, r, Q2 ? [P2, Q2] : [P2], 0.3), pto(P2, 'P′', 'aux', -60)],
          [medir(P, Q, 'abertura PQ'), Q2 ? arcoEn(P2, pq, [Q2], 0.35) : circ(P2, pq), Q2 ? pto(Q2, 'Q′', 'aux', 120) : aviso('No se cortan.')],
          Q2 ? [rayo(L.O2, Q2, 'res'), mang(L.O, L.A, L.B, 'dato'), mang(L.O2, L.X, Q2, 'res')] : []
        ]
      };
    }
  };

  RC['mediatriz-y-punto-medio'] = {
    libres: { A: [245, 215], B: [395, 195] },
    nota: 'Arrastre A o B.',
    f: function (L) {
      var r = dist(L.A, L.B), I = cc(L.A, r, L.B, r), P = I[0], Q = I[1];
      var M = lerp(L.A, L.B, 0.5);
      return {
        dados: [seg(L.A, L.B, 'dato'), pto(L.A, 'A', 'dato', 180), pto(L.B, 'B', 'dato', 0)],
        pasos: [
          [medir(L.A, L.B, 'radio r = AB'), arcoEn(L.A, r, [P, Q], 0.28), arcoEn(L.B, r, [P, Q], 0.28), pto(P, 'P', 'aux', 0), pto(Q, 'Q', 'aux', 0)],
          [recta(P, Q, 'res'), pto(M, 'M', 'res', -40), recto(M, L.B, P)]
        ]
      };
    }
  };

  RC['bisectriz-de-un-angulo'] = {
    libres: { O: [120, 320], A: [540, 300], B: [330, 70] },
    nota: 'Arrastre O, A o B para cambiar el ángulo.',
    f: function (L) {
      var r = 0.45 * Math.min(dist(L.O, L.A), dist(L.O, L.B));
      var P = add(L.O, mul(unit(sub(L.A, L.O)), r)), Q = add(L.O, mul(unit(sub(L.B, L.O)), r));
      var s = dist(P, Q) * 0.85 + 10, I = cc(P, s, Q, s);
      var R = I ? (dist(I[0], L.O) > dist(I[1], L.O) ? I[0] : I[1]) : null;
      return {
        dados: [rayo(L.O, L.A, 'dato'), rayo(L.O, L.B, 'dato'), pto(L.O, 'O', 'dato', 200), pto(L.A, 'A', 'dato', -60), pto(L.B, 'B', 'dato', 160)],
        pasos: [
          [medir(L.O, add(L.O, [r, 0]), 'un radio cualquiera'), arcoEn(L.O, r, [P, Q], 0.25), pto(P, 'P', 'aux', -70), pto(Q, 'Q', 'aux', 160)],
          R ? [medir(P, add(P, [s, 0]), 'radio s > PQ/2'), arcoEn(P, s, [R], 0.4), arcoEn(Q, s, [R], 0.4), pto(R, 'R', 'aux', 30)] : [aviso('Los arcos no se cortan.')],
          R ? [rayo(L.O, R, 'res'), mang(L.O, L.A, R, 'res', 1), mang(L.O, R, L.B, 'res', 1)] : []
        ]
      };
    }
  };

  function perpendicularPor(P, l1, l2, nombres) {
    // acciones para la perpendicular a l1l2 por P (P fuera o sobre la recta)
    var H = pie(P, l1, l2), d = dist(P, H), r = d < 5 ? 90 : Math.max(d * 1.35, d + 40);
    var I = lc(l1, l2, P, r), A = I[0].p, B = I[1].p;
    var s = dist(A, B), J = cc(A, s, B, s);
    var R = dist(J[0], P) > dist(J[1], P) ? J[0] : J[1];
    if (d < 5) R = lado(J[0], l1, l2) > 0 ? J[0] : J[1];
    return {
      A: A, B: B, R: R, H: H,
      paso1: [medir(P, add(P, [r, 0]), 'radio mayor que la distancia'), arcoEn(P, r, [A, B], 0.3), pto(A, nombres[0], 'aux', -110), pto(B, nombres[1], 'aux', -70)],
      paso2: [medir(A, B, 'radio AB'), arcoEn(A, s, [R], 0.35), arcoEn(B, s, [R], 0.35), pto(R, nombres[2], 'aux', 20)]
    };
  }

  RC['perpendicular-por-un-punto'] = {
    libres: { L1: [60, 270], L2: [590, 230], P: [300, 110] },
    nota: 'Arrastre P (también sobre la recta) o los puntos de ℓ.',
    f: function (L) {
      var k = perpendicularPor(L.P, L.L1, L.L2, ['A', 'B', 'R']);
      return {
        dados: [recta(L.L1, L.L2, 'dato'), { t: 'texto', p: add(L.L2, [8, -10]), txt: 'ℓ' }, pto(L.P, 'P', 'dato', 135)],
        pasos: [k.paso1, k.paso2.concat([recta(L.P, k.R, 'res'), pto(k.H, 'H', 'res', -40), recto(k.H, L.L2, L.P)])]
      };
    }
  };

  RC['paralela-por-un-punto-exterior'] = {
    libres: { L1: [60, 300], L2: [590, 270], P: [330, 140] },
    nota: 'Arrastre P o los puntos de ℓ.',
    f: function (L) {
      var k = perpendicularPor(L.P, L.L1, L.L2, ['A', 'B', 'R']);
      // perpendicular a m = PR por P
      var m2 = add(L.P, mul(unit(sub(k.R, L.P)), 100));
      var r = 70, I = lc(L.P, m2, L.P, r), C1 = I[0].p, C2 = I[1].p, s = dist(C1, C2), J = cc(C1, s, C2, s), S = J[0];
      return {
        dados: [recta(L.L1, L.L2, 'dato'), { t: 'texto', p: add(L.L2, [8, -10]), txt: 'ℓ' }, pto(L.P, 'P', 'dato', 150)],
        pasos: [
          k.paso1.concat(k.paso2, [recta(L.P, k.R, 'aux2'), { t: 'texto', p: add(add(k.R, mul(unit(sub(k.R, L.P)), 34)), [14, 0]), txt: 'm' }]),
          [medir(L.P, add(L.P, [r, 0]), 'un radio'), arcoEn(L.P, r, [C1, C2], 0.3), pto(C1, 'C', 'aux', 0), pto(C2, 'D', 'aux', 0),
            medir(C1, C2, 'radio CD'), arcoEn(C1, s, [S], 0.35), arcoEn(C2, s, [S], 0.35), pto(S, 'S', 'aux', 90),
            recta(L.P, S, 'res'), recto(L.P, S, k.R), { t: 'texto', p: add(S, mul(unit(sub(S, L.P)), 160)), txt: 'n' }]
        ]
      };
    }
  };

  RC['dividir-un-segmento-en-partes-iguales'] = {
    libres: { A: [80, 300], B: [560, 300], D: [300, 110] },
    param: { n: 3, min: 2, max: 7, rotulo: 'n' },
    nota: 'Arrastre A, B o D (la dirección del rayo auxiliar) y cambie n.',
    f: function (L, par) {
      var n = par.n, u = Math.min(dist(L.A, L.D) / n, 70), e = unit(sub(L.D, L.A));
      var Ps = [], i;
      for (i = 1; i <= n; i++) Ps.push(add(L.A, mul(e, u * i)));
      var Pn = Ps[n - 1], Xs = [];
      for (i = 0; i < n - 1; i++) Xs.push(ll(Ps[i], add(Ps[i], sub(L.B, Pn)), L.A, L.B));
      var p1 = [rayo(L.A, L.D, 'aux'), medir(L.A, add(L.A, mul(e, u)), 'una abertura fija')];
      var prev = L.A;
      for (i = 0; i < n; i++) { p1.push(arcoEn(prev, u, [Ps[i]], 0.35)); p1.push(pto(Ps[i], 'P' + sub_i(i + 1), 'aux', 120)); prev = Ps[i]; }
      var p2 = [seg(Pn, L.B, 'aux2')];
      for (i = 0; i < n - 1; i++) p2.push({ t: 'recta', p: add(Ps[i], mul(unit(sub(Ps[i], Xs[i])), 18)), q: add(Xs[i], mul(unit(sub(Xs[i], Ps[i])), 22)), modo: 'seg', guia: [Pn, L.B], cls: 'aux2' });
      var p3 = [];
      for (i = 0; i < n - 1; i++) p3.push(pto(Xs[i], 'X' + sub_i(i + 1), 'res', -90));
      p3.push(seg(L.A, L.B, 'res'));
      return {
        dados: [seg(L.A, L.B, 'dato'), pto(L.A, 'A', 'dato', 200), pto(L.B, 'B', 'dato', -20), pto(L.D, '', 'dato')],
        pasos: [p1, p2, p3]
      };
    }
  };
  function sub_i(k) { return String(k).split('').map(function (d) { return '₀₁₂₃₄₅₆₇₈₉'[+d]; }).join(''); }

  RC['tangentes-desde-un-punto-exterior'] = {
    libres: { O: [190, 200], T: [280, 200], P: [500, 230] },
    nota: 'Arrastre O, el punto de la circunferencia (para cambiar el radio) o P.',
    f: function (L) {
      var r = dist(L.O, L.T), d = dist(L.O, L.P);
      if (d <= r + 2) return { dados: [circ(L.O, r, 'dato'), pto(L.O, 'O', 'dato', 200), pto(L.P, 'P', 'dato')], pasos: [[aviso('P debe estar fuera de la circunferencia.')], [], []] };
      var rr = d * 0.68, J = cc(L.O, rr, L.P, rr), M = lerp(L.O, L.P, 0.5), I = cc(L.O, r, M, d / 2), T1 = I[0], T2 = I[1];
      return {
        dados: [circ(L.O, r, 'dato'), pto(L.O, 'O', 'dato', 200), pto(L.P, 'P', 'dato', -20), pto(L.T, '', 'dato')],
        pasos: [
          [medir(L.O, add(L.O, mul(unit(sub(L.P, L.O)), rr)), 'radio mayor que OP/2'), arcoEn(L.O, rr, J, 0.2), arcoEn(L.P, rr, J, 0.2), seg(J[0], J[1], 'aux2'), pto(M, 'M', 'aux', -60)],
          [medir(M, L.O, 'radio MO'), circ(M, d / 2, 'aux'), pto(T1, 'T₁', 'res', ang(L.O, T1) * 180 / Math.PI), pto(T2, 'T₂', 'res', ang(L.O, T2) * 180 / Math.PI)],
          [recta(L.P, T1, 'res'), recta(L.P, T2, 'res'), seg(L.O, T1, 'aux2'), seg(L.O, T2, 'aux2'), recto(T1, L.O, L.P), recto(T2, L.O, L.P)]
        ]
      };
    }
  };

  RC['hexagono-regular-inscrito'] = {
    libres: { O: [320, 200], A1: [460, 200] },
    nota: 'Arrastre O o A₁: el compás conserva siempre la abertura r.',
    f: function (L) {
      var r = dist(L.O, L.A1), t0 = ang(L.O, L.A1), V = [], i;
      for (i = 0; i < 6; i++) V.push(polar(L.O, r, t0 - i * Math.PI / 3));
      var p2 = [medir(L.O, L.A1, 'abertura r')];
      for (i = 1; i < 6; i++) { p2.push(arcoEn(V[i - 1], r, [V[i]], 0.3)); p2.push(pto(V[i], 'A' + sub_i(i + 1), 'aux', (t0 - i * Math.PI / 3) * 180 / Math.PI)); }
      return {
        dados: [circ(L.O, r, 'dato'), pto(L.O, 'O', 'dato', 200)],
        pasos: [[pto(L.A1, 'A₁', 'aux', t0 * 180 / Math.PI)], p2, [pol(V, 'res')]]
      };
    }
  };

  /* ---------- dibujo ---------- */
  function el(tag, at, padre) {
    var e = document.createElementNS(NS, tag);
    for (var k in at) e.setAttribute(k, at[k]);
    if (padre) padre.appendChild(e);
    return e;
  }
  function arcoPath(c, r, a0, a1) {
    if (a1 - a0 > Math.PI * 1.5) {  // arcos grandes o circunferencias: en dos mitades
      var m = (a0 + a1) / 2;
      return arcoPath(c, r, a0, m) + ' ' + arcoPath(c, r, m, a1).replace(/^M[^A]*/, '');
    }
    var p = polar(c, r, a0), q = polar(c, r, a1), large = a1 - a0 > Math.PI ? 1 : 0;
    return 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 ' + large + ' 1 ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
  }
  function extremos(a) {
    // recta/rayo recortados a la pantalla
    var d = unit(sub(a.q, a.p)), big = 2000;
    if (a.modo === 'seg') return [a.p, a.q];
    var ini = a.modo === 'rayo' ? a.p : add(a.p, mul(d, -big)), fin = add(a.p, mul(d, big));
    return clip(ini, fin) || [a.p, a.q];
  }
  function clip(p, q) {
    var t0 = 0, t1 = 1, d = sub(q, p), m = 6;
    var lims = [[-d[0], p[0] - VB[0] - m], [d[0], VB[0] + VB[2] - m - p[0]], [-d[1], p[1] - VB[1] - m], [d[1], VB[1] + VB[3] - m - p[1]]];
    for (var i = 0; i < 4; i++) {
      var P = lims[i][0], Q = lims[i][1];
      if (Math.abs(P) < 1e-12) { if (Q < 0) return null; continue; }
      var t = Q / P;
      if (P < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; }
    }
    return [add(p, mul(d, t0)), add(p, mul(d, t1))];
  }
  var ESTILO = {
    dato: { s: C.dato, w: 2 }, aux: { s: C.aux, w: 1.4 }, aux2: { s: '#7a8b85', w: 1.4, dash: '6 5' },
    res: { s: C.res, w: 2.8 }
  };
  function trazo(a, g) {
    var e = ESTILO[a.cls] || ESTILO.aux;
    var at = { fill: 'none', stroke: e.s, 'stroke-width': e.w, 'stroke-linecap': 'round' };
    if (e.dash) at['stroke-dasharray'] = e.dash;
    if (a.t === 'arco') { at.d = arcoPath(a.c, a.r, a.a0, a.a1); return el('path', at, g); }
    var x = extremos(a);
    at.x1 = x[0][0]; at.y1 = x[0][1]; at.x2 = x[1][0]; at.y2 = x[1][1];
    return el('line', at, g);
  }
  function dibujarFijo(a, capas) {
    var g = capas.trazos;
    switch (a.t) {
      case 'arco': case 'recta': return trazo(a, g);
      case 'punto': return punto(a, capas);
      case 'pol': return el('polygon', { points: a.pts.map(function (p) { return p.join(','); }).join(' '), fill: 'rgba(0,102,51,.13)', stroke: C.res, 'stroke-width': 2.8, 'stroke-linejoin': 'round' }, g);
      case 'ang': return marcaAng(a, g);
      case 'recto': return marcaRecto(a, g);
      case 'texto': var t = el('text', { x: a.p[0], y: a.p[1], 'class': 'rc-lbl', 'text-anchor': 'middle', 'font-size': (22 * VB[2] / W).toFixed(1) }, capas.etiq); t.textContent = a.txt; return t;
      case 'aviso': capas.aviso(a.txt); return null;
    }
    return null;
  }
  function punto(a, capas) {
    var col = a.cls === 'res' ? C.res : a.cls === 'dato' ? C.dato : C.aux;
    var g = el('g', {}, capas.puntos);
    el('circle', { cx: a.p[0], cy: a.p[1], r: a.cls === 'res' ? 4.6 : 3.8, fill: col, stroke: '#fff', 'stroke-width': 1.4 }, g);
    if (a.n) {
      var dir = (a.dir == null ? -45 : a.dir) * Math.PI / 180, q = polar(a.p, (a.cls === 'dato' ? 25 : 19) * VB[2] / W, dir);
      var t = el('text', { x: q[0], y: q[1] + 7, 'class': 'rc-lbl', 'text-anchor': 'middle', fill: col, 'font-size': (22 * VB[2] / W).toFixed(1) }, capas.etiq);
      t.textContent = a.n;
    }
    return g;
  }
  function marcaAng(a, g) {
    var t0 = ang(a.v, a.a), t1 = ang(a.v, a.b), d = t1 - t0;
    while (d <= -Math.PI) d += 2 * Math.PI;
    while (d > Math.PI) d -= 2 * Math.PI;
    var s = d < 0 ? [t1, t0] : [t0, t1];
    if (s[1] < s[0]) s[1] += 2 * Math.PI;
    var col = a.cls === 'dato' ? C.dato : C.res;
    el('path', { d: arcoPath(a.v, 24, s[0], s[1]), fill: 'none', stroke: col, 'stroke-width': 1.6 }, g);
    return el('path', { d: 'M' + a.v.join(' ') + ' L' + polar(a.v, 24, s[0]).join(' ') + ' ' + arcoPath(a.v, 24, s[0], s[1]).replace(/^M[^A]*/, '') + ' Z', fill: col, 'fill-opacity': 0.12, stroke: 'none' }, g);
  }
  function marcaRecto(a, g) {
    var u = mul(unit(sub(a.a, a.v)), 11), w = mul(unit(sub(a.b, a.v)), 11);
    var p1 = add(a.v, u), p2 = add(add(a.v, u), w), p3 = add(a.v, w);
    return el('path', { d: 'M' + p1.join(' ') + ' L' + p2.join(' ') + ' L' + p3.join(' '), fill: 'none', stroke: C.res, 'stroke-width': 1.5 }, g);
  }

  /* ---------- herramientas: compás, regla y lápiz ---------- */
  var DEFS = false;
  function defs() {
    if (DEFS) return;
    DEFS = true;
    var s = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0' });
    s.innerHTML =
      '<defs>' +
      '<linearGradient id="rc-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d868c"/><stop offset=".35" stop-color="#eef1f3"/><stop offset=".6" stop-color="#b9c1c6"/><stop offset="1" stop-color="#6e777d"/></linearGradient>' +
      '<radialGradient id="rc-bisagra" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#b8c0c5"/><stop offset="1" stop-color="#596167"/></radialGradient>' +
      '<linearGradient id="rc-mango" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b2f33"/><stop offset=".45" stop-color="#5d656b"/><stop offset="1" stop-color="#1f2326"/></linearGradient>' +
      '<linearGradient id="rc-lapiz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7c948"/><stop offset=".5" stop-color="#e9a91c"/><stop offset="1" stop-color="#c98a0e"/></linearGradient>' +
      '<linearGradient id="rc-regla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf4f6" stop-opacity=".78"/><stop offset="1" stop-color="#cfe3e8" stop-opacity=".6"/></linearGradient>' +
      '<filter id="rc-sombra" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="2.5" dy="3.5" stdDeviation="2.6" flood-color="#2b2010" flood-opacity=".28"/></filter>' +
      '<pattern id="rc-papel" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#e9e1cc" stroke-width=".8"/></pattern>' +
      '</defs>';
    document.body.appendChild(s);
  }
  function poli(pts) { return pts.map(function (x) { return x[0].toFixed(1) + ',' + x[1].toFixed(1); }).join(' '); }
  /* una pata del compás: trapecio de la bisagra hacia la punta */
  function pata(g, Hn, T, w0, w1, fill) {
    var u = unit(sub(T, Hn)), n = perp(u);
    return el('polygon', { points: poli([add(Hn, mul(n, w0)), add(T, mul(n, w1)), add(T, mul(n, -w1)), add(Hn, mul(n, -w0))]), fill: fill, stroke: '#4d555a', 'stroke-width': .7, 'stroke-linejoin': 'round' }, g);
  }
  function compas(g, N, Q, opac) {
    // N: aguja, Q: mina. La bisagra queda arriba del segmento NQ.
    g.innerHTML = '';
    var cg = el('g', { filter: 'url(#rc-sombra)', opacity: opac == null ? 1 : opac }, g);
    var d = dist(N, Q), Lp = Math.max(d / 2 + 36, d * 0.76, 96);
    var m = lerp(N, Q, 0.5), h = Math.sqrt(Math.max(0, Lp * Lp - d * d / 4));
    var n = d < 1 ? [0, -1] : unit(perp(sub(Q, N)));
    if (n[1] > 0) n = mul(n, -1);
    var Hn = add(m, mul(n, h));
    var uN = unit(sub(N, Hn)), uQ = unit(sub(Q, Hn));
    // pata de la aguja: termina en un portaagujas y la aguja de acero
    var finN = add(N, mul(uN, -13));
    pata(cg, Hn, finN, 6, 3.2, 'url(#rc-metal)');
    el('line', { x1: finN[0], y1: finN[1], x2: N[0], y2: N[1], stroke: '#3b4146', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, cg);
    // pata del lápiz: abrazadera de latón y mina
    var finQ = add(Q, mul(uQ, -16)), clamp = add(Q, mul(uQ, -7));
    pata(cg, Hn, finQ, 6, 3.4, 'url(#rc-metal)');
    var nq = perp(uQ);
    el('polygon', { points: poli([add(finQ, mul(nq, 3.6)), add(clamp, mul(nq, 2.6)), add(clamp, mul(nq, -2.6)), add(finQ, mul(nq, -3.6))]), fill: '#c89b3c', stroke: '#8a6a22', 'stroke-width': .6 }, cg);
    el('polygon', { points: poli([add(clamp, mul(nq, 1.7)), Q, add(clamp, mul(nq, -1.7))]), fill: '#2f3337' }, cg);
    // bisagra y mango moleteado
    var top = add(Hn, mul(n, 34)), nn = perp(n);
    el('polygon', { points: poli([add(Hn, mul(nn, 4.6)), add(top, mul(nn, 3.8)), add(top, mul(nn, -3.8)), add(Hn, mul(nn, -4.6))]), fill: 'url(#rc-mango)' }, cg);
    for (var k = 1; k <= 4; k++) {
      var c1 = add(Hn, mul(n, 12 + k * 5));
      el('line', { x1: c1[0] + nn[0] * 3.2, y1: c1[1] + nn[1] * 3.2, x2: c1[0] - nn[0] * 3.2, y2: c1[1] - nn[1] * 3.2, stroke: '#8b949a', 'stroke-width': .7 }, cg);
    }
    el('circle', { cx: Hn[0], cy: Hn[1], r: 9.5, fill: 'url(#rc-bisagra)', stroke: '#4d555a', 'stroke-width': .8 }, cg);
    el('circle', { cx: Hn[0], cy: Hn[1], r: 2.2, fill: '#596167' }, cg);
  }
  /* lápiz con la punta en t, inclinado hacia el lado n */
  function lapiz(g, t, d, n) {
    var eje = unit(add(mul(n, 0.86), mul(d, -0.5)));   // inclinado ~60°
    var cono = add(t, mul(eje, 12)), cuerpo = add(t, mul(eje, 62)), fer = add(t, mul(eje, 70)), gom = add(t, mul(eje, 78));
    var w = perp(eje);
    var lg = el('g', { filter: 'url(#rc-sombra)' }, g);
    el('polygon', { points: poli([add(cono, mul(w, 4)), add(cuerpo, mul(w, 4)), add(cuerpo, mul(w, -4)), add(cono, mul(w, -4))]), fill: 'url(#rc-lapiz)', stroke: '#a87412', 'stroke-width': .6 }, lg);
    el('line', { x1: cono[0], y1: cono[1], x2: cuerpo[0], y2: cuerpo[1], stroke: '#f9dd84', 'stroke-width': 1.1 }, lg);
    el('polygon', { points: poli([add(cono, mul(w, 4)), add(t, mul(eje, 3.5)), add(cono, mul(w, -4))]), fill: '#e8c79a', stroke: '#b89462', 'stroke-width': .5 }, lg);
    el('polygon', { points: poli([add(add(t, mul(eje, 4.5)), mul(w, 1.5)), t, add(add(t, mul(eje, 4.5)), mul(w, -1.5))]), fill: '#2f3337' }, lg);
    el('polygon', { points: poli([add(cuerpo, mul(w, 4.2)), add(fer, mul(w, 4.2)), add(fer, mul(w, -4.2)), add(cuerpo, mul(w, -4.2))]), fill: '#c3c9cc', stroke: '#868d91', 'stroke-width': .5 }, lg);
    el('polygon', { points: poli([add(fer, mul(w, 4)), add(gom, mul(w, 3.6)), add(gom, mul(w, -3.6)), add(fer, mul(w, -4))]), fill: '#e98b8b', stroke: '#b85f5f', 'stroke-width': .5 }, lg);
  }
  function regla(g, p, q, punta) {
    g.innerHTML = '';
    var d = unit(sub(q, p)), n = perp(d);
    if (n[1] > 0) n = mul(n, -1);
    var a = add(p, mul(d, -34)), b = add(q, mul(d, 34)), anchura = 30;
    var rg = el('g', { filter: 'url(#rc-sombra)' }, g);
    el('polygon', { points: poli([a, b, add(b, mul(n, anchura)), add(a, mul(n, anchura))]), fill: 'url(#rc-regla)', stroke: '#7f9aa3', 'stroke-width': 1 }, rg);
    // canto biselado y brillo
    el('line', { x1: a[0] + n[0] * 3, y1: a[1] + n[1] * 3, x2: b[0] + n[0] * 3, y2: b[1] + n[1] * 3, stroke: '#ffffff', 'stroke-width': 1.4, opacity: .8 }, rg);
    el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#5f7d87', 'stroke-width': 1.3 }, rg);
    if (punta) lapiz(g, punta, d, n);
  }
  /* señales del paso: la medida que se toma y el centro donde se clava */
  function medida(g, a, b, txt) {
    el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#c47800', 'stroke-width': 2.2, 'stroke-dasharray': '5 4', 'stroke-linecap': 'round' }, g);
    if (txt) {
      var m = lerp(a, b, 0.5), nn = perp(unit(sub(b, a)));
      if (nn[1] > 0) nn = mul(nn, -1);
      var p = add(m, mul(nn, 18));
      var t = el('text', { x: p[0], y: p[1] + 5, 'text-anchor': 'middle', 'class': 'rc-tag' }, g);
      t.textContent = txt;
    }
  }
  function centro(g, c, k) {
    el('circle', { cx: c[0], cy: c[1], r: 7 + 7 * k, fill: 'none', stroke: '#c47800', 'stroke-width': 2, opacity: 1 - k }, g);
  }

  /* ---------- un tablero por construcción ---------- */
  var VB = [0, 0, W, H];     // ventana visible del tablero que se está dibujando (para recortar rectas)
  function encuadre(mod, L) {
    var xs = [], ys = [];
    function pt(p) { if (p && isFinite(p[0]) && isFinite(p[1])) { xs.push(p[0]); ys.push(p[1]); } }
    function acc(a) {
      if (a.t === 'punto' || a.t === 'texto') pt(a.p);
      else if (a.t === 'medir') { pt(a.a); pt(a.b); }
      else if (a.t === 'arco') { for (var k = 0; k <= 8; k++) pt(polar(a.c, a.r, a.a0 + (a.a1 - a.a0) * k / 8)); }
      else if (a.t === 'recta') { pt(a.p); pt(a.q); }
      else if (a.t === 'pol') a.pts.forEach(pt);
      else if (a.t === 'ang' || a.t === 'recto') pt(a.v);
    }
    mod.dados.forEach(acc);
    mod.pasos.forEach(function (ps) { ps.forEach(acc); });
    for (var k in L) pt(L[k]);
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var pad = 46, w = Math.max(x1 - x0 + 2 * pad, 320), h = Math.max(y1 - y0 + 2 * pad, 200), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (w / h > W / H) h = w * H / W; else w = h * W / H;
    return [cx - w / 2, cy - h / 2, w, h];
  }

  function Tablero(caja, def) {
    var self = this;
    defs();
    this.def = def;
    this.L = {};
    for (var k in def.libres) this.L[k] = def.libres[k].slice();
    this.par = def.param ? { n: def.param.n } : {};
    this.paso = 0;
    this.anim = null;
    this.pose = null;          // dónde quedó la herramienta: {t:'compas', N, Q} o {t:'regla', p, q}
    this.arrastrando = false;
    var ol = caja.querySelector('.bbody > ol.et');
    this.items = ol ? Array.prototype.slice.call(ol.children) : [];

    var cont = document.createElement('div');
    cont.className = 'rc';
    cont.innerHTML = '<div class="rc-lienzo"></div><div class="rc-ctrl"><button type="button" class="rc-ant" aria-label="Paso anterior">◂</button>' +
      '<button type="button" class="rc-sig">Empezar ▸</button><button type="button" class="rc-todo sec">Ver todo</button>' +
      '<button type="button" class="rc-rei sec">Reiniciar</button><span class="rc-est"></span></div>' +
      '<div class="rc-nota"></div><div class="rc-aviso" hidden></div>';
    ol.parentNode.insertBefore(cont, ol);
    var lado = document.createElement('div');
    lado.className = 'rc-pasos';
    lado.appendChild(ol);
    cont.insertBefore(lado, cont.querySelector('.rc-ctrl'));
    this.svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'rc-svg', role: 'img', 'aria-label': 'Construcción con regla y compás' });
    cont.querySelector('.rc-lienzo').appendChild(this.svg);
    this.papel = el('rect', { fill: 'url(#rc-papel)' }, this.svg);
    this.capas = {
      dados: el('g', {}, this.svg), trazos: el('g', {}, this.svg), puntos: el('g', {}, this.svg), etiq: el('g', {}, this.svg),
      senal: el('g', {}, this.svg), herr: el('g', { 'class': 'rc-herr' }, this.svg), libres: el('g', {}, this.svg),
      aviso: function (t) { self.avisoEl.hidden = false; self.avisoEl.textContent = t; }
    };
    this.avisoEl = cont.querySelector('.rc-aviso');
    this.est = cont.querySelector('.rc-est');
    cont.querySelector('.rc-nota').textContent = (def.nota || 'Arrastre los puntos azules.') + ' Cada paso muestra la regla o el compás trabajando.';
    if (def.param) {
      var lab = document.createElement('label');
      lab.className = 'rc-par';
      lab.innerHTML = def.param.rotulo + ' = <input type="range" min="' + def.param.min + '" max="' + def.param.max + '" value="' + def.param.n + '"> <b>' + def.param.n + '</b>';
      cont.querySelector('.rc-ctrl').appendChild(lab);
      var inp = lab.querySelector('input');
      inp.addEventListener('input', function () { self.par.n = +inp.value; lab.querySelector('b').textContent = inp.value; self.terminarAnim(); self.pose = null; self.encuadrar(); self.redibujar(); });
    }
    cont.querySelector('.rc-sig').addEventListener('click', function () { self.siguiente(); });
    cont.querySelector('.rc-ant').addEventListener('click', function () { self.terminarAnim(); if (self.paso > 0) { self.paso--; self.pose = null; self.redibujar(); } });
    cont.querySelector('.rc-todo').addEventListener('click', function () { self.terminarAnim(); self.paso = self.n(); self.pose = null; self.redibujar(); });
    cont.querySelector('.rc-rei').addEventListener('click', function () { self.terminarAnim(); self.paso = 0; self.pose = null; self.redibujar(); });
    this.botSig = cont.querySelector('.rc-sig');
    this.items.forEach(function (li, i) {
      li.addEventListener('click', function () { self.terminarAnim(); if (i + 1 > self.paso) { self.paso = i; self.siguiente(); } else { self.paso = i + 1; self.pose = null; self.redibujar(); } });
    });
    this.encuadrar();
    this.redibujar();
  }
  Tablero.prototype.n = function () { return this.def.f(this.L, this.par).pasos.length; };
  Tablero.prototype.encuadrar = function () {
    this.vb = encuadre(this.def.f(this.L, this.par), this.L);
    this.svg.setAttribute('viewBox', this.vb.map(function (x) { return x.toFixed(1); }).join(' '));
    var e = 2000;
    this.papel.setAttribute('x', this.vb[0] - e); this.papel.setAttribute('y', this.vb[1] - e);
    this.papel.setAttribute('width', this.vb[2] + 2 * e); this.papel.setAttribute('height', this.vb[3] + 2 * e);
  };
  Tablero.prototype.limpiar = function () {
    for (var k in this.capas) if (this.capas[k].nodeType) this.capas[k].innerHTML = '';
    this.avisoEl.hidden = true;
  };
  Tablero.prototype.redibujar = function () {
    var self = this;
    VB = this.vb;
    var mod = this.def.f(this.L, this.par);
    this.limpiar();
    mod.dados.forEach(function (a) { dibujarFijo(a, self.capas); });
    for (var i = 0; i < Math.min(this.paso, mod.pasos.length); i++) {
      mod.pasos[i].forEach(function (a) { if (a.t !== 'medir') dibujarFijo(a, self.capas); });
    }
    if (this.pose && !this.arrastrando) this.ponerHerramienta(this.pose, 0.92);
    this.libres();
    this.estado(mod.pasos.length);
  };
  Tablero.prototype.ponerHerramienta = function (pose, opac) {
    if (pose.t === 'compas') compas(this.capas.herr, pose.N, pose.Q, opac);
    else regla(this.capas.herr, pose.p, pose.q, pose.punta);
  };
  Tablero.prototype.estado = function (n) {
    var self = this;
    this.items.forEach(function (li, i) {
      li.classList.toggle('rc-hecho', i < self.paso);
      li.classList.toggle('rc-actual', i === self.paso - 1);
    });
    this.est.textContent = 'Paso ' + this.paso + ' de ' + n;
    this.botSig.disabled = this.paso >= n;
    this.botSig.textContent = this.paso === 0 ? 'Empezar ▸' : (this.paso >= n ? 'Listo ✓' : 'Siguiente paso ▸');
  };
  Tablero.prototype.libres = function () {
    var self = this, g = this.capas.libres;
    g.innerHTML = '';
    var esc = this.vb[2] / W;
    Object.keys(this.L).forEach(function (k) {
      var p = self.L[k];
      var c = el('circle', { cx: p[0], cy: p[1], r: 11 * esc, fill: 'rgba(25,85,160,.14)', stroke: C.azul, 'stroke-width': 1.6 * esc, 'class': 'rc-libre' }, g);
      el('circle', { cx: p[0], cy: p[1], r: 3.2 * esc, fill: C.azul, 'pointer-events': 'none' }, g);
      c.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        self.terminarAnim();
        self.arrastrando = true;
        self.pose = null;
        var mover = function (ev) {
          var pt = self.svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
          var q = pt.matrixTransform(self.svg.getScreenCTM().inverse());
          self.L[k] = [Math.max(self.vb[0] + 8, Math.min(self.vb[0] + self.vb[2] - 8, q.x)), Math.max(self.vb[1] + 8, Math.min(self.vb[1] + self.vb[3] - 8, q.y))];
          self.redibujar();
        };
        document.addEventListener('pointermove', mover);
        document.addEventListener('pointerup', function fin() {
          document.removeEventListener('pointermove', mover);
          self.arrastrando = false;
          self.encuadrar();
          self.redibujar();
        }, { once: true });
      });
    });
  };
  Tablero.prototype.terminarAnim = function () {
    if (this.anim) { cancelAnimationFrame(this.anim.raf); this.anim = null; this.capas.senal.innerHTML = ''; this.redibujar(); }
  };
  Tablero.prototype.siguiente = function () {
    var self = this, mod = this.def.f(this.L, this.par);
    if (this.anim) { this.terminarAnim(); return; }
    if (this.paso >= mod.pasos.length) return;
    VB = this.vb;
    var acciones = mod.pasos[this.paso];
    this.paso++;
    this.estado(mod.pasos.length);
    if (lento) { this.redibujar(); return; }
    // convertir las acciones en tramos de animación, con los viajes de la herramienta
    var tramos = [], pose = this.pose;
    function viajar(destino) {
      if (pose && pose.t === destino.t) {
        var lejos = destino.t === 'compas' ? dist(pose.N, destino.N) + dist(pose.Q, destino.Q) : dist(pose.p, destino.p) + dist(pose.q, destino.q);
        if (lejos > 3) tramos.push({ t: 'viaje', de: pose, a: destino, D: Math.min(700, 260 + lejos * 0.9) });
      } else {
        tramos.push({ t: 'aparecer', a: destino, D: 260 });
      }
      pose = destino;
    }
    acciones.forEach(function (a) {
      if (a.t === 'medir') {
        var ab0 = pose && pose.t === 'compas' ? Math.max(4, dist(pose.N, pose.Q)) : 8;
        viajar({ t: 'compas', N: a.a, Q: add(a.a, mul(unit(sub(a.b, a.a)), ab0)) });
        tramos.push({ t: 'medir', x: a, D: 800 });
        pose = { t: 'compas', N: a.a, Q: a.b };
      } else if (a.t === 'arco') {
        var abierto = pose && pose.t === 'compas' ? dist(pose.N, pose.Q) : a.r;
        // si la abertura no es la del arco, abrirla primero donde está
        if (pose && pose.t === 'compas' && Math.abs(abierto - a.r) > 1.5) {
          var dd = unit(sub(pose.Q, pose.N));
          var p2 = { t: 'compas', N: pose.N, Q: add(pose.N, mul(dd, a.r)) };
          tramos.push({ t: 'viaje', de: pose, a: p2, D: 350 });
          pose = p2;
        }
        viajar({ t: 'compas', N: a.c, Q: polar(a.c, a.r, a.a0) });
        tramos.push({ t: 'arco', x: a, D: a.a1 - a.a0 > 6 ? 1700 : 1050 });
        pose = { t: 'compas', N: a.c, Q: polar(a.c, a.r, a.a1) };
      } else if (a.t === 'recta') {
        var x = extremos(a);
        viajar({ t: 'regla', p: x[0], q: x[1], punta: x[0] });
        tramos.push({ t: 'recta', x: a, ext: x, D: 900 });
        pose = { t: 'regla', p: x[0], q: x[1], punta: x[1] };
      } else {
        tramos.push({ t: 'fijo', x: a, D: a.t === 'punto' ? 300 : a.t === 'pol' ? 500 : 200 });
      }
    });
    this.pose = pose;
    var herr = this.capas.herr, senal = this.capas.senal;
    function suave(s) { return s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2; }
    function poseEntre(A, B, e) {
      if (A.t === 'compas') return { t: 'compas', N: lerp(A.N, B.N, e), Q: lerp(A.Q, B.Q, e) };
      return { t: 'regla', p: lerp(A.p, B.p, e), q: lerp(A.q, B.q, e), punta: lerp(A.punta || A.p, B.punta || B.p, e) };
    }
    function correr() {
      if (!tramos.length) {
        senal.innerHTML = '';
        self.anim = null;
        self.redibujar();
        return;
      }
      var tr = tramos.shift(), t0 = performance.now(), nodo = null, largo = 0;
      if (tr.t === 'arco' || tr.t === 'recta' || tr.t === 'fijo') {
        nodo = dibujarFijo(tr.x, self.capas);
        if (nodo && (tr.t === 'arco' || tr.t === 'recta')) {
          largo = tr.t === 'arco' ? tr.x.r * (tr.x.a1 - tr.x.a0) : dist(tr.ext[0], tr.ext[1]);
          nodo.style.strokeDasharray = largo + ' ' + largo;
          nodo.style.strokeDashoffset = largo;
        } else if (nodo && nodo.style) nodo.style.opacity = 0;
      }
      function cuadro(ahora) {
        var s = Math.min(1, (ahora - t0) / tr.D), e = suave(s);
        senal.innerHTML = '';
        if (tr.t === 'viaje') self.ponerHerramienta(poseEntre(tr.de, tr.a, e), 1);
        else if (tr.t === 'aparecer') { self.ponerHerramienta(tr.a, e); }
        else if (tr.t === 'medir') {
          var q = lerp(add(tr.x.a, mul(unit(sub(tr.x.b, tr.x.a)), 8)), tr.x.b, e);
          medida(senal, tr.x.a, tr.x.b, tr.x.txt);
          compas(herr, tr.x.a, q);
        } else if (tr.t === 'arco') {
          centro(senal, tr.x.c, (s * 2) % 1);
          compas(herr, tr.x.c, polar(tr.x.c, tr.x.r, tr.x.a0 + (tr.x.a1 - tr.x.a0) * e));
          nodo.style.strokeDashoffset = largo * (1 - e);
        } else if (tr.t === 'recta') {
          regla(herr, tr.ext[0], tr.ext[1], lerp(tr.ext[0], tr.ext[1], e));
          nodo.style.strokeDashoffset = largo * (1 - e);
        } else if (nodo && nodo.style) {
          nodo.style.opacity = e;
        }
        if (s < 1) { self.anim.raf = requestAnimationFrame(cuadro); return; }
        if (nodo && nodo.style) { nodo.style.strokeDasharray = ''; nodo.style.strokeDashoffset = ''; nodo.style.opacity = ''; }
        var pausa = tr.t === 'medir' ? 260 : tr.t === 'arco' || tr.t === 'recta' ? 180 : 40;
        self.anim.raf = requestAnimationFrame(function espera(t2) { if (t2 - t0 - tr.D < pausa) self.anim.raf = requestAnimationFrame(espera); else correr(); });
      }
      self.anim = { raf: requestAnimationFrame(cuadro) };
    }
    correr();
  };

  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll('.caja.construccion[data-rc]'), function (caja) {
      var def = RC[caja.getAttribute('data-rc')];
      if (def && !caja.querySelector('.rc')) new Tablero(caja, def);
    });
  }
  window.ReglaCompas = { construcciones: RC, iniciar: iniciar };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
