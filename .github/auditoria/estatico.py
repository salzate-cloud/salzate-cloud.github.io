"""Comprobaciones sin navegador: cada página tiene vista previa para compartir (og:image) y el
sitemap no apunta a páginas que ya no existen. Si falla: python3 herramientas/compartir.py"""
import os, re, sys, glob
malos = []
for f in glob.glob('**/*.html', recursive=True):
    if f.startswith(('Claude', 'node_modules')) or '/katex/' in f: continue
    s = open(f, errors='ignore').read()
    if '</head>' in s and 'property="og:image"' not in s: malos.append(f'{f}: sin vista previa (og:image)')
if os.path.exists('sitemap.xml'):
    for u in re.findall(r'<loc>https://[^/]+/([^<]*)</loc>', open('sitemap.xml').read()):
        p = u or 'index.html'
        if p.endswith('/'): p += 'index.html'
        if not os.path.exists(p): malos.append(f'sitemap.xml: {u} no existe')
for m in malos[:40]: print('✗', m)
print(len(malos), 'problemas')
sys.exit(1 if malos else 0)
