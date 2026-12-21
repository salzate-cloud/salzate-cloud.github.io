/* Geometría Básica — interacción de los elementos que llegan del libro con tex2web.py:
   borradores de los talleres («¿dónde está el error?») y construcciones paso a paso. */
(function () {
  'use strict';

  /* ---- Talleres: el lector busca los errores del borrador ---- */
  function prepararBorrador(b) {
    var malos = b.querySelectorAll('.mal-b');
    if (!malos.length) return;
    b.classList.add('jugable');
    var total = malos.length, hallados = 0;
    var barra = document.createElement('div');
    barra.className = 'bjuego';
    var txt = document.createElement('span');
    var ver = document.createElement('button');
    ver.type = 'button';
    ver.textContent = 'Mostrar los errores';
    barra.appendChild(txt);
    barra.appendChild(ver);
    b.insertBefore(barra, b.firstChild);
    function poner() {
      txt.textContent = hallados === total
        ? (total === 1 ? '¡Lo encontró! ' : '¡Encontró los ' + total + '! ')
        : 'Este borrador tiene ' + (total === 1 ? 'un error' : total + ' errores') +
          '. Haga clic en la parte que falla' + (hallados ? ' (lleva ' + hallados + ')' : '') + '.';
      if (hallados === total) ver.style.display = 'none';
    }
    function revelar(m) {
      if (m.classList.contains('visto')) return false;
      m.classList.add('visto');
      var c = m.nextElementSibling;
      while (c && !c.classList.contains('mal-c')) c = c.nextElementSibling;
      if (c) c.classList.add('visto');
      return true;
    }
    Array.prototype.forEach.call(malos, function (m) {
      m.setAttribute('role', 'button');
      m.tabIndex = 0;
    });
    b.addEventListener('click', function (e) {
      if (e.target.closest('button')) return;
      var m = e.target.closest('.mal-b');
      if (m) {
        if (revelar(m)) { hallados++; poner(); }
        return;
      }
      if (hallados < total) {
        b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
        txt.textContent = 'Ahí no está. Lea otra vez con cuidado.';
        setTimeout(poner, 1400);
      }
    });
    b.addEventListener('keydown', function (e) {
      var m = e.target.closest && e.target.closest('.mal-b');
      if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (revelar(m)) { hallados++; poner(); } }
    });
    ver.addEventListener('click', function () {
      Array.prototype.forEach.call(malos, revelar);
      hallados = total; poner();
    });
    poner();
  }

  /* ---- Construcciones: un paso a la vez ---- */
  function prepararConstruccion(c) {
    var ol = c.querySelector('.bbody > ol.et');
    if (!ol) return;
    var pasos = ol.children;
    if (pasos.length < 2) return;
    var i = 1;
    for (var k = 1; k < pasos.length; k++) pasos[k].classList.add('oculto-paso');
    var barra = document.createElement('div');
    barra.className = 'cpasos';
    var sig = document.createElement('button');
    sig.type = 'button';
    var todo = document.createElement('button');
    todo.type = 'button';
    todo.className = 'sec';
    todo.textContent = 'Ver todo';
    barra.appendChild(sig);
    barra.appendChild(todo);
    ol.parentNode.insertBefore(barra, ol.nextSibling);
    function poner() {
      sig.textContent = 'Siguiente paso ▸ (' + i + ' de ' + pasos.length + ')';
      if (i >= pasos.length) barra.style.display = 'none';
    }
    sig.addEventListener('click', function () {
      if (i < pasos.length) { pasos[i].classList.remove('oculto-paso'); i++; poner(); }
    });
    todo.addEventListener('click', function () {
      for (var k = 0; k < pasos.length; k++) pasos[k].classList.remove('oculto-paso');
      i = pasos.length; poner();
    });
    poner();
  }

  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll('.borrador'), prepararBorrador);
    Array.prototype.forEach.call(document.querySelectorAll('.caja.construccion:not([data-rc])'), prepararConstruccion);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();

