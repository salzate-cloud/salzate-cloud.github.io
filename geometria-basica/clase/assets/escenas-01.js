/* Escenas de la semana 1 · Santiago Alzate Suárez · santiagoalzates.com */
(function () {
  'use strict';
  var REG = ESC.REG, R = ESC.R, V = ESC.V, polar = ESC.polar, medio = ESC.medio, n1 = ESC.n1, dir = ESC.dir, quieto = ESC.quieto;
  var CAR = [['A', '8'], ['D', '3'], ['4', 'K'], ['7', 'E']], vuelta = [0, 0, 0, 0];
  function cartas(E, C, resuelta) {
    E.w = 1280; E.h = 720; var f = CAR.map(function (q, k) { return E.p('f' + k, resuelta ? [[0, 1, 1, 1, 1], [0, 0, 0, 1, 1], [0, 0, 0, 0, 1], [0, 0, 1, 1, 1]][k] : [0]); });
    CAR.forEach(function (q, k) {
      var x = 590 + 330 * (k % 2), y = 40 + 304 * (k >> 1), w = 220, h = 250, cx = x + w / 2, an = function () { return Math.abs(Math.cos(Math.PI * f[k]())); }, tras = function () { return f[k]() > .5; };
      var c = E.rect(function () { return cx - w / 2 * an(); }, y, function () { return w * an(); }, h, { relleno: '#fffaf0', op: 1, c: C.a, w: 4, rx: 18 }); E.color(c, function () { return tras() ? '#dff3e6' : '#fffaf0'; }); c.style.stroke = C.a;
      var t = E.txt([cx, y + h / 2], function () { return tras() ? q[1] : q[0]; }, { c: '#063b25', k: 4.2, cls: 'plana' }); E.piezas.push({ e: t, o: { siempre: 1 }, dib: function (e) { e.style.transform = 'translate(-50%,-50%) scaleX(' + Math.max(.02, an()).toFixed(2) + ')'; } });
      if (resuelta) { E.txt([cx, y + h + 22], [ '$\\text{hay que voltearla}$', '$\\text{no importa}$', '$\\text{no importa}$', '$\\text{hay que voltearla}$'][k], { c: k % 3 ? C.g : C.a, de: [1, 3, 4, 2][k] }); }
    });
  }
  REG.cartas = function (E, C) { cartas(E, C, 0); };
  REG.cartas2 = function (E, C) { cartas(E, C, 1); };
  /* interruptores: en serie es «y», en paralelo es «o» */
  REG.circuito = function (E, C) {
    var S = [1, 0, 1, 0];
    function bombillo(x, y, fn) { var a = E.rect(x - 46, y - 46, 92, 92, { relleno: '#eee', op: 1, c: C.n, w: 3, rx: 46, capa: 1 }); E.piezas.push({ e: a, o: { siempre: 1 }, dib: function (e) { e.setAttribute('fill', fn() ? '#ffd45e' : '#e6e9e7'); e.style.filter = fn() ? 'drop-shadow(0 0 16px #ffc400)' : ''; } }); E.txt([x, y], function () { return fn() ? 'V' : 'F'; }, { k: 1.4, cls: 'plana' }); }
    function llave(x, y, k, tex) { E.pt([x, y], {}); E.pt([x + 90, y], {}); E.seg([x, y], function () { return S[k] ? [x + 90, y] : [x + 78, y - 46]; }, { c: C.a, w: 7 }); E.txt([x + 45, y + 30], tex, { c: C.a }); E.boton(x - 14, y - 60, 120, 110, function () { S[k] = 1 - S[k]; }); }
    function cable(d) { E.libre({ c: C.n, w: 4 }, 1, function (e) { e.setAttribute('d', d); }); }
    cable('M40 130H130M220 130H330M420 130H584'); llave(130, 130, 0, '$p$'); llave(330, 130, 1, '$q$'); bombillo(630, 130, function () { return S[0] && S[1]; }); E.txt([180, 52], '$p\\y q$', { c: C.v, k: 1.35 });
    cable('M40 400H130V340H230M320 340H450V400H584M130 400V470H230M320 470H450V400'); llave(230, 340, 2, '$p$'); llave(230, 470, 3, '$q$'); bombillo(630, 400, function () { return S[2] || S[3]; }); E.txt([90, 290], '$p\\ou q$', { c: C.v, k: 1.35 });
    E.boton(80, 20, 10, 10, function () {});
  };
  REG.paraguas = function (E, C) {
    [[0, 0, 1, 1, 1], [1, 0, 1, 0, 2], [0, 1, 0, 1, 3], [1, 1, 0, 0, 4]].forEach(function (q) {
      var x = 40 + 350 * q[0], y = 20 + 268 * q[1], ok = !(q[2] && !q[3]); E.rect(x, y, 330, 250, { relleno: q[2] ? '#dfe8ee' : '#fdf3d8', op: 1, rx: 16 });
      if (q[2]) E.libre({ c: '#5b87a6', w: 3 }, 0, function (e) { var s = ''; for (var i = 0; i < 9; i++) for (var j = 0; j < 4; j++) { var a = x + 20 + i * 36 + (j % 2) * 14, b = y + 14 + j * 58; if (a < x + 315 && !(a > x + 160 && b > y + 150)) s += 'M' + a + ' ' + b + 'l-7 20'; } e.setAttribute('d', s); });
      else E.pt([x + 278, y + 50], { r: 24, color: '#f2b01e', borde: '#fbe3a4' });
      E.libre({ c: C.n, w: 5 }, 1, function (e) { e.setAttribute('d', 'M' + (x + 120) + ' ' + (y + 150) + 'v46l-18 36m18 -36l18 36M' + (x + 96) + ' ' + (y + 182) + 'l24 -18l28 ' + (q[3] ? '-26' : '20')); }); E.pt([x + 120, y + 134], { r: 17, color: C.n });
      if (q[3]) { E.libre({ c: C.n, w: 4 }, 1, function (e) { e.setAttribute('d', 'M' + (x + 148) + ' ' + (y + 142) + 'V' + (y + 78)); }); E.libre({ relleno: C.r, op: 1, c: C.r }, 1, function (e) { e.setAttribute('d', 'M' + (x + 74) + ' ' + (y + 96) + 'A74 66 0 0 1 ' + (x + 222) + ' ' + (y + 96) + 'Q' + (x + 203) + ' ' + (y + 82) + ' ' + (x + 185) + ' ' + (y + 96) + 'Q' + (x + 166) + ' ' + (y + 82) + ' ' + (x + 148) + ' ' + (y + 96) + 'Q' + (x + 130) + ' ' + (y + 82) + ' ' + (x + 111) + ' ' + (y + 96) + 'Q' + (x + 92) + ' ' + (y + 82) + ' ' + (x + 74) + ' ' + (y + 96) + 'Z'); }); }
      E.txt([x + 252, y + 205], ok ? '$\\text{cumplí: }\\mathrm V$' : '$\\text{fallé: }\\mathrm F$', { c: ok ? C.v : C.r, de: q[4], k: 1.05 });
    });
  };
  REG.salon = function (E, C) {
    E.w = 1280; E.h = 720; var vis = {}, malo = 37;
    for (var k = 0; k < 56; k++) (function (k) {
      var x = 600 + 78 * (k % 8), y = 70 + 82 * Math.floor(k / 8), e = E.pt([x, y + 26], { r: 24, color: C.g, borde: 'rgba(255,255,255,.4)' }), f = E.pt([x, y - 4], { r: 14, color: C.g, borde: 'rgba(255,255,255,.4)' });
      function col() { return (E.paso > 0 && k === malo) || (vis[k] && k === malo) ? '#ff7a66' : vis[k] || E.paso > 0 ? '#8fe0b4' : '#4d7c66'; }
      [e, f].forEach(function (z) { E.piezas.push({ e: z, o: { siempre: 1 }, dib: function (q) { q.setAttribute('fill', col()); } }); }); E.boton(x - 32, y - 30, 64, 80, function () { vis[k] = 1; });
    })(k);
    E.arc([600 + 78 * 5, 70 + 82 * 4 + 12], 52, 0, 360, { c: C.a, w: 5, de: 1 });
  };
  REG.llaves = function (E, C) {
    var K = [C.v, C.t, C.m, C.r];
    function candado(x, y, c) { E.rect(x - 32, y, 64, 52, { relleno: c, op: 1, rx: 8, capa: 1 }); E.libre({ c: c, w: 8 }, 1, function (e) { e.setAttribute('d', 'M' + (x - 19) + ' ' + y + 'v-16a19 19 0 0 1 38 0v16'); }); E.pt([x, y + 24], { r: 6, color: '#fff', borde: '#fff' }); }
    function llave(x, y, c, o) { E.libre(Object.assign({ c: c, w: 7 }, o), 2, function (e) { e.setAttribute('d', 'M' + x + ' ' + y + 'm-13 0a13 13 0 1 0 26 0a13 13 0 1 0 -26 0m13 13v50m0 -8h14m-14 -16h11'); }); }
    K.forEach(function (c, k) { var x = 120 + 175 * k; candado(x, 80, c); llave(x, 172, c, {}); E.seg([x, 150], [x, 138], { c: C.g, w: 3 }); });
    E.txt([382, 26], '$\\forall x\\ \\exists y$', { c: C.v, k: 1.3 }); E.seg([40, 272], [730, 272], { c: '#d5ddd8', w: 2 });
    K.forEach(function (c, k) { var x = 120 + 175 * k; candado(x, 356, c); E.seg([382, 466], [x, 416], { c: C.a, w: 3, raya: 1 }); }); llave(382, 482, C.a, {}); E.txt([382, 304], '$\\exists y\\ \\forall x$', { c: C.a, k: 1.3 });
  };
  REG.paquetes = function (E, C) {
    E.w = 640; E.h = 520; var m = E.p('m', [0, 0, 0, 1]), K = [C.v, C.a, C.m];
    [[120, 330], [320, 330], [520, 330]].forEach(function (q, k) { E.arc(q, 92, 0, 359.9, { relleno: K[k], op: .14, cierra: 1, capa: 0, de: 3 }); E.arc(q, 92, 0, 360, { c: K[k], w: 3, de: 3 }); E.txt([q[0], 454], ['$[0]$', '$[1]$', '$[2]$'][k], { c: K[k], de: 3, k: 1.2 }); });
    for (var n = 0; n < 12; n++) (function (n) { var r = n % 3, j = Math.floor(n / 3), a = [60 + 104 * (n % 6), 60 + 76 * Math.floor(n / 6)], b = polar([120 + 200 * r, 330], 52, 45 + 90 * j)(), p = function () { var s = m(); return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]; }; E.pt(p, { r: 25, color: K[r] }); E.txt(p, String(n), { c: '#fff', cls: 'plana num' }); })(n);
  };
  ESC.monta();
})();
