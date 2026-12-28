"""Transforma las presentaciones de clase: pruebas por pasos, ideas cortas, pies y etiquetas en LaTeX.
   uso: construye.py ORIGEN(geometria-basica) DESTINO(geometria-basica)"""
import sys,re,glob,json,subprocess,os,copy,unicodedata
from bs4 import BeautifulSoup,NavigableString,Tag
from mapa import tex,esvec,trozos
import etiquetas,etapas
ORI,DES=sys.argv[1:3]
P=lambda s:BeautifulSoup(s,'html.parser')
KTX=[];KAT={}
def pide(t):
    if t not in KTX: KTX.append(t)
    return '@@K%d@@'%KTX.index(t)
from notacion import arregla
PARTE=(r'\no\bigl(\forall x',r'\text{(a)}',r'(A\cup B)^c=A^c',r'\seg{AB}\cong\seg{DE},\quad',r'P(t)=A+t(B-A),\quad t',r'(u_1-v_1)^2+(u_2-v_2)^2=u_1',r'y-y_0=m(x-x_0)\qquad',r'P(t)=P_0+tU,\qquad',r'x=1+2t,\quad y=2-3t',r'L=\{P: ',r'\vv u\times\vv v=(u_2v_3-u_3v_2)',r'\vv u\times\vv v=\begin{vmatrix}\ii&\jj&\kk\\1&2')
def rk(s): return re.sub(r'\$([^$]+)\$',lambda m:pide(arregla(m[1])),s)
def pie(t,sem):
    t=t.strip(); v=tex(t,sem>=15)
    if v=='\\text{'+t+'}': return None
    o=''
    for k,x in trozos(v):
        if k=='t': o+=x.replace('<','&lt;')
        else:
            a,b=x.startswith('\\ '),x.endswith('\\ ')
            x=re.sub(r'^(\\ )+|(\\ )+$','',x).strip()
            o+=(' ' if a or (o and re.match(r'[=<>]',x)) else '')+pide(re.sub(r'\\tfrac(?=\W|\w)',r'\\tfrac',x))+(' ' if b else '')
    return re.sub(r'\s+([,;.])',r'\1',o).replace('  ',' ')
# ---------- partir en pasos ----------
FIN=re.compile(r'(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡(«“$]|$)')
def lt(n): 
    if isinstance(n,NavigableString): return len(str(n).strip())
    if 'katex' in ' '.join(n.get('class',[])): 
        a=n.select_one('annotation'); return min(12,len(a.text)) if a else 5
    return sum(lt(c) for c in n.children)
def parte(p,minimo=20):
    """Divide los hijos de un párrafo en oraciones completas (listas de nodos)."""
    g=[[]]; prof=0
    H=list(p.children)
    for ix,h in enumerate(H):
        if isinstance(h,NavigableString):
            s=str(h); i=0
            a=H[ix-1] if ix else None
            if isinstance(a,Tag) and 'katex-display' in a.get('class',[]) and a.select_one('annotation') and a.select_one('annotation').text.strip().endswith('.') and re.match(r'\s*[A-ZÁÉÍÓÚÑ]',s): g.append([]); prof=0
            for m in FIN.finditer(s):
                trozo=s[i:m.end()]; prof+=trozo.count('(')-trozo.count(')')
                g[-1].append(NavigableString(trozo)); i=m.end()
                if prof<=0: g.append([]); prof=0
            r=s[i:]; prof+=r.count('(')-r.count(')')
            if r: g[-1].append(NavigableString(r))
        else:
            h=h.extract() if h.parent else h; g[-1].append(h)
            if h.name in('em','b','strong') and re.search(r'[.:]\s*$',h.get_text()) and False: pass
    g=[x for x in g if any(str(n).strip() for n in x)]
    out=[]
    for x in g:
        if out and sum(lt(n) for n in out[-1])<minimo: out[-1]+=x
        else: out.append(x)
    if len(out)>1 and sum(lt(n) for n in out[-1])<14: u=out.pop(); out[-1]+=u
    return out
def paso(S,nodos,clase='f paso'):
    li=S.new_tag('li',attrs={'class':clase})
    for n in nodos: li.append(n)
    return li
