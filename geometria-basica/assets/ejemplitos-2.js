/* Geometría Básica — ejemplitos de los capítulos 0–2, 8–12 y apéndices A–D. */
(function () {
  'use strict';
  if (!window.EJ || !window.EJEMPLITOS) return;
  var E = window.EJ, M = window.EJEMPLITOS, Fig = E.Fig, ent = E.ent, elige = E.elige, f = E.f, fr = E.fr, v = E.v, ANG = E.ANG, TRI = E.TRI;
  function sg(n) { return n < 0 ? '− ' + Math.abs(n) : '+ ' + n; }
  function par(a, b) { return '(' + String(a).replace('.', ',').replace('-', '−') + ', ' + String(b).replace('.', ',').replace('-', '−') + ')'; }
  function tri3(a, b, c) { return '(' + [a, b, c].join(', ').replace(/-/g, '−') + ')'; }
  function plano(pts, s) {           // plano cartesiano con puntos rotulados [[x,y,'A'],…]
    s = s || 22; var F = new Fig(), xs = pts.map(function (p) { return p[0]; }).concat([0]), ys = pts.map(function (p) { return p[1]; }).concat([0]);
    var x0 = Math.min.apply(null, xs) - 1, x1 = Math.max.apply(null, xs) + 1, y0 = Math.min.apply(null, ys) - 1, y1 = Math.max.apply(null, ys) + 1;
    for (var x = x0; x <= x1; x++) F.seg([x * s, -y0 * s], [x * s, -y1 * s], { col: 'rgba(200,185,150,.5)', w: .8 });
    for (var y = y0; y <= y1; y++) F.seg([x0 * s, -y * s], [x1 * s, -y * s], { col: 'rgba(200,185,150,.5)', w: .8 });
    F.seg([x0 * s, 0], [x1 * s, 0], { col: '#777', w: 1.3 }); F.seg([0, -y0 * s], [0, -y1 * s], { col: '#777', w: 1.3 });
    F.X = function (p) { return [p[0] * s, -p[1] * s]; };
    pts.forEach(function (p) { if (p[2]) { F.pt(F.X(p), '#006633'); F.lbl(v(p[2]), [p[0] * s + 12, -p[1] * s - 12]); } });
    return F;
  }
  function caja3d(a, b, c, s) {      // ortoedro en perspectiva caballera
    s = s || 24; var F = new Fig(), k = 0.5, dx = Math.cos(Math.PI / 6) * k * b * s, dy = -Math.sin(Math.PI / 6) * k * b * s;
    var A = [0, 0], B = [a * s, 0], C = [a * s, -c * s], D = [0, -c * s];
    function t(p) { return [p[0] + dx, p[1] + dy]; }
    F.poly([A, B, C, D], { fill: 'rgba(0,110,120,.12)' }); F.poly([B, t(B), t(C), C], { fill: 'rgba(0,110,120,.22)' }); F.poly([D, C, t(C), t(D)], { fill: 'rgba(0,110,120,.06)' });
    F.seg(A, t(A), { dash: '4 4', col: '#777', w: 1.2 }); F.seg(t(A), t(B), { dash: '4 4', col: '#777', w: 1.2 }); F.seg(t(A), t(D), { dash: '4 4', col: '#777', w: 1.2 });
    F.lado(a + '', A, B, C); F.lado(c + '', B, C, A); F.lbl(b + '', [B[0] + dx / 2 + 12, dy / 2 + 6], { dato: true });
    return F;
  }

  /* ================= Capítulo 0 ================= */
  M['proposiciones-y-conectivos'] = [
    function () { var p = Math.random() < .5, q = Math.random() < .5, con = elige(['∧', '∨', '⟹', '⟺']); var val = con === '∧' ? p && q : con === '∨' ? p || q : con === '⟹' ? (!p || q) : p === q;
      return { t: 'Si ' + v('p') + ' es ' + (p ? 'verdadera' : 'falsa') + ' y ' + v('q') + ' es ' + (q ? 'verdadera' : 'falsa') + ', ¿qué valor tiene ' + v('p') + ' ' + con + ' ' + v('q') + '?', op: ['Verdadera', 'Falsa'], r: val ? 0 : 1, opx: con === '⟹' ? ['', ''] : null,
        pista: con === '⟹' ? 'Un condicional solo es falso cuando el antecedente es verdadero y el consecuente falso.' : con === '∧' ? 'La conjunción es verdadera solo si las dos lo son.' : con === '∨' ? 'La disyunción es falsa solo si las dos son falsas.' : 'El bicondicional es verdadero cuando las dos tienen el mismo valor.',
        pasos: [v('p') + ' = ' + (p ? 'V' : 'F') + ', ' + v('q') + ' = ' + (q ? 'V' : 'F') + '.', v('p') + ' ' + con + ' ' + v('q') + ' = ' + (val ? 'V' : 'F') + '.'] }; },
    function () { return { t: '¿Cuál es la negación de «Si llueve, entonces la calle se moja»?', op: ['Si no llueve, la calle no se moja.', 'Llueve y la calle no se moja.', 'Si la calle no se moja, no llueve.'], r: 1, opx: ['Ese es el inverso, no la negación.', '', 'Ese es el contrarrecíproco: dice lo mismo que la frase original, no lo contrario.'], pista: '¬(p ⟹ q) ≡ p ∧ ¬q.', pasos: ['¬(p ⟹ q) es equivalente a p ∧ ¬q.', 'Llueve y la calle no se moja.'] }; }
  ];
  M['tautologias-y-equivalencias'] = [
    function () { var L = [['p ∨ ¬p', 0], ['p ∧ ¬p', 1], ['(p ⟹ q) ⟺ (¬q ⟹ ¬p)', 0], ['p ⟹ q', 2], ['¬(p ∧ q) ⟺ (¬p ∨ ¬q)', 0], ['(p ∧ q) ⟹ p', 0]], x = elige(L);
      return { t: 'La fórmula ' + v(x[0]) + ' es…', op: ['una tautología (siempre V)', 'una contradicción (siempre F)', 'contingente (depende)'], r: x[1], pista: 'Haga la tabla de verdad: ¿qué pasa en las cuatro filas?', pasos: ['Se revisan las filas de la tabla de verdad.', ['Siempre resulta V: tautología.', 'Siempre resulta F: contradicción.', 'Unas filas dan V y otras F: contingente.'][x[1]]] }; }
  ];
  M['cuantificadores'] = [
    function () { var L = [['∀ x ∈ ℝ, x² ≥ 0', 'Existe un real x con x² < 0.', ['Para todo real x, x² < 0.', 'Existe un real x con x² ≥ 0.']], ['∃ n ∈ ℕ, n es primo y par', 'Todo natural n no es primo o no es par.', ['Existe un natural n que no es primo ni par.', 'Todo natural n es primo y par.']], ['∀ x ∈ ℝ, ∃ y ∈ ℝ, y > x', 'Existe un real x tal que todo real y cumple y ≤ x.', ['Para todo real x existe un real y con y ≤ x.', 'Existe un real y tal que y > x para todo x.']]], x = elige(L), ops = [x[1]].concat(x[2]), orden = [0, 1, 2].sort(function () { return Math.random() - .5; });
      return { t: '¿Cuál es la negación de «' + x[0] + '»?', op: orden.map(function (k) { return ops[k]; }), r: orden.indexOf(0), opx: orden.map(function (k) { return k === 1 ? 'Ahí se negó la propiedad pero no se cambió el cuantificador (o al revés).' : k === 2 ? 'Esa no niega la frase: hay que cambiar ∀ ↔ ∃ y negar la propiedad.' : ''; }), pista: 'Al negar, ∀ se vuelve ∃, ∃ se vuelve ∀, y se niega la propiedad.', pasos: ['¬∀ = ∃¬ y ¬∃ = ∀¬.', 'Negación: ' + x[1]] }; }
  ];
  M['conjuntos'] = [
    function () { var U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], A = U.filter(function () { return Math.random() < .5; }), B = U.filter(function () { return Math.random() < .5; }); var op = elige(['∪', '∩', '∖']);
      var R = op === '∪' ? U.filter(function (x) { return A.indexOf(x) >= 0 || B.indexOf(x) >= 0; }) : op === '∩' ? A.filter(function (x) { return B.indexOf(x) >= 0; }) : A.filter(function (x) { return B.indexOf(x) < 0; });
      return { t: 'Sean ' + v('A') + ' = {' + A.join(', ') + '} y ' + v('B') + ' = {' + B.join(', ') + '}. ¿Cuántos elementos tiene ' + v('A') + ' ' + op + ' ' + v('B') + '?', fig: null, r: R.length, u: 'elementos', pista: op === '∪' ? 'Unión: los que están en A o en B (sin repetir).' : op === '∩' ? 'Intersección: los que están en los dos.' : 'Diferencia: los de A que no están en B.', pasos: [v('A') + ' ' + op + ' ' + v('B') + ' = {' + R.join(', ') + '}.', 'Tiene ' + R.length + ' elementos.'],
        errores: op === '∪' ? [[A.length + B.length, 'Contó dos veces los elementos comunes.']] : [] }; }
  ];

  /* ================= Capítulo 1 ================= */
  M['teorias-matematicas'] = [
    function () { var L = [['un postulado', 'Se acepta sin demostración.', ['Se demuestra a partir de otros teoremas.', 'Es un caso particular que se verifica con un dibujo.']], ['un teorema', 'Se demuestra a partir de postulados, definiciones y teoremas anteriores.', ['Se acepta sin demostración.', 'Es verdadero porque se ve en la figura.']], ['una definición', 'Da nombre a un objeto en términos de otros ya conocidos.', ['Afirma algo que hay que demostrar.', 'Es un término primitivo.']]], x = elige(L), ops = [x[1]].concat(x[2]), orden = [0, 1, 2].sort(function () { return Math.random() - .5; });
      return { t: 'En una teoría matemática, ' + x[0] + '…', op: orden.map(function (k) { return ops[k]; }), r: orden.indexOf(0), pista: 'Postulados: se aceptan. Teoremas: se demuestran. Definiciones: nombran.', pasos: [x[0][0].toUpperCase() + x[0].slice(1) + ': ' + x[1].toLowerCase()] }; }
  ];
  M['demostracion-directa'] = [
    function () { var a = 2 * ent(1, 20), b = 2 * ent(1, 20) + 1; return { t: 'Para probar «si ' + v('n') + ' es impar, entonces ' + v('n') + '² es impar» directamente, se escribe ' + v('n') + ' = 2' + v('k') + ' + 1. Si ' + v('n') + ' = ' + b + ', ¿cuánto vale ' + v('k') + '?', r: (b - 1) / 2, u: '', pista: 'Despeje k de n = 2k + 1.', pasos: [b + ' = 2' + v('k') + ' + 1.', v('k') + ' = ' + (b - 1) / 2 + '.', 'Luego ' + v('n') + '² = 2(2' + v('k') + '² + 2' + v('k') + ') + 1, que es impar.'] }; }
  ];
  M['demostracion-por-el-contrarreciproco'] = [
    function () { var L = [['Si n² es par, entonces n es par.', 'Si n es impar, entonces n² es impar.'], ['Si x + y > 10, entonces x > 5 o y > 5.', 'Si x ≤ 5 y y ≤ 5, entonces x + y ≤ 10.'], ['Si dos rectas no se cortan, entonces no tienen un punto común.', 'Si dos rectas tienen un punto común, entonces se cortan.']], x = elige(L);
      var ops = [x[1], 'Si ' + x[0].split(', entonces ')[1].replace('.', '') + ', entonces ' + x[0].split(', entonces ')[0].replace('Si ', '').toLowerCase() + '.', x[0].replace('Si ', 'Si no es cierto que ').replace(', entonces', ', entonces no es cierto que')], orden = [0, 1, 2].sort(function () { return Math.random() - .5; });
      return { t: '¿Cuál es el contrarrecíproco de «' + x[0] + '»?', op: orden.map(function (k) { return ops[k]; }), r: orden.indexOf(0), opx: orden.map(function (k) { return k === 1 ? 'Ese es el recíproco: intercambia hipótesis y conclusión, pero no las niega.' : k === 2 ? 'Ese es el inverso: niega, pero no intercambia.' : ''; }), pista: 'Contrarrecíproco de p ⟹ q: ¬q ⟹ ¬p (negar e intercambiar).', pasos: ['p ⟹ q equivale a ¬q ⟹ ¬p.', x[1]] }; }
  ];
  M['reduccion-al-absurdo'] = [
    function () { var L = [['√2 es irracional', 'Suponer que √2 = a/b con a, b enteros.'], ['hay infinitos números primos', 'Suponer que hay solo un número finito de primos.'], ['por un punto exterior a una recta pasa una sola perpendicular', 'Suponer que pasan dos perpendiculares distintas.']], x = elige(L), ops = [x[1], 'Verificarlo en varios casos particulares.', 'Suponer que la afirmación es verdadera y deducir algo cierto.'], orden = [0, 1, 2].sort(function () { return Math.random() - .5; });
      return { t: 'Para demostrar por reducción al absurdo que ' + x[0] + ', el primer paso es…', op: orden.map(function (k) { return ops[k]; }), r: orden.indexOf(0), pista: 'Se supone la negación de lo que se quiere probar y se busca una contradicción.', pasos: ['Se supone la negación: ' + x[1].toLowerCase(), 'Se deduce una contradicción.'] }; }
  ];
  M['disyuncion-de-casos'] = [
    function () { var n = ent(2, 40); return { t: 'Para probar que ' + v('n') + '(' + v('n') + ' + 1) es par se separan dos casos: ' + v('n') + ' par y ' + v('n') + ' impar. Con ' + v('n') + ' = ' + n + ', ¿cuánto vale ' + v('n') + '(' + v('n') + ' + 1)/2?', r: n * (n + 1) / 2, u: '', pista: 'Uno de los dos factores consecutivos es par.', pasos: [v('n') + '(' + v('n') + ' + 1) = ' + n + '·' + (n + 1) + ' = ' + n * (n + 1) + '.', 'Dividido entre 2: ' + n * (n + 1) / 2 + ' (entero, porque ' + (n % 2 ? n + 1 : n) + ' es par).'] }; }
  ];
  M['existencia-y-unicidad'] = [
    function () { var a = ent(2, 9), b = ent(-20, 20), c = a * ent(-6, 6) + b; return { t: 'La ecuación ' + a + v('x') + ' ' + sg(b) + ' = ' + c + ' tiene solución, y es única. ¿Cuál es?', r: (c - b) / a, u: '', pista: 'Existencia: encuéntrela. Unicidad: si hubiera dos, al restar las ecuaciones serían iguales.', pasos: [a + v('x') + ' = ' + c + ' ' + sg(-b) + ' = ' + (c - b) + '.', v('x') + ' = ' + (c - b) / a + '.', 'Si ' + a + v('x') + '₁ + ' + b + ' = ' + a + v('x') + '₂ + ' + b + ', entonces ' + v('x') + '₁ = ' + v('x') + '₂: es única.'] }; }
  ];
  M['refutacion-por-contraejemplo'] = [
    function () { return { t: 'Afirmación: «n² + n + 41 es primo para todo natural n». ¿Cuál de estos valores de ' + v('n') + ' es un contraejemplo?', op: ['n = 1', 'n = 10', 'n = 40'], r: 2, opx: ['1 + 1 + 41 = 43 es primo.', '100 + 10 + 41 = 151 es primo.', ''], pista: 'Pruebe con n = 40: 40² + 40 + 41 = 40·41 + 41.', pasos: ['40² + 40 + 41 = 40·(40 + 1) + 41 = 41·41.', '1681 = 41² no es primo: un solo contraejemplo refuta el «para todo».'] }; },
    function () { return { t: 'Afirmación: «si un cuadrilátero tiene las diagonales iguales, es un rectángulo». ¿Cuál es un contraejemplo?', op: ['Un trapecio isósceles', 'Un cuadrado', 'Un rombo que no es cuadrado'], r: 0, opx: ['', 'Un cuadrado SÍ es un rectángulo: no refuta nada.', 'Un rombo no cuadrado tiene diagonales distintas: no cumple la hipótesis.'], pista: 'Busque una figura que cumpla la hipótesis (diagonales iguales) pero no la conclusión.', pasos: ['El trapecio isósceles tiene diagonales iguales…', '…y no es un rectángulo.'] }; }
  ];
  M['bicondicionales-y-algunos-consejos'] = [
    function () { var L = [['Un triángulo es equilátero si y solo si sus tres ángulos son iguales.', 0], ['Un número es par si y solo si su cuadrado es par.', 0], ['Un cuadrilátero es un rombo si y solo si sus diagonales son perpendiculares.', 1], ['Un número es múltiplo de 4 si y solo si es par.', 1]], x = elige(L);
      return { t: '«' + x[0] + '» ¿Es verdadera?', op: ['Sí: valen las dos implicaciones', 'No: falla una de las dos implicaciones'], r: x[1], pista: 'Un bicondicional son dos implicaciones; revise cada una por separado.', pasos: x[1] ? ['Una de las dos direcciones es falsa: ' + (x[0].indexOf('rombo') >= 0 ? 'una cometa tiene diagonales perpendiculares y no es rombo.' : '6 es par y no es múltiplo de 4.')] : ['Las dos implicaciones son verdaderas.'] }; }
  ];

  /* ================= Capítulo 2 ================= */
  M['terminos-primitivos-y-postulados-de-incidencia'] = [
    function () { var n = ent(3, 9); var F = new Fig(), ps = E.regular(n, 60, [0, 0]); for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) F.seg(ps[i], ps[j], { col: 'rgba(0,110,120,.55)', w: 1.2 }); ps.forEach(function (p) { F.pt(p); });
      return { t: 'Hay ' + n + ' puntos en un plano, sin tres alineados. ¿Cuántas rectas determinan?', fig: F, r: n * (n - 1) / 2, u: 'rectas', pista: 'Por dos puntos pasa exactamente una recta; cuente las parejas.', pasos: ['Cada pareja de puntos da una recta, y no hay dos parejas en la misma recta.', 'Parejas: ' + n + '·' + (n - 1) + '/2 = ' + n * (n - 1) / 2 + '.'], errores: [[n * (n - 1), 'Contó cada recta dos veces (AB y BA son la misma).']] }; }
  ];
  M['distancia-orden-y-la-recta-real'] = [
    function () { var a = ent(-9, 5), b = ent(a + 2, 12); var F = new Fig(), s = 14; F.seg([-10 * s, 0], [13 * s, 0], { col: '#777' }); for (var x = -10; x <= 13; x++) F.seg([x * s, -3], [x * s, 3], { col: '#999', w: 1 }); F.pt([a * s, 0]); F.pt([b * s, 0]); F.lbl(v('A') + ' (' + a + ')', [a * s, -16]); F.lbl(v('B') + ' (' + b + ')', [b * s, -16]);
      var q = elige(['dist', 'medio']);
      return q === 'dist' ? { t: 'En la recta, ' + v('A') + ' tiene coordenada ' + a + ' y ' + v('B') + ' coordenada ' + b + '. ¿Cuánto vale ' + v('AB') + '?', fig: F, r: b - a, u: '', pista: 'AB = |b − a|.', pasos: [v('AB') + ' = |' + b + ' − (' + a + ')| = ' + (b - a) + '.'], errores: [[Math.abs(a + b), 'La distancia es la diferencia de coordenadas, no la suma.']] }
        : { t: 'En la recta, ' + v('A') + ' tiene coordenada ' + a + ' y ' + v('B') + ' coordenada ' + b + '. ¿Cuál es la coordenada del punto medio de ' + v('AB') + '?', fig: F, r: (a + b) / 2, u: '', pista: 'El punto medio tiene coordenada (a + b)/2.', pasos: ['(' + a + ' + ' + b + ')/2 = ' + f((a + b) / 2) + '.'] }; }
  ];
  M['angulos'] = [
    function () { var x = ent(20, 160), tipo = elige(['suplemento', 'complemento', 'opuesto']); if (tipo === 'complemento') x = ent(10, 80);
      var F = new Fig(), O = [0, 0], t = x * Math.PI / 180, A = [90, 0], B = [90 * Math.cos(t), -90 * Math.sin(t)]; F.seg([-90, 0], A); F.seg(O, B); if (tipo === 'opuesto') F.seg(O, [-B[0], -B[1]]); F.ang(O, A, B, x + '°', { r: 22 });
      var r = tipo === 'suplemento' ? 180 - x : tipo === 'complemento' ? 90 - x : x;
      return { t: '¿Cuánto mide el ' + tipo + ' de un ángulo de ' + x + '°' + (tipo === 'opuesto' ? ' (su opuesto por el vértice)' : '') + '?', fig: F, r: r, u: '°', pista: tipo === 'suplemento' ? 'Suplementarios: suman 180°.' : tipo === 'complemento' ? 'Complementarios: suman 90°.' : 'Los ángulos opuestos por el vértice son congruentes.', pasos: [tipo === 'opuesto' ? 'Opuestos por el vértice ⟹ iguales: ' + x + '°.' : (tipo === 'suplemento' ? '180° − ' : '90° − ') + x + '° = ' + r + '°.'],
        errores: tipo === 'suplemento' ? [[90 - x, 'Ese sería el complemento (suman 90°). El suplemento completa 180°.']] : tipo === 'complemento' ? [[180 - x, 'Ese es el suplemento. El complemento completa 90°.']] : [[180 - x, 'Ese es el adyacente (par lineal). El opuesto por el vértice es igual.']] }; }
  ];
  M['perpendicularidad-y-bisectriz'] = [
    function () { var x = 2 * ent(10, 85); var F = new Fig(), O = [0, 0], t = x * Math.PI / 180, A = [100, 0], B = [100 * Math.cos(t), -100 * Math.sin(t)], Bi = [80 * Math.cos(t / 2), -80 * Math.sin(t / 2)]; F.seg(O, A); F.seg(O, B); F.seg(O, Bi, { col: '#c47800', dash: '6 4' }); F.ang(O, A, B, x + '°', { r: 34 }); F.ang(O, A, Bi, v('y'), { inc: true, r: 20 });
      return { t: 'La bisectriz de un ángulo de ' + x + '° lo divide en dos. ¿Cuánto mide cada parte?', fig: F, r: x / 2, u: '°', pista: 'La bisectriz parte el ángulo en dos ángulos congruentes.', pasos: [x + '° / 2 = ' + x / 2 + '°.'] }; },
    function () { var x = ent(15, 75); var F = new Fig(), O = [0, 0]; F.seg([-90, 0], [90, 0]); F.seg(O, [0, -90]); var t = (90 + x) * Math.PI / 180; F.seg(O, [90 * Math.cos(t), -90 * Math.sin(t)], { col: '#006e78' }); F.recto(O, [90, 0], [0, -90]); F.ang(O, [0, -90], [90 * Math.cos(t), -90 * Math.sin(t)], x + '°', { r: 26 }); F.ang(O, [90 * Math.cos(t), -90 * Math.sin(t)], [-90, 0], v('y'), { inc: true, r: 30 });
      return { t: 'Dos rectas son perpendiculares en ' + v('O') + ' y un rayo forma ' + x + '° con una de ellas, dentro de un ángulo recto. ¿Cuánto mide el ángulo ' + v('y') + ' que completa el recto?', fig: F, r: 90 - x, u: '°', pista: 'Las rectas perpendiculares forman cuatro ángulos rectos.', pasos: ['El ángulo recto mide 90°.', v('y') + ' = 90° − ' + x + '° = ' + (90 - x) + '°.'] }; }
  ];
  M['congruencia-y-paralelismo-lo-que-viene'] = [
    function () { var x = ent(30, 150); var F = new Fig(); F.seg([0, 0], [220, 0]); F.seg([0, 80], [220, 80]); var k = 80 / Math.tan(x * Math.PI / 180), P = [100, 0], Q = [100 - k, 80]; F.recta(P, Q, { ext: 30 }); F.ang(P, [220, 0], Q, x + '°', { r: 22 }); F.ang(Q, [0, 80], P, v('y'), { inc: true, r: 22 });
      return { t: 'Adelanto del capítulo 3: dos rectas paralelas cortadas por una transversal forman ángulos alternos internos iguales. Si uno mide ' + x + '°, ¿cuánto mide el otro?', fig: F, r: x, u: '°', pista: 'Alternos internos entre paralelas: congruentes.', pasos: ['Son alternos internos: ' + v('y') + ' = ' + x + '°.'] }; }
  ];

  /* ================= Capítulo 8 ================= */
  M['postulados-del-espacio'] = [
    function () { var n = ent(4, 8); return { t: 'Hay ' + n + ' puntos en el espacio, sin cuatro en un mismo plano (y sin tres alineados). ¿Cuántos planos determinan?', r: n * (n - 1) * (n - 2) / 6, u: 'planos', pista: 'Tres puntos no alineados determinan exactamente un plano: cuente los tríos.', pasos: ['Cada trío de puntos da un plano distinto.', 'Tríos: ' + n + '·' + (n - 1) + '·' + (n - 2) + '/6 = ' + n * (n - 1) * (n - 2) / 6 + '.'], errores: [[n * (n - 1) / 2, 'Esas son las parejas. Un plano necesita tres puntos.']] }; }
  ];
  M['posiciones-relativas-de-rectas-y-planos'] = [
    function () { var L = [['Dos rectas que no se cortan y no están en un mismo plano son…', ['alabeadas (se cruzan)', 'paralelas', 'secantes'], 0], ['Una recta y un plano sin puntos comunes son…', ['paralelos', 'perpendiculares', 'secantes'], 0], ['Dos planos distintos con un punto común se cortan en…', ['una recta', 'un punto', 'dos rectas'], 0]], x = elige(L), orden = [0, 1, 2].sort(function () { return Math.random() - .5; });
      return { t: x[0], op: orden.map(function (k) { return x[1][k]; }), r: orden.indexOf(0), pista: 'En el espacio, dos rectas pueden no cortarse sin ser paralelas.', pasos: ['Respuesta: ' + x[1][0] + '.'] }; }
  ];
  M['distancias-proyecciones-y-angulos'] = [
    function () { var t = elige(E.TERNAS); return { t: 'Un poste vertical de ' + t[0] + ' m está clavado en el suelo. Desde su punto más alto se tiende un cable hasta un punto del suelo a ' + t[1] + ' m del pie del poste. ¿Cuánto mide el cable?', r: t[2], u: 'm', pista: 'El poste es perpendicular al plano del suelo, así que es perpendicular a toda recta del suelo por su pie.', pasos: ['El triángulo poste–suelo–cable es rectángulo en el pie.', 'Cable = √(' + t[0] + '² + ' + t[1] + '²) = ' + t[2] + ' m.'] }; }
  ];
  M['angulos-diedros'] = [
    function () { var x = ent(30, 150); return { t: 'Dos planos se cortan formando un diedro de ' + x + '°. ¿Cuánto mide el diedro adyacente (el otro lado de uno de los planos)?', r: 180 - x, u: '°', pista: 'Como los ángulos en un par lineal, los diedros adyacentes suman 180°.', pasos: ['180° − ' + x + '° = ' + (180 - x) + '°.'] }; }
  ];
  M['poliedros'] = [
    function () { var L = [['un cubo', 6, 8, 12], ['un tetraedro', 4, 4, 6], ['un octaedro', 8, 6, 12], ['un prisma pentagonal', 7, 10, 15], ['una pirámide hexagonal', 7, 7, 12], ['un dodecaedro', 12, 20, 30]], x = elige(L), q = elige(['A', 'V']);
      return { t: 'Use la fórmula de Euler V − A + C = 2: ' + x[0] + ' tiene ' + (q === 'A' ? x[2] + ' vértices y ' + x[1] + ' caras. ¿Cuántas aristas tiene?' : x[3] + ' aristas y ' + x[1] + ' caras. ¿Cuántos vértices tiene?'), r: q === 'A' ? x[3] : x[2], u: '', pista: 'Despeje de V − A + C = 2.', pasos: q === 'A' ? ['A = V + C − 2 = ' + x[2] + ' + ' + x[1] + ' − 2 = ' + x[3] + '.'] : ['V = 2 + A − C = 2 + ' + x[3] + ' − ' + x[1] + ' = ' + x[2] + '.'] }; }
  ];
  M['prismas-paralelepipedos-y-piramides'] = [
    function () { var a = ent(2, 8), b = ent(2, 8), c = ent(2, 8); return { t: 'Halle la diagonal de un ortoedro de aristas ' + a + ', ' + b + ' y ' + c + ' (dos decimales).', fig: caja3d(a, b, c), r: Math.sqrt(a * a + b * b + c * c), tol: 0.02, u: '', pista: 'Pitágoras dos veces: d² = a² + b² + c².', pasos: ['Diagonal de la base: √(' + a + '² + ' + b + '²).', 'd = √(' + a + '² + ' + b + '² + ' + c + '²) = √' + (a * a + b * b + c * c) + ' ≈ ' + f(Math.sqrt(a * a + b * b + c * c)) + '.'] }; },
    function () { var a = ent(2, 9), b = ent(2, 9), c = ent(2, 9); return { t: 'Halle el área total de un ortoedro de aristas ' + a + ', ' + b + ' y ' + c + '.', fig: caja3d(a, b, c), r: 2 * (a * b + b * c + a * c), u: '', pista: 'Seis caras rectangulares, iguales de dos en dos.', pasos: ['2(' + a + '·' + b + ' + ' + b + '·' + c + ' + ' + a + '·' + c + ') = ' + 2 * (a * b + b * c + a * c) + '.'], errores: [[a * b * c, 'Eso es el volumen. El área es la suma de las seis caras.'], [a * b + b * c + a * c, 'Contó cada par de caras una sola vez: son seis caras.']] }; }
  ];
  M['volumen-y-principio-de-cavalieri'] = [
    function () { var B = ent(4, 30), h = ent(3, 15), tipo = elige(['prisma', 'pirámide']); return { t: 'Un' + (tipo === 'prisma' ? ' prisma' : 'a pirámide') + ' tiene base de área ' + B + ' y altura ' + h + '. ¿Cuál es su volumen?', r: tipo === 'prisma' ? B * h : B * h / 3, u: '', tol: 0.02, pista: tipo === 'prisma' ? 'V = B·h.' : 'V = B·h/3.', pasos: [tipo === 'prisma' ? 'V = ' + B + '·' + h + ' = ' + B * h + '.' : 'V = ' + B + '·' + h + '/3 = ' + f(B * h / 3) + '.'], errores: tipo === 'pirámide' ? [[B * h, 'Ese es el volumen del prisma con la misma base y altura; la pirámide es un tercio.']] : [] }; }
  ];
  M['la-esfera'] = [
    function () { var r = ent(1, 10), q = elige(['vol', 'area']); return { t: 'Halle ' + (q === 'vol' ? 'el volumen' : 'el área') + ' de una esfera de radio ' + r + ' (use π ≈ 3,1416; dos decimales).', r: q === 'vol' ? 4 / 3 * Math.PI * r * r * r : 4 * Math.PI * r * r, tol: 0.06, u: '', pista: q === 'vol' ? 'V = (4/3)π r³.' : 'A = 4π r².', pasos: [q === 'vol' ? 'V = (4/3)π·' + r + '³ ≈ ' + f(4 / 3 * Math.PI * r * r * r) + '.' : 'A = 4π·' + r + '² ≈ ' + f(4 * Math.PI * r * r) + '.'] }; }
  ];

  /* ================= Capítulo 9 ================= */
  M['la-recta-orientada'] = M['distancia-orden-y-la-recta-real'];
  M['coordenadas-en-el-plano'] = [
    function () { var x = ent(-6, 6), y = ent(-5, 5); if (!x) x = 3; if (!y) y = -2; var F = plano([[x, y, 'P']]); var c = x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3);
      return { t: '¿En qué cuadrante está el punto ' + v('P') + ' = ' + par(x, y) + '?', fig: F, op: ['I', 'II', 'III', 'IV'], r: c - 1, pista: 'I: (+,+); II: (−,+); III: (−,−); IV: (+,−).', pasos: ['Signos: (' + (x > 0 ? '+' : '−') + ', ' + (y > 0 ? '+' : '−') + ').', 'Cuadrante ' + ['I', 'II', 'III', 'IV'][c - 1] + '.'] }; }
  ];
  M['segmentos-en-el-plano'] = [
    function () { var t = elige(E.TERNAS.slice(0, 4)), a = ent(-4, 3), b = ent(-3, 3), sx = elige([1, -1]), sy = elige([1, -1]); var A = [a, b], B = [a + sx * t[0], b + sy * t[1]]; var F = plano([[A[0], A[1], 'A'], [B[0], B[1], 'B']], 16); F.seg(F.X(A), F.X(B), { col: '#006633', w: 2.5 });
      return { t: 'Halle la distancia entre ' + v('A') + ' = ' + par(A[0], A[1]) + ' y ' + v('B') + ' = ' + par(B[0], B[1]) + '.', fig: F, r: t[2], u: '', pista: 'd = √((x₂ − x₁)² + (y₂ − y₁)²).', pasos: ['Δx = ' + (B[0] - A[0]) + ', Δy = ' + (B[1] - A[1]) + '.', 'd = √(' + t[0] * t[0] + ' + ' + t[1] * t[1] + ') = ' + t[2] + '.'], errores: [[t[0] + t[1], 'Sumó las diferencias. La distancia usa Pitágoras con ellas.']] }; },
    function () { var A = [ent(-6, 6), ent(-6, 6)], B = [ent(-6, 6), ent(-6, 6)], q = elige([0, 1]); var F = plano([[A[0], A[1], 'A'], [B[0], B[1], 'B']], 16); F.seg(F.X(A), F.X(B), { col: '#006633', w: 2.5 }); var M2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      return { t: 'El punto medio de ' + v('A') + ' = ' + par(A[0], A[1]) + ' y ' + v('B') + ' = ' + par(B[0], B[1]) + ' es ' + v('M') + '. ¿Cuál es su coordenada ' + (q ? v('y') : v('x')) + '?', fig: F, r: M2[q], u: '', pista: 'M = ((x₁ + x₂)/2, (y₁ + y₂)/2).', pasos: [v('M') + ' = ' + par(f(M2[0]), f(M2[1])) + '.'] }; }
  ];
  M['la-recta-en-forma-parametrica'] = [
    function () { var P = [ent(-4, 4), ent(-4, 4)], d = [ent(-3, 3) || 1, ent(-3, 3) || 2], t = ent(-3, 3); return { t: 'La recta ' + v('X') + '(' + v('t') + ') = ' + par(P[0], P[1]) + ' + ' + v('t') + '·' + par(d[0], d[1]) + '. ¿Cuál es la coordenada ' + v('x') + ' del punto con ' + v('t') + ' = ' + t + '?', r: P[0] + t * d[0], u: '', pista: 'x = x₀ + t·d₁.', pasos: [v('x') + ' = ' + P[0] + ' + (' + t + ')·(' + d[0] + ') = ' + (P[0] + t * d[0]) + '.'] }; }
  ];
  M['ecuaciones-de-la-recta'] = [
    function () { var A = [ent(-5, 3), ent(-5, 5)], dx = ent(1, 5), m = ent(-3, 3), B = [A[0] + dx, A[1] + m * dx]; var F = plano([[A[0], A[1], 'A'], [B[0], B[1], 'B']], 14); F.recta(F.X(A), F.X(B), { col: '#006e78', ext: 30 });
      return { t: 'Halle la pendiente de la recta que pasa por ' + v('A') + ' = ' + par(A[0], A[1]) + ' y ' + v('B') + ' = ' + par(B[0], B[1]) + '.', fig: F, r: m, u: '', pista: 'm = (y₂ − y₁)/(x₂ − x₁).', pasos: ['m = (' + B[1] + ' − ' + A[1] + ')/(' + B[0] + ' − ' + A[0] + ') = ' + m * dx + '/' + dx + ' = ' + m + '.'], errores: m ? [[1 / m, 'Puso Δx/Δy: la pendiente es Δy/Δx.'], [-m, 'Revise el signo: al restar, use el mismo orden arriba y abajo.']] : [] }; },
    function () { var m = ent(-4, 4), b = ent(-6, 6), x = ent(-5, 5); return { t: 'La recta ' + v('y') + ' = ' + m + v('x') + ' ' + sg(b) + ' pasa por un punto de abscisa ' + x + '. ¿Cuál es su ordenada?', r: m * x + b, u: '', pista: 'Sustituya x en la ecuación.', pasos: [v('y') + ' = ' + m + '·(' + x + ') ' + sg(b) + ' = ' + (m * x + b) + '.'] }; },
    function () { var a = ent(1, 6), b = ent(1, 6), c = ent(-10, 10), P = [ent(-5, 5), ent(-5, 5)]; var num = Math.abs(a * P[0] + b * P[1] + c), d = num / Math.sqrt(a * a + b * b);
      return { t: 'Halle la distancia del punto ' + par(P[0], P[1]) + ' a la recta ' + a + v('x') + ' + ' + b + v('y') + ' ' + sg(c) + ' = 0 (dos decimales).', r: d, tol: 0.02, u: '', pista: 'd = |a x₀ + b y₀ + c| / √(a² + b²).', pasos: ['|' + a + '·' + P[0] + ' + ' + b + '·' + P[1] + ' ' + sg(c) + '| = ' + num + '.', 'd = ' + num + '/√' + (a * a + b * b) + ' ≈ ' + f(d) + '.'], errores: [[num, 'Falta dividir entre √(a² + b²).']] }; }
  ];

  /* ================= Capítulo 10 ================= */
  M['coordenadas-en-el-espacio'] = [
    function () { var t = elige([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [6, 6, 7, 11]]), A = [ent(-3, 3), ent(-3, 3), ent(-3, 3)], B = [A[0] + t[0], A[1] - t[1], A[2] + t[2]];
      return { t: 'Halle la distancia entre ' + v('A') + ' = ' + tri3(A[0], A[1], A[2]) + ' y ' + v('B') + ' = ' + tri3(B[0], B[1], B[2]) + '.', r: t[3], u: '', pista: 'd = √(Δx² + Δy² + Δz²).', pasos: ['Δ = ' + tri3(t[0], -t[1], t[2]) + '.', 'd = √(' + (t[0] * t[0] + t[1] * t[1] + t[2] * t[2]) + ') = ' + t[3] + '.'] }; }
  ];
  M['rectas-en-el-espacio'] = [
    function () { var P = [ent(-3, 3), ent(-3, 3), ent(-3, 3)], d = [ent(-3, 3) || 1, ent(-3, 3), ent(-3, 3) || 2], t = ent(-3, 3), k = ent(0, 2), nom = ['x', 'y', 'z'][k];
      return { t: 'La recta ' + v('X') + ' = ' + tri3(P[0], P[1], P[2]) + ' + ' + v('t') + '·' + tri3(d[0], d[1], d[2]) + '. Para ' + v('t') + ' = ' + t + ', ¿cuánto vale la coordenada ' + v(nom) + '?', r: P[k] + t * d[k], u: '', pista: 'Cada coordenada: p + t·d.', pasos: [v(nom) + ' = ' + P[k] + ' + (' + t + ')·(' + d[k] + ') = ' + (P[k] + t * d[k]) + '.'] }; }
  ];
  M['planos-en-el-espacio'] = [
    function () { var n = [ent(-4, 4) || 1, ent(-4, 4) || 2, ent(-4, 4) || 3], P = [ent(-3, 3), ent(-3, 3), ent(-3, 3)], dd = -(n[0] * P[0] + n[1] * P[1] + n[2] * P[2]);
      return { t: 'El plano que pasa por ' + tri3(P[0], P[1], P[2]) + ' con vector normal ' + tri3(n[0], n[1], n[2]) + ' tiene ecuación ' + n[0] + v('x') + ' ' + sg(n[1]) + v('y') + ' ' + sg(n[2]) + v('z') + ' + ' + v('d') + ' = 0. ¿Cuánto vale ' + v('d') + '?', r: dd, u: '', pista: 'El punto debe cumplir la ecuación: sustitúyalo.', pasos: [n[0] + '·' + P[0] + ' ' + sg(n[1]) + '·' + P[1] + ' ' + sg(n[2]) + '·' + P[2] + ' + ' + v('d') + ' = 0.', v('d') + ' = ' + dd + '.'], errores: [[-dd, 'Revise el signo al despejar d.']] }; }
  ];
  M['angulos-y-posiciones-de-rectas-y-planos'] = [
    function () { var L = [[[1, 2, -1], [2, 4, -2], 'paralelos'], [[1, 1, 1], [1, -1, 0], 'perpendiculares'], [[2, 0, 1], [1, 3, -2], 'perpendiculares'], [[1, -1, 2], [3, -3, 6], 'paralelos'], [[1, 2, 2], [2, 1, 0], 'ni paralelos ni perpendiculares']], x = elige(L), ops = ['paralelos', 'perpendiculares', 'ni paralelos ni perpendiculares'];
      return { t: 'Dos planos tienen vectores normales ' + tri3(x[0][0], x[0][1], x[0][2]) + ' y ' + tri3(x[1][0], x[1][1], x[1][2]) + '. Los planos son…', op: ops, r: ops.indexOf(x[2]), pista: 'Normales proporcionales ⟹ paralelos; producto interno 0 ⟹ perpendiculares.', pasos: ['Producto interno: ' + (x[0][0] * x[1][0] + x[0][1] * x[1][1] + x[0][2] * x[1][2]) + '.', 'Los planos son ' + x[2] + '.'] }; }
  ];

  /* ================= Capítulo 11 ================= */
  function flechas(vs, s) { var F = plano(vs.map(function (q) { return [q[0], q[1]]; }).concat([[0, 0]]), s || 20); vs.forEach(function (q) { var p = F.X([q[0], q[1]]); F.seg([0, 0], p, { col: q[3] || '#006e78', w: 2.6 }); var u = [p[0] / Math.hypot(p[0], p[1]), p[1] / Math.hypot(p[0], p[1])], n = [-u[1], u[0]]; F.el.push('<path d="M' + p[0] + ' ' + p[1] + ' L' + (p[0] - u[0] * 10 + n[0] * 4) + ' ' + (p[1] - u[1] * 10 + n[1] * 4) + ' L' + (p[0] - u[0] * 10 - n[0] * 4) + ' ' + (p[1] - u[1] * 10 - n[1] * 4) + 'Z" fill="' + (q[3] || '#006e78') + '"/>'); F.lbl(q[2], [p[0] + u[0] * 14, p[1] + u[1] * 14]); }); return F; }
  M['segmentos-dirigidos-y-equipolencia'] = [
    function () { var A = [ent(-4, 2), ent(-4, 2)], B = [A[0] + ent(1, 4), A[1] + ent(-3, 3)], C = [ent(-3, 3), ent(-3, 3)]; var D = [C[0] + B[0] - A[0], C[1] + B[1] - A[1]], q = ent(0, 1);
      return { t: v('AB') + ' es equipolente a ' + v('CD') + ', con ' + v('A') + ' = ' + par(A[0], A[1]) + ', ' + v('B') + ' = ' + par(B[0], B[1]) + ' y ' + v('C') + ' = ' + par(C[0], C[1]) + '. ¿Cuál es la coordenada ' + (q ? v('y') : v('x')) + ' de ' + v('D') + '?', r: D[q], u: '', pista: 'Equipolentes: D − C = B − A.', pasos: [v('B') + ' − ' + v('A') + ' = ' + par(B[0] - A[0], B[1] - A[1]) + '.', v('D') + ' = ' + v('C') + ' + ' + par(B[0] - A[0], B[1] - A[1]) + ' = ' + par(D[0], D[1]) + '.'] }; }
  ];
  M['vectores'] = [
    function () { var u = [ent(-4, 4), ent(-4, 4)], w = [ent(-4, 4), ent(-4, 4)], a = ent(-3, 3) || 2, b = ent(-3, 3) || 1, q = ent(0, 1); var r = [a * u[0] + b * w[0], a * u[1] + b * w[1]];
      return { t: 'Si ' + v('u') + ' = ' + par(u[0], u[1]) + ' y ' + v('v') + ' = ' + par(w[0], w[1]) + ', ¿cuál es la componente ' + (q ? v('y') : v('x')) + ' de ' + String(a).replace('-', '−') + v('u') + ' ' + sg(b) + v('v') + '?', fig: flechas([[u[0], u[1], v('u')], [w[0], w[1], v('v'), '#c47800']], 16), r: r[q], u: '', pista: 'Se opera componente a componente.', pasos: [String(a).replace('-', '−') + v('u') + ' ' + sg(b) + v('v') + ' = ' + par(r[0], r[1]) + '.'] }; },
    function () { var t = elige(E.TERNAS.slice(0, 4)), sx = elige([1, -1]), sy = elige([1, -1]); return { t: 'Halle la norma del vector ' + par(sx * t[0], sy * t[1]) + '.', fig: flechas([[sx * t[0], sy * t[1], v('u')]], 12), r: t[2], u: '', pista: '‖(a, b)‖ = √(a² + b²).', pasos: ['√(' + t[0] * t[0] + ' + ' + t[1] * t[1] + ') = ' + t[2] + '.'] }; }
  ];
  M['colinealidad-combinaciones-lineales-y-bases-en-el-plano'] = [
    function () { var a = ent(-3, 3) || 2, b = ent(-3, 3) || 1, e1 = [1, 1], e2 = [1, -1], w = [a + b, a - b], q = ent(0, 1);
      return { t: 'Escriba ' + v('w') + ' = ' + par(w[0], w[1]) + ' como combinación lineal ' + v('w') + ' = α(1, 1) + β(1, −1). ¿Cuánto vale ' + (q ? 'β' : 'α') + '?', r: q ? b : a, u: '', pista: 'α + β = ' + w[0] + ' y α − β = ' + w[1] + '.', pasos: ['α + β = ' + w[0] + ', α − β = ' + w[1] + '.', 'α = ' + a + ', β = ' + b + '.'] }; },
    function () { var a = ent(1, 4), b = ent(-4, 4) || 3, k = elige([2, 3, -2]), col = Math.random() < .5; var w = col ? [k * a, k * b] : [k * a, k * b + 1];
      return { t: '¿Son colineales (paralelos) los vectores ' + par(a, b) + ' y ' + par(w[0], w[1]) + '?', op: ['Sí', 'No'], r: col ? 0 : 1, pista: 'Son colineales si el determinante a·d − b·c es 0.', pasos: ['Determinante: ' + a + '·' + w[1] + ' − ' + b + '·' + w[0] + ' = ' + (a * w[1] - b * w[0]) + '.', col ? 'Es 0: son colineales.' : 'No es 0: no son colineales, forman una base.'] }; }
  ];
  M['vectores-en-el-espacio'] = [
    function () { var t = elige([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11]]), s = [elige([1, -1]), elige([1, -1]), elige([1, -1])]; return { t: 'Halle la norma de ' + tri3(s[0] * t[0], s[1] * t[1], s[2] * t[2]) + '.', r: t[3], u: '', pista: '‖(a, b, c)‖ = √(a² + b² + c²).', pasos: ['√(' + t[0] * t[0] + ' + ' + t[1] * t[1] + ' + ' + t[2] * t[2] + ') = ' + t[3] + '.'] }; }
  ];

  /* ================= Capítulo 12 ================= */
  function v3() { return [ent(-4, 4), ent(-4, 4), ent(-4, 4)]; }
  M['el-producto-interno'] = [
    function () { var u = v3(), w = v3(); return { t: 'Calcule ' + v('u') + '·' + v('v') + ' con ' + v('u') + ' = ' + tri3(u[0], u[1], u[2]) + ' y ' + v('v') + ' = ' + tri3(w[0], w[1], w[2]) + '.', r: u[0] * w[0] + u[1] * w[1] + u[2] * w[2], u: '', pista: 'Multiplique componente a componente y sume.', pasos: [u[0] + '·' + w[0] + ' + ' + u[1] + '·' + w[1] + ' + ' + u[2] + '·' + w[2] + ' = ' + (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) + '.'] }; },
    function () { var L = [[[1, 0], [1, 1], 45], [[1, 0], [0, 1], 90], [[1, 1], [-1, 1], 90], [[1, 0], [-1, 1], 135], [[1, 0], [1, Math.sqrt(3)], 60], [[Math.sqrt(3), 1], [1, 0], 30], [[1, 0], [-1, 0], 180]], x = elige(L), nm = function (a) { return a.map(function (z) { return Math.abs(z - Math.sqrt(3)) < 1e-9 ? '√3' : z; }); };
      return { t: '¿Qué ángulo forman ' + par(nm(x[0])[0], nm(x[0])[1]) + ' y ' + par(nm(x[1])[0], nm(x[1])[1]) + '?', fig: flechas([[x[0][0] * 3, x[0][1] * 3, v('u')], [x[1][0] * 3, x[1][1] * 3, v('v'), '#c47800']], 16), r: x[2], u: '°', pista: 'cos θ = u·v / (‖u‖‖v‖).', pasos: ['cos θ = ' + f(Math.cos(x[2] * Math.PI / 180), 3) + '.', 'θ = ' + x[2] + '°.'] }; }
  ];
  M['proyeccion-ortogonal-y-bases-ortonormales'] = [
    function () { var u = [ent(-4, 5), ent(-4, 5)], a = elige([[1, 0], [0, 1], [3, 4], [4, 3], [5, 12]]), n2 = a[0] * a[0] + a[1] * a[1], k = (u[0] * a[0] + u[1] * a[1]) / n2;
      return { t: 'Halle la componente escalar de ' + v('u') + ' = ' + par(u[0], u[1]) + ' en la dirección de ' + v('a') + ' = ' + par(a[0], a[1]) + ' (es decir, u·a/‖a‖; dos decimales).', r: (u[0] * a[0] + u[1] * a[1]) / Math.sqrt(n2), tol: 0.02, u: '', pista: 'comp = (u·a)/‖a‖.', pasos: [v('u') + '·' + v('a') + ' = ' + (u[0] * a[0] + u[1] * a[1]) + ', ‖' + v('a') + '‖ = ' + f(Math.sqrt(n2)) + '.', 'comp = ' + f((u[0] * a[0] + u[1] * a[1]) / Math.sqrt(n2)) + '.'], errores: [[u[0] * a[0] + u[1] * a[1], 'Falta dividir entre ‖a‖.']] }; }
  ];
  M['el-producto-vectorial'] = [
    function () { var u = v3(), w = v3(), c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], k = ent(0, 2), nom = ['primera', 'segunda', 'tercera'][k];
      return { t: 'Calcule la ' + nom + ' componente de ' + v('u') + ' × ' + v('v') + ', con ' + v('u') + ' = ' + tri3(u[0], u[1], u[2]) + ' y ' + v('v') + ' = ' + tri3(w[0], w[1], w[2]) + '.', r: c[k], u: '', pista: 'u × v = (u₂v₃ − u₃v₂, u₃v₁ − u₁v₃, u₁v₂ − u₂v₁).', pasos: [v('u') + ' × ' + v('v') + ' = ' + tri3(c[0], c[1], c[2]) + '.'], errores: [[-c[k], 'Revise el orden: v × u = −(u × v).']] }; },
    function () { var a = ent(1, 6), b = ent(1, 6), c = ent(1, 5); return { t: 'Halle el área del paralelogramo generado por ' + tri3(a, 0, 0) + ' y ' + tri3(c, b, 0) + '.', r: a * b, u: '', pista: 'Área = ‖u × v‖.', pasos: ['u × v = ' + tri3(0, 0, a * b) + '.', 'Área = ' + a * b + '.'], errores: [[a * b / 2, 'Esa es el área del triángulo; el paralelogramo es el doble.']] }; }
  ];
  M['producto-mixto-y-triple-producto-vectorial'] = [
    function () { var a = ent(1, 5), b = ent(1, 5), c = ent(1, 5), d = ent(-3, 3), e = ent(-3, 3); return { t: 'Halle el volumen del paralelepípedo generado por ' + tri3(a, 0, 0) + ', ' + tri3(d, b, 0) + ' y ' + tri3(e, d, c) + '.', r: a * b * c, u: '', pista: 'Volumen = |u · (v × w)| = |det|.', pasos: ['La matriz es triangular: det = ' + a + '·' + b + '·' + c + '.', 'Volumen = ' + a * b * c + '.'], errores: [[a * b * c / 6, 'Eso sería el tetraedro (1/6 del paralelepípedo).']] }; }
  ];
  M['rectas-y-planos-con-vectores'] = M['planos-en-el-espacio'];
  M['puente-la-geometria-analitica-en-lenguaje-vectorial'] = [
    function () { var A = [ent(-5, 5), ent(-5, 5)], B = [ent(-5, 5), ent(-5, 5)], t = elige([0.25, 0.5, 0.75, 1 / 3, 2 / 3]), q = ent(0, 1); var P = [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])];
      return { t: 'En lenguaje vectorial, el punto que divide ' + v('AB') + ' en la razón ' + fr(Math.round(t * 12), 12) + ' desde ' + v('A') + ' es ' + v('P') + ' = ' + v('A') + ' + ' + fr(Math.round(t * 12), 12) + '·(' + v('B') + ' − ' + v('A') + '). Con ' + v('A') + ' = ' + par(A[0], A[1]) + ' y ' + v('B') + ' = ' + par(B[0], B[1]) + ', ¿cuál es la coordenada ' + (q ? v('y') : v('x')) + ' de ' + v('P') + '? (dos decimales)', r: P[q], tol: 0.02, u: '', pista: 'Calcule B − A, multiplíquelo por la razón y súmelo a A.', pasos: [v('B') + ' − ' + v('A') + ' = ' + par(B[0] - A[0], B[1] - A[1]) + '.', v('P') + ' = ' + par(f(P[0]), f(P[1])) + '.'] }; }
  ];
  M['aplicaciones-a-la-fisica'] = [
    function () { var F2 = ent(5, 50), d = ent(2, 20), th = elige([0, 30, 45, 60, 90]); return { t: 'Una fuerza de ' + F2 + ' N arrastra un carrito ' + d + ' m formando un ángulo de ' + th + '° con el desplazamiento. ¿Cuánto trabajo hace? (dos decimales)', r: F2 * d * Math.cos(th * Math.PI / 180), tol: 0.05, u: 'J', pista: 'W = F·d = ‖F‖‖d‖ cos θ.', pasos: ['W = ' + F2 + '·' + d + '·cos ' + th + '° ≈ ' + f(F2 * d * Math.cos(th * Math.PI / 180)) + ' J.'], errores: th ? [[F2 * d, 'Solo cuenta la componente de la fuerza en la dirección del movimiento: falta el cos θ.']] : [] }; },
    function () { var F2 = ent(10, 80), r = ent(1, 5) / 2, th = elige([30, 45, 60, 90]); return { t: 'Se aprieta una tuerca con una llave de ' + f(r) + ' m aplicando ' + F2 + ' N a ' + th + '° con la llave. ¿Cuál es la magnitud del momento (torque)? (dos decimales)', r: r * F2 * Math.sin(th * Math.PI / 180), tol: 0.05, u: 'N·m', pista: '‖r × F‖ = ‖r‖‖F‖ sen θ.', pasos: ['τ = ' + f(r) + '·' + F2 + '·sen ' + th + '° ≈ ' + f(r * F2 * Math.sin(th * Math.PI / 180)) + ' N·m.'] }; }
  ];

  /* ================= Apéndices ================= */
  function mat(a) { return '(' + a.map(function (f2) { return f2.join('  '); }).join(' | ') + ')'; }
  M['matrices'] = [
    function () { var A = [[ent(-3, 4), ent(-3, 4)], [ent(-3, 4), ent(-3, 4)]], B = [[ent(-3, 4), ent(-3, 4)], [ent(-3, 4), ent(-3, 4)]], i = ent(0, 1), j = ent(0, 1); var c = A[i][0] * B[0][j] + A[i][1] * B[1][j];
      return { t: 'Con ' + v('A') + ' = ' + mat(A) + ' y ' + v('B') + ' = ' + mat(B) + ' (filas separadas por |), ¿cuál es la entrada (' + (i + 1) + ', ' + (j + 1) + ') de ' + v('AB') + '?', r: c, u: '', pista: 'Fila ' + (i + 1) + ' de A por columna ' + (j + 1) + ' de B.', pasos: [A[i][0] + '·' + B[0][j] + ' + ' + A[i][1] + '·' + B[1][j] + ' = ' + c + '.'], errores: [[A[i][j] * B[i][j], 'El producto de matrices no es entrada por entrada: es fila por columna.']] }; }
  ];
  M['determinantes-de-orden-dos-y-tres'] = [
    function () { var a = ent(-6, 6), b = ent(-6, 6), c = ent(-6, 6), d = ent(-6, 6); return { t: 'Calcule el determinante de ' + mat([[a, b], [c, d]]) + '.', r: a * d - b * c, u: '', pista: 'det = ad − bc.', pasos: [a + '·' + d + ' − ' + b + '·' + c + ' = ' + (a * d - b * c) + '.'], errores: [[a * d + b * c, 'Es ad MENOS bc.'], [b * c - a * d, 'Al revés: ad − bc.']] }; }
  ];
  M['sistemas-de-ecuaciones-y-regla-de-cramer'] = [
    function () { var x = ent(-5, 5), y = ent(-5, 5), a = ent(1, 5), b = ent(-4, 4), c = ent(-4, 4), d = ent(1, 5); if (a * d - b * c === 0) d++; var e = a * x + b * y, g = c * x + d * y, q = ent(0, 1);
      return { t: 'Resuelva por Cramer: ' + a + v('x') + ' ' + sg(b) + v('y') + ' = ' + e + ', ' + c + v('x') + ' ' + sg(d) + v('y') + ' = ' + g + '. ¿Cuánto vale ' + (q ? v('y') : v('x')) + '?', r: q ? y : x, u: '', pista: 'x = det(Aₓ)/det(A), donde Aₓ reemplaza la columna de x por los términos independientes.', pasos: ['det(A) = ' + (a * d - b * c) + '.', q ? 'det(A_y) = ' + (a * g - c * e) + ', y = ' + y + '.' : 'det(Aₓ) = ' + (e * d - b * g) + ', x = ' + x + '.'] }; }
  ];
  M['significado-geometrico-areas-y-volumenes'] = [
    function () { var A = [ent(-4, 4), ent(-4, 4)], B = [ent(-4, 4), ent(-4, 4)], C = [ent(-4, 4), ent(-4, 4)]; var det = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (!det) { C[0]++; det = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); }
      var F = plano([[A[0], A[1], 'A'], [B[0], B[1], 'B'], [C[0], C[1], 'C']], 14); F.poly([F.X(A), F.X(B), F.X(C)], { sombra: false });
      return { t: 'Halle el área del triángulo de vértices ' + par(A[0], A[1]) + ', ' + par(B[0], B[1]) + ', ' + par(C[0], C[1]) + '.', fig: F, r: Math.abs(det) / 2, u: '', pista: 'Área = |det(B − A, C − A)|/2.', pasos: ['det = ' + det + '.', 'Área = |' + det + '|/2 = ' + f(Math.abs(det) / 2) + '.'], errores: [[Math.abs(det), 'Ese es el paralelogramo; el triángulo es la mitad.']] }; }
  ];
  M['traslacion-de-ejes'] = [
    function () { var h = ent(-5, 5), k = ent(-5, 5), x = ent(-6, 6), y = ent(-6, 6), q = ent(0, 1); return { t: 'Se trasladan los ejes al nuevo origen ' + par(h, k) + '. ¿Cuál es la coordenada ' + (q ? v('y′') : v('x′')) + ' del punto ' + par(x, y) + '?', r: q ? y - k : x - h, u: '', pista: 'x′ = x − h, y′ = y − k.', pasos: [v('x′') + ' = ' + (x - h) + ', ' + v('y′') + ' = ' + (y - k) + '.'], errores: [[q ? y + k : x + h, 'Al trasladar el origen, se RESTA la nueva posición.']] }; }
  ];
  M['rotacion-de-un-punto-alrededor-del-origen'] = [
    function () { var P = [ent(-5, 5), ent(-5, 5)], g = elige([90, 180, 270]), q = ent(0, 1); var R = g === 90 ? [-P[1], P[0]] : g === 180 ? [-P[0], -P[1]] : [P[1], -P[0]];
      var F = plano([[P[0], P[1], 'P'], [R[0], R[1], 'P′']], 14); F.seg([0, 0], F.X(P), { dash: '4 3', col: '#777', w: 1.2 }); F.seg([0, 0], F.X(R), { dash: '4 3', col: '#777', w: 1.2 });
      return { t: 'Se rota ' + v('P') + ' = ' + par(P[0], P[1]) + ' ' + g + '° alrededor del origen (en sentido antihorario). ¿Cuál es la coordenada ' + (q ? v('y') : v('x')) + ' de la imagen?', fig: F, r: R[q], u: '', pista: g === 90 ? '(x, y) ↦ (−y, x).' : g === 180 ? '(x, y) ↦ (−x, −y).' : '(x, y) ↦ (y, −x).', pasos: ['Imagen: ' + par(R[0], R[1]) + '.'] }; }
  ];
  M['rotacion-de-ejes'] = [
    function () { var a = ent(1, 5), c = a + ent(-2, 2) || 1, b = ent(1, 6); var t2 = Math.atan2(b, a - c) / 2 * 180 / Math.PI;
      return { t: 'Para eliminar el término ' + v('xy') + ' de ' + a + v('x') + '² + ' + b + v('xy') + ' + ' + c + v('y') + '² = 1 se giran los ejes un ángulo θ con cot 2θ = (A − C)/B. ¿Cuánto mide θ (en grados, dos decimales)?', r: t2 < 0 ? t2 + 90 : t2, tol: 0.05, u: '°', pista: 'cot 2θ = (' + a + ' − ' + c + ')/' + b + '.', pasos: ['cot 2θ = ' + f((a - c) / b, 3) + '.', '2θ ≈ ' + f(2 * (t2 < 0 ? t2 + 90 : t2)) + '°, θ ≈ ' + f(t2 < 0 ? t2 + 90 : t2) + '°.'] }; }
  ];
  M['isometrias'] = [
    function () { var P = [ent(-5, 5), ent(-5, 5)], eje = elige(['x', 'y', 'y = x']), q = ent(0, 1); var R = eje === 'x' ? [P[0], -P[1]] : eje === 'y' ? [-P[0], P[1]] : [P[1], P[0]];
      return { t: 'Refleje ' + v('P') + ' = ' + par(P[0], P[1]) + ' en ' + (eje === 'y = x' ? 'la recta y = x' : 'el eje ' + eje) + '. ¿Cuál es la coordenada ' + (q ? v('y') : v('x')) + ' de la imagen?', fig: plano([[P[0], P[1], 'P'], [R[0], R[1], 'P′']], 14), r: R[q], u: '', pista: eje === 'x' ? '(x, y) ↦ (x, −y).' : eje === 'y' ? '(x, y) ↦ (−x, y).' : '(x, y) ↦ (y, x).', pasos: ['Imagen: ' + par(R[0], R[1]) + '.'] }; }
  ];
  M['homotecias-o-dilataciones'] = [
    function () { var k = elige([2, 3, -1, -2, 0.5]), A = ent(2, 15); return { t: 'Una homotecia de razón ' + f(k) + ' transforma un triángulo de área ' + A + '. ¿Cuál es el área de la imagen?', r: k * k * A, u: '', pista: 'Las longitudes se multiplican por |k| y las áreas por k².', pasos: ['k² = ' + f(k * k) + '.', 'Área = ' + f(k * k) + '·' + A + ' = ' + f(k * k * A) + '.'], errores: [[Math.abs(k) * A, 'Las áreas se multiplican por k², no por k.']] }; }
  ];
  M['transformaciones-lineales-y-matrices'] = [
    function () { var A = [[ent(-3, 3), ent(-3, 3)], [ent(-3, 3), ent(-3, 3)]], P = [ent(-3, 3), ent(-3, 3)], q = ent(0, 1); var R = [A[0][0] * P[0] + A[0][1] * P[1], A[1][0] * P[0] + A[1][1] * P[1]];
      return { t: 'La transformación lineal de matriz ' + mat(A) + ' lleva el punto ' + par(P[0], P[1]) + ' a ' + v('P′') + '. ¿Cuál es la coordenada ' + (q ? v('y') : v('x')) + ' de ' + v('P′') + '?', r: R[q], u: '', pista: 'Multiplique la matriz por el vector columna.', pasos: [v('P′') + ' = ' + par(R[0], R[1]) + '.'] }; }
  ];
  M['la-circunferencia'] = [
    function () { var h = ent(-5, 5), k = ent(-5, 5), t = elige(E.TERNAS.slice(0, 4)), r = t[2]; return { t: 'La circunferencia (x ' + sg(-h) + ')² + (y ' + sg(-k) + ')² = ' + r * r + ', ¿qué radio tiene?', r: r, u: '', pista: 'En (x − h)² + (y − k)² = r², el lado derecho es r².', pasos: ['r² = ' + r * r + '.', 'r = ' + r + '.'], errores: [[r * r, 'Ese es r². El radio es su raíz.']] }; },
    function () { var h = ent(-5, 5), k = ent(-5, 5), r = ent(1, 6), q = ent(0, 1); var D = -2 * h, E2 = -2 * k, F2 = h * h + k * k - r * r;
      return { t: 'Complete cuadrados: x² + y² ' + sg(D) + 'x ' + sg(E2) + 'y ' + sg(F2) + ' = 0 es una circunferencia. ¿Cuál es la coordenada ' + (q ? v('k') : v('h')) + ' del centro?', r: q ? k : h, u: '', pista: 'El centro es (−D/2, −E/2).', pasos: ['Centro = (' + h + ', ' + k + '), radio ' + r + '.'], errores: [[q ? -k : -h, 'Revise el signo: el centro es (−D/2, −E/2).']] }; }
  ];
  M['la-parabola'] = [
    function () { var p = elige([1, 2, 3, 4, 0.5, 1.5]); return { t: 'La parábola ' + v('x') + '² = ' + f(4 * p) + v('y') + ' tiene foco en (0, ' + v('p') + '). ¿Cuánto vale ' + v('p') + '?', r: p, u: '', pista: 'x² = 4py: el foco está a distancia p del vértice.', pasos: ['4' + v('p') + ' = ' + f(4 * p) + '.', v('p') + ' = ' + f(p) + '.'], errores: [[4 * p, 'Ese es 4p, no p.']] }; }
  ];
  M['la-elipse'] = [
    function () { var t = elige(E.TERNAS.slice(0, 4)), a = t[2], b = t[1], c = t[0]; return { t: 'La elipse x²/' + a * a + ' + y²/' + b * b + ' = 1 tiene focos en (±' + v('c') + ', 0). ¿Cuánto vale ' + v('c') + '?', r: c, u: '', pista: 'En la elipse, c² = a² − b².', pasos: ['c² = ' + a * a + ' − ' + b * b + ' = ' + c * c + '.', 'c = ' + c + '.'], errores: [[Math.sqrt(a * a + b * b), 'Esa es la relación de la hipérbola. En la elipse c² = a² − b².']] }; }
  ];
  M['la-hiperbola'] = [
    function () { var t = elige(E.TERNAS.slice(0, 4)), a = t[0], b = t[1], c = t[2]; return { t: 'La hipérbola x²/' + a * a + ' − y²/' + b * b + ' = 1 tiene focos en (±' + v('c') + ', 0). ¿Cuánto vale ' + v('c') + '?', r: c, u: '', pista: 'En la hipérbola, c² = a² + b².', pasos: ['c² = ' + a * a + ' + ' + b * b + ' = ' + c * c + '.', 'c = ' + c + '.'], errores: [[Math.sqrt(Math.abs(a * a - b * b)), 'Esa es la relación de la elipse. En la hipérbola c² = a² + b².']] }; },
    function () { var a = ent(1, 6), b = ent(1, 6); return { t: '¿Cuál es la pendiente positiva de las asíntotas de x²/' + a * a + ' − y²/' + b * b + ' = 1? (dos decimales)', r: b / a, tol: 0.02, u: '', pista: 'Las asíntotas son y = ±(b/a)x.', pasos: ['b/a = ' + b + '/' + a + ' ≈ ' + f(b / a) + '.'], errores: [[a / b, 'Al revés: es b/a.']] }; }
  ];
  M['la-ecuacion-general-de-segundo-grado'] = [
    function () { var L = [[1, 0, 1], [1, 0, 4], [1, 0, -1], [0, 0, 1], [1, 2, 1], [1, 1, 1], [1, 3, 1], [2, 1, 3], [1, 4, 2]], x = elige(L), disc = x[1] * x[1] - 4 * x[0] * x[2], ops = ['elipse (o circunferencia)', 'parábola', 'hipérbola'], r = disc < 0 ? 0 : disc === 0 ? 1 : 2;
      var t = [], nom = ['x²', 'xy', 'y²']; x.forEach(function (c, i) { if (c) t.push((t.length ? (c < 0 ? ' − ' : ' + ') : (c < 0 ? '−' : '')) + (Math.abs(c) === 1 ? '' : Math.abs(c)) + nom[i]); });
      return { t: 'Según el discriminante B² − 4AC, la curva ' + t.join('') + ' + Dx + Ey + F = 0, si no es degenerada, es una…', op: ops, r: r, pista: 'B² − 4AC < 0: elipse; = 0: parábola; > 0: hipérbola.', pasos: ['A = ' + x[0] + ', B = ' + x[1] + ', C = ' + x[2] + ': B² − 4AC = ' + disc + '.', ops[r] + '.'] }; }
  ];
})();
