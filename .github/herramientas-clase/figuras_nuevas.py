"""Figuras rehechas a mano (las etiquetas <text> se componen luego con LaTeX)."""
V,T,A,G='var(--verde,#006633)','var(--teal,#006e78)','var(--ambar,#c47800)','var(--gris,#5a5a5a)'
def svg(w,h,c): return '<svg class="actfig" role="img" viewbox="0 0 %d %d" xmlns="http://www.w3.org/2000/svg">%s</svg>'%(w,h,c)
def t(x,y,s,c=G,fs=14,an='middle'): return '<text x="%g" y="%g" fill="%s" font-size="%g" text-anchor="%s">%s</text>'%(x,y,c,fs,an,s)
def ln(x1,y1,x2,y2,c=G,w=1.2,ex=''): return '<line x1="%g" y1="%g" x2="%g" y2="%g" stroke="%s" stroke-width="%g" stroke-linecap="round" %s></line>'%(x1,y1,x2,y2,c,w,ex)
def pt(x,y,c,r=4): return '<circle cx="%g" cy="%g" r="%g" fill="%s"></circle>'%(x,y,r,c)
def multiplos():
    o='';x=lambda n:90+n*25
    for k,(m,c) in enumerate(((2,V),(6,T),(12,A))):
        y=36+k*52; o+=ln(x(0)-6,y,x(12)+12,y,c,1.1)+t(66,y+5,'%s = %d'%('abc'[k],m),c,14,'end')
        for n in range(0,13,m): o+=pt(x(n),y,c,4.6)
    for n in range(0,13,6): o+=ln(x(n),36,x(n),162,'#b9c4be',1,'stroke-dasharray="3 4" stroke-opacity=".3"')
    y=170; o+=ln(x(0)-6,y,x(12)+12,y)
    for n in range(13): o+=ln(x(n),y-3,x(n),y+3)+(t(x(n),y+20,str(n),G,12) if n%2==0 else '')
    return svg(420,200,o)

R='#b22222';M='var(--morado,#664896)';N='#1d2420'
EN={'recíproco':'converse','los ángulos':'the angles','suman 200°':'add up to 200°','«7 es primo»':'«7 is prime»','«¿qué hora es?» no es proposición':'«what time is it?» is not a proposition','términos primitivos':'primitive terms','definiciones':'definitions','axiomas':'axioms','teoremas':'theorems','al dividir N por cualquiera sobra 1':'dividing N by any of them leaves 1','arista':'edge','fuera de q':'outside q','fuera de p':'outside p','dentro de p':'inside p','d = 1,5':'d = 1.5','todos los primos, si fueran finitos':'all the primes, if they were finitely many'}
def rec(x,y,w,h,c,op=.14,r=8,sw=1.2): return '<rect x="%g" y="%g" width="%g" height="%g" rx="%g" fill="%s" fill-opacity="%g" stroke="%s" stroke-width="%g"></rect>'%(x,y,w,h,r,c,op,c,sw)
_k=[0]
def fl(x1,y1,x2,y2,c,w=2):
    _k[0]+=1; i='nv%d'%_k[0]
    return '<defs><marker id="%s" markerheight="7" markerwidth="7" orient="auto-start-reverse" refx="9" refy="5" viewbox="0 0 10 10"><path d="M0,0L10,5L0,10z" fill="%s"></path></marker></defs>'%(i,c)+ln(x1,y1,x2,y2,c,w,'marker-end="url(#%s)"'%i)