def pasos_de(S,cont):
    L=[]
    for n in list(cont.children):
        if isinstance(n,NavigableString):
            if n.strip(): L.append(paso(S,[n.extract()]))
            continue
        c=n.get('class',[])
        if 'ptit' in c or n.name=='summary': continue
        if 'qed' in c: continue
        if 'pbody' in c: L+=pasos_de(S,n); continue
        if n.name=='p': L+=[paso(S,x) for x in parte(n)]
        elif n.name in('ul','ol'):
            num=n.name=='ol'
            for k,li in enumerate(n.find_all('li',recursive=False)):
                ini=len(L)
                ps=li.find_all('p',recursive=False)
                if ps:
                    for q in ps: L+=[paso(S,x) for x in parte(q)]
                    for q in li.find_all(['ul','ol','div'],recursive=False): L+=pasos_de(S,P('<div>'+str(q)+'</div>').div)
                else: L+=[paso(S,x) for x in parte(li)]
                if num and ini<len(L): 
                    b=S.new_tag('b',attrs={'class':'nro'}); b.string='(%d) '%(k+1); L[ini].insert(0,b)
        elif 'pasos' in c:
            for tr in n.select('tr'):
                td=tr.find_all('td'); li=S.new_tag('li',attrs={'class':'f paso'})
                b=S.new_tag('b',attrs={'class':'nro'}); b.string='(%s) '%td[0].get_text().strip(' .'); li.append(b)
                for y in list(td[1].children): li.append(y.extract())
                z=S.new_tag('span',attrs={'class':'razon'})
                for y in list(td[2].children): z.append(y.extract())
                li.append(z); L.append(li)
        else:
            q=n.extract(); q['class']=[x for x in q.get('class',[]) if x!='f']; L.append(paso(S,[q],'f paso bloq'))
    return L
def arma(S,pr,L,qed,cont):
    tit=pr.select_one('.ptit'); t=tit.get_text().replace(' (continuación)','').replace(' (continued)','') if tit else 'Demostración'
    d=S.new_tag('div',attrs={'class':'prueba'+(' solucion' if 'solucion' in pr.get('class',[]) else '')})
    h=S.new_tag('div',attrs={'class':'ptit'}); h.string=t; d.append(h)
    v=S.new_tag('div',attrs={'class':'pvista'}); ol=S.new_tag('ol',attrs={'class':'pasos-d'}); v.append(ol); d.append(v)
    L=[x for x in L if lt(x)>0 or x.select('img,svg')]
    for x in L: ol.append(x)
    if qed and L:
        q=S.new_tag('span',attrs={'class':'qed'}); q.string='∎'; L[-1].append(q)
    return d
IDEAS={}
for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ideas.txt')):
    k,r=l.rstrip('\n').split(' | ',1); IDEAS[tuple(map(int,k.split()))]=r.split(' || ')
usadas=set()
from figuras_nuevas import NUEVAS,EXTRA,QUITA,EN
SVGS=[]   # etiquetas pendientes
def figura(S,v,sem):
    ve=VEC[0]
    for t in v.select('text'):
        s=t.get_text().strip()
        if not s: t.decompose(); continue
        x=tex(s,ve)
        if not v.find_parent(class_='act'): x={r'\text{¿}\sqrt2=\frac pq\text{?}':r'\text{¿}\sqrt2=\frac ab\text{?}','p^{2}=2q^{2}':'a^{2}=2b^{2}'}.get(x,x)
        SVGS.append(x)
        g=S.new_tag('g',attrs={'class':'etq','data-tex':x,'data-x':t['x'],'data-y':t['y'],'data-fs':t.get('font-size','14'),'data-an':t.get('text-anchor','start'),'fill':t.get('fill','#222'),'data-pal':'1' if x.startswith('\\text{') else '0'})
        if t.get('transform'): g['data-tr']=t['transform']
        t.replace_with(g)
