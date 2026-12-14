/* Geometría Básica — recorridos de 0.1–0.4, 1.1 y 2.1, 2.2, 2.5 (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, ease = RC.ease, rgba = RC.rgba, mezcla = RC.mezcla, rnd = RC.rnd, crear = RC.crear, PI = Math.PI;
  function V(b) { return b ? 'V' : 'F'; }

  /* ---------- piezas de circuito ---------- */
  function cable(g, P, on) { g.save(); g.lineJoin = 'round'; g.strokeStyle = '#3d4248'; g.lineWidth = 6; g.beginPath(); P.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); g.strokeStyle = on ? '#ffd23f' : '#9aa3ad'; g.lineWidth = 2.5; g.stroke(); g.restore(); }
  function interruptor(g, a, b, cerrado, nom) { var m = G.m(a, b); g.save(); g.fillStyle = '#2b2d31'; [a, b].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 6, 0, 7); g.fill(); }); g.strokeStyle = cerrado ? '#c47800' : '#8a939c'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); if (cerrado) g.lineTo(b[0], b[1]); else g.lineTo(a[0] + (b[0] - a[0]) * .85, a[1] - 34); g.stroke(); g.restore(); D.rotulo(g, nom, m[0], m[1] + 26, '#2b2d31', 15, 800, 'rgba(255,255,255,.85)'); }
  function bombillo(g, c, on, nom) { g.save(); if (on) { var gr = g.createRadialGradient(c[0], c[1], 4, c[0], c[1], 70); gr.addColorStop(0, 'rgba(255,240,150,.95)'); gr.addColorStop(1, 'rgba(255,240,150,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c[0], c[1], 70, 0, 7); g.fill(); } g.fillStyle = on ? '#fff3a6' : '#d9dde2'; g.strokeStyle = '#6b737c'; g.lineWidth = 2; g.beginPath(); g.arc(c[0], c[1] - 6, 22, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#8a939c'; g.fillRect(c[0] - 10, c[1] + 14, 20, 14); g.restore(); if (nom) D.rotulo(g, nom, c[0], c[1] + 44, '#2b2d31', 13, 800, 'rgba(255,255,255,.85)'); }
  function pila(g, c) { g.save(); g.fillStyle = '#2b2d31'; g.fillRect(c[0] - 14, c[1] - 30, 28, 60); g.fillStyle = '#c47800'; g.fillRect(c[0] - 14, c[1] - 30, 28, 18); g.fillStyle = '#9aa3ad'; g.fillRect(c[0] - 5, c[1] - 36, 10, 6); g.restore(); }

  /* 0.1 · El circuito de luces (conectivos) */
  R['proposiciones-y-conectivos'] = function (raiz) {
    var W = 720, H = 400;
    function luz(st) { return st.tipo === 'y' ? st.p && st.q : st.p || st.q; }
    crear(raiz, {
      id: '0-1', icono: '💡', titulo: 'Recorrido: el circuito de luces', sub: 'Descubra los conectivos «y» y «o» con interruptores · unos 5 minutos',
      tema: { osc: '#1f2937', osc2: '#374151', lienzo: '#f3e8d0', acento: '#374151', oro: '#e0a100' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { p: true, q: false, tipo: 'y' }; },
      dibujar: function (g, st) {
        var on = luz(st);
        pila(g, [80, 220]);
        if (st.tipo === 'y') {
          cable(g, [[80, 190], [80, 100], [200, 100]], on); interruptor(g, [200, 100], [280, 100], st.p, 'p'); cable(g, [[280, 100], [380, 100]], on && st.p); interruptor(g, [380, 100], [460, 100], st.q, 'q'); cable(g, [[460, 100], [600, 100], [600, 175]], on); cable(g, [[600, 235], [600, 320], [80, 320], [80, 250]], on);
          D.burbuja(g, 'EN SERIE: p ∧ q («p y q»)', W / 2, 30, '#374151');
        } else {
          cable(g, [[80, 190], [80, 100], [200, 100], [200, 70]], on); cable(g, [[200, 100], [200, 160]], on);
          interruptor(g, [200, 70], [320, 70], st.p, 'p'); interruptor(g, [200, 160], [320, 160], st.q, 'q');
          cable(g, [[320, 70], [420, 70], [420, 160], [320, 160]], on); cable(g, [[420, 115], [600, 115], [600, 175]], on); cable(g, [[600, 235], [600, 320], [80, 320], [80, 250]], on);
          D.burbuja(g, 'EN PARALELO: p ∨ q («p o q»)', W / 2, 30, '#374151');
        }
        bombillo(g, [600, 205], on);
        D.burbuja(g, 'p = ' + V(st.p) + '   q = ' + V(st.q) + '   →   bombillo ' + (on ? 'encendido (V)' : 'apagado (F)'), W / 2, 370, on ? '#c47800' : '#6b7280');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un interruptor cerrado es una proposición <b>verdadera</b>; abierto, <b>falsa</b>. El bombillo encendido dice si la proposición compuesta es verdadera.</p>'); E.apuesta('Con dos interruptores en serie, ¿cuándo se enciende el bombillo?', [['ambos', 'Solo cuando los dos están cerrados'], ['uno', 'Cuando al menos uno está cerrado'], ['nunca', 'Nunca']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie los interruptores y el tipo de circuito. <b>Anote las cuatro combinaciones</b> de cada circuito.</p>'); var f = E.fila(); E.boton('p', function () { st.p = !st.p; E.dibujar(); }, 'chico', f); E.boton('q', function () { st.q = !st.q; E.dibujar(); }, 'chico', f); E.boton('serie (y)', function () { st.tipo = 'y'; E.dibujar(); }, 'chico', f); E.boton('paralelo (o)', function () { st.tipo = 'o'; E.dibujar(); }, 'chico', f); E.anotar({ boton: '📌 Anotar', min: 4, cols: ['circuito', 'p', 'q', 'bombillo'], fila: function (st) { return [st.tipo === 'y' ? 'p ∧ q' : 'p ∨ q', V(st.p), V(st.q), '<b>' + V(luz(st)) + '</b>']; }, sep: function (st) { return [st.p ? 1 : 0, st.q ? 1 : 0, st.tipo === 'y' ? 5 : 0]; }, minSep: .5 }); },
        function (E) { E.pregunta('¿Cuál es la tabla de verdad de p ∨ q?', [['inc', 'Es falsa solo cuando p y q son falsas'], ['exc', 'Es verdadera solo cuando exactamente una es verdadera'], ['y', 'Es verdadera solo cuando ambas lo son']], { correcta: 'inc', ok: '¡Eso! En matemáticas, «o» es incluyente.', mal: 'Mire el circuito en paralelo con los dos cerrados.', alAcertar: function () { E.prueba(['<b>p ∧ q</b> (conjunción) es verdadera solo si las dos lo son: circuito en serie.', '<b>p ∨ q</b> (disyunción) es falsa solo si las dos son falsas: circuito en paralelo. Es el «o» incluyente.', 'La <b>negación</b> ¬p cambia el valor; el condicional p → q es falso solo cuando p es verdadera y q falsa.']); } }); },
        function (E) { E.teorema('e0-1-3', 'Los conectivos lógicos combinan proposiciones: ¬p (no p), p ∧ q (p y q), p ∨ q (p o q), p → q (si p, entonces q) y p ↔ q (p si y solo si q), cada uno con su tabla de verdad.'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); E.boton('p', function () { st.p = !st.p; E.alMover(); E.dibujar(); }, 'chico', f); E.boton('q', function () { st.q = !st.q; E.alMover(); E.dibujar(); }, 'chico', f); E.boton('serie (y)', function () { st.tipo = 'y'; E.alMover(); E.dibujar(); }, 'chico', f); E.boton('paralelo (o)', function () { st.tipo = 'o'; E.alMover(); E.dibujar(); }, 'chico', f); E.retos([
          { t: 'Con uno solo', txt: 'Encienda el bombillo con un solo interruptor cerrado.', check: function (st) { return luz(st) && st.p !== st.q; }, ok: 'Solo se puede en paralelo.' },
          { t: 'Filas', txt: '¿Cuántas filas tiene la tabla de verdad de una fórmula con 3 proposiciones?', pedir: 'filas =', resp: 8, ok: '2³ = 8.' }]); }
      ]
    });
  };

  /* 0.2 · Dos circuitos gemelos (equivalencias, De Morgan) */
  R['tautologias-y-equivalencias'] = function (raiz) {
    var W = 720, H = 400;
    function izq(st) { return !(st.p && st.q); } function der(st) { return !st.p || !st.q; }
    crear(raiz, {
      id: '0-2', icono: '🔌', titulo: 'Recorrido: los circuitos gemelos', sub: 'Descubra las equivalencias lógicas · unos 5 minutos',
      tema: { osc: '#1f2937', osc2: '#374151', lienzo: '#f3e8d0', acento: '#374151', oro: '#e0a100' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { p: true, q: true, vistos: {} }; },
      dibujar: function (g, st) {
        st.vistos[(st.p ? 1 : 0) + '' + (st.q ? 1 : 0)] = 1;
        var a = izq(st), b = der(st);
        g.save(); g.fillStyle = '#ffffff'; g.strokeStyle = '#cbb78f'; g.lineWidth = 2; [[30, 60], [380, 60]].forEach(function (o) { g.fillRect(o[0], o[1], 310, 260); g.strokeRect(o[0], o[1], 310, 260); }); g.restore();
        D.rotulo(g, '¬(p ∧ q)', 185, 84, '#374151', 18, 800); D.rotulo(g, '¬p ∨ ¬q', 535, 84, '#374151', 18, 800);
        bombillo(g, [185, 200], a, a ? 'encendido' : 'apagado'); bombillo(g, [535, 200], b, b ? 'encendido' : 'apagado');
        D.burbuja(g, 'p = ' + V(st.p) + '   q = ' + V(st.q), W / 2, 30, '#374151');
        D.burbuja(g, a === b ? 'los dos bombillos coinciden' : '¡no coinciden!', W / 2, 360, a === b ? '#2a9d5c' : '#a11d2e');
        D.rotulo(g, 'combinaciones probadas: ' + Object.keys(st.vistos).length + ' de 4', W / 2, 336, '#6b4a2b', 12, 700);
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Dos circuitos distintos, con los mismos interruptores <i>p</i> y <i>q</i>. El de la izquierda prende cuando <b>no</b> es cierto que <i>p</i> y <i>q</i> estén cerrados; el de la derecha, cuando <i>p</i> está abierto <b>o</b> <i>q</i> está abierto.</p>'); E.apuesta('¿Los dos bombillos se comportan igual?', [['si', 'Sí, en todas las combinaciones'], ['no', 'No'], ['aveces', 'Solo a veces']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Pruebe las cuatro combinaciones de <i>p</i> y <i>q</i>. <b>Anótelas.</b></p>'); var f = E.fila(); E.boton('p', function () { st.p = !st.p; E.dibujar(); }, 'chico', f); E.boton('q', function () { st.q = !st.q; E.dibujar(); }, 'chico', f); E.anotar({ boton: '📌 Anotar', min: 4, cols: ['p', 'q', '¬(p ∧ q)', '¬p ∨ ¬q'], fila: function (st) { return [V(st.p), V(st.q), '<b>' + V(izq(st)) + '</b>', '<b>' + V(der(st)) + '</b>']; }, sep: function (st) { return [st.p ? 1 : 0, st.q ? 1 : 0]; }, minSep: .5 }); },
        function (E) { E.pregunta('¿Qué significa que dos fórmulas sean equivalentes?', [['tab', 'Que tienen el mismo valor de verdad en todas las combinaciones'], ['una', 'Que coinciden en una combinación'], ['forma', 'Que se escriben igual']], { correcta: 'tab', ok: '¡Eso! Esta es una de las <b>leyes de De Morgan</b>:', mal: 'Revise su tabla completa.', alAcertar: function () { E.prueba(['<b>¬(p ∧ q) ≡ ¬p ∨ ¬q</b> y <b>¬(p ∨ q) ≡ ¬p ∧ ¬q</b>: al negar, «y» se vuelve «o» y viceversa.', 'Una <b>tautología</b> es una fórmula siempre verdadera, como p ∨ ¬p: un bombillo que nunca se apaga.', 'Dos fórmulas son equivalentes exactamente cuando su bicondicional es una tautología.']); } }); },
        function (E) { E.teorema('e0-2-2', 'Equivalencias fundamentales: doble negación, De Morgan, distributivas, y p → q ≡ ¬p ∨ q ≡ ¬q → ¬p (contrarrecíproco), entre otras.'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); E.boton('p', function () { st.p = !st.p; E.alMover(); E.dibujar(); }, 'chico', f); E.boton('q', function () { st.q = !st.q; E.alMover(); E.dibujar(); }, 'chico', f); E.retos([
          { t: 'Todas', txt: 'Pruebe las cuatro combinaciones.', check: function (st) { return Object.keys(st.vistos).length === 4; }, ok: 'Coinciden siempre: son equivalentes.' },
          { t: 'Negación', txt: '«No es cierto que llueva y haga frío» equivale a «no llueve ___ no hace frío». Escriba 1 si va «o», 2 si va «y».', pedir: 'respuesta =', resp: 1, ok: 'De Morgan: ¬(p ∧ q) ≡ ¬p ∨ ¬q.' }]); }
      ]
    });
  };

  /* 0.3 · El salón de los sombreros (cuantificadores) */
  R['cuantificadores'] = function (raiz) {
    var W = 720, H = 400, N = 8;
    function todosRojos(st) { return st.s.every(function (x) { return x; }); }
    function algunoRojo(st) { return st.s.some(function (x) { return x; }); }
    crear(raiz, {
      id: '0-3', icono: '🎩', titulo: 'Recorrido: el salón de los sombreros', sub: 'Descubra los cuantificadores y su negación · unos 5 minutos',
      tema: { osc: '#24160d', osc2: '#3d2717', lienzo: '#f3e8d0', acento: '#9a4a1a', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 300 },
      estado: function () { return { s: [true, true, true, false, true, true, true, true] }; },
      dibujar: function (g, st) {
        for (var i = 0; i < N; i++) {
          var x = 70 + i * 82, y = 250;
          g.save(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x + 4, y + 50, 26, 7, 0, 0, 7); g.fill();
          g.fillStyle = ['#2e86ab', '#2a9d5c', '#8e44ad', '#e67e22'][i % 4]; g.beginPath(); if (g.roundRect) g.roundRect(x - 20, y - 6, 40, 56, 10); else g.rect(x - 20, y - 6, 40, 56); g.fill();
          g.fillStyle = '#e8b48c'; g.beginPath(); g.arc(x, y - 22, 17, 0, 7); g.fill();
          g.fillStyle = st.s[i] ? '#c0392b' : '#2e86ab'; g.fillRect(x - 22, y - 42, 44, 7); g.fillRect(x - 14, y - 68, 28, 28); g.restore();
          D.rotulo(g, String(i + 1), x, y + 70, '#3a2a14', 12, 800);
        }
        D.burbuja(g, '∀x: sombrero rojo → ' + V(todosRojos(st)), 180, 40, todosRojos(st) ? '#2a9d5c' : '#a11d2e');
        D.burbuja(g, '∃x: sombrero no rojo → ' + V(!todosRojos(st)), 470, 40, !todosRojos(st) ? '#2a9d5c' : '#a11d2e');
        D.burbuja(g, '∃x: sombrero rojo → ' + V(algunoRojo(st)), 180, 80, algunoRojo(st) ? '#2a9d5c' : '#a11d2e');
        D.burbuja(g, '∀x: sombrero no rojo → ' + V(!algunoRojo(st)), 470, 80, !algunoRojo(st) ? '#2a9d5c' : '#a11d2e');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">En un salón hay ocho estudiantes con sombrero rojo o azul. La frase «<b>todos</b> tienen sombrero rojo» usa el cuantificador universal ∀; «<b>alguno</b> tiene sombrero azul» usa el existencial ∃.</p>'); E.apuesta('¿Cuál es la negación de «todos tienen sombrero rojo»?', [['alg', 'Alguno no tiene sombrero rojo'], ['nin', 'Ninguno tiene sombrero rojo'], ['tod', 'Todos tienen sombrero azul']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie los sombreros tocando los botones. Mire qué frases son verdaderas. <b>Anote tres salones.</b></p>'); var f = E.fila(); st.s.forEach(function (x, i) { E.boton('🎩 ' + (i + 1), function () { st.s[i] = !st.s[i]; E.dibujar(); }, 'chico', f); }); E.anotar({ boton: '📌 Anotar', cols: ['rojos', '∀ rojo', '∃ no rojo'], fila: function (st) { var n = st.s.filter(Boolean).length; return [n + ' de 8', V(todosRojos(st)), V(!todosRojos(st))]; }, sep: function (st) { return [st.s.filter(Boolean).length]; }, minSep: .5 }); },
        function (E) { E.pregunta('Las dos burbujas de cada fila siempre tienen valores opuestos. ¿Qué regla dice eso?', [['neg', '¬(∀x P(x)) ≡ ∃x ¬P(x), y ¬(∃x P(x)) ≡ ∀x ¬P(x)'], ['igual', '∀ y ∃ significan lo mismo'], ['nada', 'Ninguna']], { correcta: 'neg', ok: '¡Eso! Para negar se cambia el cuantificador y se niega lo de adentro.', mal: 'Compare las dos burbujas de la misma fila.', alAcertar: function () { E.prueba(['«Todos tienen sombrero rojo» es falsa en cuanto haya <b>un</b> sombrero que no sea rojo: ¬∀ = ∃¬.', '«Alguno tiene sombrero rojo» es falsa solo si <b>ninguno</b> lo tiene: ¬∃ = ∀¬.', 'Por eso, para refutar un «para todo» basta un contraejemplo (sección 1.7).']); } }); },
        function (E) { E.teorema('e0-3-3', '¬(∀x P(x)) ≡ ∃x ¬P(x) y ¬(∃x P(x)) ≡ ∀x ¬P(x).'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); st.s.forEach(function (x, i) { E.boton('🎩 ' + (i + 1), function () { st.s[i] = !st.s[i]; E.alMover(); E.dibujar(); }, 'chico', f); }); E.retos([
          { t: 'Uno arruina el «todos»', txt: 'Haga falsa «todos tienen sombrero rojo» cambiando un solo sombrero desde «todos rojos».', check: function (st) { return st.s.filter(Boolean).length === 7; }, ok: 'Basta un contraejemplo.' },
          { t: 'Ninguno', txt: 'Haga verdadera «∀x: sombrero no rojo».', check: function (st) { return !algunoRojo(st); }, ok: 'Ninguno es rojo.' }]); }
      ]
    });
  };

  /* 0.4 · Nadar y montar en bici (conjuntos, De Morgan) */
  R['conjuntos'] = function (raiz) {
    var W = 720, H = 420, CA = [300, 220], CB = [430, 220], RR = 130;
    var GENTE = [[260, 200], [230, 250], [360, 210], [370, 250], [470, 190], [500, 250], [600, 90], [110, 360], [640, 350], [330, 120]];
    function enA(p) { return G.d(p, CA) < RR; } function enB(p) { return G.d(p, CB) < RR; }
    crear(raiz, {
      id: '0-4', icono: '⭕', titulo: 'Recorrido: nadar y montar en bici', sub: 'Descubra las operaciones con conjuntos · unos 5 minutos',
      tema: { osc: '#12304a', osc2: '#1d4a6e', lienzo: '#f3e8d0', acento: '#1f5f8b', oro: '#d98e04' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { P: GENTE.map(function (p) { return p.slice(); }), reg: 'AuB' }; },
      manijas: function (st) { if (st.etapa === 2) return []; return st.P.map(function (p, i) { return { p: p, col: '#8e44ad', mover: function (q) { st.P[i] = [clamp(q[0], 30, W - 30), clamp(q[1], 60, H - 30)]; } }; }); },
      dibujar: function (g, st) {
        g.save(); g.strokeStyle = '#8a6a12'; g.lineWidth = 2; g.strokeRect(20, 50, W - 40, H - 70); g.restore(); D.rotulo(g, 'U: el curso', 70, 66, '#8a6a12', 12, 800);
        function pinta(f) { g.save(); for (var x = 22; x < W - 22; x += 4) for (var y = 52; y < H - 22; y += 4) { if (f([x, y])) { g.fillStyle = 'rgba(46,134,171,.28)'; g.fillRect(x, y, 4, 4); } } g.restore(); }
        var F = { AuB: function (p) { return enA(p) || enB(p); }, AnB: function (p) { return enA(p) && enB(p); }, noAuB: function (p) { return !(enA(p) || enB(p)); }, noAnoB: function (p) { return !enA(p) && !enB(p); } };
        pinta(F[st.reg]);
        g.save(); g.lineWidth = 3; g.strokeStyle = '#2e86ab'; g.beginPath(); g.arc(CA[0], CA[1], RR, 0, 7); g.stroke(); g.strokeStyle = '#d1495b'; g.beginPath(); g.arc(CB[0], CB[1], RR, 0, 7); g.stroke(); g.restore();
        D.rotulo(g, 'A: nadan', CA[0] - 70, CA[1] - RR - 8, '#2e86ab', 13, 800); D.rotulo(g, 'B: montan en bici', CB[0] + 70, CB[1] - RR - 8, '#d1495b', 13, 800);
        st.P.forEach(function (p) { D.persona(g, p, [p[0], p[1] + 10], '#8e44ad', '#3b2a1e'); });
        var n = st.P.filter(F[st.reg]).length, nom = { AuB: 'A ∪ B', AnB: 'A ∩ B', noAuB: '(A ∪ B)ᶜ', noAnoB: 'Aᶜ ∩ Bᶜ' }[st.reg];
        D.burbuja(g, nom + ': ' + n + ' personas', W / 2, 28, '#1f5f8b');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">En un curso, <i>A</i> son los que saben nadar y <i>B</i> los que saben montar en bici. Las personas se pueden mover entre las regiones.</p>'); E.apuesta('Los que NO están en «A o B» son exactamente…', [['ambos', 'Los que no nadan y no montan en bici'], ['uno', 'Los que no nadan o no montan en bici'], ['B', 'Los que solo montan en bici']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Elija la región que se sombrea y mueva a las personas. <b>Compare (A ∪ B)ᶜ con Aᶜ ∩ Bᶜ</b> en tres repartos.</p>'); var f = E.fila(); [['AuB', 'A ∪ B'], ['AnB', 'A ∩ B'], ['noAuB', '(A ∪ B)ᶜ'], ['noAnoB', 'Aᶜ ∩ Bᶜ']].forEach(function (r) { E.boton(r[1], function () { st.reg = r[0]; E.dibujar(); }, 'chico', f); }); E.anotar({ boton: '📌 Anotar', cols: ['(A ∪ B)ᶜ', 'Aᶜ ∩ Bᶜ'], fila: function (st) { var a = st.P.filter(function (p) { return !(enA(p) || enB(p)); }).length, b = st.P.filter(function (p) { return !enA(p) && !enB(p); }).length; return ['<b>' + a + '</b>', '<b>' + b + '</b>']; }, sep: function (st) { return [].concat.apply([], st.P).map(function (x) { return x / 40; }); }, minSep: 1 }); },
        function (E) { E.pregunta('¿Cuál de estas igualdades es una ley de De Morgan para conjuntos?', [['dm', '(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ'], ['f', '(A ∪ B)ᶜ = Aᶜ ∪ Bᶜ'], ['g', 'A ∩ B = A ∪ B']], { correcta: 'dm', ok: '¡Eso! Como en lógica: «no (p o q)» = «no p y no q».', mal: 'Sombree las dos regiones y compárelas.', alAcertar: function () { E.prueba(['<i>x</i> ∈ (<i>A</i> ∪ <i>B</i>)ᶜ significa ¬(<i>x</i> ∈ <i>A</i> ∨ <i>x</i> ∈ <i>B</i>).', 'Por De Morgan lógico, eso es ¬(<i>x</i> ∈ <i>A</i>) ∧ ¬(<i>x</i> ∈ <i>B</i>), es decir, <i>x</i> ∈ <i>A</i>ᶜ ∩ <i>B</i>ᶜ.', 'Igual: (<i>A</i> ∩ <i>B</i>)ᶜ = <i>A</i>ᶜ ∪ <i>B</i>ᶜ. Las operaciones con conjuntos copian los conectivos.']); } }); },
        function (E) { E.teorema('e0-4-3', '(<i>A</i> ∪ <i>B</i>)ᶜ = <i>A</i>ᶜ ∩ <i>B</i>ᶜ y (<i>A</i> ∩ <i>B</i>)ᶜ = <i>A</i>ᶜ ∪ <i>B</i>ᶜ.'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); [['AuB', 'A ∪ B'], ['AnB', 'A ∩ B'], ['noAuB', '(A ∪ B)ᶜ']].forEach(function (r) { E.boton(r[1], function () { st.reg = r[0]; E.alMover(); E.dibujar(); }, 'chico', f); }); E.retos([
          { t: 'Todos deportistas', txt: 'Deje vacía la región (A ∪ B)ᶜ: que todos naden o monten en bici.', check: function (st) { return st.P.every(function (p) { return enA(p) || enB(p); }); }, ok: 'A ∪ B = U.' },
          { t: 'Calcule', txt: 'En un curso de 30, 18 nadan, 15 montan en bici y 8 hacen las dos cosas. ¿Cuántos no hacen ninguna?', pedir: 'ninguna =', resp: 5, ok: '30 − (18 + 15 − 8) = 5.' }]); }
      ]
    });
  };

  /* 1.1 · El dominó de la demostración */
  R['teorias-matematicas'] = function (raiz) {
    var W = 720, H = 400;
    var PASOS = ['Hipótesis: n es par', 'Definición: n = 2k con k entero', 'Álgebra: n² = 4k² = 2(2k²)', 'Como 2k² es entero, n² = 2·(entero)', 'Definición: n² es par'];
    crear(raiz, {
      id: '1-1', icono: '🎯', titulo: 'Recorrido: el dominó de la demostración', sub: 'Descubra qué es una demostración · unos 5 minutos',
      tema: { osc: '#1f2937', osc2: '#374151', lienzo: '#efe3cf', acento: '#374151', oro: '#e0a100' },
      W: W, H: H, fondo: 'madera',
      estado: function () { return { orden: [2, 0, 4, 1, 3], cae: -1, t: 0 }; },
      dibujar: function (g, st) {
        var ok = 0; while (ok < 5 && st.orden[ok] === ok) ok++;
        for (var i = 0; i < 5; i++) {
          var x = 90 + i * 130, y = 320, caido = st.cae >= 0 && i <= Math.min(st.cae, ok - 1) ? 1 : 0, ang = caido ? PI / 2.6 : (st.cae >= 0 && i === Math.min(st.cae, ok - 1) + 1 && i < ok ? st.t * PI / 2.6 : 0);
          g.save(); g.translate(x + 30, y); g.rotate(ang); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 5; g.fillStyle = '#fbf6ea'; if (g.roundRect) { g.beginPath(); g.roundRect(-30, -200, 60, 200, 8); g.fill(); } else g.fillRect(-30, -200, 60, 200); g.shadowColor = 'transparent'; g.strokeStyle = '#2b2d31'; g.lineWidth = 2; g.strokeRect(-30, -200, 60, 200); g.fillStyle = '#2b2d31'; g.fillRect(-26, -101, 52, 2);
          g.save(); g.translate(0, -150); g.rotate(-PI / 2); g.fillStyle = '#2b2d31'; g.font = '700 12px system-ui'; g.textAlign = 'center'; g.fillText((st.orden[i] + 1) + '', 0, 4); g.restore();
          g.restore();
          D.rotulo(g, PASOS[st.orden[i]], x + 30, 350, '#fff3e0', 11, 700, 'rgba(40,20,5,.75)');
        }
        D.burbuja(g, ok === 5 ? 'Cadena completa: cada paso se justifica con lo anterior' : 'La cadena se rompe en la ficha ' + (ok + 1), W / 2, 30, ok === 5 ? '#2a9d5c' : '#a11d2e');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Una demostración es como una fila de dominós: cada paso tiene que caer porque cae el anterior (por una definición, un axioma o un teorema ya probado). Aquí hay una prueba de «si n es par, n² es par», desordenada.</p>'); E.apuesta('En una teoría matemática, ¿por qué se acepta un teorema?', [['ded', 'Porque se deduce de los axiomas y de teoremas anteriores'], ['ej', 'Porque se comprobó en muchos ejemplos'], ['obv', 'Porque es obvio']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Mueva las fichas (botón «◀» corre cada una a la izquierda) hasta que la cadena quede completa, y empújela.</p>'); var f = E.fila(); [1, 2, 3, 4].forEach(function (i) { E.boton('◀ ficha ' + (i + 1), function () { var o = st.orden, t = o[i]; o[i] = o[i - 1]; o[i - 1] = t; st.cae = -1; E.dibujar(); }, 'chico', f); }); E.boton('👉 Empujar', function () { st.cae = -1; E.animar(2500, function (t) { st.cae = Math.floor(t * 5); st.t = (t * 5) % 1; }, function () { st.cae = 5; E.dibujar(); }); }, 'prim', f); E.anotar({ boton: '📌 Anotar', min: 1, valido: function (st) { return st.orden.every(function (x, i) { return x === i; }) ? null : 'Primero ordene la cadena.'; }, cols: ['orden', 'estado'], fila: function (st) { return [st.orden.map(function (x) { return x + 1; }).join(' → '), '<b>completa</b>']; } }); },
        function (E) { E.pregunta('¿Qué elementos tiene una teoría matemática?', [['ele', 'Términos primitivos, axiomas, definiciones y teoremas con sus demostraciones'], ['ej', 'Solo ejemplos y ejercicios'], ['form', 'Solo fórmulas']], { correcta: 'ele', ok: '¡Eso!', mal: 'Piense en lo que se usó para justificar cada ficha.', alAcertar: function () { E.prueba(['Los <b>términos primitivos</b> no se definen (punto, recta) y los <b>axiomas</b> se aceptan sin demostración.', 'Las <b>definiciones</b> dan nombre a ideas nuevas en términos de las anteriores (par: n = 2k).', 'Un <b>teorema</b> se acepta cuando hay una <b>demostración</b>: una cadena finita de pasos, cada uno justificado por lo anterior.']); } }); },
        function (E) { E.teorema('e1-1-1', 'Una teoría matemática consta de términos primitivos, axiomas (postulados), definiciones y teoremas, que se deducen de los axiomas mediante demostraciones.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: '¿Ejemplos bastan?', txt: 'Si una propiedad se cumple para n = 1, 2, …, 1000, ¿está demostrada para todo n? Escriba 1 si sí, 0 si no.', pedir: 'respuesta =', resp: 0, ok: 'No: los ejemplos no son una demostración.' },
          { t: 'Pasos', txt: '¿Cuántas fichas tiene esta demostración?', pedir: 'fichas =', resp: 5, ok: 'Cinco pasos, cada uno justificado.' }]); }
      ]
    });
  };

  /* 2.1 · El banco de tres patas (postulados de incidencia) */
  R['terminos-primitivos-y-postulados-de-incidencia'] = function (raiz) {
    var W = 720, H = 400;
    function cojea(st) { var h = st.h; return Math.abs(h[0] + h[2] - h[1] - h[3]) > .01; }
    function mueble(g, x, patas, hs, titulo, mal) {
      var top = 160, ancho = patas === 3 ? 180 : 220, xs = patas === 3 ? [x - 80, x, x + 80] : [x - 100, x - 35, x + 35, x + 100];
      var inc = 0; if (patas === 4 && mal) inc = .05;
      g.save(); g.translate(x, top); g.rotate(inc); g.fillStyle = '#b9783d'; g.fillRect(-ancho / 2, -14, ancho, 18); g.strokeStyle = '#6e4420'; g.strokeRect(-ancho / 2, -14, ancho, 18);
      xs.forEach(function (lx, i) { g.fillStyle = '#8f5a2b'; g.fillRect(lx - x - 6, 4, 12, 150 + (hs[i] || 0) * 9); }); g.restore();
      D.rotulo(g, titulo, x, 60, '#3a2a14', 15, 800); D.burbuja(g, mal ? '¡cojea!' : 'firme', x, 100, mal ? '#a11d2e' : '#2a9d5c');
    }
    crear(raiz, {
      id: '2-1', icono: '🪑', titulo: 'Recorrido: el banco de tres patas', sub: 'Descubra los postulados de incidencia · unos 5 minutos',
      tema: { osc: '#3a2a14', osc2: '#5c421f', lienzo: '#efe3cf', acento: '#8a5a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 330 },
      estado: function () { return { h: [0, 0, 0, 0] }; },
      dibujar: function (g, st) {
        mueble(g, 200, 3, [0, 0, 0], 'banco de 3 patas', false);
        mueble(g, 520, 4, st.h, 'mesa de 4 patas', cojea(st));
        D.rotulo(g, 'largos de las patas de la mesa: ' + st.h.map(function (x) { return 70 + x; }).join(' · ') + ' cm', 520, 360, '#3a2a14', 12, 700);
        D.rotulo(g, 'el banco no cojea, aunque sus patas sean distintas', 200, 360, '#3a2a14', 12, 700);
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un banco de tres patas nunca cojea, aunque el piso sea disparejo o las patas midan distinto. Una mesa de cuatro patas sí puede cojear.</p>'); E.apuesta('¿Por qué un banco de tres patas nunca cojea?', [['plano', 'Porque tres puntos no alineados determinan un plano'], ['peso', 'Porque pesa menos'], ['suerte', 'Por suerte']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie el largo de una pata de la mesa. <b>Anote tres casos.</b></p>'); var f = E.fila(); [0, 1, 2, 3].forEach(function (i) { E.boton('pata ' + (i + 1) + ' +1 cm', function () { st.h[i] = (st.h[i] + 1) % 4; E.dibujar(); }, 'chico', f); }); E.anotar({ boton: '📌 Anotar', cols: ['patas de la mesa', '¿cojea?'], fila: function (st) { return [st.h.map(function (x) { return 70 + x; }).join(', '), cojea(st) ? '<b>sí</b>' : 'no']; }, sep: function (st) { return st.h; }, minSep: .5 }); },
        function (E) { E.pregunta('Las puntas de las cuatro patas tienen que caer en el plano del piso. ¿Cuándo pasa eso?', [['cop', 'Solo si los cuatro puntos son coplanares'], ['siempre', 'Siempre'], ['nunca', 'Nunca']], { correcta: 'cop', ok: '¡Eso! Tres puntos siempre están en un plano; cuatro, no necesariamente.', mal: 'Revise la tabla.', alAcertar: function () { E.prueba(['Postulado: por tres puntos no alineados pasa un único plano. Las tres puntas del banco siempre definen un plano: se apoyan en el piso.', 'Una cuarta punta puede quedar fuera de ese plano: la mesa se apoya en tres patas y la cuarta queda en el aire.', 'Los postulados de incidencia dicen cómo se relacionan puntos, rectas y planos: dos puntos determinan una recta, tres no alineados un plano, etc.']); } }); },
        function (E) { E.teorema('e2-1-2', 'Postulados de incidencia: por dos puntos pasa una única recta; por tres puntos no alineados pasa un único plano; si dos puntos de una recta están en un plano, toda la recta está en él; si dos planos se cortan, su intersección es una recta.'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); [0, 1, 2, 3].forEach(function (i) { E.boton('pata ' + (i + 1) + ' +1 cm', function () { st.h[i] = (st.h[i] + 1) % 4; E.alMover(); E.dibujar(); }, 'chico', f); }); E.retos([
          { t: 'Mesa firme', txt: 'Con patas de largos distintos, deje la mesa firme.', check: function (st) { return !cojea(st) && st.h.some(function (x) { return x !== st.h[0]; }); }, ok: 'Las cuatro puntas quedaron coplanares.' },
          { t: 'Rectas', txt: '¿Cuántas rectas determinan 4 puntos de un plano, sin tres alineados?', pedir: 'rectas =', resp: 6, ok: 'Una por cada par: 4·3/2 = 6.' }]); }
      ]
    });
  };

  /* 2.2 · Los pájaros en el cable (distancia y orden) */
  R['distancia-orden-y-la-recta-real'] = function (raiz) {
    var W = 720, H = 380, X0 = 60, K = 30;
    function px(x) { return X0 + x * K; }
    function entre(st) { return Math.abs(Math.abs(st.b - st.a) + Math.abs(st.c - st.b) - Math.abs(st.c - st.a)) < 1e-9 && st.b !== st.a && st.b !== st.c; }
    function pajaro(g, x, y, col) { g.save(); g.fillStyle = col; g.beginPath(); g.ellipse(x, y - 12, 14, 10, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + 10, y - 22, 7, 0, 7); g.fill(); g.fillStyle = '#e0a100'; g.beginPath(); g.moveTo(x + 16, y - 22); g.lineTo(x + 24, y - 20); g.lineTo(x + 16, y - 18); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 12, y - 24, 2, 0, 7); g.fill(); g.restore(); }
    crear(raiz, {
      id: '2-2', icono: '🐦', titulo: 'Recorrido: los pájaros en el cable', sub: 'Descubra la distancia y el orden en una recta · unos 5 minutos',
      tema: { osc: '#173447', osc2: '#225371', lienzo: '#dff1fa', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo', fondoOp: { suelo: 330 },
      estado: function () { return { a: 3, b: 9, c: 15 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return ['a', 'b', 'c'].map(function (k, i) { return { p: [px(st[k]), 200 - 14], col: ['#d1495b', '#2a9d5c', '#2e86ab'][i], mover: function (q) { st[k] = clamp(Math.round((q[0] - X0) / K), 0, 20); } }; }); },
      dibujar: function (g, st) {
        [40, 680].forEach(function (x) { g.fillStyle = '#6b4a2b'; g.fillRect(x - 6, 150, 12, 200); });
        D.seg(g, [40, 200], [680, 200], '#2b2d31', 3);
        for (var i = 0; i <= 20; i++) { D.seg(g, [px(i), 205], [px(i), i % 5 ? 211 : 217], '#2b2d31', 1.4); if (i % 5 === 0) D.rotulo(g, String(i), px(i), 230, '#2b2d31', 11, 700); }
        pajaro(g, px(st.a), 200, '#d1495b'); pajaro(g, px(st.b), 200, '#2a9d5c'); pajaro(g, px(st.c), 200, '#2e86ab');
        D.etq(g, 'A', px(st.a), 150, '#a11d2e', 18); D.etq(g, 'B', px(st.b), 150, '#1e6b3c', 18); D.etq(g, 'C', px(st.c), 150, '#1d5f94', 18);
        var ab = Math.abs(st.b - st.a), bc = Math.abs(st.c - st.b), ac = Math.abs(st.c - st.a);
        D.burbuja(g, 'AB = ' + ab + '   BC = ' + bc + '   AC = ' + ac, 220, 40, '#1d6f94'); D.burbuja(g, 'AB + BC = ' + (ab + bc) + (entre(st) ? ' = AC: B está entre A y C' : ' ≠ AC'), 520, 40, entre(st) ? '#2a9d5c' : '#6b7280');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Tres pájaros se paran en un cable con una regla pintada. El postulado de la regla le asigna a cada punto un número, y la distancia es |<i>b</i> − <i>a</i>|.</p>'); E.apuesta('¿Cómo saber, solo con distancias, si B está entre A y C?', [['suma', 'Si AB + BC = AC'], ['menor', 'Si AB < AC'], ['igual', 'Si AB = BC']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Mueva los pájaros. <b>Anote tres casos</b>, uno con B fuera del tramo AC.</p>'); E.anotar({ boton: '📌 Anotar', cols: ['A, B, C', 'AB + BC', 'AC', '¿B entre A y C?'], fila: function (st) { return [st.a + ', ' + st.b + ', ' + st.c, Math.abs(st.b - st.a) + Math.abs(st.c - st.b), Math.abs(st.c - st.a), entre(st) ? '<b>sí</b>' : 'no']; }, sep: function (st) { return [st.a, st.b, st.c]; }, minSep: 1 }); },
        function (E) { E.pregunta('¿Por qué AB + BC = AC exactamente cuando b está entre a y c?', [['abs', 'Porque |b − a| + |c − b| = |c − a| solo si b − a y c − b tienen el mismo signo'], ['siempre', 'Porque siempre se cumple'], ['nunca', 'Nunca se cumple']], { correcta: 'abs', ok: '¡Eso!', mal: 'Pruebe con B fuera del tramo.', alAcertar: function () { E.prueba(['Con coordenadas, <i>AB</i> = |<i>b</i> − <i>a</i>|, <i>BC</i> = |<i>c</i> − <i>b</i>| y <i>AC</i> = |<i>c</i> − <i>a</i>| = |(<i>b</i> − <i>a</i>) + (<i>c</i> − <i>b</i>)|.', 'La suma de valores absolutos es igual al valor absoluto de la suma solo si los sumandos tienen el mismo signo: <i>a</i> < <i>b</i> < <i>c</i> o <i>c</i> < <i>b</i> < <i>a</i>.', 'Eso es justamente «<i>B</i> está entre <i>A</i> y <i>C</i>». El punto medio es el <i>M</i> con <i>AM</i> = <i>MC</i>: su coordenada es (<i>a</i> + <i>c</i>)/2.']); } }); },
        function (E) { E.teorema('e2-2-6', 'El segmento <i>AB</i> es el conjunto de <i>A</i>, <i>B</i> y los puntos entre ellos; su longitud es <i>AB</i>, y su punto medio es el único <i>M</i> entre <i>A</i> y <i>B</i> con <i>AM</i> = <i>MB</i>.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Punto medio', txt: 'Ponga a B justo en el punto medio entre A y C.', check: function (st) { return entre(st) && 2 * st.b === st.a + st.c; }, ok: 'b = (a + c)/2.' },
          { t: 'Calcule', txt: 'A en −3 y C en 11. ¿Coordenada del punto medio?', pedir: 'm =', resp: 4, ok: '(−3 + 11)/2 = 4.' }]); }
      ]
    });
  };

  /* 2.5 · El papel de calcar (congruencia, lo que viene) */
  R['congruencia-y-paralelismo-lo-que-viene'] = function (raiz) {
    var W = 720, H = 420, T0 = [[460, 300], [640, 320], [560, 150]];
    var FORMA = [[-70, 40], [100, 30], [0, -110]];
    function pos(st) { var c = Math.cos(st.r), s = Math.sin(st.r); return FORMA.map(function (p) { return [st.c[0] + p[0] * c - p[1] * s, st.c[1] + p[0] * s + p[1] * c]; }); }
    function calza(st) { var P = pos(st); var best = 1e9; for (var k = 0; k < 3; k++) { var d = 0; for (var i = 0; i < 3; i++) d = Math.max(d, G.d(P[i], T0[(i + k) % 3])); best = Math.min(best, d); } return best < 9; }
    crear(raiz, {
      id: '2-5', icono: '📜', titulo: 'Recorrido: el papel de calcar', sub: 'Descubra la idea de congruencia · unos 5 minutos',
      tema: { osc: '#2b2410', osc2: '#4a3d19', lienzo: '#f3e8d0', acento: '#8a6a12', oro: '#d1495b' },
      W: W, H: H, fondo: 'papel',
      estado: function () { return { c: [180, 230], r: .9 }; },
      manijas: function (st) { if (st.etapa === 2) return []; var P = pos(st); return [{ p: st.c, col: '#2e86ab', mover: function (q) { st.c = [clamp(q[0], 60, W - 60), clamp(q[1], 60, H - 60)]; } }, { p: P[2], col: '#d1495b', mover: function (q) { st.r = Math.atan2(q[1] - st.c[1], q[0] - st.c[0]) - Math.atan2(-110, 0); } }]; },
      dibujar: function (g, st) {
        D.pol(g, T0, '#8ab17d', { borde: '#3e6b2e', lw: 2.5 });
        var P = pos(st); g.save(); g.globalAlpha = .55; D.pol(g, P, '#fffef5', { borde: '#2e86ab', lw: 2.5, sombra: true }); g.restore();
        D.camino(g, P); g.strokeStyle = '#2e86ab'; g.lineWidth = 2.5; g.setLineDash([6, 4]); g.stroke(); g.setLineDash([]);
        D.burbuja(g, calza(st) ? '¡Coinciden! Son congruentes' : 'Mueva (azul) y gire (rojo) el calco', W / 2, 30, calza(st) ? '#2a9d5c' : '#8a6a12');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">A la izquierda hay un triángulo calcado en papel transparente; a la derecha, un triángulo dibujado. ¿Son «iguales»?</p>'); E.apuesta('¿Qué quiere decir que dos figuras sean congruentes?', [['mov', 'Que una se puede mover (sin deformarla) hasta coincidir con la otra'], ['area', 'Que tienen la misma área'], ['ang', 'Que tienen los mismos ángulos']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Arrastre el calco (azul) y gírelo (rojo) hasta que coincida con el triángulo verde.</p>'); E.anotar({ boton: '📌 Anotar', min: 1, valido: function (st) { return calza(st) ? null : 'Primero haga coincidir el calco.'; }, cols: ['resultado'], fila: function () { return ['<b>coinciden: lados y ángulos correspondientes iguales</b>']; } }); },
        function (E) { E.pregunta('Si el calco coincide, ¿qué se puede afirmar?', [['todo', 'Que los lados y los ángulos correspondientes son iguales'], ['area', 'Solo que tienen la misma área'], ['nada', 'Nada']], { correcta: 'todo', ok: '¡Eso!', mal: 'Al coincidir, coinciden lados y ángulos.', alAcertar: function () { E.prueba(['Mover sin deformar (trasladar, girar, voltear) conserva las distancias y los ángulos.', 'Dos triángulos son <b>congruentes</b> si sus lados y ángulos correspondientes son iguales.', 'En el capítulo 3 se verá que no hace falta comparar los seis datos: con tres bien elegidos basta (L-A-L, A-L-A, L-L-L).']); } }); },
        function (E) { E.teorema(null, 'Dos figuras son congruentes cuando hay una correspondencia entre ellas que conserva todas las distancias; en triángulos, los tres lados y los tres ángulos correspondientes son congruentes.'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Calce', txt: 'Haga coincidir el calco con el triángulo verde.', check: calza, ok: 'Congruentes.' },
          { t: 'Datos', txt: '¿Cuántos datos (lados y ángulos) tiene un triángulo en total?', pedir: 'datos =', resp: 6, ok: 'Tres lados y tres ángulos.' }]); }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
