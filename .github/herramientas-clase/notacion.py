"""Notación del libro: ángulo con \\measuredangle y medida m(...) con la m recta."""
import re,json,subprocess,sys,os
from bs4 import BeautifulSoup
NOM=r"(?:\{[^{}]*\}|(?:[A-Z]'?(?:_\{[^}]*\}|_\w)?'?)+|\d|\\(?:alpha|beta|gamma|delta)(?![a-zA-Z]))"
ANG=r"\\ang(?![a-zA-Z])\s*"+NOM; ARC=r"\\arco\{[^{}]*\}"
ESP={r'\ang A\cong\ang C=x':r'\med(\ang A)=\med(\ang C)=x',r'\ang B\cong\ang D=y':r'\med(\ang B)=\med(\ang D)=y'}
def arregla(t):
    if t.strip() in ESP: return ESP[t.strip()]
    if t.startswith(r'\med\ang A+\med\ang B+\med\ang C') and 'DBA' in t:
        return r'\begin{aligned}\med(\ang A)+\med(\ang B)+\med(\ang C)&=\med(\ang DBA)+\med(\ang ABC)+\med(\ang CBE)\\&=\med(\ang DBC)+\med(\ang CBE)=180\grado.\end{aligned}'
    t=re.sub(r'\\angle(?![a-zA-Z])',r'\\ang',t)
    t=re.sub(r'(?<![a-zA-Z\\_^{])m\s*(?=\\ang|\\arco)',r'\\med ',t)
    t=re.sub(r'\\med\s*('+ANG+'|'+ARC+')',r'\\med(\1)',t)
    if '\\cong' not in t and not re.fullmatch(r'\\ang A=35\\grado',t.strip()):
        R=r'(?:[=+<>-]|\\(?:leq?|geq?|neq?|cdot)(?![a-zA-Z]))'
        out='';i=0
        for m in re.finditer(ANG,t):
            a,b=t[:m.start()].rstrip(),t[m.end():].lstrip()
            suma=(re.match(R,b) or re.search(R+r'$',a)) and not a.endswith('\\med(')
            out+=t[i:m.start()]+('\\med('+m[0]+')' if suma else m[0]); i=m.end()
        t=out+t[i:]
    return t
def latex(t): return re.sub(r'\\ang(?![a-zA-Z])',r'\\measuredangle',re.sub(r'\\med(?![a-zA-Z])',r'\\mathrm{m}',t))
TOCA=re.compile(r'\\ang(?![a-zA-Z])|\\angle|\\med(?![a-zA-Z])')
if __name__=='__main__':
    F=sys.argv[1:]; pend={}
    def html(h,sus):
        if 'annotation' not in h or not TOCA.search(h): return h
        b=BeautifulSoup(h,'html.parser')
        for k in b.select('.katex'):
            a=k.select_one('annotation')
            if not a or not TOCA.search(a.text): continue
            d=k.parent is not None and 'katex-display' in (k.parent.get('class') or []); key=('D' if d else 'I')+arregla(a.text); pend[key]=1
            if sus: (k.parent if d else k).replace_with(BeautifulSoup(KAT[key],'html.parser'))
        return str(b)
    def script(m,sus):
        def c(q):
            if 'annotation' not in q[0]: return q[0]
            try: s=json.loads(q[0])
            except Exception: return q[0]
            n=html(s,sus); return json.dumps(n,ensure_ascii=False).replace('</','<\\/') if sus and n!=s else q[0]
        return m[1]+re.sub(r'"(?:[^"\\]|\\.)*"',c,m[2],flags=re.S)+m[3]
    def pagina(s,sus):
        P=re.split(r'(<script\b[^>]*>.*?</script>)',s,flags=re.S); G=[p for p in P[1::2]]
        cuerpo=html('\x00'.join(P[0::2]).replace('\x00','<x-corte></x-corte>'),sus).split('<x-corte></x-corte>')
        assert len(cuerpo)==len(P[0::2])
        G=[re.sub(r'(<script\b[^>]*>)(.*?)(</script>)',lambda m:script(m,sus),g,flags=re.S) for g in G]
        return ''.join(x for p in zip(cuerpo,G+['']) for x in p)
    for f in F: pagina(open(f).read(),False)
    json.dump(list(pend),open('/tmp/n1.json','w')); D=os.path.dirname(os.path.abspath(__file__))
    subprocess.run(['node',D+'/katexlote.js','/tmp/n1.json','/tmp/n2.json','modo'],check=True); KAT=json.load(open('/tmp/n2.json'))
    for f in F: s=open(f).read(); n=pagina(s,True); open(f,'w').write(n)
    print('notación:',len(pend),'fórmulas distintas'); open('/tmp/n.txt','w').write('\n'.join(sorted(pend)))
