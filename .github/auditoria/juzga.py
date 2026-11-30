"""Lee el resultado de render.py y falla si hay problemas reales (no cuenta lo que vive tras la contraseña)."""
import json, sys
D = json.load(open(sys.argv[1])); malos = []
for p, r in sorted(D.items()):
    if 'fallo' in r: malos.append((p, 'no cargó: ' + r['fallo'])); continue
    errs = [e for e in r['errores'] if not any(x in e for x in ('ERR_', 'Failed to load resource', 'CORS policy'))]  # analítica y contador externos no responden a localhost
    if errs: malos.append((p, 'error JS: ' + errs[0]))
    if r['r404']: malos.append((p, 'recurso 404: ' + ', '.join(r['r404'][:3])))
    if r.get('katexN'): malos.append((p, 'KaTeX con error: %d' % r['katexN']))
    if r.get('interr'): malos.append((p, "'??' visibles: %d" % r['interr']))
    if not r['lang'] or not r['title']: malos.append((p, 'falta lang o title'))
    if r.get('imgsinaltN'): malos.append((p, 'imágenes sin alt: %d' % r['imgsinaltN']))
    if r.get('inputsin'): malos.append((p, 'controles sin etiqueta: %d' % r['inputsin']))
    if 'movil' in sys.argv[1] and r.get('anchoX'): malos.append((p, 'se sale de la pantalla en el celular'))
    if r.get('botsin'): malos.append((p, 'botones sin nombre: %d' % r['botsin']))
for p, m in malos: print(f'✗ {p}: {m}')
print(f'{len(D)} páginas revisadas · {len(malos)} problemas')
sys.exit(1 if malos else 0)
