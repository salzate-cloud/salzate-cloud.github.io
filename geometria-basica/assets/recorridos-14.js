/* Geometría Básica — recorridos del capítulo 1: técnicas de demostración (motor de recorridos-2.js). */
(function () {
  'use strict';
  var RC = window.RC; if (!RC) return;
  var R = window.RECORRIDOS, G = RC.G, D = RC.D, fmt = RC.fmt, clamp = RC.clamp, crear = RC.crear, PI = Math.PI;
  var TEMA = { osc: '#1f2937', osc2: '#374151', lienzo: '#f3e8d0', acento: '#374151', oro: '#e0a100' };
  var COLS = ['#e76f51', '#2a9d8f', '#e9c46a', '#8e7dbe', '#f4a261', '#5fa8d3'];
  function primo(n) { if (n < 2) return false; for (var d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }
  function factores(n) { var f = []; for (var d = 2; d * d <= n; d++) while (n % d === 0) { f.push(d); n /= d; } if (n > 1) f.push(n); return f; }
  function baldosa(g, x, y, w, h, col) { g.save(); g.fillStyle = col; g.strokeStyle = 'rgba(40,25,10,.55)'; g.lineWidth = 1.5; g.beginPath(); if (g.roundRect) g.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, 4); else g.rect(x + 1.5, y + 1.5, w - 3, h - 3); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + 4, y + 4, w - 8, 3); g.restore(); }
  function masMenos(E, st, k, lo, hi, etiqueta, f) { f = f || E.fila(); E.boton('− ' + etiqueta, function () { st[k] = Math.max(lo, st[k] - 1); E.alMover(); E.dibujar(); }, 'chico', f); E.boton('+ ' + etiqueta, function () { st[k] = Math.min(hi, st[k] + 1); E.alMover(); E.dibujar(); }, 'chico', f); return f; }

  /* 1.2 · Baldosas y dominós (demostración directa) */
  R['demostracion-directa'] = function (raiz) {
    var W = 720, H = 420;
    crear(raiz, {
      id: '1-2', icono: '🀄', titulo: 'Recorrido: el piso de baldosas', sub: 'Descubra la demostración directa con dominós · unos 5 minutos',
      tema: TEMA, W: W, H: H, fondo: 'madera',
      estado: function () { return { n: 5 }; },
      dibujar: function (g, st) {
        var n = st.n, s = Math.min(36, 320 / n), x0 = 60, y0 = 70, k = 0, par = n % 2 === 0;
        g.save(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0 + 6, y0 + 6, n * s, n * s); g.fillStyle = '#efe6d2'; g.fillRect(x0, y0, n * s, n * s); g.restore();
        for (var r = 0; r < n; r++) for (var c = 0; c + 1 < n || (par && c + 1 < n); c += 2) { if (c + 1 >= n) break; baldosa(g, x0 + c * s, y0 + r * s, 2 * s, s, COLS[k++ % 6]); }
        if (!par) { for (var r2 = 0; r2 + 1 < n - 1 + 1 && r2 + 1 <= n - 2; r2 += 2) baldosa(g, x0 + (n - 1) * s, y0 + r2 * s, s, 2 * s, COLS[k++ % 6]); g.save(); g.fillStyle = '#1f2937'; g.fillRect(x0 + (n - 1) * s + 2, y0 + (n - 1) * s + 2, s - 4, s - 4); g.restore(); D.rotulo(g, '1', x0 + (n - 1) * s + s / 2, y0 + (n - 1) * s + s / 2 + 4, '#ffd23f', 13, 800); }
        var dom = Math.floor(n * n / 2);
        D.burbuja(g, 'n = ' + n + (par ? ' (par)' : ' (impar)'), 560, 90, '#374151');
        D.burbuja(g, 'n² = ' + n * n + ' baldosas', 560, 140, '#374151');
        D.burbuja(g, dom + ' dominós' + (par ? ', no sobra nada' : ' + 1 que sobra'), 560, 190, par ? '#2a9d5c' : '#c47800');
        D.rotulo(g, par ? 'n² = 2·' + dom + ': par' : 'n² = 2·' + dom + ' + 1: impar', 560, 240, '#fff3e0', 16, 800, 'rgba(40,20,5,.7)');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un piso cuadrado de <i>n</i> × <i>n</i> baldosas se cubre con dominós (cada uno tapa dos baldosas). Si sobra una sola baldosa, <i>n</i>² es impar.</p>'); E.apuesta('Si n es impar, ¿qué pasa con n²?', [['imp', 'Siempre es impar'], ['par', 'Siempre es par'], ['dep', 'Depende de n']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie el tamaño del piso. <b>Anote tres pisos de lado impar.</b></p>'); masMenos(E, st, 'n', 1, 9, 'lado'); E.anotar({ boton: '📌 Anotar', cols: ['n', 'n²', 'dominós', 'sobra'], valido: function (st) { return st.n % 2 ? null : 'Pruebe con lados impares.'; }, fila: function (st) { return [st.n, st.n * st.n, Math.floor(st.n * st.n / 2), '<b>1</b>']; }, sep: function (st) { return [st.n]; }, minSep: 1 }); },
        function (E) { E.pregunta('Si n = 2k + 1, ¿cuántos dominós caben?', [['b', '2k² + 2k'], ['a', 'k²'], ['c', '2k + 1']], { correcta: 'b', ok: '¡Eso! Y esa cuenta es la demostración directa.', mal: 'Con n = 5 (k = 2) hay 12 dominós.', alAcertar: function () { E.prueba(['Se parte de la <b>hipótesis</b>: <i>n</i> es impar, o sea, <i>n</i> = 2<i>k</i> + 1 para algún entero <i>k</i>.', 'Se calcula: <i>n</i>² = 4<i>k</i>² + 4<i>k</i> + 1 = 2(2<i>k</i>² + 2<i>k</i>) + 1.', 'Como 2<i>k</i>² + 2<i>k</i> es entero, <i>n</i>² es impar: se llegó a la <b>tesis</b> paso a paso, sin desvíos.']); } }); },
        function (E) { E.teorema('e1-2-1', 'Si <i>n</i> es un entero impar, entonces <i>n</i>² es impar. (Demostración directa: de la hipótesis a la tesis.)'); E.siguiente('A los retos →'); },
        function (E, st) { masMenos(E, st, 'n', 1, 9, 'lado'); E.retos([
          { t: 'Piso exacto', txt: 'Ponga un piso que se cubra sin que sobre nada.', check: function (st) { return st.n % 2 === 0; }, ok: 'Con n par, n² es par.' },
          { t: 'Calcule', txt: 'Con n = 2k + 1 y k = 10, ¿cuántos dominós caben?', pedir: 'dominós =', resp: 220, ok: '2·100 + 2·10 = 220.' }]); }
      ]
    });
  };

  /* 1.3 · Las dos jarras (contrarrecíproco) */
  R['demostracion-por-el-contrarreciproco'] = function (raiz) {
    var W = 720, H = 420, BASE = 350, L = 22, XS = [230, 470];
    function jarra(g, x, v, nom, col) {
      g.save(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x + 6, BASE + 6, 70, 10, 0, 0, 7); g.fill();
      g.fillStyle = col; g.globalAlpha = .75; g.fillRect(x - 60, BASE - v * L, 120, v * L); g.globalAlpha = 1;
      g.strokeStyle = '#5a6b78'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 62, BASE - 10.5 * L); g.lineTo(x - 62, BASE); g.lineTo(x + 62, BASE); g.lineTo(x + 62, BASE - 10.5 * L); g.stroke();
      g.setLineDash([6, 5]); g.strokeStyle = '#a11d2e'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 70, BASE - 5 * L); g.lineTo(x + 70, BASE - 5 * L); g.stroke(); g.setLineDash([]); g.restore();
      for (var i = 0; i <= 10; i += 2) D.rotulo(g, String(i), x - 78, BASE - i * L + 4, '#5a6b78', 10, 700);
      D.rotulo(g, nom + ' = ' + fmt(v) + ' L', x, BASE + 28, '#1f2937', 15, 800, 'rgba(255,255,255,.85)');
    }
    crear(raiz, {
      id: '1-3', icono: '🫙', titulo: 'Recorrido: las dos jarras', sub: 'Descubra el contrarrecíproco · unos 5 minutos',
      tema: { osc: '#12304a', osc2: '#1d4a6e', lienzo: '#e8f1f6', acento: '#1f5f8b', oro: '#d98e04' },
      W: W, H: H, fondo: 'cuarto', fondoOp: { suelo: 350 },
      estado: function () { return { x: 4, y: 3 }; },
      manijas: function (st) { if (st.etapa === 2) return []; return ['x', 'y'].map(function (k, i) { return { p: [XS[i], BASE - st[k] * L], col: '#1f5f8b', mover: function (q) { st[k] = clamp(Math.round((BASE - q[1]) / L * 2) / 2, 0, 10); } }; }); },
      dibujar: function (g, st) {
        jarra(g, XS[0], st.x, 'x', '#5fa8d3'); jarra(g, XS[1], st.y, 'y', '#2a9d8f');
        var s = st.x + st.y, alg = st.x > 5 || st.y > 5;
        D.burbuja(g, 'x + y = ' + fmt(s) + (s > 10 ? '  > 10' : '  ≤ 10'), 230, 34, s > 10 ? '#c47800' : '#374151');
        D.burbuja(g, alg ? 'alguna pasa la raya de 5 L' : 'ninguna pasa la raya de 5 L', 490, 34, alg ? '#a11d2e' : '#2a9d5c');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Dos jarras tienen <i>x</i> e <i>y</i> litros. Afirmación: «si entre las dos hay más de 10 L, entonces alguna tiene más de 5 L».</p>'); E.apuesta('¿Cuál de estas frases dice exactamente lo mismo?', [['cr', 'Si ninguna pasa de 5 L, entre las dos no pasan de 10 L'], ['rec', 'Si alguna pasa de 5 L, entre las dos pasan de 10 L'], ['inv', 'Si no pasan de 10 L, ninguna pasa de 5 L']]); },
        function (E) { E.recordarApuesta(); E.p('<p>Llene las jarras arrastrando el nivel. Intente pasar de 10 L <b>sin</b> que ninguna cruce la raya roja. <b>Anote tres intentos.</b></p>'); E.anotar({ boton: '📌 Anotar', cols: ['x', 'y', 'x + y', '¿alguna > 5?'], fila: function (st) { return [fmt(st.x), fmt(st.y), fmt(st.x + st.y), st.x > 5 || st.y > 5 ? '<b>sí</b>' : 'no']; }, sep: function (st) { return [st.x, st.y]; }, minSep: 1 }); },
        function (E) { E.pregunta('Para demostrar «si x + y > 10, entonces x > 5 o y > 5», basta demostrar…', [['cr', 'Si x ≤ 5 y y ≤ 5, entonces x + y ≤ 10'], ['rec', 'Si x > 5 o y > 5, entonces x + y > 10'], ['ej', 'Un ejemplo con x = 6, y = 6']], { correcta: 'cr', ok: '¡Eso! Es el contrarrecíproco, y es fácil: se suman las dos desigualdades.', mal: 'Fíjese en la primera opción de la apuesta.', alAcertar: function () { E.prueba(['El <b>contrarrecíproco</b> de <i>p</i> → <i>q</i> es ¬<i>q</i> → ¬<i>p</i>, y son equivalentes.', 'Aquí ¬<i>q</i> es «ni <i>x</i> > 5 ni <i>y</i> > 5», es decir (De Morgan) <i>x</i> ≤ 5 y <i>y</i> ≤ 5.', 'Sumando: <i>x</i> + <i>y</i> ≤ 10, que es ¬<i>p</i>. Cuidado: el <b>recíproco</b> <i>q</i> → <i>p</i> NO es equivalente (6 + 1 = 7).']); } }); },
        function (E) { E.teorema('e1-3-2', 'Sean <i>x</i>, <i>y</i> reales. Si <i>x</i> + <i>y</i> > 10, entonces <i>x</i> > 5 o <i>y</i> > 5. (Se prueba por el contrarrecíproco.)'); E.siguiente('A los retos →'); },
        function (E) { E.retos([
          { t: 'Al límite', txt: 'Llene las jarras hasta el máximo posible sin que ninguna pase de 5 L.', check: function (st) { return st.x === 5 && st.y === 5; }, ok: 'x + y = 10: no se puede pasar de ahí.' },
          { t: 'El recíproco falla', txt: 'Muestre que el recíproco es falso: alguna pasa de 5 L, pero el total no pasa de 10 L.', check: function (st) { return (st.x > 5 || st.y > 5) && st.x + st.y <= 10; }, ok: 'Contraejemplo del recíproco.' }]); }
      ]
    });
  };

  /* 1.4 · La fábrica de primos (reducción al absurdo) */
  R['reduccion-al-absurdo'] = function (raiz) {
    var W = 720, H = 420, PR = [2, 3, 5, 7, 11, 13];
    function N(st) { return PR.filter(function (p, i) { return st.sel[i]; }).reduce(function (a, b) { return a * b; }, 1) + 1; }
    crear(raiz, {
      id: '1-4', icono: '🏭', titulo: 'Recorrido: la lista «completa» de primos', sub: 'Descubra la reducción al absurdo con Euclides · unos 5 minutos',
      tema: { osc: '#1c2b22', osc2: '#2b4234', lienzo: '#e9efe9', acento: '#2b6b45', oro: '#e0a100' },
      W: W, H: H, fondo: 'pizarra',
      estado: function () { return { sel: [true, true, true, false, false, false] }; },
      dibujar: function (g, st) {
        var el = PR.filter(function (p, i) { return st.sel[i]; }), n = N(st), f = factores(n);
        D.rotulo(g, '«Supongamos que estos son TODOS los primos»:', W / 2, 46, '#f6f1e2', 15, 700);
        PR.forEach(function (p, i) { var x = 110 + i * 100, y = 100; g.save(); g.fillStyle = st.sel[i] ? '#fdf6e3' : 'rgba(255,255,255,.12)'; g.strokeStyle = st.sel[i] ? '#e0a100' : 'rgba(255,255,255,.3)'; g.lineWidth = 3; g.beginPath(); if (g.roundRect) g.roundRect(x - 34, y - 28, 68, 56, 10); else g.rect(x - 34, y - 28, 68, 56); g.fill(); g.stroke(); g.restore(); D.rotulo(g, String(p), x, y + 8, st.sel[i] ? '#1c2b22' : 'rgba(255,255,255,.45)', 24, 800); });
        D.rotulo(g, 'N = ' + el.join(' · ') + ' + 1 = ' + n, W / 2, 182, '#ffd23f', 20, 800);
        el.forEach(function (p, i) { D.rotulo(g, '÷ ' + p + ': resto ' + (n % p), W * (i + 1) / (el.length + 1), 222, '#cfe8d6', 13, 700); });
        var nuevo = f.filter(function (q) { return el.indexOf(q) < 0; });
        D.burbuja(g, f.length === 1 ? 'N = ' + n + ' es primo y no está en la lista' : 'N = ' + f.join(' · ') + ': el primo ' + nuevo[0] + ' no está en la lista', W / 2, 280, '#a11d2e');
        D.rotulo(g, '¡Contradicción! La lista nunca está completa.', W / 2, 330, '#f6f1e2', 16, 800);
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Para demostrar algo por <b>reducción al absurdo</b>, se supone lo contrario y se llega a una contradicción. Euclides lo hizo con los primos.</p>'); E.apuesta('¿Hay una cantidad finita de números primos?', [['inf', 'No: hay infinitos'], ['fin', 'Sí, son finitos'], ['nose', 'No se sabe']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Elija una lista de primos que pretenda ser «la lista de todos». Mire qué pasa con <i>N</i>. <b>Anote tres listas.</b></p>'); var f = E.fila(); PR.forEach(function (p, i) { E.boton(String(p), function () { st.sel[i] = !st.sel[i]; if (!st.sel.some(Boolean)) st.sel[0] = true; E.dibujar(); }, 'chico', f); }); E.anotar({ boton: '📌 Anotar', cols: ['lista', 'N', 'factores de N'], fila: function (st) { var n = N(st); return [PR.filter(function (p, i) { return st.sel[i]; }).join(', '), n, '<b>' + factores(n).join(' · ') + '</b>']; }, sep: function (st) { return st.sel.map(function (b) { return b ? 1 : 0; }); }, minSep: .5 }); },
        function (E) { E.pregunta('¿Por qué ningún primo de la lista divide a N?', [['r1', 'Porque al dividir N entre cualquiera de ellos sobra 1'], ['gr', 'Porque N es muy grande'], ['par', 'Porque N es impar']], { correcta: 'r1', ok: '¡Eso!', mal: 'Mire los restos en la pizarra.', alAcertar: function () { E.prueba(['Supongamos (por contradicción) que <i>p</i>₁, …, <i>p</i>ₖ son <b>todos</b> los primos, y sea <i>N</i> = <i>p</i>₁⋯<i>p</i>ₖ + 1.', '<i>N</i> > 1 tiene algún factor primo <i>q</i>. Pero ningún <i>p</i>ᵢ divide a <i>N</i>: siempre sobra 1. Así que <i>q</i> no está en la lista.', 'Eso contradice que la lista tenía a todos los primos. Luego la suposición es falsa: hay infinitos primos.']); } }); },
        function (E) { E.teorema('e1-4-2', 'Euclides: existen infinitos números primos.'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); PR.forEach(function (p, i) { E.boton(String(p), function () { st.sel[i] = !st.sel[i]; if (!st.sel.some(Boolean)) st.sel[0] = true; E.alMover(); E.dibujar(); }, 'chico', f); }); E.retos([
          { t: 'N no siempre es primo', txt: 'Encuentre una lista con la que N NO sea primo.', check: function (st) { return factores(N(st)).length > 1; }, ok: 'Igual aparece un primo nuevo entre sus factores.' },
          { t: 'Calcule', txt: 'Con la lista 2, 3, 5, 7, ¿cuánto vale N?', pedir: 'N =', resp: 211, ok: '210 + 1 = 211, que es primo.' }]); }
      ]
    });
  };

  /* 1.5 · Los dos casos del rectángulo (disyunción de casos) */
  R['disyuncion-de-casos'] = function (raiz) {
    var W = 720, H = 420;
    crear(raiz, {
      id: '1-5', icono: '🧱', titulo: 'Recorrido: el muro de n por n + 1', sub: 'Descubra la prueba por casos · unos 5 minutos',
      tema: TEMA, W: W, H: H, fondo: 'madera',
      estado: function () { return { n: 4, vistos: {} }; },
      dibujar: function (g, st) {
        var n = st.n, s = Math.min(34, 300 / (n + 1)), x0 = 50, y0 = 60, k = 0, par = n % 2 === 0;
        st.vistos[par ? 'p' : 'i'] = 1;
        g.save(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0 + 6, y0 + 6, (n + 1) * s, n * s); g.restore();
        if (par) { for (var c = 0; c <= n; c++) for (var r = 0; r < n; r += 2) baldosa(g, x0 + c * s, y0 + r * s, s, 2 * s, COLS[k++ % 6]); }
        else { for (var r2 = 0; r2 < n; r2++) for (var c2 = 0; c2 <= n; c2 += 2) baldosa(g, x0 + c2 * s, y0 + r2 * s, 2 * s, s, COLS[k++ % 6]); }
        D.rotulo(g, 'n + 1 = ' + (n + 1), x0 + (n + 1) * s / 2, y0 - 14, '#fff3e0', 13, 800, 'rgba(40,20,5,.7)');
        D.rotulo(g, 'n = ' + n, x0 - 26, y0 + n * s / 2, '#fff3e0', 13, 800, 'rgba(40,20,5,.7)');
        D.burbuja(g, par ? 'CASO 1: n par' : 'CASO 2: n impar', 570, 90, par ? '#2a9d8f' : '#e76f51');
        D.burbuja(g, par ? 'dominós de pie: el lado n es par' : 'dominós acostados: n + 1 es par', 570, 140, '#374151');
        D.rotulo(g, 'n² + n = ' + (n * n + n) + ' = 2·' + (n * n + n) / 2, 570, 190, '#fff3e0', 16, 800, 'rgba(40,20,5,.7)');
        D.rotulo(g, 'casos vistos: ' + Object.keys(st.vistos).length + ' de 2', 570, 230, '#fff3e0', 12, 700, 'rgba(40,20,5,.6)');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un muro de <i>n</i> filas y <i>n</i> + 1 columnas tiene <i>n</i>(<i>n</i> + 1) = <i>n</i>² + <i>n</i> ladrillos cuadrados. ¿Siempre se puede cubrir con dominós?</p>'); E.apuesta('¿n² + n es par para todo entero n?', [['si', 'Sí, siempre'], ['no', 'No'], ['par', 'Solo si n es par']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie <i>n</i>. Fíjese en cómo se acomodan los dominós en cada caso. <b>Anote tres muros, de los dos tipos.</b></p>'); masMenos(E, st, 'n', 1, 9, 'n'); E.anotar({ boton: '📌 Anotar', cols: ['n', 'n² + n', 'caso'], fila: function (st) { return [st.n, st.n * st.n + st.n, st.n % 2 ? 'impar: n + 1 par' : 'par: n par']; }, sep: function (st) { return [st.n]; }, minSep: 1 }); },
        function (E) { E.pregunta('¿Por qué basta con mirar dos casos?', [['todo', 'Porque todo entero es par o impar'], ['ej', 'Porque se probaron muchos ejemplos'], ['dos', 'Porque n² y n son dos números']], { correcta: 'todo', ok: '¡Eso! Los casos cubren todas las posibilidades.', mal: 'Piense en qué tipos de enteros hay.', alAcertar: function () { E.prueba(['Todo entero es par o impar: la prueba se parte en esos dos casos, que cubren todo.', 'Caso 1: <i>n</i> = 2<i>k</i>. Entonces <i>n</i>² + <i>n</i> = 4<i>k</i>² + 2<i>k</i> = 2(2<i>k</i>² + <i>k</i>): par.', 'Caso 2: <i>n</i> = 2<i>k</i> + 1. Entonces <i>n</i>² + <i>n</i> = (2<i>k</i> + 1)(2<i>k</i> + 2) = 2(2<i>k</i> + 1)(<i>k</i> + 1): par. En los dos casos se llega a la tesis.']); } }); },
        function (E) { E.teorema('e1-5-1', 'Para todo entero <i>n</i>, el número <i>n</i>² + <i>n</i> es par. (Prueba por disyunción de casos.)'); E.siguiente('A los retos →'); },
        function (E, st) { masMenos(E, st, 'n', 1, 9, 'n'); E.retos([
          { t: 'Los dos casos', txt: 'Vea un muro de cada caso.', check: function (st) { return Object.keys(st.vistos).length === 2; }, ok: 'Los dos casos cubren todo.' },
          { t: 'Calcule', txt: 'Con n = 9, ¿cuántos dominós tiene el muro?', pedir: 'dominós =', resp: 45, ok: '90/2 = 45.' }]); }
      ]
    });
  };

  /* 1.6 · El balancín (existencia y unicidad) */
  R['existencia-y-unicidad'] = function (raiz) {
    var W = 720, H = 420, X0 = 360, K = 50, C = [360, 230], AS = [1, 2, 4, -2], BS = [-6, -3, 2, 4, 5];
    function val(st) { return AS[st.ia] * st.x + BS[st.ib]; }
    function eq(st) { return Math.abs(val(st)) < 1e-9; }
    crear(raiz, {
      id: '1-6', icono: '⚖️', titulo: 'Recorrido: la balanza que se equilibra una sola vez', sub: 'Descubra existencia y unicidad · unos 5 minutos',
      tema: { osc: '#2b2410', osc2: '#4a3d19', lienzo: '#f3e8d0', acento: '#8a6a12', oro: '#2e86ab' },
      W: W, H: H, fondo: 'salon',
      estado: function () { return { ia: 1, ib: 0, x: 0, sol: {} }; },
      manijas: function (st) { if (st.etapa === 2) return []; return [{ p: [X0 + st.x * K, 360], col: '#2e86ab', mover: function (q) { st.x = clamp(Math.round((q[0] - X0) / K * 4) / 4, -6, 6); } }]; },
      dibujar: function (g, st) {
        var v = val(st), th = clamp(-v * .035, -.32, .32);
        if (eq(st)) st.sol[st.ia + ',' + st.ib] = 1;
        g.save(); g.fillStyle = '#6b4a2b'; g.beginPath(); g.moveTo(C[0] - 34, C[1] + 80); g.lineTo(C[0] + 34, C[1] + 80); g.lineTo(C[0], C[1]); g.fill(); g.restore();
        g.save(); g.translate(C[0], C[1]); g.rotate(th); g.fillStyle = '#b9783d'; g.fillRect(-240, -8, 480, 14); g.strokeStyle = '#6e4420'; g.lineWidth = 2; g.strokeRect(-240, -8, 480, 14);
        g.fillStyle = '#2e86ab'; g.fillRect(-220, -48, 80, 40); g.fillStyle = '#d1495b'; g.fillRect(140, -48, 80, 40); g.restore();
        var pl = [C[0] - 180 * Math.cos(th), C[1] - 180 * Math.sin(th) - 28], pr = [C[0] + 180 * Math.cos(th), C[1] + 180 * Math.sin(th) - 28];
        D.rotulo(g, AS[st.ia] + '·x', pl[0], pl[1] + 4, '#fff', 14, 800); D.rotulo(g, String(BS[st.ib]), pr[0], pr[1] + 4, '#fff', 14, 800);
        D.seg(g, [X0 - 6 * K, 360], [X0 + 6 * K, 360], '#3a2a14', 2.5);
        for (var i = -6; i <= 6; i++) { D.seg(g, [X0 + i * K, 354], [X0 + i * K, 366], '#3a2a14', 1.5); D.rotulo(g, String(i), X0 + i * K, 384, '#3a2a14', 11, 700); }
        D.burbuja(g, AS[st.ia] + '·(' + fmt(st.x) + ') + (' + BS[st.ib] + ') = ' + fmt(v), 230, 36, '#374151');
        D.burbuja(g, eq(st) ? '¡equilibrio! x = ' + fmt(st.x) : (v > 0 ? 'pesa más la izquierda' : 'pesa más la derecha'), 520, 36, eq(st) ? '#2a9d5c' : '#8a6a12');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">La balanza mide <i>ax</i> + <i>b</i>: queda nivelada justo cuando <i>ax</i> + <i>b</i> = 0. Mueva <i>x</i> (punto azul) sobre la recta.</p>'); E.apuesta('Con a ≠ 0, ¿en cuántos valores de x se nivela la balanza?', [['uno', 'Exactamente en uno'], ['ning', 'Puede que en ninguno'], ['var', 'En varios']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie <i>a</i> y <i>b</i> y busque el equilibrio. <b>Anote tres equilibrios.</b></p>'); var f = E.fila(); E.boton('cambiar a', function () { st.ia = (st.ia + 1) % AS.length; E.dibujar(); }, 'chico', f); E.boton('cambiar b', function () { st.ib = (st.ib + 1) % BS.length; E.dibujar(); }, 'chico', f); E.anotar({ boton: '📌 Anotar', cols: ['a', 'b', 'x', '−b/a'], valido: function (st) { return eq(st) ? null : 'Primero nivele la balanza.'; }, fila: function (st) { return [AS[st.ia], BS[st.ib], '<b>' + fmt(st.x) + '</b>', fmt(-BS[st.ib] / AS[st.ia])]; }, sep: function (st) { return [st.ia * 3, st.ib * 3]; }, minSep: 1 }); },
        function (E) { E.pregunta('Si x₁ y x₂ nivelan la balanza, ¿por qué son iguales?', [['res', 'Porque a·x₁ + b = a·x₂ + b da a(x₁ − x₂) = 0, y como a ≠ 0, x₁ = x₂'], ['ej', 'Porque en los ejemplos salió uno solo'], ['gr', 'Porque la balanza es pesada']], { correcta: 'res', ok: '¡Eso! Esa es la parte de <b>unicidad</b>.', mal: 'Restar las dos igualdades ayuda.', alAcertar: function () { E.prueba(['<b>Existencia</b>: se muestra un candidato. <i>x</i>₀ = −<i>b</i>/<i>a</i> existe porque <i>a</i> ≠ 0, y <i>a</i>(−<i>b</i>/<i>a</i>) + <i>b</i> = 0.', '<b>Unicidad</b>: se supone que <i>x</i>₁ y <i>x</i>₂ son soluciones y se prueba que <i>x</i>₁ = <i>x</i>₂.', 'Las dos partes son demostraciones distintas: una dice «hay al menos una», la otra «hay a lo sumo una».']); } }); },
        function (E) { E.teorema('e1-6-1', 'Sean <i>a</i>, <i>b</i> reales con <i>a</i> ≠ 0. La ecuación <i>ax</i> + <i>b</i> = 0 tiene una única solución real.'); E.siguiente('A los retos →'); },
        function (E, st) { var f = E.fila(); E.boton('cambiar a', function () { st.ia = (st.ia + 1) % AS.length; E.alMover(); E.dibujar(); }, 'chico', f); E.boton('cambiar b', function () { st.ib = (st.ib + 1) % BS.length; E.alMover(); E.dibujar(); }, 'chico', f); E.retos([
          { t: 'Equilibre', txt: 'Con a = 2 y b = −6, nivele la balanza.', check: function (st) { return st.ia === 1 && st.ib === 0 && eq(st); }, ok: 'x = 3.' },
          { t: 'Negativo', txt: 'Nivele una balanza con a negativo.', check: function (st) { return AS[st.ia] < 0 && eq(st); }, ok: 'La fórmula −b/a sirve igual.' },
          { t: 'Calcule', txt: 'Resuelva 3x + 12 = 0.', pedir: 'x =', resp: -4, ok: 'x = −12/3 = −4.' }]); }
      ]
    });
  };

  /* 1.7 · La hilera de faroles (refutación por contraejemplo) */
  R['refutacion-por-contraejemplo'] = function (raiz) {
    var W = 720, H = 420;
    function f(n) { return n * n + n + 41; }
    crear(raiz, {
      id: '1-7', icono: '🏮', titulo: 'Recorrido: la hilera de faroles', sub: 'Descubra la refutación por contraejemplo · unos 5 minutos',
      tema: { osc: '#14203a', osc2: '#22335a', lienzo: '#e9edf7', acento: '#2f4f8f', oro: '#e0a100' },
      W: W, H: H, fondo: 'cielo',
      estado: function () { return { n: 0, vistos: { 0: 1 } }; },
      dibujar: function (g, st) {
        g.save(); g.fillStyle = 'rgba(15,25,50,.55)'; g.fillRect(0, 0, W, H); g.restore();
        for (var n = 0; n <= 44; n++) {
          var fila = n < 23 ? 0 : 1, x = 30 + (n % 23) * 29.5, y = 130 + fila * 120, visto = st.vistos[n], p = primo(f(n));
          D.seg(g, [x, y], [x, y + 60], '#3d4248', 3);
          g.save(); if (visto) { var gr = g.createRadialGradient(x, y, 2, x, y, 24); gr.addColorStop(0, p ? 'rgba(120,255,160,.9)' : 'rgba(255,80,80,.95)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); }
          g.fillStyle = visto ? (p ? '#7cf0a0' : '#ff5a5a') : '#555c66'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.restore();
          if (n === st.n) D.seg(g, [x - 12, y + 70], [x + 12, y + 70], '#ffd23f', 4);
          if (n % 5 === 0) D.rotulo(g, String(n), x, y + 84, '#e9edf7', 10, 700);
        }
        var v = f(st.n), p0 = primo(v);
        D.burbuja(g, 'n = ' + st.n + ':  n² + n + 41 = ' + v + (p0 ? '  → primo' : '  = ' + factores(v).join(' · ') + '  → NO es primo'), W / 2, 40, p0 ? '#2a9d5c' : '#a11d2e');
        D.rotulo(g, 'faroles probados: ' + Object.keys(st.vistos).length, W / 2, 80, '#e9edf7', 12, 700);
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Cada farol prueba un número <i>n</i>: se enciende verde si <i>n</i>² + <i>n</i> + 41 es primo, rojo si no. Afirmación: «para todo natural <i>n</i>, <i>n</i>² + <i>n</i> + 41 es primo».</p>'); E.apuesta('Si los primeros 30 faroles salen verdes, ¿la afirmación queda demostrada?', [['no', 'No: falta probar todos los demás'], ['si', 'Sí, 30 casos son suficientes']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Avance por la hilera y encienda faroles. <b>Anote tres faroles</b>, incluido el primero rojo si lo encuentra.</p>'); var fl = E.fila(); [['+1', 1], ['+5', 5], ['−1', -1]].forEach(function (b) { E.boton(b[0], function () { st.n = clamp(st.n + b[1], 0, 44); st.vistos[st.n] = 1; E.dibujar(); }, 'chico', fl); }); E.anotar({ boton: '📌 Anotar', cols: ['n', 'n² + n + 41', '¿primo?'], fila: function (st) { var v = f(st.n); return [st.n, v, primo(v) ? 'sí' : '<b>no: ' + factores(v).join('·') + '</b>']; }, sep: function (st) { return [st.n]; }, minSep: 1 }); },
        function (E) { E.pregunta('¿Qué hace falta para refutar un «para todo»?', [['uno', 'Un solo contraejemplo'], ['muchos', 'Muchos contraejemplos'], ['dem', 'Una demostración larga']], { correcta: 'uno', ok: '¡Eso! Con n = 40 basta.', mal: 'Recuerde: ¬∀x P(x) ≡ ∃x ¬P(x).', alAcertar: function () { E.prueba(['La negación de «para todo <i>n</i>, <i>P</i>(<i>n</i>)» es «existe <i>n</i> con ¬<i>P</i>(<i>n</i>)».', 'Para <i>n</i> = 40: 40² + 40 + 41 = 40·41 + 41 = 41·41 = 41², que no es primo.', 'Treinta y nueve… o cuarenta casos favorables no demuestran nada; un contraejemplo sí refuta.']); } }); },
        function (E) { E.teorema('e1-7-1', 'Para refutar una afirmación universal basta un contraejemplo: «para todo natural <i>n</i>, <i>n</i>² + <i>n</i> + 41 es primo» es falsa, pues falla en <i>n</i> = 40.'); E.siguiente('A los retos →'); },
        function (E, st) { var fl = E.fila(); [['+1', 1], ['+5', 5], ['−1', -1]].forEach(function (b) { E.boton(b[0], function () { st.n = clamp(st.n + b[1], 0, 44); st.vistos[st.n] = 1; E.alMover(); E.dibujar(); }, 'chico', fl); }); E.retos([
          { t: 'El primer rojo', txt: 'Ubíquese en el primer farol rojo.', check: function (st) { return st.n === 40; }, ok: 'n = 40: 1681 = 41².' },
          { t: 'Otro', txt: 'Encuentre otro farol rojo después del 40.', check: function (st) { return st.n > 40 && !primo(f(st.n)); }, ok: 'Hay más contraejemplos, aunque uno bastaba.' },
          { t: 'Calcule', txt: '¿Cuánto vale n² + n + 41 en n = 41?', pedir: 'valor =', resp: 1763, ok: '1763 = 41 · 43.' }]); }
      ]
    });
  };

  /* 1.8 · El puente de doble vía (bicondicional) */
  R['bicondicionales-y-algunos-consejos'] = function (raiz) {
    var W = 720, H = 420;
    crear(raiz, {
      id: '1-8', icono: '🌉', titulo: 'Recorrido: el puente de doble vía', sub: 'Descubra el «si y solo si» · unos 5 minutos',
      tema: { osc: '#0f3443', osc2: '#16506a', lienzo: '#e3f2f7', acento: '#1d6f94', oro: '#e0a100' },
      W: W, H: H, fondo: 'mar',
      estado: function () { return { n: 6, ida: false, vuelta: false, vistos: {} }; },
      dibujar: function (g, st) {
        var n = st.n, a = n % 2 === 0, b = (n * n) % 2 === 0; st.vistos[a ? 'p' : 'i'] = 1;
        function isla(x, tit, sub, ok) { g.save(); g.fillStyle = '#e9d8a6'; g.beginPath(); g.ellipse(x, 250, 120, 50, 0, 0, 7); g.fill(); g.fillStyle = '#6aa84f'; g.beginPath(); g.ellipse(x, 238, 104, 38, 0, 0, 7); g.fill(); g.restore(); D.rotulo(g, tit, x, 230, '#173447', 17, 800, 'rgba(255,255,255,.85)'); D.rotulo(g, sub, x, 258, ok ? '#1e6b3c' : '#a11d2e', 14, 800, 'rgba(255,255,255,.85)'); }
        isla(130, 'n = ' + n, a ? 'par' : 'impar', a); isla(590, 'n² = ' + n * n, b ? 'par' : 'impar', b);
        g.save(); g.fillStyle = '#8f5a2b'; g.fillRect(240, 196, 240, 18); g.fillRect(240, 244, 240, 18); g.restore();
        D.flecha(g, [250, 205], [470, 205], st.ida ? '#2a9d5c' : '#9aa3ad', 4); D.flecha(g, [470, 253], [250, 253], st.vuelta ? '#2a9d5c' : '#9aa3ad', 4);
        D.rotulo(g, '⇒  si n es par, n² es par', 360, 186, st.ida ? '#1e6b3c' : '#3d4248', 13, 800, 'rgba(255,255,255,.8)');
        D.rotulo(g, '⇐  si n² es par, n es par', 360, 286, st.vuelta ? '#1e6b3c' : '#3d4248', 13, 800, 'rgba(255,255,255,.8)');
        D.burbuja(g, a === b ? '«n par» y «n² par» tienen el mismo valor de verdad' : '¡distintos!', W / 2, 40, '#1d6f94');
        D.burbuja(g, st.ida && st.vuelta ? 'Las dos vías abiertas: n par ⇔ n² par' : 'Abra las dos vías para tener el bicondicional', W / 2, 360, st.ida && st.vuelta ? '#2a9d5c' : '#6b7280');
      },
      etapas: [
        function (E) { E.p('<p class="rc2-gran">Un bicondicional «<i>p</i> si y solo si <i>q</i>» es un puente con dos vías: de <i>p</i> a <i>q</i> y de <i>q</i> a <i>p</i>. Aquí <i>p</i> es «<i>n</i> es par» y <i>q</i>, «<i>n</i>² es par».</p>'); E.apuesta('Para demostrar «p si y solo si q», ¿qué hay que probar?', [['dos', 'p → q y también q → p'], ['una', 'Solo p → q'], ['ej', 'Un ejemplo de cada lado']]); },
        function (E, st) { E.recordarApuesta(); E.p('<p>Cambie <i>n</i> y compare las dos islas. <b>Anote tres valores de n</b>, pares e impares.</p>'); masMenos(E, st, 'n', 0, 12, 'n'); E.anotar({ boton: '📌 Anotar', cols: ['n', 'n par', 'n² par'], fila: function (st) { return [st.n, st.n % 2 ? 'F' : 'V', (st.n * st.n) % 2 ? 'F' : 'V']; }, sep: function (st) { return [st.n]; }, minSep: 1 }); },
        function (E, st) { E.pregunta('La vía ⇐ («si n² es par, n es par») ya se demostró antes. ¿Con qué técnica?', [['cr', 'Por el contrarrecíproco (sección 1.3)'], ['dir', 'Directa, sin más'], ['ej', 'Con un ejemplo']], { correcta: 'cr', ok: '¡Eso! Y la vía ⇒ es una cuenta directa.', mal: 'Repase la sección 1.3.', alAcertar: function () { st.ida = st.vuelta = true; E.dibujar(); E.prueba(['(⇒) Si <i>n</i> = 2<i>k</i>, entonces <i>n</i>² = 2(2<i>k</i>²) es par: demostración directa.', '(⇐) Si <i>n</i>² es par, <i>n</i> es par: es la Proposición 1.3.1, por el contrarrecíproco.', 'Con las dos vías: <i>n</i> es par ⇔ <i>n</i>² es par. Consejo: en un «si y solo si», pruebe cada dirección por separado, cada una con la técnica que mejor le sirva.']); } }); },
        function (E) { E.teorema('e1-8-1', 'Sea <i>n</i> un entero. Entonces <i>n</i> es par si y solo si <i>n</i>² es par.'); E.siguiente('A los retos →'); },
        function (E, st) { masMenos(E, st, 'n', 0, 12, 'n'); var f = E.fila(); E.boton('vía ⇒', function () { st.ida = !st.ida; E.alMover(); E.dibujar(); }, 'chico', f); E.boton('vía ⇐', function () { st.vuelta = !st.vuelta; E.alMover(); E.dibujar(); }, 'chico', f); E.retos([
          { t: 'Pares e impares', txt: 'Mire un n par y un n impar.', check: function (st) { return Object.keys(st.vistos).length === 2; }, ok: 'Siempre coinciden.' },
          { t: 'Solo media', txt: 'Deje abierta solo la vía ⇒: eso es un condicional, no un bicondicional.', check: function (st) { return st.ida && !st.vuelta; }, ok: 'Un condicional es medio puente.' },
          { t: 'Cuente', txt: '¿Cuántos condicionales hay que demostrar para un «si y solo si»?', pedir: 'condicionales =', resp: 2, ok: 'Ida y vuelta.' }]); }
      ]
    });
  };

  if (window.RECORRIDOS_INICIAR) window.RECORRIDOS_INICIAR();
})();
