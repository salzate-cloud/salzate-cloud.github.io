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

/* ---- Modo Explorar: la explicación larga se pliega (está en el libro guía) ---- */
(function () {
  'use strict';
  var hoja = document.querySelector('.hoja');
  if (!hoja || !hoja.querySelector('h2[id^="sec-"]') || !document.querySelector('.cabecera')) return;
  var CLAVE = 'gb-modo';
  var modo = 'explorar';
  try { modo = localStorage.getItem(CLAVE) || 'explorar'; } catch (e) {}
  var bloques = [];
  // por sección: los párrafos de prosa después del primero
  var hijos = Array.prototype.slice.call(hoja.children), enSec = false, vistos = 0, grupo = null;
  hijos.forEach(function (el) {
    if (el.tagName === 'H2') { enSec = /^sec-/.test(el.id || ''); vistos = 0; grupo = null; return; }
    if (!enSec) return;
    var esProsa = el.tagName === 'P' && !el.classList.contains('haciaproblema');
    if (!esProsa) { grupo = null; return; }
    vistos++;
    if (vistos === 1) return;
    if (!grupo) {
      grupo = { ps: [], boton: document.createElement('button') };
      grupo.boton.type = 'button';
      grupo.boton.className = 'leer-mas';
      el.parentNode.insertBefore(grupo.boton, el);
      bloques.push(grupo);
      (function (g) { g.boton.addEventListener('click', function () { var abrir = g.boton.getAttribute('aria-expanded') !== 'true'; poner(g, abrir); }); })(grupo);
    }
    grupo.ps.push(el);
  });
  function palabras(g) { return g.ps.reduce(function (s, p) { return s + (p.textContent.split(/\s+/).length); }, 0); }
  function poner(g, abierto) {
    g.ps.forEach(function (p) { p.classList.toggle('plegado', !abierto); });
    g.boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    var min = Math.max(1, Math.round(palabras(g) / 200));
    g.boton.textContent = abierto ? '▴ Plegar la explicación' : '📖 Leer la explicación (' + min + ' min)';
  }
  function aplicar() {
    document.body.classList.toggle('modo-explorar', modo === 'explorar');
    bloques.forEach(function (g) { poner(g, modo !== 'explorar'); g.boton.hidden = modo !== 'explorar'; });
    barra.querySelectorAll('button').forEach(function (b) { b.classList.toggle('activo', b.getAttribute('data-m') === modo); });
  }
  var barra = document.createElement('div');
  barra.className = 'modo-barra';
  barra.innerHTML = '<span>¿Cómo quiere estudiar?</span>' +
    '<button type="button" data-m="explorar">🧭 Explorar <small>ejemplos, figuras que se mueven y ejercicios</small></button>' +
    '<button type="button" data-m="leer">📖 Leer todo <small>con la explicación completa, como en el libro</small></button>';
  var cab = document.querySelector('.cabecera');
  cab.parentNode.insertBefore(barra, cab.nextSibling);
  barra.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-m]');
    if (!b) return;
    modo = b.getAttribute('data-m');
    try { localStorage.setItem(CLAVE, modo); } catch (er) {}
    aplicar();
  });
  aplicar();
})();
