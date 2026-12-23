"""Aplica el guion de clase de una semana (guionNN.txt) a la presentación ya armada."""
import os,re,copy
from bs4 import BeautifulSoup
from figuras_guion import FIG
D=os.path.dirname(os.path.abspath(__file__)); P=lambda s:BeautifulSoup(s,'html.parser')
MARCA={'clase':'En clase','idea':'Solo la idea','libro':'Para leer en casa'}
def aplica(S,sem,rk,figura,cita):
    f='%s/guion%02d.txt'%(D,sem)
    if not os.path.exists(f): return
    rk0=rk; rk=lambda s: re.sub(r'\b([LA]-[LA]-[LA])\b',r'<span style="white-space:nowrap">\1</span>',rk0(s))
    def busca(k):
        k=k.rstrip('+')
        if k.startswith('§'): return next(s for s in S.select('section.seccion') if s.select_one('.sn').get_text().strip()==k)
        if k=='s42': return next(s for s in S.select('section.s-texto') if 'Lugar geométrico' in s.get_text())
        if k.startswith('t='): return next(s for s in S.select('section.slide') if k[2:] in s.get_text())
        for s in S.select('section.slide'):
            if s.select_one('.caja[id="%s"]'%k): return s
        raise SystemExit('semana %d: no existe %s'%(sem,k))
    ult={}
    def pone(donde,html):
        n=P(html).section
        if donde=='inicio': S.select('section.s-agenda')[0].insert_after(n); return n
        w,k=donde.split(':',1); r=busca(k)
        if w=='antes': r.insert_before(n)
        else:
            k=k.rstrip('+'); (ult.get(k) or r).insert_after(n); ult[k]=n
        kk=r.select_one('.kick')
        q=n.select_one('.st')
        if kk and q: q.append(P('<span class="kick">%s</span>'%kk.get_text()))
        return n
    def fig(n,nom):
        if nom=='-': n.select_one('.figu').decompose(); n.select_one('.cols')['class']=['cols','una']; return
        if nom[0]=='@':
            k,_,j=nom[1:].partition(':'); o=busca(k).select_one('.figu'); im=o.select('.pila img')
            e=copy.copy(im[int(j or 0)] if im else (o.select_one('svg') or o.select_one('img')))
            if e.name=='img': e['class']=['solo']; e.attrs.pop('data-etapa',None)
            for z in ([e]+e.select('g.etq') if e.name=='svg' else []): pass
            n.select_one('figure').append(e); return
        v=P(FIG[nom]()).svg; v['aria-label']='Figura: '+nom; g=n.select_one('figure'); g.append(v); figura(S,v,sem)
    def enc(tit,tipo,mn,txt): return '<header class="st"><span class="chip %s">%s · %s min</span><h2>%s</h2></header>'%(tipo,txt,mn,rk(tit))
    def base(tit,tipo,mn,txt,izq): 
        pl=re.sub(r'\$([^$]*)\$',r'\1',tit); return '<section class="slide bloque g-%s" data-titulo="%s" data-tipo="bloque">%s<div class="sc"><div class="dentro"><div class="cols"><div>%s</div><div class="figu"><figure class="fig interp"></figure></div></div></div></div></section>'%(tipo,pl,enc(tit,tipo,mn,txt),izq)
    def pasos(L): return ''.join('<li class="f paso">%s</li>'%rk(x) for x in L)
    for l in open(f):
        l=l.strip()
        if not l or l[0]=='#': continue
        cab,_,resto=l[1:].partition(' '); C=[x.strip() for x in resto.split(' | ')]
        if cab=='sesion':
            m=sum(int(x.rsplit(',',1)[1]) for x in C[3].split(' || '))
            pone(C[0],'<section class="slide oscura sesion" data-titulo="%s" data-tipo="oscura"><div class="sc"><div class="dentro"><div class="gancho-t">%s · %d minutos</div><h1>%s</h1><ul class="plan">%s</ul></div></div></section>'%(C[1],C[1],m,rk(C[2]),''.join('<li><b>%s min</b>%s</li>'%(x.rsplit(',',1)[1].strip(),rk(x.rsplit(',',1)[0])) for x in C[3].split(' || '))))
        elif cab in('clase','idea','libro'):
            s=busca(C[0]); q=s.select_one('.prueba'); h=s.select_one('.st'); mn='' if cab=='libro' else ' · %s min'%C[1]
            h.insert(0,P('<span class="chip %s">%s%s</span>'%(cab,MARCA[cab],mn)))
            if cab!='clase':
                I=(C[2] if cab=='idea' else C[1]).split(' || '); o=''
                for x in I:
                    m=re.match(r'\{(\d)\}',x); o+='<li class="f paso"%s>%s</li>'%(' data-etapa="%s"'%m[1] if m else '',rk(re.sub(r'^\{\d\}','',x)))
                q.insert_before(P('<div class="idea-c"><div class="ptit">%s<button class="ver-prueba" type="button">Ver la prueba completa</button></div><ol class="pasos-d sin-num">%s</ol></div>'%('La idea' if cab=='idea' else 'Por qué',o)))
                q['class']=q['class']+['plegada']
        elif cab=='borra': busca(C[0]).decompose()
        elif cab=='figura':
            r=busca(C[0]); g=r.select_one('.figu figure'); g.clear(); fig(r,C[1])
            if len(C)>2: g.append(P('<figcaption>%s</figcaption>'%rk(C[2])))
        elif cab=='enunciado':
            b=busca(C[0]).select_one('.caja .bbody'); I=C[1].split(' || '); b.clear(); b.append(P('<p>%s</p><ul class="limpia">%s</ul>'%(rk(I[0]),''.join('<li class="f">%s</li>'%rk(x) for x in I[1:]))))
        elif cab=='mueve':
            k,donde=C[0].split(); a=next(s for s in S.select('section.interactiva') if s.select_one('[data-applet="%s"],[data-applet3d="%s"],[data-w="%s"]'%(k,k,k))); r=busca(donde.split(':')[1]); a.extract(); r.insert_before(a)
            a['data-titulo']=C[1]; tg=a.h2.select_one('.tagi'); a.h2.string=C[1]
            if tg: a.h2.insert(0,tg)
            L=a.select_one('.lateral') or a.select_one('.cols > div:last-child'); L.clear(); L.append(P('<p>%s</p>'%rk(C[2])))
        elif cab=='pregunta':
            n=pone(C[0],base(C[1],'pregunta',C[3],'Para pensar','<ul class="ideas">%s</ul>'%''.join('<li%s>%s</li>'%(' class="f"' if j else '',rk(x)) for j,x in enumerate(C[4].split(' || '))))); fig(n,C[2])
        elif cab in('ejemplo','reto'):
            tx='Ejemplo resuelto' if cab=='ejemplo' else 'Les toca'
            n=pone(C[0],base(C[1],cab,C[3],tx,'<div class="caja enun-%s"><div class="bbody"><p>%s</p></div></div><div class="prueba solucion"><div class="ptit">%s</div><div class="pvista"><ol class="pasos-d">%s</ol></div></div>'%(cab,rk(C[4]),'Solución' if cab=='ejemplo' else 'Respuesta',pasos(C[5].split(' || '))))); fig(n,C[2])
        elif cab=='vf':
            it=resto.split(' | ',3)[3].split(' || '); pares=[]
            for x in it: a,b=x.split(' | '); pares.append((a,b))
            pone(C[0],'<section class="slide bloque g-reto" data-titulo="%s" data-tipo="bloque">%s<div class="sc"><div class="dentro"><ol class="vf">%s</ol></div></div></section>'%(C[1],enc(C[1],'reto',C[2],'Salida'),''.join('<li><div>%s</div><div class="f resp %s">%s</div></li>'%(rk(a),'v' if b.startswith('Verd') else 'n',rk(re.sub(r'^(\w+)\.',r'<b>\1.</b>',b))) for a,b in pares)))
        else: raise SystemExit('orden desconocida: '+cab)
    for s in S.select('section.slide'):
        if s.select_one('.prueba:not(.solucion)') and not s.select_one('.chip'): print('SIN MARCAR',sem,s['data-titulo'])
    # láminas que el guion vuelve innecesarias
    for s in S.select('section.slide'):
        t=s.get_text()
        if sem==4 and (('Existencia (ya probada) y unicidad' in t) or ('relación de equivalencia' in t and 's-texto' in s['class']) or s.get('data-titulo')=='Observación'): s.decompose()
