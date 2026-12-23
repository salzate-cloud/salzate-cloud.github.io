"""Compone cada etiqueta con pdflatex y devuelve su contorno (path) en unidades de em."""
import subprocess,re,os,json,hashlib
from bs4 import BeautifulSoup
PRE=r'''\documentclass[10pt]{article}\usepackage[T1]{fontenc}\usepackage[utf8]{inputenc}\usepackage{lmodern,amsmath,amssymb}
\usepackage[paperwidth=520pt,paperheight=80pt,margin=0pt]{geometry}\pagestyle{empty}\parindent0pt\topskip0pt
\newbox\B\newcommand\E[2]{\setbox\B\hbox{$#2$}\typeout{ETQ #1 \the\wd\B\space\the\ht\B\space\the\dp\B}\vbox to 80pt{\vskip40pt\hbox to 520pt{\hskip20pt\smash{\copy\B}\hss}\vss}\newpage}
\begin{document}
'''
def compone(texs,dirw='/tmp/etq',cache='/home/claude/herr/etq.json'):
    os.makedirs(dirw,exist_ok=True)
    C=json.load(open(cache)) if os.path.exists(cache) else {}
    falta=[t for t in dict.fromkeys(texs) if t not in C]
    if falta:
        open(dirw+'/e.tex','w').write(PRE+'\n'.join(r'\E{%d}{%s}'%(i,t) for i,t in enumerate(falta))+'\n\\end{document}')
        r=subprocess.run(['pdflatex','-interaction=nonstopmode','e.tex'],cwd=dirw,capture_output=True)
        log=r.stdout.decode('latin1')
        for m in re.findall(r'\n! .*?\nl\.\d+.*',log,re.S)[:9]: print('LATEX',m[:200])
        dims={int(a):[float(x) for x in (b,c,d)] for a,b,c,d in re.findall(r'ETQ (\d+) ([\d.]+)pt ([\d.]+)pt ([\d.]+)pt',log)}
        assert len(dims)==len(falta),(len(dims),len(falta))
        for i,t in enumerate(falta):
            subprocess.run(['pdftocairo','-svg','-f',str(i+1),'-l',str(i+1),'e.pdf','p.svg'],cwd=dirw,check=True)
            C[t]={'d':contorno(dirw+'/p.svg'),'w':dims[i][0]/10,'h':dims[i][1]/10,'p':dims[i][2]/10}
        json.dump(C,open(cache,'w'))
    return C
K=72/72.27  # pt TeX -> bp
def mueve(d,a,b,c,e,tx,ty,ox,oy):
    out=[]
    for cmd,args in re.findall(r'([MLCZHV])([^MLCZHV]*)',d):
        n=[float(x) for x in re.findall(r'-?[\d.]+(?:e-?\d+)?',args)]
        if cmd=='H' or cmd=='V': raise ValueError('HV')
        p=[]
        for j in range(0,len(n),2):
            x=a*n[j]+c*n[j+1]+tx; y=b*n[j]+e*n[j+1]+ty
            p.append('%g %g'%(round((x-ox)/K/10,4),round((y-oy)/K/10,4)))
        out.append(cmd+' '.join(p))
    return ''.join(out)
def contorno(f):
    s=BeautifulSoup(open(f),'xml'); defs={g['id']:''.join(p.get('d','') for p in g.find_all('path')) for g in s.find_all('g') if g.get('id')}
    ox,oy=20*K,40*K; r=[]
    for u in s.find_all('use'):
        r.append(mueve(defs[(u.get('xlink:href') or u.get('href'))[1:]],1,0,0,1,float(u.get('x',0)),float(u.get('y',0)),ox,oy))
    for p in s.find_all('path'):
        if p.find_parent('defs') or p.find_parent('clipPath'): continue
        m=re.search(r'matrix\(([^)]*)\)',p.get('transform','')); M=[float(x) for x in m[1].split(',')] if m else [1,0,0,1,0,0]
        if p.get('stroke') and p.get('stroke')!='none':   # filetes (fracciones, raíces): segmento -> rectángulo
            n=[float(x) for x in re.findall(r'-?[\d.]+',p['d'])]; w=float(p.get('stroke-width',1))/2
            x0,y0,x1,y1=n[:4]; 
            d='M %f %f L %f %f L %f %f L %f %f Z'%((x0,y0-w,x1,y0-w,x1,y0+w,x0,y0+w) if abs(y0-y1)<1e-6 else (x0-w,y0,x0+w,y0,x0+w,y1,x0-w,y1))
        else: d=p['d']
        r.append(mueve(d,*M,ox,oy))
    for q in s.find_all('rect'):
        if q.find_parent('defs') or float(q.get('width','0').rstrip('%'))>400: continue
        x,y,w,h=[float(q[k]) for k in('x','y','width','height')]; r.append(mueve('M %f %f L %f %f L %f %f L %f %f Z'%(x,y,x+w,y,x+w,y+h,x,y+h),1,0,0,1,0,0,ox,oy))
    return ''.join(r)