def cir(x,y,r,c,f='none',sw=1.4,ex=''): return '<circle cx="%g" cy="%g" r="%g" stroke="%s" fill="%s" stroke-width="%g" %s></circle>'%(x,y,r,c,f,sw,ex)
def camino(d,c,op=.42,regla='evenodd'): return '<path d="%s" fill="%s" fill-opacity="%g" fill-rule="%s" stroke="none"></path>'%(d,c,op,regla)
import math
def venn(x,y,cual,etq,con=True,a='p',b='q'):
    """Dos círculos en un rectángulo de 190x112; cual = regiones sombreadas entre {solo_a, ambos, solo_b, fuera}."""
    r=36;ax,bx,cy=x+74,x+116,y+56;h=math.sqrt(r*r-21*21);t0,t1=cy-h,cy+h;mx=x+95
    A='M%g %gA%g %g 0 1 0 %g %gA%g %g 0 1 0 %g %gZ'%(ax-r,cy,r,r,ax+r,cy,r,r,ax-r,cy); B='M%g %gA%g %g 0 1 0 %g %gA%g %g 0 1 0 %g %gZ'%(bx-r,cy,r,r,bx+r,cy,r,r,bx-r,cy)
    lente='M%g %gA%g %g 0 0 1 %g %gA%g %g 0 0 1 %g %gZ'%(mx,t0,r,r,mx,t1,r,r,mx,t0)
    sa='M%g %gA%g %g 0 1 0 %g %gA%g %g 0 0 1 %g %gZ'%(mx,t0,r,r,mx,t1,r,r,mx,t0); sb='M%g %gA%g %g 0 1 1 %g %gA%g %g 0 0 0 %g %gZ'%(mx,t0,r,r,mx,t1,r,r,mx,t0)
    un='M%g %gA%g %g 0 1 0 %g %gA%g %g 0 1 0 %g %gZ'%(mx,t0,r,r,mx,t1,r,r,mx,t0); rc='M%g %gh190v112h-190z'%(x,y)
    o=''
    for k,d in(('solo_a',sa),('ambos',lente),('solo_b',sb),('fuera',rc+un)):
        if k in cual: o+=camino(d,V)
    o+='<rect x="%g" y="%g" width="190" height="112" fill="none" stroke="%s" stroke-width="1"></rect>'%(x,y,G)+cir(ax,cy,r,V)+cir(bx,cy,r,T)
    if con: o+=t(ax-13,cy+5,a,V,14)+t(bx+13,cy+5,b,T,14)
    return o+t(x+95,y+135,etq,N,14)
def conectivos(): return svg(420,300,venn(5,5,('solo_b','fuera'),'¬p')+venn(225,5,('ambos',),'p ∧ q')+venn(5,157,('solo_a','ambos','solo_b'),'p ∨ q')+venn(225,157,('ambos','solo_b','fuera'),'p ⇒ q'))
def conjuntos(): return svg(420,300,venn(5,5,('solo_a','ambos','solo_b'),'A ∪ B',1,'A','B')+venn(225,5,('ambos',),'A ∩ B',1,'A','B')+venn(5,157,('solo_a',),'A ∖ B',1,'A','B')+venn(225,157,('solo_b','fuera'),'Aᶜ',1,'A','B'))
def contra():
    def par(x,y,i,e,c1,c2,l): return cir(x,y,54,c2,c2,1.5,'fill-opacity=".12"')+cir(x-12,y+12,27,c1,c1,1.5,'fill-opacity=".2"')+t(x-12,y+17,i,c1)+t(x+26,y-22,e,c2)+t(x,y+78,l,N,14)
    c='<path d="M160 160h260v112h-260zM290 162a54 54 0 1 0 .01 0z" fill="%s" fill-opacity=".16" fill-rule="evenodd"></path>'%R
    o=par(85,60,'p','q',V,T,'p ⇒ q')+par(335,60,'q','p',T,V,'recíproco q ⇒ p')
    o+='<path d="M85 172h250v120h-250zM210 178a54 54 0 1 0 .01 0z" fill="%s" fill-opacity=".13" fill-rule="evenodd" stroke="%s" stroke-width="1"></path>'%(R,G)+cir(210,232,54,T)+cir(198,244,27,V,V,1.5,'fill-opacity=".2"')
    o+=t(198,249,'p',V)+t(236,210,'q',T)+t(120,237,'¬q',R)+t(300,237,'¬q',R)+t(210,314,'¬q ⇒ ¬p',N,14)
    return svg(420,325,o)
def valores():
    return svg(420,250,rec(8,10,192,150,V)+rec(220,10,192,150,R,.1)+t(104,58,'V',V,24)+t(316,58,'F',R,24)+t(104,112,'«7 es primo»',V,14)+t(316,100,'los ángulos',R,14)+t(316,124,'suman 200°',R,14)+t(210,200,'«¿qué hora es?» no es proposición',G,14))
def teoria():
    return svg(440,270,rec(5,12,176,50,V)+rec(192,12,122,50,T)+rec(325,12,110,50,A)+t(93,42,'términos primitivos',V,14)+t(253,42,'definiciones',T,14)+t(380,42,'axiomas',A,14)+fl(93,64,190,158,G,1.3)+fl(253,64,226,158,G,1.3)+fl(380,64,262,158,G,1.3)+rec(150,162,152,54,M)+t(226,194,'teoremas',M,14))
def primos():
    o=t(210,28,'todos los primos, si fueran finitos',G,14)
    for k,p in enumerate((2,3,5,7,11,13)): o+=rec(12+k*68,46,56,44,V)+t(40+k*68,73,str(p),V,14)
    return svg(420,215,o+rec(60,120,300,46,A,.16)+t(210,148,'N = 2·3·5·7·11·13 + 1',A,14)+t(210,196,'al dividir N por cualquiera sobra 1',R,14))
