/* Presentación interactiva de clase — Geometría Básica (UdeA)
   Santiago Alzate Suárez · santiagoalzates.com
   Teclas: → / espacio / PgDn avanzan · ← / PgUp retroceden · F pantalla completa · P pizarra · O índice · D prueba completa · T mostrar toda la diapositiva · B pantalla negra */
(function () {
  'use strict';
  var W = 1280, H = 720;
  var escena = document.querySelector('.escena');
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var i = 0, frag = 0;
  var barra = document.querySelector('.barra-prog i'), num = document.querySelector('.num-diapo');

  /* ---------- escala: la diapositiva de 1280×720 llena la ventana ---------- */
  function escala() {
    var s = Math.min(window.innerWidth / W, (window.innerHeight - 0) / H);
    escena.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
    document.documentElement.style.setProperty('--s', s);
  }
  window.addEventListener('resize', escala); escala();

  /* ---------- ajuste: si el contenido no cabe, se reduce un poco; si la prueba es larga,
     no se achica más: el enunciado queda fijo y los pasos se desplazan solos ---------- */
  var KMIN = 0.86;
  function ajusta(sl) {
    if (sl._aj) return; sl._aj = 1; sl._desl = null;
    var c = sl.querySelector('.sc'); if (!c || c.classList.contains('sin-ajuste')) return;
    var dentro = c.firstElementChild; if (!dentro) return;
    var vista = sl.querySelector('.prueba:not(.plegada) .pvista');
    if (!vista) {   /* definición o ejemplo largo: se desliza el cuerpo de la caja */
      var bb = sl.querySelectorAll('.caja .bbody'); bb = bb[bb.length - 1];
      if (bb && (bb.querySelector('.f') || sl.querySelector('.idea-c'))) {
        if (!bb.querySelector('.dz')) { var w = document.createElement('div'); w.className = 'dz'; while (bb.firstChild) w.appendChild(bb.firstChild); bb.appendChild(w); }
        vista = bb;
      }
    }
    if (vista) { vista.style.height = ''; vista.firstElementChild.style.transform = ''; }
    dentro.style.marginTop = ''; sl.querySelectorAll('.columna').forEach(function (z) { z.style.height = ''; z.firstElementChild.style.transform = ''; });
    dentro.style.width = ''; dentro.style.transform = '';
    var disp = c.clientHeight, alto = dentro.scrollHeight, ancho = c.clientWidth, an = dentro.scrollWidth;
    var k = Math.min(1, disp / alto, ancho / an);
    var col = sl.querySelector('.cols > div:first-child') || (vista && dentro);
    if (vista && col && k < KMIN) {
      k = KMIN; dentro.style.width = (100 / k) + '%';
      var esc = vista.getBoundingClientRect().width / vista.offsetWidth || 1;
      var h = disp / k - (vista.getBoundingClientRect().top - dentro.getBoundingClientRect().top) / esc - (vista.classList.contains('bbody') ? 22 : 4);
      if (sl.querySelector('.prueba.plegada') || (h < 270 && vista.classList.contains('pvista'))) {  /* enunciado largo: se desplaza la columna completa */
        if (!col.querySelector(':scope > .dz')) { var z = document.createElement('div'); z.className = 'dz'; while (col.firstChild) z.appendChild(col.firstChild); col.appendChild(z); }
        vista = col; vista.classList.add('columna'); h = disp / k - 2;
      }
      vista.style.height = h + 'px'; sl._desl = { v: vista, ol: vista.firstElementChild, h: h };
    }
    if (k < 0.995 && !sl._desl) {  /* al achicar, los renglones se alargan y a veces cabe con menos reducción */
      for (var q = Math.min(1, k + 0.32); q > k; q -= 0.03) { dentro.style.width = (100 / q) + '%'; if (dentro.scrollHeight * q <= disp && dentro.scrollWidth * q <= ancho + 1) { k = q; break; } }
    }
    if (k < 0.995) { k = Math.max(k, 0.55); dentro.style.transform = 'scale(' + k + ')'; dentro.style.transformOrigin = 'top left'; dentro.style.width = (100 / k) + '%'; }
    /* contenido corto: se baja un poco para que no quede pegado arriba */
    if (sl.matches('.bloque,.s-texto') && !sl._desl) {
      var sobra = disp - dentro.scrollHeight * k;
      if (sobra > 60) dentro.style.marginTop = Math.min(120, sobra * 0.3) + 'px';
    }
  }
  /* mantiene a la vista el último paso descubierto */
  function desliza(sl) {
    var d = sl._desl; if (!d) return;
    var vis = d.ol.querySelectorAll('.f.vis'), u = vis[vis.length - 1], y = 0;
    if (u) { var b = 0, e = u; while (e && e !== d.ol) { b += e.offsetTop; e = e.offsetParent; } y = Math.max(0, b + u.offsetHeight - d.h + 6); }
    d.ol.style.transform = 'translateY(' + (-y) + 'px)';
    d.v.classList.toggle('corrida', y > 0);
  }
  /* letras que nombra el paso actual: se resaltan en la figura */
  function puntosDe(e) {
    var t = {};
    e.querySelectorAll('annotation').forEach(function (a) {
      var x = a.textContent.replace(/\\(?:text|mathcal|mathrm|operatorname)\s*\{[^}]*\}/g, ' ').replace(/\\ell/g, ' ℓ ').replace(/\\(alpha|beta|gamma)/g, ' «$1» ').replace(/\\[a-zA-Z]+/g, ' ');
      (x.match(/[A-Zℓ]['′]?(?:_\{?\w\}?)?|«\w+»/g) || []).forEach(function (l) { t[l.replace(/[{}′']/g, function (c) { return c === '′' ? "'" : c === "'" ? "'" : ''; })] = 1; });
    });
    return t;
  }
  function resalta(sl, F) {
    var et = sl.querySelectorAll('.figu g.etq'); if (!et.length) return;
    var act = F[frag - 1], fin = frag >= F.length, t = act && !fin && act.closest('.pasos-d') ? puntosDe(act) : {};
    et.forEach(function (g) {
      var x = (g.getAttribute('data-tex') || '').replace(/[{}\s]/g, '').replace('\\ell', 'ℓ').replace(/^\\(alpha|beta|gamma)$/, '«$1»');
      g.classList.toggle('cita', !!t[x]);
    });
  }

  function frags(sl) { return Array.prototype.filter.call(sl.querySelectorAll('.f'), function (e) { return !e.closest('.plegada'); }); }
  function muestra(n, f, sinAnim) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach(function (s, k) { s.classList.toggle('activa', k === n); s.classList.toggle('antes', k < n); });
    var sl = slides[n]; i = n;
    ajusta(sl);
    var F = frags(sl); if (f === 'fin') f = F.length; frag = Math.max(0, Math.min(F.length, f || 0));
    F.forEach(function (e, k) { e.classList.toggle('vis', k < frag); e.classList.toggle('ultimo', k === frag - 1); });
    var pr = sl.querySelector('.prueba'), P = pr ? F.filter(function (e) { return pr.contains(e) && e.classList.contains('paso'); }) : [];
    if (P.length > 1) {
      var v = P.filter(function (e) { return e.classList.contains('vis'); }).length, t = pr.querySelector('.ptit');
      t.setAttribute('data-cuenta', v ? v + ' / ' + P.length : '');
      pr.classList.toggle('enfoque', v > 0 && v < P.length);
    }
    var im = sl.querySelectorAll('.pila img');
    if (im.length) { var et = '0'; F.forEach(function (e, k) { if (k < frag && e.hasAttribute('data-etapa')) et = e.getAttribute('data-etapa'); }); im.forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-etapa') === et); }); }
    desliza(sl); resalta(sl, F);
    if (barra) barra.style.width = (100 * (n + 1) / slides.length) + '%';
    if (num) num.textContent = (n + 1) + ' / ' + slides.length;
    try { history.replaceState(null, '', '#' + (n + 1)); } catch (e) {}
    sl.dispatchEvent(new CustomEvent('entra'));
    document.body.classList.toggle('en-portada', sl.classList.contains('portada') || sl.classList.contains('oscura'));
  }
  function sig() { var F = frags(slides[i]); if (frag < F.length) { frag++; muestra(i, frag); } else if (i < slides.length - 1) muestra(i + 1, 0); }
  function ant() { if (frag > 0) { frag--; muestra(i, frag); } else if (i > 0) muestra(i - 1, 'fin'); }
  /* pruebas plegadas: «Solo la idea» y «Para leer en casa» */
  function pliega() {
    var sl = slides[i], p = sl.querySelector('.prueba.plegable, .prueba.plegada'); if (!p) return;
    var abre = p.classList.contains('plegada'), idea = sl.querySelector('.idea-c');
    p.classList.add('plegable'); p.classList.toggle('plegada', !abre); if (idea) idea.style.display = abre ? 'none' : '';
    var bt = sl.querySelector('.ver-prueba'); (abre || !idea ? p : idea).querySelector('.ptit').appendChild(bt);
    bt.textContent = abre ? 'Volver a la idea' : 'Ver la prueba completa';
    if (idea) idea.querySelectorAll('.paso').forEach(function (e) { e.classList.toggle('f', !abre); });
    sl._aj = 0; var d = sl.querySelector('.sc > *'); d.style.transform = d.style.width = d.style.marginTop = '';
    muestra(i, 0); if (!abre) muestra(i, 'fin');
  }
  document.querySelectorAll('.ver-prueba').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); pliega(); b.blur(); }); });
  function todo() { var n = frags(slides[i]).length; muestra(i, frag < n ? n : 0); }
  window.Clase = { todo: todo, sig: sig, ant: ant, ir: function (n) { muestra(n, 0); }, actual: function () { return slides[i]; } };

  function enInteractivo(t) { return t && t.closest && t.closest('input,textarea,select,button,a,.applet,.act,.quizc,.pizarra,.widget,svg,.no-avanza'); }
  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
    if (document.body.classList.contains('pizarra-on') && e.key !== 'Escape' && e.key.toLowerCase() !== 'p') return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'ArrowDown') { e.preventDefault(); sig(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp') { e.preventDefault(); ant(); }
    else if (k === 'Home') muestra(0, 0);
    else if (k === 'End') muestra(slides.length - 1, 'fin');
    else if (k === 'f' || k === 'F') pantalla();
    else if (k === 'o' || k === 'O') indice();
    else if (k === 't' || k === 'T') todo();
    else if (k === 'd' || k === 'D') pliega();
    else if (k === 'b' || k === 'B' || k === '.') document.body.classList.toggle('negro');
    else if (k === 'Escape') { document.body.classList.remove('negro'); cierraIndice(); }
  });
  /* clic en una zona vacía de la diapositiva: avanzar (clic derecho o en la mitad izquierda: retroceder) */
  escena.addEventListener('click', function (e) {
    if (enInteractivo(e.target) || document.body.classList.contains('pizarra-on')) return;
    var r = escena.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.12) ant(); else sig();
  });
  /* deslizar con el dedo */
  var t0 = null;
  escena.addEventListener('touchstart', function (e) { if (enInteractivo(e.target)) { t0 = null; return; } t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  escena.addEventListener('touchend', function (e) {
    if (!t0) return; var dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1];
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) sig(); else ant(); }
    t0 = null;
  });

  /* Pantalla completa. Safari de iPhone no permite pantalla completa de una página:
     allí se esconde el botón y la tecla F no hace nada (antes lanzaba un error). */
  var raiz = document.documentElement;
  var pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
  if (!pedir) document.querySelectorAll('[data-accion="pantalla"]').forEach(function (b) { b.style.display = 'none'; });
  function pantalla() {
    var d = document;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) {
        var salir = d.exitFullscreen || d.webkitExitFullscreen;
        if (salir) salir.call(d);
      } else if (pedir) {
        var p = pedir.call(raiz);
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) { /* el navegador rechazó la pantalla completa: no es un error de la clase */ }
  }
  /* ---------- índice (vista general) ---------- */
  var ind = document.querySelector('.indice-diapos');
  function indice() {
    if (!ind) return;
    if (ind.classList.contains('abierto')) return cierraIndice();
    ind.innerHTML = '<div class="ind-cab"><b>Índice de la clase</b><button class="ind-x" aria-label="Cerrar">×</button></div><ol>' + slides.map(function (s, k) {
      var t = s.getAttribute('data-titulo') || ('Diapositiva ' + (k + 1));
      return '<li class="' + (k === i ? 'act ' : '') + (s.getAttribute('data-tipo') || '') + '"><button data-k="' + k + '"><span>' + (k + 1) + '</span>' + t + '</button></li>';
    }).join('') + '</ol>';
    ind.classList.add('abierto');
    ind.querySelector('.ind-x').onclick = cierraIndice;
    ind.querySelectorAll('button[data-k]').forEach(function (b) { b.onclick = function () { muestra(+b.getAttribute('data-k'), 0); cierraIndice(); }; });
    var a = ind.querySelector('li.act'); if (a) a.scrollIntoView({ block: 'center' });
  }
  function cierraIndice() { if (ind) ind.classList.remove('abierto'); }

  document.querySelectorAll('[data-accion]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var a = b.getAttribute('data-accion');
      if (a === 'sig') sig(); else if (a === 'ant') ant(); else if (a === 'pantalla') pantalla(); else if (a === 'indice') indice(); else if (a === 'todo') todo();
      else if (a === 'pizarra' && window.Pizarra) window.Pizarra.alterna();
      else if (a === 'negro') document.body.classList.toggle('negro');
    });
  });

  /* ---------- quiz de la semana dentro de la presentación ---------- */
  function montaQuiz(el) {
    var sem = +el.getAttribute('data-semana'), banco = JSON.parse(el.querySelector('script').textContent);
    var prev = [], ronda = 0, Q = [], k = 0, res = [];
    var cuerpo = el.querySelector('.q-cuerpo');
    function nueva() {
      ronda++;
      var r = window.GENERADORES ? GENERADORES.armar(sem, banco, prev) : { q: banco, usadas: [] };
      prev = r.usadas; Q = r.q; k = 0; res = []; pinta();
    }
    function puntos() { return Q.map(function (_, j) { return '<i class="' + (res[j] === true ? 'ok' : res[j] === false ? 'no' : j === k ? 'act' : '') + '"></i>'; }).join(''); }
    function pinta() {
      if (k >= Q.length) {
        var a = res.filter(function (x) { return x; }).length;
        cuerpo.innerHTML = '<div class="q-fin"><div class="q-grande">' + a + ' / ' + Q.length + '</div><p>' + (a === Q.length ? '¡Perfecto! 🎉' : a >= Q.length - 1 ? '¡Muy bien!' : 'Repasen las que fallaron.') +
          '</p><button class="q-btn" data-q="otra">Otra ronda, con preguntas nuevas ↻</button></div>';
        cuerpo.querySelector('[data-q=otra]').onclick = function (e) { e.stopPropagation(); nueva(); };
        el.querySelector('.q-puntos').innerHTML = puntos();
        return;
      }
      var P = Q[k], L = 'ABCD';
      cuerpo.innerHTML = '<div class="q-etq">Ronda ' + ronda + ' · Pregunta ' + (k + 1) + ' de ' + Q.length + (P.nueva ? ' <span class="q-nueva">datos nuevos</span>' : '') + '</div>' +
        '<div class="q-preg">' + P.e + '</div><div class="q-ops' + (P.o.length === 2 ? ' dos' : '') + '">' +
        P.o.map(function (o, j) { return '<button class="q-op" data-j="' + j + '"><span class="l">' + L[j] + '</span><span>' + o + '</span></button>'; }).join('') +
        '</div><div class="q-expl"></div><div class="q-acc"><button class="q-btn sec" data-q="ver">Ver la respuesta</button></div>';
      el.querySelector('.q-puntos').innerHTML = puntos();
      cuerpo.querySelectorAll('.q-op').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); responde(+b.getAttribute('data-j')); }; });
      cuerpo.querySelector('[data-q=ver]').onclick = function (e) { e.stopPropagation(); responde(-1); };
    }
    function responde(j) {
      var ops = cuerpo.querySelector('.q-ops'); if (ops.classList.contains('fin')) return;
      var P = Q[k], bien = j === P.c; ops.classList.add('fin');
      ops.querySelectorAll('.q-op').forEach(function (b, t) { b.classList.add(t === P.c ? 'ok' : t === j ? 'no' : 'off'); });
      res[k] = j < 0 ? false : bien;
      var x = cuerpo.querySelector('.q-expl'); x.style.display = 'block';
      x.innerHTML = (j < 0 ? '<b>Respuesta.</b> ' : bien ? '<b class="ok">¡Correcto!</b> ' : '<b class="no">No es esa.</b> ') + P.x;
      var b = cuerpo.querySelector('[data-q=ver]'); b.textContent = k + 1 < Q.length ? 'Siguiente pregunta ›' : 'Ver resultados ›'; b.className = 'q-btn';
      b.onclick = function (e) { e.stopPropagation(); k++; pinta(); };
      el.querySelector('.q-puntos').innerHTML = puntos();
    }
    el.addEventListener('keydown', function (e) { e.stopPropagation(); });
    nueva();
  }
  document.querySelectorAll('.quizc').forEach(montaQuiz);

  /* ---------- arranque ---------- */
  var h = parseInt((location.hash || '').slice(1), 10);
  muestra(isNaN(h) ? 0 : h - 1, 0);
  window.addEventListener('hashchange', function () { var k = parseInt(location.hash.slice(1), 10); if (!isNaN(k) && k - 1 !== i) muestra(k - 1, 0); });
  /* las fórmulas cortas no se parten en dos renglones */
  document.querySelectorAll('.slide .katex').forEach(function (k) { var a = k.querySelector('annotation'); if (a && a.textContent.replace(/\\[a-zA-Z]+/g, 'x').length < 26 && !k.closest('.katex-display')) k.classList.add('junta'); });
  /* ajustar todas cuando estén listas las fuentes */
  /* fórmulas centradas anchas: se reducen un poco en vez de partirse */
  function encaja() {
    document.querySelectorAll('.slide .katex-display').forEach(function (d) {
      var k = d.querySelector('.katex'); if (!k || d.closest('.act')) return;
      d.style.whiteSpace = 'nowrap'; k.style.whiteSpace = 'nowrap'; k.style.display = 'inline-block'; k.style.fontSize = '';
      var r = d.clientWidth / k.offsetWidth;
      if (r < 0.42 && !k.querySelector('mtable')) { d.style.whiteSpace = k.style.whiteSpace = k.style.display = ''; }
      else if (r < 1) k.style.fontSize = Math.max(0.4, r * 1.02) + 'em';
    });
  }
  function reajusta() {
    encaja();
    slides.forEach(function (s) {
      s._aj = 0; var d = s.querySelector('.sc > *'); if (d) { d.style.transform = ''; d.style.width = ''; d.style.marginTop = ''; }
      var a = s.classList.contains('activa'); if (!a) { s.classList.add('medir'); ajusta(s); s.classList.remove('medir'); } else ajusta(s);
    });
    muestra(i, frag);
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(reajusta);
  window.addEventListener('load', reajusta);
  /* selector ES/EN del sitio */
  (function () { var me = document.querySelector('script[src*="clase.js"]'); if (!me || document.querySelector('script[src*="assets/idioma.js"]')) return;
    var raiz = me.src.replace(/[^/]+\/clase\/assets\/clase\.js.*$/, ''); var sc = document.createElement('script'); sc.src = raiz + 'assets/idioma.js?v=3'; document.body.appendChild(sc); })();
})();
