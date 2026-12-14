/* Geometría Básica — los problemas de cada capítulo como escenas vivas con un reto.
   Cada .pvivo[data-pv] recibe un lienzo dibujado (cielo, arena, agua, sombras), controles y
   una meta; al cumplirla se celebra y se ofrece la idea geométrica que hay detrás. */
(function () {
  'use strict';
  var PV = {};
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var lento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COL = { tinta: '#1d2420', verde: '#006633', verdeO: '#004824', teal: '#006e78', ambar: '#c47800', rojo: '#b22222', azul: '#1955a0', papel: '#fffdf7' };

  /* ---------- utilidades ---------- */
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function fmt(x, d) { d = d == null ? 1 : d; var s = (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d); return s.replace('.', ','); }
  function rad(g) { return g * Math.PI / 180; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* lienzo que se adapta al ancho y trabaja en coordenadas lógicas de 720 de ancho */
  function Lienzo(cont, ratio) {
    var c = h('canvas', 'pv-canvas');
    cont.appendChild(c);
    var L = { c: c, g: c.getContext('2d'), W: 720, H: Math.round(720 * ratio), esc: 1 };
    L.ajustar = function () {
      var w = Math.max(280, Math.min(cont.clientWidth || 720, 900));
      L.esc = w / L.W;
      c.style.width = w + 'px'; c.style.height = Math.round(L.H * L.esc) + 'px';
      c.width = Math.round(w * DPR); c.height = Math.round(L.H * L.esc * DPR);
      L.g.setTransform(DPR * L.esc, 0, 0, DPR * L.esc, 0, 0);
    };
    L.punto = function (ev) {
      var r = c.getBoundingClientRect();
      return [(ev.clientX - r.left) / L.esc, (ev.clientY - r.top) / L.esc];
    };
    L.ajustar();
    window.addEventListener('resize', function () { L.ajustar(); if (L.dibujar) L.dibujar(); });
    return L;
  }
  /* arrastre de "manijas": lista de {p:[x,y], r, mover(p)} */
  function arrastre(L, manijas, alMover) {
    var activa = null;
    L.c.addEventListener('pointerdown', function (e) {
      var p = L.punto(e), mejor = null, md = 1e9;
      manijas().forEach(function (m) { var d = dist(p, m.p); if (d < (m.r || 22) && d < md) { md = d; mejor = m; } });
      if (!mejor) return;
      activa = mejor; L.c.setPointerCapture(e.pointerId); e.preventDefault();
      L.c.classList.add('arrastrando');
    });
    L.c.addEventListener('pointermove', function (e) {
      var p = L.punto(e);
      if (activa) { activa.mover(p); if (alMover) alMover(); return; }
      var sobre = manijas().some(function (m) { return dist(p, m.p) < (m.r || 22); });
      L.c.style.cursor = sobre ? 'grab' : 'default';
    });
    function fin() { activa = null; L.c.classList.remove('arrastrando'); }
    L.c.addEventListener('pointerup', fin);
    L.c.addEventListener('pointercancel', fin);
  }
  /* armazón: título del reto, lienzo, controles, mensaje, idea */
  function Escena(cont, o) {
    cont.innerHTML = '';
    var cab = h('div', 'pv-cab', '<span class="pv-ic">🎯</span><div><b>' + o.reto + '</b>' + (o.sub ? '<small>' + o.sub + '</small>' : '') + '</div>');
    cont.appendChild(cab);
    var marco = h('div', 'pv-marco');
    cont.appendChild(marco);
    var L = Lienzo(marco, o.ratio || 0.52);
    var ctr = h('div', 'pv-ctr');
    cont.appendChild(ctr);
    var msg = h('div', 'pv-msg');
    cont.appendChild(msg);
    var E = { L: L, g: L.g, ctr: ctr, cont: cont, logrado: false };
    E.mensaje = function (t, tipo) { msg.innerHTML = t; msg.className = 'pv-msg' + (tipo ? ' ' + tipo : ''); };
    E.lograr = function (t) {
      E.mensaje('🎉 ' + t, 'ok');
      if (!E.logrado) { E.logrado = true; cont.classList.add('logrado'); if (idea) idea.hidden = false; }
    };
    E.deslizador = function (rot, min, max, paso, val, fn, unidad) {
      var lab = h('label', 'pv-desl');
      lab.innerHTML = '<span>' + rot + '</span><input type="range" min="' + min + '" max="' + max + '" step="' + paso + '" value="' + val + '"><b></b>';
      var inp = lab.querySelector('input'), b = lab.querySelector('b');
      function poner() { b.textContent = fmt(+inp.value, paso < 1 ? (paso < 0.1 ? 2 : 1) : 0) + (unidad || ''); fn(+inp.value); }
      inp.addEventListener('input', poner);
      ctr.appendChild(lab);
      lab.poner = function (v) { inp.value = v; poner(); };
      setTimeout(poner, 0);
      return lab;
    };
    E.boton = function (txt, fn, sec) { var b = h('button', 'pv-btn' + (sec ? ' sec' : ''), txt); b.type = 'button'; b.addEventListener('click', fn); ctr.appendChild(b); return b; };
    E.respuesta = function (rot, correcta, tol, unidad, fn) {
      var lab = h('label', 'pv-resp');
      lab.innerHTML = '<span>' + rot + '</span><input type="text" inputmode="decimal" placeholder="?"> <em>' + (unidad || '') + '</em>';
      var inp = lab.querySelector('input');
      var b = h('button', 'pv-btn', 'Comprobar'); b.type = 'button';
      lab.appendChild(b);
      b.addEventListener('click', function () {
        var v = parseFloat(String(inp.value).replace(',', '.'));
        if (!isFinite(v)) { E.mensaje('Escriba un número.', 'mal'); return; }
        var c = typeof correcta === 'function' ? correcta() : correcta;
        if (Math.abs(v - c) <= tol) fn(true, v); else fn(false, v, c);
      });
      ctr.appendChild(lab);
      return lab;
    };
    var idea = null;
    if (o.idea) {
      idea = h('details', 'pv-idea', '<summary>💡 La idea geométrica</summary><div>' + o.idea + '</div>');
      idea.hidden = !o.ideaVisible;
      cont.appendChild(idea);
      var ver = h('button', 'pv-ver', 'Ver la idea sin resolver el reto'); ver.type = 'button';
      ver.addEventListener('click', function () { idea.hidden = false; idea.open = true; ver.remove(); });
      cont.appendChild(ver);
      E.ver = ver;
    }
    return E;
  }

  /* ---------- pinceles: cielo, arena, agua, pasto, sombras ---------- */
  function cielo(g, w, h0, tarde) {
    var gr = g.createLinearGradient(0, 0, 0, h0);
    gr.addColorStop(0, tarde ? '#f2b06a' : '#8fc3e8'); gr.addColorStop(1, tarde ? '#fde7c4' : '#e9f4fb');
    g.fillStyle = gr; g.fillRect(0, 0, w, h0);
  }
  function sol(g, x, y, r) {
    var gr = g.createRadialGradient(x, y, 0, x, y, r * 3.2);
    gr.addColorStop(0, 'rgba(255,240,170,1)'); gr.addColorStop(.3, 'rgba(255,214,100,.85)'); gr.addColorStop(1, 'rgba(255,214,100,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3.2, 0, 7); g.fill();
    g.fillStyle = '#ffe48a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  function arena(g, y0, w, h0, sem) {
    var gr = g.createLinearGradient(0, y0, 0, h0);
    gr.addColorStop(0, '#ecd3a0'); gr.addColorStop(1, '#d8b578');
    g.fillStyle = gr; g.fillRect(0, y0, w, h0 - y0);
    var r = azar(sem || 7);
    g.fillStyle = 'rgba(150,110,50,.18)';
    for (var i = 0; i < 160; i++) { var x = r() * w, y = y0 + r() * (h0 - y0); g.fillRect(x, y, 1.6, 1.2); }
  }
  function pasto(g, x, y, w, hh, sem) {
    var gr = g.createLinearGradient(0, y, 0, y + hh);
    gr.addColorStop(0, '#9cc77f'); gr.addColorStop(1, '#6fa35a');
    g.fillStyle = gr; g.fillRect(x, y, w, hh);
    var r = azar(sem || 3);
    g.strokeStyle = 'rgba(40,90,30,.28)'; g.lineWidth = 1;
    for (var i = 0; i < 260; i++) { var px = x + r() * w, py = y + r() * hh; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (r() - .5) * 3, py - 3 - r() * 4); g.stroke(); }
  }
  function agua(g, x, y, w, hh, t, oscuro) {
    var gr = g.createLinearGradient(0, y, 0, y + hh);
    gr.addColorStop(0, oscuro ? '#3c86a8' : '#6fb3cf'); gr.addColorStop(1, oscuro ? '#25607d' : '#3f8aae');
    g.fillStyle = gr; g.fillRect(x, y, w, hh);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.3;
    for (var j = 0; j < hh / 14; j++) {
      var yy = y + 7 + j * 14;
      g.beginPath();
      for (var xx = x; xx <= x + w; xx += 6) {
        var yv = yy + Math.sin((xx + t * 40 + j * 37) / 22) * 1.8;
        if (xx === x) g.moveTo(xx, yv); else g.lineTo(xx, yv);
      }
      g.setLineDash([10, 18]); g.lineDashOffset = -t * 30 - j * 9; g.stroke(); g.setLineDash([]);
    }
  }
  function sombraSuave(g, f) { g.save(); g.shadowColor = 'rgba(40,30,10,.28)'; g.shadowBlur = 8; g.shadowOffsetX = 3; g.shadowOffsetY = 4; f(); g.restore(); }
  function etiqueta(g, txt, x, y, o) {
    o = o || {};
    g.save();
    g.font = (o.it === false ? '' : 'italic ') + (o.peso || '') + ' ' + (o.tam || 19) + 'px "Palatino Linotype",Palatino,Georgia,serif';
    g.textAlign = o.al || 'center'; g.textBaseline = 'middle';
    g.lineWidth = 4.5; g.strokeStyle = o.halo || 'rgba(255,253,247,.95)'; g.lineJoin = 'round';
    g.strokeText(txt, x, y); g.fillStyle = o.col || COL.tinta; g.fillText(txt, x, y);
    g.restore();
  }
  function rotulo(g, txt, x, y, col) {     // cartelito con fondo, para medidas
    g.save();
    g.font = '600 13.5px system-ui,-apple-system,"Segoe UI",sans-serif';
    var w = g.measureText(txt).width + 14;
    g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = col || COL.ambar; g.lineWidth = 1.3;
    redondo(g, x - w / 2, y - 12, w, 24, 7); g.fill(); g.stroke();
    g.fillStyle = col || '#8a5600'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + .5);
    g.restore();
  }
  function redondo(g, x, y, w, hh, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function linea(g, a, b, col, w, dash) { g.save(); g.strokeStyle = col; g.lineWidth = w || 2; if (dash) g.setLineDash(dash); g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.restore(); }
  function manija(g, p, col) {
    g.save();
    g.fillStyle = 'rgba(25,85,160,.16)'; g.strokeStyle = col || COL.azul; g.lineWidth = 2;
    g.beginPath(); g.arc(p[0], p[1], 11, 0, 7); g.fill(); g.stroke();
    g.fillStyle = col || COL.azul; g.beginPath(); g.arc(p[0], p[1], 3.5, 0, 7); g.fill();
    g.restore();
  }
  function azar(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function persona(g, x, y, esc, col) {   // figurita de pie con los pies en (x, y)
    esc = esc || 1;
    g.save(); g.translate(x, y); g.scale(esc, esc);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 0, 10, 3, 0, 0, 7); g.fill();
    g.strokeStyle = '#3b3027'; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-4, 0); g.lineTo(0, -16); g.lineTo(4, 0); g.stroke();
    g.fillStyle = col || '#c0603a'; redondo(g, -6, -34, 12, 20, 5); g.fill();
    g.beginPath(); g.moveTo(-5, -30); g.lineTo(-10, -18); g.moveTo(5, -30); g.lineTo(10, -19); g.stroke();
    g.fillStyle = '#e8b48c'; g.beginPath(); g.arc(0, -40, 6.5, 0, 7); g.fill();
    g.restore();
  }
  function animar(fn) {
    var vivo = true, t0 = performance.now();
    function cuadro(t) { if (!vivo) return; fn((t - t0) / 1000); requestAnimationFrame(cuadro); }
    requestAnimationFrame(cuadro);
    return function () { vivo = false; };
  }
  /* se anima solo mientras la escena está a la vista */
  function cuandoVisible(el, fn) {
    var parar = null;
    if (!('IntersectionObserver' in window) || lento) { fn(0); return; }
    new IntersectionObserver(function (ent) {
      ent.forEach(function (e) {
        if (e.isIntersecting && !parar) parar = animar(fn);
        else if (!e.isIntersecting && parar) { parar(); parar = null; }
      });
    }).observe(el);
  }

  window.PV = { reg: PV, h: h, fmt: fmt, rad: rad, dist: dist, clamp: clamp, lerp: lerp, Escena: Escena, arrastre: arrastre, cielo: cielo, sol: sol,
    arena: arena, pasto: pasto, agua: agua, sombraSuave: sombraSuave, etiqueta: etiqueta, rotulo: rotulo, redondo: redondo, linea: linea,
    manija: manija, azar: azar, persona: persona, animar: animar, cuandoVisible: cuandoVisible, COL: COL };

  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll('.pvivo[data-pv]'), function (el) {
      var f = PV[el.getAttribute('data-pv')];
      if (!f || el.dataset.listo) return;
      el.dataset.listo = '1';
      try {
        f(el);
        var prob = el.closest('.problema');
        if (prob) prob.classList.add('con-escena');
      } catch (e) { if (window.console) console.error('escena', el.getAttribute('data-pv'), e); }
    });
  }
  window.PV.iniciar = iniciar;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(iniciar, 0); });
  else setTimeout(iniciar, 0);
})();