ARIA={}
ETAPA={}
CAMBIO=[]
NSVG=[0]
VEC=[False]
def pagina(f,sem,en):
    NSVG[0]=0
    S=P(open(f).read()); sl=S.select('section.slide')
    # 1. unir continuaciones de una misma prueba
    fa=lambda x:(x.select_one('.figu svg') or {}).get('aria-label') or (x.select_one('.figu img') or {}).get('src')
    base=None
    for n,s in enumerate(sl):
        s['data-n0']=str(n+1)
        h=s.select_one('.st h2'); small=h.select_one('small') if h else None
        if small and ('continuación' in small.text or 'continued' in small.text or 'cont' in small.text) and base is not None and s.select_one('.prueba') and base.select_one('.prueba') and fa(s)==fa(base):
            a=base.select_one('.prueba'); a_q=a.select_one(':scope > .qed'); 
            if a_q: a_q.decompose()
            for k in list(s.select_one('.prueba').children):
                if isinstance(k,Tag) and 'ptit' in k.get('class',[]): continue
                a.append(k.extract())
            s.decompose()
        else: base=s
    if not en: ARIA[f[-13:]]=[v.get('aria-label') for v in S.select('svg.actfig')]
    elif len(S.select('svg.actfig'))!=len(ARIA[f[-13:]]): print('desfase',f)
    for s in S.select('section.slide'):
        tipo=s.get('data-tipo'); n0=int(s['data-n0']); del s['data-n0']
        # 2. títulos con fórmula rota
        h=s.select_one('.st h2'); nom=s.select_one('.bnom')
        if h and nom and nom.select('.katex') and s.select_one('.bnum'):
            sm=h.select_one('small'); h.clear(); h.append(s.select_one('.bnum').get_text()+' ')
            for c in copy.copy(nom).children: h.append(copy.copy(c))
            for k in nom.select('.katex'): pass
            txt=copy.copy(nom)
            for k in txt.select('.katex'): k.replace_with({'\\sqrt2':'√2','90\\grado':'90°','\\pi':'π'}.get(k.select_one('annotation').text,k.select_one('annotation').text))
            s['data-titulo']=s.select_one('.bnum').get_text()+' '+txt.get_text()
        # 3. ideas cortas
        tx=s.select_one('.texto')
        if tipo=='s-texto' and tx:
            I=None if en else IDEAS.get((sem,n0))
            if I:
                usadas.add((sem,n0))
                tx.replace_with(P('<div class="texto"><ul class="ideas">'+''.join('<li%s>%s</li>'%(' class="f"' if k else '',rk(i)) for k,i in enumerate(I))+'</ul></div>'))
            else:
                pr=True
                for p in tx.find_all(['p','li']):
                    if p.name=='li' or p.find_parent('li') or p.find_parent('td'): 
                        if p.name=='li': p['class']=p.get('class',[])+['f']
                        continue
                    G=parte(p,60); p.clear()
                    for x in G:
                        q=S.new_tag('span',attrs={'class':'f fi'}) if not pr else S.new_tag('span'); pr=False
                        for y in x: q.append(y)
                        p.append(q); 
        for tb in s.select('.texto table,.prueba .center table,.bbody table'):
            for tr in tb.select('tbody tr'): tr['class']=tr.get('class',[])+['f']
        # 4. cajas: listas y ejemplos aparecen de a poco; soluciones y pruebas, por pasos
        for bb in s.select('.caja .bbody'):
            caja=bb.find_parent(class_='caja'); cl=caja.get('class',[])
            for dt in bb.select('details.prueba'):
                L=pasos_de(S,dt); d=arma(S,dt,L,True,0); dt.decompose(); caja.insert_after(d)
            hijos=[x for x in bb.find_all(True,recursive=False)]
            for x in list(hijos):
                if x.name=='div' and not x.get_text(strip=True) and not x.select('img,svg'): x.decompose()
            hijos=[x for x in bb.find_all(True,recursive=False)]
            ejem=any(k in cl for k in('ejemplo','historia','cuidado','observacion'))
            pr=True; demo=False
            for x in hijos:
                if x.name in('ul','ol'):
                    for li in x.find_all('li',recursive=False): li['class']=li.get('class',[])+['f']
                    pr=False
                elif x.name=='p' and ejem:
                    G=parte(x,45); x.clear()
                    for y in G:
                        q=S.new_tag('span',attrs={} if pr else {'class':'f fi'}); pr=False
                        for z in y: q.append(z)
                        x.append(q)
                elif x.name=='p' : pr=False
        for pr in s.select('.prueba'):
            if pr.select('.pvista'): continue
            q=bool(pr.select('.qed')); L=pasos_de(S,pr); pr.replace_with(arma(S,pr,L,q,0))
        for t in s.select('.pasos tr'): t['class']=[*{*t.get('class',[]),'f'}]
        nsv=len(s.select('svg.actfig'))
        # 4b. figura del libro que corresponde a cada paso
        kid=s.select_one('.caja[id]'); fg=s.select_one('.figu'); PS=s.select('.pasos-d>.paso'); m=etapas.PAR.get(kid['id']) if kid else None
        if m and fg and PS and not s.select('.solucion'):
            T=etapas.tramos(m); falta=False
            v=fg.select_one('svg.actfig')
            if T:
                let=lambda e:{x for x in etapas.formulas(e) if re.match(r"[A-Z]",x)}
                pide_=set().union(*[let(p) for p in PS])
                hay={x for t in (v.select('text') if v else []) for x in re.findall(r"[A-Z]['′]?",t.get_text())}
                falta=v is None or bool(pide_-{x.replace('′',"'") for x in hay}-set('RZQN'))
                if len(T)>1 or falta:
                    if en: 
                        E=ETAPA.get((sem,n0),[0]); A=[E[min(len(E)-1,round(i*(len(E)-1)/max(1,len(PS)-1)))] for i in range(len(PS))]
                    else:
                        A=etapas.alinea(PS,T)
                        if m=='e3-2-8': A=[min(1,a) for a in A]
                        ETAPA[(sem,n0)]=A
                    cp=fg.select_one('figcaption'); fg.clear(); fg['class']=['figu','etapas']; g=S.new_tag('figure',attrs={'class':'fig'}); w=S.new_tag('div',attrs={'class':'pila'}); g.append(w); fg.append(g)
                    us=sorted(set(A))
                    for j,u in enumerate(us): w.append(S.new_tag('img',attrs={'src':('../../' if en else '../')+T[u]['img'],'alt':'Figura, etapa %d'%(j+1) if not en else 'Figure, stage %d'%(j+1),'data-etapa':str(j),'class':'on' if j==0 else ''}))
                    for p,a in zip(PS,A): p['data-etapa']=str(us.index(a))
                    CAMBIO.append((sem,n0,m,len(T),len(us),A))
        # 5. pies de figura
        for c in s.select('figcaption'):
            if not c.select('.katex'):
                if sem==4 and s.select_one('.caja[id=e3-5-2]'): c.string=c.get_text().translate(str.maketrans('BC','CB'))
                r=pie(c.get_text(),sem)
                if r: c.clear(); c.append(P(r))
        # 6. etiquetas de figuras
        NSVG[0]+=nsv-len(s.select('svg.actfig'))
        for v in s.select('svg.actfig'):
            es=ARIA[f[-13:]][NSVG[0]] if v.get('aria-label') is not None else ''; NSVG[0]+=1
            nv=NUEVAS.get(es)
            if nv:
                h=nv()
                if en:
                    for a,b in EN.items(): h=h.replace('>'+a+'<','>'+b+'<')
                    h=h.replace('>recíproco ','>converse ')
                w=P(h).svg; w['aria-label']=v['aria-label']; v.replace_with(w); v=w
            if es in EXTRA:
                for x in P(EXTRA[es]).find_all('text'): v.append(x)
            for x in v.select('text'):
                if any(x.get_text().startswith(q) for q in QUITA.get(es,())): x.decompose()
            if sem==4 and s.select_one('.caja[id=e3-5-2],.caja[id=e3-5-3]'):  # el texto toma el ángulo exterior en C
                for x in v.select('text'):
                    x.string=x.get_text().translate(str.maketrans('BC','CB'))
            c0=s.select_one('.caja[id]'); G={'e5-3-3':('AB','BC'),'e11-2-9':('ABC','BCA')}.get(c0['id'] if c0 else '')
            if G:
                for x in v.select('text'): x.string=x.get_text().translate(str.maketrans(*G)) if 'MN' not in x.get_text() else x.get_text().replace('AB','BC')
                fc=s.figcaption
                if fc and c0['id']=='e11-2-9': fc.clear(); fc.append(P(rk(r'$MN=\tfrac12 BC$')))
            VEC[0]=sem>=15 or (sem==14 and n0>=36)
            figura(S,v,sem)
    for d in S.select('.slide .katex-display'):
        a=d.annotation; z=re.sub(r'\s+',' ',a.text) if a else ''
        if z.startswith('\\begin{aligned} x\\in(A\\cup B)^c'):
            d.replace_with(P('<div class="partes"><div>%s</div></div>'%rk(r'$\begin{aligned}x\in(A\cup B)^c&\sii\no(x\in A\cup B)\\&\sii\no(x\in A\ou x\in B)\\&\sii\no(x\in A)\y\no(x\in B)\ \text{(De Morgan)}\\&\sii x\in A^c\y x\in B^c\\&\sii x\in A^c\cap B^c\end{aligned}$'))); continue
        if not z.startswith(PARTE): continue
        if z.startswith(r'\vv u\times\vv v=(u_2'): L=[r'\vv u\times\vv v=\begin{vmatrix}\ii&\jj&\kk\\ u_1&u_2&u_3\\ v_1&v_2&v_3\end{vmatrix}',r'=(u_2v_3-u_3v_2,\ u_3v_1-u_1v_3,\ u_1v_2-u_2v_1).']
        elif z.startswith(r'\vv u\times\vv v=\begin'): L=[r'\vv u\times\vv v=\begin{vmatrix}\ii&\jj&\kk\\1&2&3\\4&5&6\end{vmatrix}',r'=(12-15)\,\ii-(6-12)\,\jj+(5-8)\,\kk',r'=(-3,6,-3).']
        elif '\\qquad' in z:
            L=[]; pre=''
            for x in [y.strip() for y in re.split(r'(?:\\qquad\s*)+',z) if y.strip()]:
                if re.fullmatch(r'\\text\{[^}]*\},?',x) and '(' not in x[:7]: pre=x+'\\ \\ '
                elif x.startswith(('\\text{(p','\\text{(s','t\\in')) and L: L[-1]+='\\quad '+x
                else: L.append(pre+x); pre=''
        else: L=[x if j==0 else q+x for q,(j,x) in zip(('','\\iff ' if '\\iff' in z else '='),enumerate(re.split(r'\\iff|=(?=\\begin\{vm)|(?<=\})\s*=(?=\(12)',z,maxsplit=1)))]
        d.replace_with(P('<div class="partes">%s</div>'%''.join('<div>%s</div>'%rk('$\\displaystyle '+x+'$') for x in L)))
    if not en:
        VEC[0]=sem>=15; import guion; guion.aplica(S,sem,rk,figura,None)
    # cada figura con sus propios ids: si se repiten, la flecha se busca en una diapositiva oculta y no se dibuja
    for n,v in enumerate(S.select('svg')):
        ids={x['id'] for x in v.find_all(id=True)}
        if not ids: continue
        for x in [v]+v.find_all(True):
            for a,z in list(x.attrs.items()):
                if a=='id' and z in ids: x[a]='%s-%d'%(z,n)
                elif isinstance(z,str) and '#' in z: x[a]=re.sub(r'#([\w-]+)',lambda m:'#%s-%d'%(m[1],n) if m[1] in ids else m[0],z)
    if not en: etapas.renumera(S)
    # botón: ver la prueba completa
    b=S.select_one('[data-accion=indice]')
    if b and not S.select('[data-accion=todo]'):
        b.insert_before(P('<button data-accion="todo" title="%s">⤓</button>'%('Show the whole slide (T)' if en else 'Mostrar toda la diapositiva (T)')))
    return S
