# -*- coding: utf-8 -*-
"""De texto plano con símbolos unicode a LaTeX (etiquetas de figuras y pies de figura)."""
import re,html
SUP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','ⁿ':'n','ᶜ':'c','⁻':'-'}
SUB={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','ₙ':'n','ₐ':'a','₋':'-','ᵢ':'i','ᵤ':'u','ₕ':'h','ₓ':'x'}
SIM={'¬':r'\neg ','∧':r'\wedge ','∨':r'\vee ','⇒':r'\Rightarrow ','⇔':r'\Leftrightarrow ','≡':r'\equiv ','≅':r'\cong ','∀':r'\forall ','∃':r'\exists ',
'∪':r'\cup ','∩':r'\cap ','∖':r'\setminus ','⊆':r'\subseteq ','⊂':r'\subset ','∈':r'\in ','≤':r'\le ','≥':r'\ge ','≠':r'\ne ','≈':r'\approx ','∥':r'\parallel ','⊥':r'\perp ',
'∠':r'\angle ','△':r'\triangle ','ℓ':r'\ell ','α':r'\alpha ','β':r'\beta ','γ':r'\gamma ','δ':r'\delta ','θ':r'\theta ','π':r'\pi ','ρ':r'\rho ','τ':r'\tau ','λ':r'\lambda ','φ':r'\varphi ','μ':r'\mu ','σ':r'\sigma ','∏':r'\textstyle\prod ',
'−':'-','·':r'\cdot ','×':r'\times ','→':r'\to ','←':r'\leftarrow ','↔':r'\leftrightarrow ','∝':r'\propto ','∓':r'\mp ','±':r'\pm ','…':r'\cdots ','°':r'^{\circ}','′':"'",'½':r'\tfrac12 ','⅓':r'\tfrac13 ','⅔':r'\tfrac23 ','⅙':r'\tfrac16 ','Π':r'\Pi ','Γ':r'\Gamma ','Δ':r'\Delta ','‖':r'\Vert ','∣':r'\mid ','∞':r'\infty ','¦':'|','ω':r'\omega ','ε':r'\varepsilon ','η':r'\eta ','ψ':r'\psi ','ν':r'\nu '}
CORTAS=set('de un una la las el los es no su sus ni al en por con son del cada todo dos una ya si a y e o que se to of the is it at by an or on in as and not all one two be both if for lo do up he so its u non'.split())
FUN={'cos':r'\cos ','sen':r'\operatorname{sen}','det':r'\det ','int':r'\text{int}','ext':r'\text{ext}','inscr':'inscr','rad':r'\text{ rad}'}
MANUAL={
 'n = 2k+1':'n=2k+1','a/b = c/d = 2/3':r'\frac ab=\frac cd=\frac23','a/b = c/d ⇔ ad = bc':r'\frac ab=\frac cd\iff ad=bc','AD/DB = AE/EC':r'\frac{AD}{DB}=\frac{AE}{EC}',
 'BD/DC = AB/AC':r'\frac{BD}{DC}=\frac{AB}{AC}','m = Δy/Δx = ½':r'm=\frac{\Delta y}{\Delta x}=\frac12','¿√2 = p/q?':r'\text{¿}\sqrt2=\frac pq\text{?}','V = ⅓ · 36':r'V=\tfrac13\cdot36',
 'p = proy_u v':r'\vec p=\mathrm{proy}_{\vec u}\,\vec v','p = proj_u v':r'\vec p=\mathrm{proj}_{\vec u}\,\vec v','F = 50 N':r'F=50\text{ N}','40 N':r'40\text{ N}','3 m':r'3\text{ m}','r = 1 m':r'r=1\text{ m}','0,25 m':r'0{,}25\text{ m}','0.25 m':r'0.25\text{ m}',
 '«7 es primo»':r'\text{«7 es primo»}','«7 is prime»':r'\text{«7 is prime»}','∀x ∃y: cada x su y':r'\forall x\,\exists y\text{: cada }x\text{ su }y','∃y ∀x: una y para todos':r'\exists y\,\forall x\text{: una }y\text{ para todos}',
 '∀x ∃y: each x its own y':r'\forall x\,\exists y\text{: each }x\text{ its own }y','∃y ∀x: one y for all':r'\exists y\,\forall x\text{: one }y\text{ for all}','A∪B: todo lo coloreado':r'A\cup B\text{: todo lo coloreado}',
 'alturas, medianas y perímetros: k · áreas: k²':r'\text{longitudes: }k\qquad\text{áreas: }k^2','altitudes, medians and perimeters: k · areas: k²':r'\text{lengths: }k\qquad\text{areas: }k^2','¿A, B, C, D coplanares?':r'\text{¿}A,B,C,D\text{ coplanares?}',
 'Agudo, recto u obtuso':r'\text{Agudo, recto u obtuso}','Contrapositive: x ≤ 5 and y ≤ 5 ⇒ x + y ≤ 10':r'\text{Contrapositive: }x\le5\text{ and }y\le5\Rightarrow x+y\le10','length / diameter = π ≈ 3.1416 in all of them':r'\dfrac{\text{length}}{\text{diameter}}=\pi\approx3.1416\text{ in all of them}',
 'radius 3 → x²+y²+z² = 9':r'x^2+y^2+z^2=9','Un vector: la clase de todos sus representantes':r'\text{Un vector: la clase de todos sus representantes}','hc':'h_c','hb':'h_b','ha':'h_a','2 | b':r'2\mid b','P + tU⊥':r'P+tU^{\perp}','P + tU':'P+tU','x = −b/a':r'x=-\frac ba','radio 3 → x²+y²+z² = 9':r'x^2+y^2+z^2=9','(B + b)·h / 2':r'\tfrac12(B+b)\,h','d₁·d₂ / 2':r'\tfrac12\,d_1d_2',
 'a | b, b | c ⇒ a | c':r'a\mid b,\ b\mid c\ \Rightarrow\ a\mid c','Área = p·a/2':r'\text{Área}=\frac{p\cdot a}{2}','Área lateral = p·ap/2':r'\text{Área lateral}=\frac{p\cdot a_p}{2}',
 'a·ha = b·hb = c·hc = 2·Área':r'a\,h_a=b\,h_b=c\,h_c=2\cdot\text{Área}','d = |ax₀ + by₀ + c| / √(a² + b²)':r'd=\frac{|ax_0+by_0+c|}{\sqrt{a^2+b^2}}','d = |ax₁ + by₁ + cz₁ + d| / |N|':r'd=\frac{|ax_1+by_1+cz_1+d|}{\|N\|}',
 'd = ‖P₀P × u‖ / ‖u‖':r'd=\frac{\|\overrightarrow{P_0P}\times\vec u\|}{\|\vec u\|}','cos θ = U·V / (|U||V|)':r'\cos\theta=\frac{U\cdot V}{|U|\,|V|}','V = 4/3 π r³':r'V=\tfrac43\pi r^3','cos θ = −5/15':r'\cos\theta=-\tfrac{5}{15}',
 'int = (n−2)180°/n, ext = 360°/n':r'\text{int}=\frac{(n-2)\,180^\circ}{n},\quad\text{ext}=\frac{360^\circ}{n}','Diagonales: n(n−3)/2':r'\text{Diagonales: }\frac{n(n-3)}{2}','n = 6: 6·3/2 = 9 diagonales':r'n=6:\ \tfrac{6\cdot3}{2}=9\text{ diagonales}',
 'Área = ab/2':r'\text{Área}=\frac{ab}{2}','Área = ½ ‖AB × AC‖ = 7/2':r'\text{Área}=\tfrac12\|\overrightarrow{AB}\times\overrightarrow{AC}\|=\tfrac72','Área = ½ |det|':r'\text{Área}=\tfrac12\,|\det|','AD/DB = AE/EC ⇒ DE ∥ BC':r'\frac{AD}{DB}=\frac{AE}{EC}\ \Rightarrow\ DE\parallel BC',
 'w = (17/5)u + (1/5)v':r'\vec w=\tfrac{17}5\vec u+\tfrac15\vec v','Distancia 5/7':r'\text{Distancia }\tfrac57','Sección a distancia k: razón k/h, área (k/h)²·B':r'\text{Sección a distancia }k\text{: razón }\tfrac kh\text{, área }\left(\tfrac kh\right)^2\!B',
 'A = (1,2), B = (7,5): M = (4; 3,5)':r'A=(1,2),\ B=(7,5):\quad M=(4;\,3{,}5)','Volumen = ⅙ |[OA, OB, OC]|':r'\text{Volumen}=\tfrac16\,\bigl|[\overrightarrow{OA},\overrightarrow{OB},\overrightarrow{OC}]\bigr|',
 'Mediatriz: M + s(B − A)⊥':r'\text{Mediatriz: }M+s(B-A)^{\perp}','volumen = |u·(v × w)|':r'\text{volumen}=|\vec u\cdot(\vec v\times\vec w)|','n = (2,−1,1)':r'\vec n=(2,-1,1)','P₀P = t·u':r'\overrightarrow{P_0P}=t\,\vec u','v = p + q':r'\vec v=\vec p+\vec q',
 'Colineales: v = λu':r'\text{Colineales: }\vec v=\lambda\vec u','‖u‖ = AB':r'\|\vec u\|=AB','B = base':'B',
 'Herón: √(s(s−a)(s−b)(s−c))':r'\text{Herón: }\sqrt{s(s-a)(s-b)(s-c)}','d = √(Δx² + Δy² + Δz²)':r'd=\sqrt{\Delta x^2+\Delta y^2+\Delta z^2}',
 'AB = √(6² + 8²)':r'AB=\sqrt{6^2+8^2}','longitud / diámetro = π ≈ 3,1416 en todas':r'\dfrac{\text{longitud}}{\text{diámetro}}=\pi\approx3{,}1416\text{ en todas}',
 'Trabajo = F · d':r'\text{Trabajo}=\vec F\cdot\vec d','|τ| = r F sen θ':r'\|\vec\tau\|=r\,F\operatorname{sen}\theta','W = F·d = 50·10·cos 30°':r'W=\vec F\cdot\vec d=50\cdot10\cdot\cos30^\circ',
}
for k,v in list(MANUAL.items()):
    k2,v2=k,v
    for a,b in (('Área lateral','Lateral area'),('Área','Area'),('Diagonales','Diagonals'),('diagonales','diagonals'),('Mediatriz','Perpendicular bisector'),('Volumen','Volume'),('volumen','volume'),('Colineales','Collinear'),('Distancia','Distance'),('Herón','Heron'),('Trabajo','Work'),('sen θ','sin θ'),('operatorname{sen}','operatorname{sin}'),('3,5','3.5'),('3{,}5','3.5')):
        k2=k2.replace(a,b); v2=v2.replace(a,b)
    MANUAL.setdefault(k2,v2)
MANUAL.update({'1 (tangente)':r'1\text{ (tangente)}','1 (tangent)':r'1\text{ (tangent)}','N = 2·3·5·7·11·13 + 1':r'N=2\cdot3\cdot5\cdot7\cdot11\cdot13+1','Π':r'\alpha','Pi':r'\alpha'})
MANUAL.update({'m(arco AB) = m∠AOB':r'\med(\arco{AB})=\med(\ang AOB)','m(arc AB) = m∠AOB':r'\med(\arco{AB})=\med(\ang AOB)','m∠ABC = ½ m(arco AC)':r'\med(\ang ABC)=\tfrac12\,\med(\arco{AC})','m∠ABC = ½ m(arc AC)':r'\med(\ang ABC)=\tfrac12\,\med(\arco{AC})'})
MANUAL.update({'2,5 m':r'2{,}5\text{ m}','0,7 m':r'0{,}7\text{ m}','40 cm':r'40\text{ cm}','20 cm':r'20\text{ cm}','d ':r'\vec d','?':r'\text{\textbf{?}}'})
MANUAL['AA criterion']=r'\text{AA criterion}'; MANUAL['SAS~ criterion']=r'\text{SAS}\sim\text{ criterion}'; MANUAL['a single line']=r'\text{a single line}'; MANUAL['a single plane']=r'\text{a single plane}'
MANUAL['n² + n + 41 (verde: primo)']=r'n^2+n+41\ \text{ (verde: primo)}'; MANUAL['n² + n + 41 (green: prime)']=r'n^2+n+41\ \text{ (green: prime)}'
MANUAL['The three similarity criteria: AA, SAS~ and SSS~.']=r'\text{The three similarity criteria: AA, SAS}\sim\text{ and SSS}\sim'
from notacion import arregla,latex
def tex(s,vec=False):
    t=_tex(s,vec); return latex(arregla(t)) if 'ang' in t else t
def _tex(s,vec=False):
    """LaTeX de una etiqueta completa, en modo matemático, con \\text{} para las palabras."""
    s=html.unescape(s.strip())
    if s in MANUAL: return MANUAL[s]
    toks=re.findall(r"[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+(?:-[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+)+|[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+|\s+|\d+[.,]\d+|.",s)
    def pal(t): return re.fullmatch(r"[A-Za-zÁÉÍÓÚÑÜáéíóúñü-]+",t) and t!='-' or None is not None
    esp=[]
    for i,t in enumerate(toks):
        e=pal(t) and t not in FUN and ((len(t)>=3 and not t.isupper()) or '-' in t or (len(t)==2 and t[0].isupper() and t[1].islower()) or t in CORTAS)
        esp.append(bool(e))
    # palabras de una letra (a, y, e, o) solo son texto si tienen una palabra larga al lado o unen fórmulas
    for i,t in enumerate(toks):
        if esp[i] and len(t)==1:
            v=[j for j in (i-2,i+2) if 0<=j<len(toks) and pal(toks[j]) and len(toks[j])>=2 and esp[j]]
            esp[i]=bool(v) and i>0 or (t=='y' and 1<i<len(toks)-2 and toks[i-1]==' ' and toks[i+1]==' ' and toks[i-2] not in '=+−-·' and toks[i+2] not in '=+−-·≤≥')
    for i,t in enumerate(toks):
        if t in('by','su','as','at') and not any(0<=j<len(toks) and esp[j] and j!=i for j in(i-2,i+2)): esp[i]=False
    if len(toks)>2 and toks[0]=='A' and toks[1]==' ' and esp[2]: esp[0]=True
    out='';i=0
    while i<len(toks):
        t=toks[i]
        if esp[i]:
            j=i;k=i
            while j+1<len(toks) and (esp[j+1] or toks[j+1].isspace() or toks[j+1] in ',:;.()«»¿?'):
                j+=1
                if esp[j] or toks[j] in '»?:,;.)': k=j
            izq=' ' if i and toks[i-1].isspace() and out else ''
            der=' ' if k+1<len(toks) and toks[k+1].isspace() else ''
            pre=''
            while out and out[-1] in '«¿(' : pre=out[-1]+pre; out=out[:-1]
            out+=r'\text{'+izq+pre+''.join(toks[i:k+1])+der+'}'; i=k+1; continue
        if t in FUN: out+=FUN[t]
        elif pal(t):
            if vec and len(t)==1 and t in 'uvwijknpq' and not (i+1<len(toks) and toks[i+1] in SUB): out+=r'\vec{'+({'i':r'\imath','j':r'\jmath'}.get(t,t))+'}'
            elif vec and t in('su','tv'): out+=t[0]+r'\vec '+t[1]
            else: out+=t
        elif re.fullmatch(r'\d+,\d+',t): 
            pre=''.join(toks[max(0,i-3):i]); out+=t if '(' in pre else t.replace(',','{,}')
        elif t in SUP or t in SUB:
            D,c=(SUP,'^') if t in SUP else (SUB,'_'); g=''
            while i<len(toks) and toks[i] in D: g+=D[toks[i]]; i+=1
            out+=c+'{'+g+'}'; continue
        elif t=='√':
            if i+1<len(toks) and toks[i+1]=='(':
                n=0;j=i+1
                while j<len(toks):
                    n+=(toks[j]=='(')-(toks[j]==')')
                    if n==0: break
                    j+=1
                out+=r'\sqrt{'+tex(''.join(toks[i+2:j]),vec)+'}'; i=j+1; continue
            out+=r'\sqrt '
        elif t in SIM: out+=SIM[t]
        elif t.isspace(): 
            if len(t)>1: out+=r'\quad '
        elif t in '«»¿%': out+=t if t!='%' else r'\%'
        elif t==',' : out+=',\\ ' if i+1<len(toks) and toks[i+1].isspace() and '(' not in ''.join(toks[:i]) else ','
        elif t==':' : out+=(':' if i and toks[i-1]==' ' else '{:}\\ ')
        elif t=='~': out+=r'\sim '
        else: out+=t
        i+=1
    out=re.sub(r'([«»¿?]+)',lambda m:r'\text{'+m[1]+'}' if not False else m[1],out) if not re.search(r'\\text\{[^}]*[«»¿?]',out) else out
    out=out.replace(r',\ \text{ ',r',\ \text{').replace(r'{:}\ \text{ ',r'{:}\ \text{')
    out=re.sub(r'([=+<>])\\text\{ ',r'\1\\text{',out); out=re.sub(r' \}([=+<>])',r'}\1',out)
    out=re.sub(r'(\\forall|\\exists) ([a-z])(?=.)',r'\1 \2\\,',out)
    return re.sub(r'(\\[A-Za-z]+) (?=[^A-Za-z])',r'\1',out).strip()

def esvec(sem,aria):
    return sem>=15 or (sem==14 and any(w in (aria or '').lower() for w in ('vector','equipol','suma','dirigid','norma','triangular','sum','directed','norm')))
def trozos(t):
    """Separa el LaTeX en [('t',texto) | ('m',fórmula)] para que el pie de figura pueda partir renglones."""
    r=[];i=0;m=''
    n=0
    while i<len(t):
        if n==0 and t.startswith(r'\text{',i):
            j=i+6;k=1
            while k: k+=(t[j]=='{')-(t[j]=='}'); j+=1
            if m.strip(): r.append(('m',m))
            m=''; r.append(('t',t[i+6:j-1])); i=j; continue
        n+=(t[i]=='{')-(t[i]=='}'); m+=t[i]; i+=1
    if m.strip(): r.append(('m',m))
    return r