/* ---- Modo Explorar: lo interactivo primero; la teoría completa, plegada (está en el libro guía) ---- */
(function () {
  'use strict';
  var hoja = document.querySelector('.hoja');
  if (!hoja || !hoja.querySelector('h2[id^="sec-"]') || !document.querySelector('.cabecera')) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var CLAVE = 'gb-modo', modo = 'explorar';
  try { modo = localStorage.getItem(CLAVE) || 'explorar'; } catch (e) {}
  var ESENCIAL = /(^|\s)(definicion|teorema|corolario|postulado|proposicion|lema)(\s|$)/;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function palabras(nodos) { return nodos.reduce(function (s, n) { return s + ((n.textContent || '').trim().split(/\s+/).length); }, 0); }

  /* secciones de contenido */
  var secciones = [], cur = null;
  Array.prototype.slice.call(hoja.children).forEach(function (n) {
    if (n.tagName === 'H2') { cur = null; if (/^sec-/.test(n.id || '')) { cur = { h2: n, nodos: [] }; secciones.push(cur); } return; }
    if (cur) cur.nodos.push(n);
  });
  secciones = secciones.filter(function (s) {
    var t = s.h2.textContent.replace(/^[\dA-Z]+(\.\d+)*\s*/, '');
    return !/^(De vuelta al problema|Taller|Back to the problem|Workshop)/i.test(t) && !s.nodos.some(function (n) { return n.matches('details.desbloqueo'); });
  });

  secciones.forEach(function (s) {
    var rec = [], explora = [], fichas = [], practica = [], teoria = [], ficha = null;
    s.nodos.forEach(function (n) {
      if (n.matches('.recorrido')) { rec.push(n); ficha = null; return; }
      if (n.matches('.ejemplitos, .comprueba')) { practica.push(n); ficha = null; return; }
      if (n.matches('.caja') && ESENCIAL.test(n.className)) { ficha = { caja: n, pruebas: [], demo: null }; fichas.push(ficha); return; }
      if (ficha && n.matches('details.prueba')) { ficha.pruebas.push(n); return; }
      if (ficha && n.matches('.applet.demo') && n.getAttribute('data-demo') === ficha.caja.id && !ficha.demo) { ficha.demo = n; return; }
      ficha = null;
      if (n.matches('.applet, .caja.construccion')) { explora.push(n); return; }
      teoria.push(n);
    });
    s.rec = rec; s.explora = explora; s.fichas = fichas; s.practica = practica; s.teoria = teoria;
    // envolturas
    if (explora.length) {
      s.wExp = el('details', 'ex-explora', '<summary><span class="ex-tt">' + (EN ? 'More to explore' : 'Más para explorar') + '</span><small>' + explora.length + (EN ? (explora.length > 1 ? ' interactive figures' : ' interactive figure') : (explora.length > 1 ? ' figuras interactivas' : ' figura interactiva')) + '</small></summary>');
      s.wExp.addEventListener('toggle', function () { if (s.wExp.open) window.dispatchEvent(new Event('resize')); });
    }
    if (fichas.length) {
      s.wEse = el('div', 'ex-bloque ex-esencial', '<div class="ex-tit">' + (EN ? 'The essentials' : 'Lo esencial') + '</div>');
      fichas.forEach(function (f) {
        f.w = el('div', 'ex-ficha');
        if (f.demo) {
          f.bot = el('button', 'ex-vdemo', EN ? '▶ Step-by-step proof' : '▶ Demostración paso a paso');
          f.bot.type = 'button';
          f.bot.addEventListener('click', function () { var ver = f.demo.hidden; f.demo.hidden = !ver; f.bot.classList.toggle('abierto', ver); f.bot.textContent = ver ? (EN ? '▴ Hide the proof' : '▴ Ocultar la demostración') : (EN ? '▶ Step-by-step proof' : '▶ Demostración paso a paso'); if (ver) window.dispatchEvent(new Event('resize')); });
        }
      });
    }
    if (teoria.length) {
      var min = Math.max(1, Math.round(palabras(teoria) / 200));
      s.wTeo = el('details', 'ex-teoria', '<summary><span class="ex-tt">' + (EN ? 'The full theory of this section' : 'La teoría completa de la sección') + '</span><small>' + (EN ? 'as in the book · ' : 'como en el libro · ') + min + ' min</small></summary>');
    }
  });

  function armar(s) {
    var tras = s.h2, poner = function (n) { tras.parentNode.insertBefore(n, tras.nextSibling); tras = n; };
    s.rec.forEach(poner);
    if (s.wEse) {
      poner(s.wEse);
      s.fichas.forEach(function (f) {
        s.wEse.appendChild(f.w); f.w.appendChild(f.caja); f.pruebas.forEach(function (p) { f.w.appendChild(p); });
        if (f.demo) { f.w.appendChild(f.bot); f.w.appendChild(f.demo); f.demo.hidden = !f.bot.classList.contains('abierto'); }
      });
    }
    s.practica.forEach(poner);
    if (s.wExp) { poner(s.wExp); s.explora.forEach(function (n) { s.wExp.appendChild(n); }); }
    if (s.wTeo) { poner(s.wTeo); s.teoria.forEach(function (n) { s.wTeo.appendChild(n); }); }
  }
  function desarmar(s) {
    var tras = s.h2;
    s.nodos.forEach(function (n) { tras.parentNode.insertBefore(n, tras.nextSibling); tras = n; n.hidden = false; });
    [s.wExp, s.wEse, s.wTeo].forEach(function (w) { if (w && w.parentNode) w.parentNode.removeChild(w); });
  }
  function aplicar() {
    document.body.classList.toggle('modo-explorar', modo === 'explorar');
    secciones.forEach(modo === 'explorar' ? armar : desarmar);
    barra.querySelectorAll('button').forEach(function (b) { b.classList.toggle('activo', b.getAttribute('data-m') === modo); });
    document.dispatchEvent(new CustomEvent('gb-modo', { detail: modo }));
  }
  /* un enlace a algo plegado lo abre */
  function abrirHacia(id) {
    var t = id && document.getElementById(id); if (!t) return;
    var d = t.closest('details.ex-teoria'); if (d && !d.open) d.open = true;
    var dx = t.closest('details.ex-explora'); if (dx && !dx.open) dx.open = true;
    var dm = t.closest('.applet.demo[hidden]'); if (dm) { var f = dm.closest('.ex-ficha'), b = f && f.querySelector('.ex-vdemo'); if (b) b.click(); }
    var pr = t.closest('details.prueba'); if (pr && !pr.open) pr.open = true;
  }
  window.addEventListener('hashchange', function () { abrirHacia(decodeURIComponent(location.hash.slice(1))); var t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); });
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) abrirHacia(decodeURIComponent(a.getAttribute('href').slice(1))); }, true);

  var barra = el('div', 'modo-barra');
  barra.innerHTML = '<span>' + (EN ? 'View:' : 'Ver:') + '</span>' +
    '<button type="button" data-m="explorar">' + (EN ? 'One section at a time' : 'Una sección a la vez') + '</button>' +
    '<button type="button" data-m="leer">' + (EN ? 'Whole chapter, as in the book' : 'Todo el capítulo, como en el libro') + '</button>';
  var cab = document.querySelector('.cabecera');
  cab.parentNode.insertBefore(barra, cab.nextSibling);
  barra.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-m]'); if (!b) return;
    modo = b.getAttribute('data-m');
    try { localStorage.setItem(CLAVE, modo); } catch (er) {}
    aplicar();
  });
  aplicar();
  if (location.hash) { var id0 = decodeURIComponent(location.hash.slice(1)); abrirHacia(id0); var t0 = document.getElementById(id0); if (t0) { var ir0 = function () { t0.scrollIntoView(); }; setTimeout(ir0, 80); window.addEventListener('load', function () { setTimeout(ir0, 250); }); } }
})();