pag={}
for d in('clase','en/clase'):
    for f in sorted(glob.glob(f'{ORI}/{d}/semana'+os.environ.get('SEM','*')+'.html')):
        sem=int(f[-7:-5]); pag[f'{d}/{os.path.basename(f)}']=pagina(f,sem,d[:2]=='en')
print('ideas sin usar',set(IDEAS)-usadas)
json.dump(KTX,open('/tmp/k.json','w')); subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'katexlote.js'),'/tmp/k.json','/tmp/k2.json'],check=True); KAT=json.load(open('/tmp/k2.json'))
C=etiquetas.compone(SVGS)
for n,S in pag.items():
    for g in S.select('g.etq'):
        c=C[g['data-tex']]; g['data-w'],g['data-h'],g['data-p']=('%.3f'%c[k] for k in('w','h','p')); g.append(S.new_tag('path',attrs={'d':c['d']}))
    h=str(S)
    if not n.startswith('en'): h=re.sub(r'\bThales\b','Tales',h)
    h=re.sub(r'@@K(\d+)@@',lambda m:KAT[KTX[int(m[1])]],h)
    assert '@@K' not in h,h[h.find('@@K'):][:200]
    os.makedirs(os.path.dirname(f'{DES}/{n}'),exist_ok=True); open(f'{DES}/{n}','w').write(h)
print('figuras del libro:',len([1 for c in CAMBIO])//2,'por etapas:',len([1 for c in CAMBIO if c[4]>1])//2)
json.dump(CAMBIO,open('/tmp/cambio.json','w'))
print(len(pag),'páginas',len(KAT),'fórmulas',len(C),'etiquetas')