def entre():
    o=ln(20,60,400,60,G,1.3)+pt(60,60,N)+pt(180,60,V)+pt(360,60,N)+t(60,46,'A',N)+t(180,46,'B',V)+t(360,46,'C',N)
    o+=ln(60,88,177,88,T,3)+ln(183,88,360,88,A,3)+t(118,110,'AB',T)+t(272,110,'BC',A)+ln(60,134,360,134,M,3)+t(210,157,'AC',M)
    return svg(420,205,o+t(210,192,'AB + BC = AC',N,14))
def razones():
    u=62;o=''
    for y,l,c,s in((30,2,V,'a = 2'),(70,3,T,'b = 3'),(130,1,V,'c = 1'),(170,1.5,T,'d = 1,5')): o+=ln(30,y,30+l*u,y,c,5)+t(30+l*u+16,y+5,s,c,14,'start')
    return svg(420,205,o+t(345,108,'a/b = c/d = 2/3',N,14))
def diedro():
    # arista en el eje y; un semiplano horizontal y otro inclinado 60 grados
    P=lambda x,y,z:(150+x*1.0+y*.62,205-z*.95-y*.38)
    pl=lambda Q,c,op:'<polygon points="%s" fill="%s" fill-opacity="%g" stroke="%s" stroke-width="1.2"></polygon>'%(' '.join('%g,%g'%q for q in Q),c,op,c)
    c60,s60=.5,.866;L=170
    H=[P(0,0,0),P(L,0,0),P(L,180,0),P(0,180,0)];I=[P(0,0,0),P(L*c60,0,L*s60),P(L*c60,180,L*s60),P(0,180,0)]
    o=pl(H,T,.13)+pl(I,V,.16)+ln(*P(0,0,0),*P(0,180,0),N,2.4)
    O=P(0,90,0);a=P(120,90,0);b=P(120*c60,90,120*s60);o+=ln(*O,*a,A,2.4)+ln(*O,*b,A,2.4)
    pts=[P(42*math.cos(k*math.pi/30),90,42*math.sin(k*math.pi/30)) for k in range(11)]
    o+='<path d="M%g %gL%sZ" fill="%s" fill-opacity=".25" stroke="%s" stroke-width="1.6"></path>'%(O[0],O[1],'L'.join('%g %g'%q for q in pts),A,A)
    for d in((1,0),(c60,s60)):
        q=[P(0,116,0),P(17*d[0],116,17*d[1]),P(17*d[0],90,17*d[1])]; o+='<path d="M%g %gL%g %gL%g %g" fill="none" stroke="%s" stroke-width="1"></path>'%(*q[0],*q[1],*q[2],N)
    o+=pt(*O,N,3.6)+pt(*a,A,3.4)+pt(*b,A,3.4)+t(O[0]-14,O[1]+4,'O',N)+t(a[0]+13,a[1]+5,'A',A)+t(b[0]+6,b[1]-9,'B',A)
    e=P(0,0,0);return svg(450,235,o+t(e[0]-12,e[1]+4,'ℓ',N,14,'end'))
def medida():
    o=ln(20,95,400,95,G,1.2)
    for k in range(9): o+=ln(50+k*40,91,50+k*40,99)
    o+=fl(90,48,290,48,V,2.6)+fl(290,142,90,142,R,2.6)+pt(90,95,N)+pt(290,95,N)+t(90,82,'A',N)+t(290,82,'B',N)+t(190,36,'AB = b − a > 0',V,14)+t(190,168,'BA = −AB',R,14)
    return svg(420,185,o)
NUEVAS={'Si a divide a b y b divide a c, los múltiplos de c están entre los de a':multiplos,'Una proposición cae en exactamente una de dos cajas: verdadera o falsa':valores,'Las regiones sombreadas son los casos en que cada conectivo es verdadero':conectivos,
'El contrarrecíproco dice lo mismo que el condicional; el recíproco no':contra,'Unión, intersección, diferencia y complemento':conjuntos,'De los términos primitivos, definiciones y axiomas se deducen los teoremas':teoria,'El número N = producto de los primos más 1 no es divisible por ninguno de ellos':primos,
'B está entre A y C cuando AB + BC = AC':entre,'Dos parejas de segmentos con la misma razón 2 a 3':razones,'Ángulo diedro con su ángulo rectilíneo':diedro,'La medida algebraica cambia de signo al invertir el sentido':medida}
# etiquetas que faltaban en la figura original
EXTRA={'El producto mixto mide el volumen del paralelepípedo':t(118,222,'v',V)+t(80,176,'w',A)+t(56,142,'u',M)}
QUITA={'Poliedros regulares: tetraedro, cubo, octaedro':('dodecaedro','icosaedro','dodecahedron','icosahedron')}
