/* Geometría Básica — lectura sobria: una sección a la vez, con mapa del capítulo y navegación anterior/siguiente.
   Se apoya en el modo Explorar de tex2web.js (evento 'gb-modo'). En «Todo el capítulo» se ve la página completa. */
(function () {
  'use strict';
  /* ---- quitar emojis de rótulos (no del contenido matemático ni de las escenas) ---- */
  var EMO = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B06}\u{2194}-\u{21FF}\u{1F000}-\u{1F2FF}]\uFE0F?\s*/gu;
  function limpiar(raiz) {
    var sel = '.herramientas-toc a, .hero .botones a, [class*=tit], [class*=cab] > span, .ex-tit, .gtit, .otit, .ej-cab > span, .ahead, .qhead, .pbtit, h2, h3, summary, .rc2-tit b, .btit, .repaso-btn, .comentar > button, .progreso, .act .ahead';
    raiz.querySelectorAll(sel).forEach(function (e) {
      var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, null), n, l = [];
      while ((n = w.nextNode())) l.push(n);
      l.forEach(function (t) { if (!t.parentNode.closest('.katex')) { var v = t.nodeValue.replace(EMO, ''); if (v !== t.nodeValue) t.nodeValue = v; } });
    });
  }

  limpiar(document);
  window.addEventListener('load', function () { limpiar(document); setTimeout(function () { limpiar(document); }, 1500); });
  var hoja = document.querySelector('.hoja');
  if (!hoja || !document.querySelector('.cabecera')) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var h2s = Array.prototype.filter.call(hoja.children, function (n) { return n.tagName === 'H2' && n.id; });
  if (h2s.filter(function (h) { return /^sec-/.test(h.id); }).length < 2) return;

  /* ---- vistas: inicio + una por cada h2 ---- */
  var FIJOS = '.pager, .pie, .comentar';
  var vistas = [], cur = null, inicio = el('div', 'vista vista-inicio');
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var hijos = Array.prototype.slice.call(hoja.children);
  var cola = [];
  hoja.insertBefore(inicio, hijos[0]);
  vistas.push({ el: inicio, h2: null, id: '', titulo: EN ? 'Start' : 'Inicio' });
  cur = vistas[0];
  hijos.forEach(function (n) {
    if (n.matches(FIJOS)) { cola.push(n); return; }
    if (n.tagName === 'H2' && n.id) {
      var v = { el: el('div', 'vista'), h2: n, id: n.id, titulo: n.textContent.replace(/\s+/g, ' ').trim() };
      v.el.setAttribute('data-vista', n.id);
      hoja.insertBefore(v.el, n); vistas.push(v); cur = v;
    }
    cur.el.appendChild(n);
  });
  cola.forEach(function (n) { hoja.appendChild(n); });
  var pager = hoja.querySelector('.pager');
  var sigCap = pager && pager.querySelector('a.sig');

  var capNum = (document.querySelector('.cabecera .kicker') || {}).textContent || '';
  var capTit = ((document.querySelector('.cabecera h1') || {}).textContent || '').trim();
  function partes(t) { var m = t.match(/^((?:\d+|[A-Z])(?:\.\d+)+|\d+)\s+(.*)$/); return m ? { n: m[1], t: m[2] } : { n: '', t: t.replace(/^✦\s*/, '') }; }

  /* ---- visitas ---- */
  var CV = 'gb-visto-' + location.pathname.split('/').pop();
  var vistos = {}; try { vistos = JSON.parse(localStorage.getItem(CV) || '{}'); } catch (e) {}
  function marcar(id) { if (!id) return; vistos[id] = 1; try { localStorage.setItem(CV, JSON.stringify(vistos)); } catch (e) {} }

  /* ---- mapa del capítulo (en la vista de inicio) ---- */
  function minutos(v) { var w = (v.el.textContent || '').split(/\s+/).length; return Math.max(2, Math.round(w / 170)); }
  var mapa = el('nav', 'mapa-cap');
  mapa.innerHTML = '<div class="mc-tit">' + (EN ? 'In this chapter' : 'En este capítulo') + '</div>';
  var lista = el('ol', 'mc-lista'); mapa.appendChild(lista);
  vistas.slice(1).forEach(function (v) {
    var p = partes(v.titulo), li = el('li');
    var a = el('a', null, '<span class="mc-n">' + (p.n || '·') + '</span><span class="mc-t">' + p.t + '</span><span class="mc-m">' + (v.el.querySelector('.recorrido .rc2-cab, .recorrido canvas') ? (EN ? 'tour · ' : 'recorrido · ') : '') + minutos(v) + ' min</span><span class="mc-v" aria-hidden="true"></span>');
    a.href = '#' + v.id; v.li = li; li.appendChild(a); lista.appendChild(li);
  });
  var empezar = el('a', 'mc-empezar', (EN ? 'Start: ' : 'Empezar: ') + partes(vistas[1].titulo).t + ' ›'); empezar.href = '#' + vistas[1].id;
  mapa.appendChild(empezar);
  inicio.appendChild(mapa);

  /* ---- migas y navegación de cada vista ---- */
  vistas.slice(1).forEach(function (v, k) {
    var i = k + 1, migas = el('div', 'migas');
    migas.innerHTML = '<a href="#">' + capNum.trim() + (capTit ? ' · ' + capTit : '') + '</a><span>' + (EN ? 'Part ' : 'Parte ') + i + (EN ? ' of ' : ' de ') + (vistas.length - 1) + ' · <button type="button" class="ver-todo">' + (EN ? 'see whole chapter' : 'ver todo el capítulo') + '</button></span>';
    v.el.insertBefore(migas, v.el.firstChild);
    var nav = el('nav', 'vnav');
    var ant = vistas[i - 1], sig = vistas[i + 1];
    var aA = el('a', 'vn-ant', '<small>' + (EN ? '‹ Previous' : '‹ Anterior') + '</small>' + (ant.h2 ? partes(ant.titulo).t : (EN ? 'Chapter start' : 'Inicio del capítulo')));
    aA.href = '#' + ant.id; nav.appendChild(aA);
    var aS;
    if (sig) { aS = el('a', 'vn-sig', '<small>' + (EN ? 'Next ›' : 'Siguiente ›') + '</small>' + partes(sig.titulo).t); aS.href = '#' + sig.id; }
    else if (sigCap) { aS = el('a', 'vn-sig', '<small>' + (EN ? 'Next chapter ›' : 'Siguiente capítulo ›') + '</small>' + ((sigCap.querySelector('small') || {}).textContent || '').replace(/[→›]/g, '').trim() + ' · ' + ((sigCap.querySelector('b') || {}).textContent || '')); aS.href = sigCap.getAttribute('href'); }
    if (aS) nav.appendChild(aS);
    v.el.appendChild(nav);
  });

  /* ---- mostrar ---- */
  var paginado = false, actual = -1;
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc .secs a'));
  function mostrar(i, ir) {
    actual = i;
    vistas.forEach(function (v, k) { v.el.classList.toggle('vista-fuera', paginado && k !== i); });
    var v = vistas[i]; marcar(v.id);
    vistas.forEach(function (w) { if (w.li) w.li.classList.toggle('visto', !!vistos[w.id]); if (w.li) w.li.classList.toggle('actual', w === v); });
    tocLinks.forEach(function (a) { var h = (a.getAttribute('href') || '').split('#')[1]; a.classList.toggle('aqui', paginado && !!h && h === v.id); });
    window.dispatchEvent(new Event('resize'));
    if (ir) {
      var t = ir === true ? null : document.getElementById(ir);
      if (t && t !== v.h2) t.scrollIntoView(); else window.scrollTo(0, Math.max(0, hoja.getBoundingClientRect().top + window.pageYOffset - 70));
    }
  }
  function vistaDe(id) {
    if (!id) return 0;
    var t = document.getElementById(id); if (!t) return -1;
    for (var k = 0; k < vistas.length; k++) if (vistas[k].el.contains(t)) return k;
    return -1;
  }
  function aplicar(modo) {
    paginado = modo !== 'leer';
    document.body.classList.toggle('paginado', paginado);
    var k = vistaDe(decodeURIComponent(location.hash.slice(1)));
    mostrar(k < 0 ? 0 : k, false);
  }
  function irHash(desplazar) {
    var id = decodeURIComponent(location.hash.slice(1)), k = vistaDe(id);
    if (k < 0) return;
    if (!paginado) return;
    mostrar(k, desplazar ? (id && vistas[k].id !== id ? id : true) : false);
  }
  window.addEventListener('hashchange', function () { irHash(true); });
  hoja.addEventListener('click', function (e) {
    if (!e.target.closest('.ver-todo')) return;
    var id = vistas[actual] && vistas[actual].id, bt = document.querySelector('.modo-barra button[data-m="leer"]');
    if (bt) bt.click();
    var t = id && document.getElementById(id); if (t) setTimeout(function () { t.scrollIntoView(); }, 50);
  });
  document.addEventListener('gb-modo', function (e) { aplicar(e.detail); });
  aplicar(document.body.classList.contains('modo-explorar') ? 'explorar' : 'leer');
  if (location.hash) { var id0 = decodeURIComponent(location.hash.slice(1)); setTimeout(function () { var t = document.getElementById(id0); if (t && paginado && vistas[actual].id === id0) mostrar(actual, true); else if (t) t.scrollIntoView(); }, 120); }
  window.GB_VISTAS = { mostrar: mostrar, vistas: vistas };
})();
