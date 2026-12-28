"""Optimiza en el navegador la posición de las etiquetas y escribe el resultado en el HTML."""
import sys,glob,asyncio,re,json,os
from bs4 import BeautifulSoup
from playwright.async_api import async_playwright
D=sys.argv[1]; JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'optimiza.js')).read()
MAN=json.load(open('/home/claude/herr/manual.json')) if os.path.exists('/home/claude/herr/manual.json') else {}
async def main():
    malos=[]
    async with async_playwright() as p:
        br=await p.chromium.launch(args=['--no-sandbox']); pg=await br.new_page(viewport={'width':1280,'height':720}); await pg.context.route('**/*.js*',lambda r:r.abort())
        for d in('clase','en/clase'):
            for f in sorted(glob.glob(f'{D}/{d}/semana'+os.environ.get('SEM','*')+'.html')):
                S=BeautifulSoup(open(f).read(),'html.parser'); 
                await pg.goto('file://'+f,wait_until='load'); R=await pg.evaluate(JS); V=S.select('svg.actfig')
                for r in R:
                    v=V[r['iv']]; G=v.select('g.etq'); x,y,w,h=r['vb']; k='viewbox' if v.has_attr('viewbox') else 'viewBox'; v[k]='%g %g %g %g'%(x,y,w,h)
                    for g,e in zip(G,r['L']):
                        m=MAN.get(r['aria'],{}).get(e['t'])
                        if m: e['x']+=m[0]; e['y']+=m[1]
                        tr=g.get('data-tr'); 
                        for a in('data-x','data-y','data-fs','data-an','data-w','data-h','data-p','data-pal','data-tr'): 
                            if g.has_attr(a): del g[a]
                        if e['r']<.3: g['class']=['etq','limpia']
                        g['transform']=(tr+' ' if tr else '')+'translate(%g %g) scale(%g)'%(e['x'],e['y'],e['fs'])
                        if e['r']>1.5 and d=='clase': malos.append((f[-7:-5],r['n'],r['aria'],e['t'],e['r'],e['d']))
                open(f,'w').write(str(S))
        await br.close()
    vis=set()
    for m in malos:
        if (m[2],m[3]) not in vis: vis.add((m[2],m[3])); print(*m,sep=' | ')
asyncio.run(main())
