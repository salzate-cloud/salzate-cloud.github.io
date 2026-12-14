/* Geometría Básica — recorridos: una sección contada como pregunta → exploración → descubrimiento
   → teorema → retos, sobre una sola escena. Cada .recorrido[data-sec] se llena si hay uno registrado. */
(function () {
  'use strict';
  var R = window.RECORRIDOS = window.RECORRIDOS || {};
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fmt(x, d) { return (Math.round(x * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).toFixed(d || 0).replace('.', ','); }
  function rad(g) { return g * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }
  function norm(a) { a = a % (2 * Math.PI); return a < 0 ? a + 2 * Math.PI : a; }

  /* ================== 7.5 · El teatro circular ================== */
  R['angulos-en-la-circunferencia'] = function (raiz) {
    var W = 720, H = 500, O = [360, 262], RAD = 182;
    var st = { a: rad(235), b: rad(312), p: rad(110), etapa: 0, apuesta: null, notas: [], prueba: 0, retos: [false, false, false], verCentral: false, libreAB: false, pDentro: false };
    try { var g0 = JSON.parse(localStorage.getItem('rec-7-5') || 'null'); if (g0) { st.etapa = g0.etapa || 0; st.retos = g0.retos || st.retos; st.apuesta = g0.apuesta; } } catch (e) {}
    function guardar() { try { localStorage.setItem('rec-7-5', JSON.stringify({ etapa: st.etapa, retos: st.retos, apuesta: st.apuesta })); } catch (e) {} }

    var ETAPAS = ['La pregunta', 'Explore', 'Descubra', 'El teorema', 'Retos'];
    raiz.innerHTML = '';
    var cab = h('div', 'rc2-cab', '<div class="rc2-tit"><span>🎭</span><div><b>Recorrido: el teatro circular</b><small>Descubra el teorema del ángulo inscrito antes de leerlo · unos 10 minutos</small></div></div>');
    var pasosNav = h('ol', 'rc2-nav');
    ETAPAS.forEach(function (t, i) { var li = h('li', null, '<span>' + (i + 1) + '</span>' + t); li.addEventListener('click', function () { ir(i); }); pasosNav.appendChild(li); });
    cab.appendChild(pasosNav);
    raiz.appendChild(cab);
    var cuerpo = h('div', 'rc2-cuerpo');
    var texto = h('div', 'rc2-texto');
    var marco = h('div', 'rc2-marco');
    var cv = h('canvas', 'rc2-canvas');
    marco.appendChild(cv);
    cuerpo.appendChild(marco); cuerpo.appendChild(texto);
    raiz.appendChild(cuerpo);
    var g = cv.getContext('2d'), esc = 1;
    function ajustar() {
      var w = Math.min(marco.clientWidth || 640, 720); esc = w / W;
      cv.style.width = w + 'px'; cv.style.height = Math.round(H * esc) + 'px';
      cv.width = Math.round(w * DPR); cv.height = Math.round(H * esc * DPR);
      g.setTransform(DPR * esc, 0, 0, DPR * esc, 0, 0);
    }
    function maxEtapa() { return Math.max(st.etapa, st.maxVista || 0); }

    /* ---------- geometría ---------- */
    function pt(t) { return [O[0] + RAD * Math.cos(t), O[1] + RAD * Math.sin(t)]; }
    function enArcoMenor(t) {        // ¿t está en el arco AB que es el escenario (de a a b en sentido positivo)?
      var d = norm(st.b - st.a), x = norm(t - st.a); return x < d;
    }
    function angInscrito() { var P = pt(st.p), A = pt(st.a), B = pt(st.b); var u = [A[0] - P[0], A[1] - P[1]], v = [B[0] - P[0], B[1] - P[1]]; return deg(Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(u[0], u[1]) / Math.hypot(v[0], v[1]))); }
    function angCentral() { return deg(norm(st.b - st.a)); }

    /* ---------- dibujo ---------- */
    function dibujar() {
      var A = pt(st.a), B = pt(st.b), P = pt(st.p);
      // piso del teatro: alfombra con viñeta
      var fondo = g.createRadialGradient(O[0], O[1] - 40, 40, O[0], O[1], 420);
      fondo.addColorStop(0, '#5a2230'); fondo.addColorStop(1, '#2a0f17');
      g.fillStyle = fondo; g.fillRect(0, 0, W, H);
      // filas de sillas alrededor (decoración), fuera del escenario
      for (var fila = 0; fila < 3; fila++) {
        var rr = RAD + 22 + fila * 20;
        for (var t = 0; t < 2 * Math.PI; t += 0.105 - fila * 0.012) {
          if (enArcoMenor(t)) continue;
          var q = [O[0] + rr * Math.cos(t), O[1] + rr * Math.sin(t)];
          if (q[0] < 6 || q[0] > W - 6 || q[1] < 6 || q[1] > H - 6) continue;
          g.save(); g.translate(q[0], q[1]); g.rotate(t + Math.PI / 2);
          g.fillStyle = '#8e2a3c'; g.beginPath(); g.roundRect ? g.roundRect(-6, -5, 12, 10, 3) : g.rect(-6, -5, 12, 10); g.fill();
          g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(-6, -5, 12, 3);
          g.restore();
        }
      }
      // platea (el círculo) y escenario (segmento circular de madera)
      g.save(); g.beginPath(); g.arc(O[0], O[1], RAD, 0, 2 * Math.PI); g.fillStyle = '#3d1620'; g.fill(); g.restore();
      g.save(); g.beginPath(); g.moveTo(A[0], A[1]); g.arc(O[0], O[1], RAD, st.a, st.b, false); g.closePath();
      var mad = g.createLinearGradient(A[0], A[1], B[0], B[1]); mad.addColorStop(0, '#b07a42'); mad.addColorStop(.5, '#d6a465'); mad.addColorStop(1, '#a8723c');
      g.fillStyle = mad; g.fill(); g.clip();
      g.strokeStyle = 'rgba(90,55,20,.35)'; g.lineWidth = 1; for (var k = -400; k < 400; k += 11) { g.beginPath(); g.moveTo(O[0] + k, 0); g.lineTo(O[0] + k + 200, H); g.stroke(); }
      // foco de luz sobre el escenario
      var M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], c = pt((st.a + st.b) / 2 + (norm(st.b - st.a) > Math.PI ? Math.PI : 0));
      var luz = g.createRadialGradient(M[0], M[1], 5, M[0], M[1], 140); luz.addColorStop(0, 'rgba(255,240,190,.55)'); luz.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = luz; g.fillRect(0, 0, W, H);
      g.restore();
      // telón sobre el arco del escenario
      g.save(); g.strokeStyle = '#b3122c'; g.lineWidth = 9; g.beginPath(); g.arc(O[0], O[1], RAD + 4, st.a, st.b, false); g.stroke();
      g.strokeStyle = 'rgba(255,200,120,.6)'; g.lineWidth = 1.5; g.setLineDash([3, 5]); g.beginPath(); g.arc(O[0], O[1], RAD + 8.5, st.a, st.b, false); g.stroke(); g.restore();
      // borde del escenario (la cuerda AB)
      g.save(); g.strokeStyle = '#f3d9a3'; g.lineWidth = 4; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.restore();
      // circunferencia (la geometría)
      g.save(); g.strokeStyle = 'rgba(255,235,200,.55)'; g.lineWidth = 1.6; g.setLineDash([2, 6]); g.beginPath(); g.arc(O[0], O[1], RAD, 0, 2 * Math.PI); g.stroke(); g.restore();
      // ángulo central
      if (st.verCentral) { var mostrarNum = st.prueba < 3;
        g.save(); g.strokeStyle = '#7fd3dc'; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(O[0], O[1]); g.lineTo(B[0], B[1]); g.stroke();
        g.fillStyle = 'rgba(127,211,220,.22)'; g.beginPath(); g.moveTo(O[0], O[1]); g.arc(O[0], O[1], 44, st.a, st.b, false); g.closePath(); g.fill(); g.stroke();
        g.restore();
        punto(O, '#7fd3dc'); etiqueta('O', O[0] + 14, O[1] + 16, '#bfeef3');
        if (mostrarNum) burbuja(fmt(angCentral(), 1) + '°', pt((st.a + st.b) / 2 + 0)[0] * 0 + O[0] + 70 * Math.cos(st.a + norm(st.b - st.a) / 2), O[1] + 70 * Math.sin(st.a + norm(st.b - st.a) / 2), '#7fd3dc', '#0d3b41');
      }
      // prueba: diámetro por P y triángulos isósceles
      if (st.prueba > 0) dibujarPrueba(A, B, P);
      // cono de visión del espectador
      g.save(); var cono = g.createLinearGradient(P[0], P[1], M[0], M[1]); cono.addColorStop(0, 'rgba(255,224,120,.55)'); cono.addColorStop(1, 'rgba(255,224,120,.08)');
      g.fillStyle = cono; g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,224,120,.95)'; g.lineWidth = 2; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(P[0], P[1]); g.lineTo(B[0], B[1]); g.stroke(); g.restore();
      // transportador en el espectador
      transportador(P, A, B);
      espectador(P);
      punto(A, '#f3d9a3'); punto(B, '#f3d9a3');
      etiqueta('A', A[0] + (A[0] - O[0]) * .13, A[1] + (A[1] - O[1]) * .13, '#ffe9c2');
      etiqueta('B', B[0] + (B[0] - O[0]) * .13, B[1] + (B[1] - O[1]) * .13, '#ffe9c2');
      etiqueta('P', P[0] + (P[0] - O[0]) * .2, P[1] + (P[1] - O[1]) * .2, '#fff');
      if (st.libreAB) { manija(A); manija(B); }
      manija(P, true);
    }
    function dibujarPrueba(A, B, P) {
      var Q = [2 * O[0] - P[0], 2 * O[1] - P[1]];
      g.save(); g.lineWidth = 2;
      g.strokeStyle = '#ffffff'; g.setLineDash([7, 5]); g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(Q[0], Q[1]); g.stroke(); g.setLineDash([]);
      if (st.prueba >= 2) {
        // radios iguales: OA, OB, OP
        [A, B, P].forEach(function (X) { g.strokeStyle = '#7fd3dc'; g.beginPath(); g.moveTo(O[0], O[1]); g.lineTo(X[0], X[1]); g.stroke(); marca(O, X); });
        g.fillStyle = 'rgba(255,140,120,.18)'; g.beginPath(); g.moveTo(O[0], O[1]); g.lineTo(P[0], P[1]); g.lineTo(A[0], A[1]); g.closePath(); g.fill();
        g.fillStyle = 'rgba(140,200,255,.18)'; g.beginPath(); g.moveTo(O[0], O[1]); g.lineTo(P[0], P[1]); g.lineTo(B[0], B[1]); g.closePath(); g.fill();
      }
      if (st.prueba >= 3) {
        arcoAng(P, A, Q, 30, '#ff8c78', 'α'); arcoAng(A, P, O, 30, '#ff8c78', 'α');
        arcoAng(P, Q, B, 38, '#8cc8ff', 'β'); arcoAng(B, O, P, 30, '#8cc8ff', 'β');
      }
      if (st.prueba >= 4) { arcoAng(O, A, Q, 34, '#ff8c78', '2α'); arcoAng(O, Q, B, 50, '#8cc8ff', '2β'); }
      g.restore();
      punto(O, '#7fd3dc');
    }
    function arcoAng(V, X, Y, r, col, txt) {
      var a0 = Math.atan2(X[1] - V[1], X[0] - V[0]), a1 = Math.atan2(Y[1] - V[1], Y[0] - V[0]), d = a1 - a0;
      while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
      g.save(); g.strokeStyle = col; g.lineWidth = 2.4; g.beginPath(); g.arc(V[0], V[1], r, a0, a0 + d, d < 0); g.stroke(); g.restore();
      var am = a0 + d / 2; etiqueta(txt, V[0] + (r + 13) * Math.cos(am), V[1] + (r + 13) * Math.sin(am), col, 15);
    }
    function marca(a, b) { var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(u[0], u[1]); u = [u[0] / l * 6, u[1] / l * 6]; g.save(); g.strokeStyle = '#7fd3dc'; g.lineWidth = 2; g.beginPath(); g.moveTo(m[0] - u[1], m[1] + u[0]); g.lineTo(m[0] + u[1], m[1] - u[0]); g.stroke(); g.restore(); }
    function transportador(P, A, B) {
      var ua = Math.atan2(A[1] - P[1], A[0] - P[0]), ub = Math.atan2(B[1] - P[1], B[0] - P[0]), d = ub - ua;
      while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
      var mid = ua + d / 2, r = 46;
      g.save(); g.translate(P[0], P[1]);
      // media luna transparente del transportador, centrada en la bisectriz
      g.fillStyle = 'rgba(230,245,255,.28)'; g.strokeStyle = 'rgba(230,245,255,.85)'; g.lineWidth = 1.2;
      g.beginPath(); g.arc(0, 0, r, mid - Math.PI / 2, mid + Math.PI / 2); g.closePath(); g.fill(); g.stroke();
      for (var k = -90; k <= 90; k += 10) { var t = mid + rad(k), l = k % 30 === 0 ? 9 : 5; g.beginPath(); g.moveTo((r - l) * Math.cos(t), (r - l) * Math.sin(t)); g.lineTo(r * Math.cos(t), r * Math.sin(t)); g.stroke(); }
      g.strokeStyle = '#ffd24a'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r - 13, ua, ua + d, d < 0); g.stroke();
      g.restore();
      if (st.etapa > 0) burbuja(fmt(angInscrito(), 1) + '°', P[0] + (r + 30) * Math.cos(mid), P[1] + (r + 30) * Math.sin(mid), '#ffd24a', '#3a2a00');
    }
    function espectador(P) {
      var t = Math.atan2(O[1] - P[1], O[0] - P[0]);
      g.save(); g.translate(P[0], P[1]); g.rotate(t);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(3, 3, 13, 15, 0, 0, 7); g.fill();
      g.fillStyle = '#2f6e8f'; g.beginPath(); g.ellipse(0, 0, 9, 14, 0, 0, 7); g.fill();
      g.fillStyle = '#e8b48c'; g.beginPath(); g.arc(1, 0, 6.5, 0, 7); g.fill();
      g.fillStyle = '#3b2a1e'; g.beginPath(); g.arc(-1, 0, 6.5, Math.PI / 2, Math.PI * 1.5); g.fill();
      g.restore();
    }
    function punto(p, col) { g.save(); g.fillStyle = col; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(p[0], p[1], 4.5, 0, 7); g.fill(); g.stroke(); g.restore(); }
    function manija(p, viva) {
      g.save(); g.strokeStyle = viva ? '#ffd24a' : '#9cc8ff'; g.lineWidth = 2; g.fillStyle = viva ? 'rgba(255,210,74,.15)' : 'rgba(156,200,255,.15)';
      var s = viva ? 1 + 0.12 * Math.sin(performance.now() / 300) : 1;
      g.beginPath(); g.arc(p[0], p[1], 16 * s, 0, 7); g.fill(); g.stroke(); g.restore();
    }
    function etiqueta(t, x, y, col, tam) { g.save(); g.font = 'italic ' + (tam || 20) + 'px "Palatino Linotype",Palatino,Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = 'rgba(30,8,14,.85)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); g.restore(); }
    function burbuja(t, x, y, col, tinta) {
      g.save(); g.font = '700 15px system-ui,-apple-system,"Segoe UI",sans-serif'; var w = g.measureText(t).width + 16;
      g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
      g.beginPath(); if (g.roundRect) g.roundRect(x - w / 2, y - 13, w, 26, 13); else g.rect(x - w / 2, y - 13, w, 26); g.fill();
      g.shadowColor = 'transparent'; g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + .5); g.restore();
    }

    /* ---------- arrastre ---------- */
    var arr = null;
    function evPt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / esc, (e.clientY - r.top) / esc]; }
    function cerca(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) < 24; }
    cv.addEventListener('pointerdown', function (e) {
      var p = evPt(e);
      if (cerca(p, pt(st.p))) arr = 'p'; else if (st.libreAB && cerca(p, pt(st.a))) arr = 'a'; else if (st.libreAB && cerca(p, pt(st.b))) arr = 'b';
      if (arr) { cv.setPointerCapture(e.pointerId); e.preventDefault(); }
    });
    cv.addEventListener('pointermove', function (e) {
      var p = evPt(e), t = Math.atan2(p[1] - O[1], p[0] - O[0]);
      if (!arr) { cv.style.cursor = (cerca(p, pt(st.p)) || (st.libreAB && (cerca(p, pt(st.a)) || cerca(p, pt(st.b))))) ? 'grab' : 'default'; return; }
      if (arr === 'p') { if (st.pDentro || !enArcoMenor(t)) st.p = t; }
      else if (arr === 'a') { var nb = norm(st.b - t); if (nb > rad(15) && nb < rad(345) && !enEntre(st.p, t, st.b)) st.a = t; }
      else if (arr === 'b') { var na = norm(t - st.a); if (na > rad(15) && na < rad(345) && !enEntre(st.p, st.a, t)) st.b = t; }
      alMover();
    });
    function enEntre(t, a, b) { return norm(t - a) < norm(b - a); }
    function fin() { arr = null; }
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);

    /* ---------- etapas ---------- */
    var alMover = function () {};
    function boton(txt, fn, cls) { var b = h('button', 'rc2-btn' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function ir(i) {
      st.etapa = i; st.maxVista = Math.max(st.maxVista || 0, i); guardar();
      Array.prototype.forEach.call(pasosNav.children, function (li, k) { li.className = k === i ? 'actual' : 'visto'; });
      st.verCentral = i >= 2 && i !== 0; st.libreAB = i >= 3; st.pDentro = false; st.prueba = 0; alMover = function () {};
      texto.innerHTML = '';
      [etapa1, etapa2, etapa3, etapa4, etapa5][i]();
      dibujar();
    }
    function etapa1() {
      st.verCentral = false;
      texto.appendChild(h('div', 'rc2-p', '<p class="rc2-gran">En este teatro circular el escenario es el tramo <i>AB</i>. Cada espectador lo ve bajo un ángulo: el que forman sus líneas de vista a los extremos.</p><p><b>¿Desde qué asiento se ve el escenario más ancho, con un ángulo mayor?</b></p>'));
      var ops = h('div', 'rc2-ops');
      [['cerca', 'Desde un asiento cerca del escenario'], ['frente', 'Desde el asiento de enfrente, el más lejano'], ['igual', 'Da lo mismo: todos lo ven igual']].forEach(function (o) {
        ops.appendChild(boton(o[1], function () { st.apuesta = o[0]; guardar(); ir(1); }, 'op' + (st.apuesta === o[0] ? ' elegida' : '')));
      });
      texto.appendChild(ops);
      texto.appendChild(h('p', 'rc2-nota', 'Apueste sin pensarlo mucho: en el siguiente paso lo va a comprobar.'));
    }
    function etapa2() {
      st.notas = st.notas || [];
      texto.appendChild(h('div', 'rc2-p', '<p>Usted apostó: <b>' + ({ cerca: 'cerca del escenario', frente: 'el asiento de enfrente', igual: 'da lo mismo' }[st.apuesta] || '—') + '</b>.</p><p>Arrastre al espectador <i>P</i> por las sillas. El transportador mide su ángulo de visión. <b>Anote al menos tres asientos bien separados.</b></p>'));
      var tabla = h('table', 'rc2-tabla', '<thead><tr><th>Asiento</th><th>Ángulo ∡APB</th></tr></thead><tbody></tbody>');
      var tb = tabla.querySelector('tbody');
      var anotar = boton('📌 Anotar este asiento', function () {
        var a = angInscrito();
        if (st.notas.some(function (n) { return Math.abs(norm(n.t - st.p + Math.PI) - Math.PI) < rad(25); })) { aviso.textContent = 'Ese asiento está muy cerca de uno ya anotado: muévase más.'; return; }
        st.notas.push({ t: st.p, a: a }); pintarTabla(); aviso.textContent = '';
      });
      var aviso = h('p', 'rc2-aviso');
      var insiste = false, sigue = boton('¿Qué observa? →', function () { if (st.notas.length < 3 && !insiste) { insiste = true; aviso.textContent = 'Conviene anotar al menos 3 asientos (lleva ' + st.notas.length + '). Si quiere seguir de todos modos, pulse otra vez.'; return; } ir(2); }, 'prim');
      
      function pintarTabla() { tb.innerHTML = st.notas.map(function (n, i) { return '<tr><td>' + (i + 1) + '</td><td>' + fmt(n.a, 1) + '°</td></tr>'; }).join(''); }
      pintarTabla();
      texto.appendChild(anotar); texto.appendChild(tabla); texto.appendChild(aviso); texto.appendChild(sigue);
    }
    function etapa3() {
      var vals = (st.notas || []).map(function (n) { return fmt(n.a, 1) + '°'; }).join(', ');
      texto.appendChild(h('div', 'rc2-p', '<p>Sus medidas: <b>' + (vals || '—') + '</b>. Todos los asientos ven el escenario con <b>el mismo ángulo</b>. ' + (st.apuesta === 'igual' ? '¡Su apuesta era correcta!' : 'La intuición engaña: el de enfrente está más lejos, pero el escenario no se le ve más angosto.') + '</p><p>Ahora mire el ángulo que forma el escenario visto <b>desde el centro O</b> (en azul). ¿Qué relación tiene con el del espectador?</p>'));
      var ops = h('div', 'rc2-ops'), msg = h('p', 'rc2-aviso');
      [['igual', 'Son iguales'], ['mitad', 'El del espectador es la mitad del central'], ['doble', 'El del espectador es el doble del central']].forEach(function (o) {
        ops.appendChild(boton(o[1], function () {
          if (o[0] === 'mitad') { msg.className = 'rc2-ok'; msg.innerHTML = '¡Exacto! ' + fmt(angInscrito(), 1) + '° es la mitad de ' + fmt(angCentral(), 1) + '°. Veamos <b>por qué</b>.'; porQue(); }
          else { msg.className = 'rc2-aviso'; msg.textContent = 'Compare los dos números de las burbujas: ' + fmt(angInscrito(), 1) + '° y ' + fmt(angCentral(), 1) + '°.'; }
        }, 'op'));
      });
      texto.appendChild(ops); texto.appendChild(msg);
      var cajaPq = h('div', 'rc2-porque'); texto.appendChild(cajaPq);
      function porQue() {
        var PASOS = ['Trace el diámetro que pasa por el espectador <i>P</i> y el centro <i>O</i>.',
          '<i>OA</i>, <i>OB</i> y <i>OP</i> son radios: los triángulos <i>OPA</i> y <i>OPB</i> son <b>isósceles</b>.',
          'En un isósceles los ángulos de la base son iguales: α en <i>P</i> y en <i>A</i>; β en <i>P</i> y en <i>B</i>.',
          'El ángulo exterior en <i>O</i> de cada triángulo es la suma de los dos interiores lejanos: 2α y 2β. Así, el central mide 2α + 2β = 2(α + β), el doble del ángulo en <i>P</i>.'];
        cajaPq.innerHTML = '<ol></ol>';
        var ol = cajaPq.querySelector('ol'), k = 0;
        var b = boton('Siguiente paso de la prueba ▸', function () {
          if (k < PASOS.length) { ol.appendChild(h('li', null, PASOS[k])); k++; st.prueba = k; dibujar(); }
          if (k >= PASOS.length) { b.remove(); cajaPq.appendChild(boton('Ver el teorema →', function () { ir(3); }, 'prim')); }
        }, 'prim');
        cajaPq.appendChild(b);
        b.click();
      }
    }
    function etapa4() {
      var caja = null, x = raiz.nextElementSibling;
      while (x && x.tagName !== 'H2') { if (x.matches && x.matches('.caja.teorema[id]')) { caja = x; break; } x = x.nextElementSibling; }
      var enlace = caja ? ' <a href="#' + caja.id + '">(Teorema ' + (caja.querySelector('.bnum') ? caja.querySelector('.bnum').textContent.replace('Teorema ', '') : '') + ' en el texto)</a>' : '';
      texto.appendChild(h('div', 'rc2-teorema', '<div class="rc2-tt">Teorema del ángulo inscrito' + enlace + '</div><p>Un ángulo inscrito mide <b>la mitad</b> del ángulo central que abarca el mismo arco. En particular, todos los ángulos inscritos que abarcan el mismo arco son iguales.</p>'));
      texto.appendChild(h('p', null, 'Ahora también puede mover <i>A</i> y <i>B</i> (círculos azules). Cambie el escenario y compruebe que la relación nunca falla.'));
      texto.appendChild(h('p', 'rc2-nota', 'La prueba de arriba supone que <i>O</i> queda dentro del ángulo. El libro trata también los casos en que <i>O</i> está sobre un lado o fuera.'));
      texto.appendChild(boton('A los retos →', function () { ir(4); }, 'prim'));
    }
    function etapa5() {
      st.verCentral = true; st.libreAB = true;
      var RETOS = [
        ['Escenario a 90°', 'Mueva <i>A</i> o <i>B</i> para que todos los espectadores vean el escenario con un ángulo recto.', function () { return Math.abs(angInscrito() - 90) < 0.8; }, '¡Recto! <i>AB</i> es un <b>diámetro</b>: el ángulo inscrito en una semicircunferencia es recto (teorema de Tales).'],
        ['Un ángulo exacto: 35°', 'Ajuste el escenario para que el ángulo de visión sea 35°. ¿Cuánto debe medir el central?', function () { return Math.abs(angInscrito() - 35) < 0.4; }, '¡35°! El central quedó en 70°: el doble.'],
        ['Del otro lado', 'Ahora el espectador puede subirse al escenario (al arco <i>AB</i>). ¿Cuánto suman el ángulo desde allí y el de la platea?', null, '']
      ];
      var lista = h('div', 'rc2-retos');
      RETOS.forEach(function (r, i) {
        var d = h('div', 'rc2-reto' + (st.retos[i] ? ' hecho' : ''), '<b>' + (st.retos[i] ? '✔ ' : '') + r[0] + '</b><p>' + r[1] + '</p>');
        if (i === 2) {
          var bt = boton('Subirlo al escenario', function () {
            st.pDentro = true; var ant = angInscrito(); st.memo = ant; st.p = st.a + norm(st.b - st.a) / 2; dibujar();
            var lab = h('label', 'rc2-resp', 'Suma de los dos ángulos: <input type="text" inputmode="decimal"> ° ');
            var ok = boton('Comprobar', function () {
              var x = parseFloat(lab.querySelector('input').value.replace(',', '.'));
              if (Math.abs(x - 180) < 0.6) { st.retos[2] = true; guardar(); d.classList.add('hecho'); d.querySelector('b').textContent = '✔ ' + r[0]; fb.innerHTML = '¡180°! Desde los dos arcos se ven ángulos <b>suplementarios</b>: por eso los cuadriláteros inscritos tienen ángulos opuestos que suman 180°.'; fb.className = 'rc2-ok'; todos(); }
              else { fb.textContent = 'Mida: desde la platea se veía ' + fmt(st.memo, 1) + '°; desde el escenario, ' + fmt(angInscrito(), 1) + '°.'; fb.className = 'rc2-aviso'; }
            }, 'prim');
            lab.appendChild(ok); d.appendChild(lab); bt.remove();
          });
          var fb = h('p', 'rc2-aviso');
          d.appendChild(bt); d.appendChild(fb);
        }
        lista.appendChild(d);
      });
      texto.appendChild(lista);
      var fin2 = h('p', 'rc2-ok'); fin2.hidden = true; texto.appendChild(fin2);
      function todos() { if (st.retos.every(Boolean)) { fin2.hidden = false; fin2.innerHTML = '🏆 ¡Recorrido completo! Siga con los ejemplitos al final de la sección.'; } }
      alMover = function () {
        RETOS.forEach(function (r, i) {
          if (r[2] && !st.retos[i] && r[2]()) {
            st.retos[i] = true; guardar();
            var d = lista.children[i]; d.classList.add('hecho'); d.querySelector('b').textContent = '✔ ' + r[0]; d.appendChild(h('p', 'rc2-ok', r[3])); todos();
          }
        });
      };
      todos();
    }

    ajustar();
    window.addEventListener('resize', function () { ajustar(); dibujar(); });
    ir(Math.min(st.etapa, 4));
    // animación suave de la manija viva solo mientras se ve
    var vivo = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { vivo = e.isIntersecting; if (vivo) bucle(); }); }).observe(cv);
    function bucle() { if (!vivo) return; if (!arr) dibujar(); setTimeout(function () { requestAnimationFrame(bucle); }, 60); }
    alMoverBase();
    function alMoverBase() { var am = function () { alMover(); dibujar(); }; cv.addEventListener('pointermove', function () { if (arr) am(); }); }
  };

  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll('.recorrido[data-sec]'), function (el) {
      var f = R[el.getAttribute('data-sec')];
      if (!f || el.dataset.listo) return;
      el.dataset.listo = '1';
      try { f(el); } catch (e) { if (window.console) console.error('recorrido', e); }
    });
  }
  window.RECORRIDOS = R; window.RECORRIDOS_INICIAR = iniciar;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
