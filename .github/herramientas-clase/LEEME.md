# Presentaciones de clase: cómo se generan
Fuente: las páginas `geometria-basica/clase/semanaNN.html` del commit d0faed6 (22-dic-2026), copiadas en `/home/claude/orig`.
1. `construye.py ORIGEN DESTINO`: pruebas por pasos, ideas cortas (`ideas.txt`, en LaTeX), pies de figura en LaTeX, figuras por etapas del libro (`etapas.py`) y numeración vigente (`pareja.json`).
2. `coloca.py DESTINO`: compone las etiquetas con pdflatex (`etiquetas.py`) y las ubica sin tocar trazos (`optimiza.js`; retoques en `manual.json`).
3. `todo.sh` corre los dos pasos y pone la versión nueva en las direcciones. Requiere pdflatex, pdftocairo, node con katex@0.16.11 y playwright.
Para cambiar un texto corto se edita `ideas.txt`; para rehacer una figura, `figuras_nuevas.py`.
