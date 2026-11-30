"""Enlaces internos rotos en el sitio: href/src locales (ignora http(s), mailto, tel, data, javascript, #)."""
import os, re, sys, html, urllib.parse, collections, json
R = sys.argv[1] if len(sys.argv) > 1 else '.'
pat = re.compile(r'''(?:href|src|data-src|poster)\s*=\s*["']([^"']+)["']''', re.I)
rotos = collections.defaultdict(list); n = 0
for dp, dn, fn in os.walk(R):
    dn[:] = [d for d in dn if d not in ('.git', 'node_modules')]
    for f in fn:
        if not f.endswith('.html'): continue
        p = os.path.join(dp, f); s = open(p, errors='ignore').read()
        s = re.sub(r'<script\b[^>]*>.*?</script>', '', s, flags=re.S)  # JS genera rutas dinámicas
        for u in pat.findall(s):
            u = html.unescape(u).strip()
            if not u or re.match(r'^(https?:|mailto:|tel:|data:|javascript:|#|//|\{|\$)', u, re.I) or '${' in u or "'+" in u: continue
            n += 1
            ruta = urllib.parse.unquote(u.split('#')[0].split('?')[0])
            if not ruta: continue
            dest = os.path.normpath(os.path.join(R, ruta.lstrip('/')) if ruta.startswith('/') else os.path.join(dp, ruta))
            if os.path.isdir(dest): dest = os.path.join(dest, 'index.html')
            if not os.path.exists(dest): rotos[os.path.relpath(p, R)].append(u)
print('enlaces revisados:', n, '· páginas con rotos:', len(rotos), '· rotos:', sum(map(len, rotos.values())))
for p, L in sorted(rotos.items(), key=lambda x: -len(x[1]))[:40]:
    print(p, len(L), sorted(set(L))[:4])
sys.exit(1 if rotos else 0)
