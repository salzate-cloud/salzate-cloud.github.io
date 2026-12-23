"""Figuras por etapas del libro, alineadas con los pasos de la prueba de la diapositiva; y numeración vigente."""
import json,re,os
from bs4 import BeautifulSoup
D=os.path.dirname(os.path.abspath(__file__)); O=os.environ.get('ORIGEN','/home/claude/orig')
PAR=json.load(open(D+'/pareja.json')); PAR.update({'e1-2-3':None,'e1-6-2':None,'e6-3-7':None,'e4-3-4':'e4-3-4','e5-2-8':'e5-2-9','e10-3-2':'e10-3-2','e6-4-4':'e6-4-4','e4-7-2':'e4-7-3','e3-5-3':'e3-5-4'})
print('sin pareja en el libro:',[k for k,v in PAR.items() if not v])
SEC={'6.5':'6.6','6.6':'6.7','12.6':'12.7'}
_c={}
def cap(c):
    if c not in _c: _c[c]=BeautifulSoup(open('%s/cap%02d.html'%(O,c)).read(),'html.parser')
    return _c[c]
def formulas(e):
    r=[]
    for a in e.select('annotation'):
        t=re.sub(r'\\textcolor\{[^}]*\}','',a.text); r+=re.findall(r'\\[a-z]+\{?[A-Z]+\'?|[A-Z]\'?(?:_\{?\w\}?)?|[a-z]|\d+',re.sub(r'[()\s]','',t))
    return r
def palabras(e):
    x=BeautifulSoup(str(e),'html.parser'); [k.decompose() for k in x.select('.katex')]
    return [w[:7] for w in re.findall(r'[a-záéíóúñ]{5,}',x.get_text().lower())]
def bolsa(e): return set(formulas(e))|set(palabras(e))
def tramos(idn):
    e=cap(int(idn.split('-')[0][1:])).find(id=idn)
    if not e: return []
    n=e.find_next_sibling()
    while n is not None and n.name not in('h2','h3') and not re.match(r'e\d',n.get('id') or ''):
        if 'prueba' in (n.get('class') or []): break
        n=n.find_next_sibling()
    else: return []
    if n is None or 'prueba' not in (n.get('class') or []): return []
    T=[{'img':None,'b':set()}]
    for k in (n.select_one('.pbody') or n).find_all(True,recursive=False):
        if 'idea' in (k.get('class') or []): continue
        im=k.select('img') if k.name!='img' else [k]
        for j,i in enumerate(im):
            s=i['src']
            if T[-1]['img'] is None: T[-1]['img']=s
            elif s!=T[-1]['img']: T.append({'img':s,'b':set()})
            if len(im)>1:
                q=i.find_parent(class_='config')
                if q: T[-1]['b']|=bolsa(q)
        if len(im)<2: T[-1]['b']|=bolsa(k)
    return [t for t in T if t['img']]
def alinea(pasos,T):
    """Asigna a cada paso una etapa no decreciente, maximizando los términos en común."""
    from collections import Counter
    df=Counter(w for t in T for w in t['b']); n,m=len(pasos),len(T)
    S=[[sum(1/df[w] for w in bolsa(p) if w in t['b'])/(1+.004*len(t['b'])) for t in T] for p in pasos]
    B=[[0]*m for _ in range(n)];F=[[0]*m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            if i==0: B[i][j]=S[i][j]-.35*j
            else:
                k=max(range(j+1),key=lambda q:B[i-1][q]-(.0 if j-q<2 else .4*(j-q-1))); B[i][j]=S[i][j]+B[i-1][k]-(.0 if j-k<2 else .4*(j-k-1)); F[i][j]=k
    j=max(range(m),key=lambda q:B[-1][q]+(.01*q)); r=[j]
    for i in range(n-1,0,-1): j=F[i][j]; r.append(j)
    return r[::-1]
def numero(i): return i[1:].replace('-','.')
def renumera(S):
    def nuevo(o): return PAR.get(o,o)
    for s in S.select('section.slide'):
        c=s.select_one('.caja .bnum')
        old=None
        if c:
            m=re.search(r'\d+\.\d+\.\d+',c.get_text()); old='e'+m[0].replace('.','-') if m else None
        if old and (old in PAR) and PAR[old]!=old:
            a=numero(old); b=PAR[old]; b=numero(b) if b else ''
            f=lambda t:re.sub(r'\s+',' ',t.replace(a,b)).replace(' ·',' ·') if b else re.sub(r'\s*'+re.escape(a),'',t)
            for e in [c]+s.select('.st h2'):
                for t in list(e.find_all(string=True)): 
                    if a in t: t.replace_with(f(str(t)))
            s['data-titulo']=f(s['data-titulo'])
            for e in s.select('.caja[id]'): 
                if PAR[old]: e['id']=PAR[old]
                else: del e['id']
            if c.get('href'): 
                if PAR[old]: c['href']='#'+PAR[old]
                else: del c['href']
        k=s.select_one('.st .kick')
        for e in ([k] if k else [])+s.select('.seccion .sn,.sn')+s.select('.agenda ol b'):
            t=e.get_text(); m=re.match(r'(§?)(\d+\.\d+)(.*)',t,re.S)
            if m and m[2] in SEC: 
                for x in list(e.find_all(string=True)):
                    if m[2] in x: x.replace_with(str(x).replace(m[2],SEC[m[2]],1)); break
    for a in S.select('a.knowl,a.xref'):
        r=a.get('data-ref') or ''; o=r.split('#')[-1]
        if o in PAR and PAR[o] and PAR[o]!=o:
            n=PAR[o]; a['data-ref']=r.replace(o,n); a['href']=(a.get('href') or '').replace(o,n); 
            for t in a.find_all(string=True): t.replace_with(str(t).replace(numero(o),numero(n)))
