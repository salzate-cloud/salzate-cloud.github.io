# Presentaciones de clase: cómo se generan
Fuente: las páginas `geometria-basica/clase/semanaNN.html` del commit d0faed6 (22-dic-2026), copiadas en `/home/claude/orig`.
1. `construye.py ORIGEN DESTINO`: pruebas por pasos, ideas cortas (`ideas.txt`, en LaTeX), pies de figura en LaTeX, figuras por etapas del libro (`etapas.py`) y numeración vigente (`pareja.json`).
2. `coloca.py DESTINO`: compone las etiquetas con pdflatex (`etiquetas.py`) y las ubica sin tocar trazos (`optimiza.js`; retoques en `manual.json`).
3. `todo.sh` corre los dos pasos y pone la versión nueva en las direcciones. Requiere pdflatex, pdftocairo, node con katex@0.16.11 y playwright.
Para cambiar un texto corto se edita `ideas.txt`; para rehacer una figura, `figuras_nuevas.py`.

## Guion de cada semana (`guionNN.txt`, lo aplica `guion.py`)
Cada línea es una orden; los campos van separados por ` | ` y los ítems por ` || `. Los identificadores son los de la fuente (antes de renumerar).
`@sesion` plan por minutos · `@clase` / `@idea` / `@libro` qué se hace con cada prueba · `@pregunta` · `@ejemplo` · `@reto` · `@vf` pregunta de salida · `@enunciado` enunciado corto · `@figura` cambia la figura · `@mueve` lleva un interactivo antes del teorema · `@borra`.
La figura es un nombre de `figuras_guion.py`, `@id[:etapa]` para repetir la de otra lámina, o `-` si no lleva.

## Escenas (muestra en la semana 9)
`clase/assets/escenas.js` y `escenas.css`: figuras grandes que se construyen con cada clic. Órdenes: `@gran` (pantalla completa), `@visual` y `@visualmas` (figura grande y frases), `@voto` (opciones `[ ]`, correcta `[x]`, respuesta `!`), `@escena` (cambia la figura de una lámina), `@metas`, `@limpia` (quita separadores y pone el cronómetro).
Una sola semana: `SEM=09 bash todo.sh`.
