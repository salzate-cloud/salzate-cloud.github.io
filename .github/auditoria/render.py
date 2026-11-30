"""Abre cada página del sitio en Chromium y anota: errores JS, recursos locales 404, KaTeX con error,
'??' visibles, imágenes sin alt, botones/enlaces sin nombre accesible, falta de lang/title/viewport."""
import asyncio, os, sys, json, re
from playwright.async_api import async_playwright
R = sys.argv[1]; BASE = os.environ.get('BASE', 'http://localhost:8766/')
pags = sorted(os.path.relpath(os.path.join(d, f), R) for d, dn, fn in os.walk(R) if '.git' not in d and 'node_modules' not in d for f in fn if f.endswith('.html'))
if len(sys.argv) > 2: pags = [p for p in pags if re.search(sys.argv[2], p)]
JS = r'''() => {
 const r = {};
 r.cifrada = !!document.querySelector('input[type=password]');
 r.lang = document.documentElement.lang || '';
 r.title = document.title || '';
 r.viewport = !!document.querySelector('meta[name=viewport]');
 r.katex = [...document.querySelectorAll('.katex-error')].slice(0,5).map(e => (e.title||e.textContent).slice(0,120));
 r.katexN = document.querySelectorAll('.katex-error').length;
 const t = document.body ? document.body.innerText : '';
 r.interr = (t.match(/\?\?/g)||[]).length;
 r.crudo = (t.match(/\\\(|\\\[|\$\$/g)||[]).length;
 r.imgsinalt = [...document.querySelectorAll('img:not([alt])')].slice(0,5).map(i => i.getAttribute('src')||'').concat([]);
 r.imgsinaltN = document.querySelectorAll('img:not([alt])').length;
 const nom = e => (e.getAttribute('aria-label')||e.getAttribute('title')||e.innerText||e.textContent||'').trim() || (e.querySelector('img[alt]:not([alt=""]),svg title') ? 'x' : '');
 r.botsin = [...document.querySelectorAll('button')].filter(b => b.offsetParent && !nom(b)).length;
 r.linksin = [...document.querySelectorAll('a[href]')].filter(a => a.offsetParent && !nom(a)).length;
 r.inputsin = [...document.querySelectorAll('input:not([type=hidden]),select,textarea')].filter(i => i.offsetParent && !i.getAttribute('aria-label') && !i.getAttribute('title') && !i.getAttribute('placeholder') && !(i.id && document.querySelector('label[for="'+i.id+'"]')) && !i.closest('label')).length;
 r.anchoX = document.documentElement.scrollWidth > window.innerWidth + 2;
 return r; }'''
async def una(ctx, p, out):
    pg = await ctx.new_page(); err = []; r404 = []
    pg.on('pageerror', lambda e: err.append(str(e)[:160]))
    pg.on('console', lambda m: m.type == 'error' and err.append('console: ' + m.text[:160]))
    pg.on('response', lambda resp: resp.status >= 400 and resp.url.startswith(BASE) and r404.append(resp.url[len(BASE):]))
    try:
        await pg.goto(BASE + p, wait_until='load', timeout=30000); await pg.wait_for_timeout(1200)
        r = await pg.evaluate(JS)
    except Exception as e:
        r = {'fallo': str(e)[:150]}
    r['errores'] = err[:6]; r['r404'] = sorted(set(r404))[:6]
    out[p] = r; await pg.close()
async def main():
    out = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        movil = len(sys.argv) > 3
        ctx = await b.new_context(viewport={'width': 390, 'height': 844} if movil else {'width': 1280, 'height': 900}, service_workers='block')
        sem = asyncio.Semaphore(6)
        async def w(p):
            async with sem: await una(ctx, p, out)
        await asyncio.gather(*(w(p) for p in pags))
        await b.close()
    json.dump(out, open(os.environ.get('SALIDA') or '/tmp/render%s.json' % ('-movil' if len(sys.argv) > 3 else ''), 'w'), indent=1, ensure_ascii=False)
    print(len(out), 'páginas')
asyncio.run(main())
