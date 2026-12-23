"""Figuras de las preguntas, ejemplos y retos (las etiquetas <text> se componen luego con LaTeX)."""
import math
from figuras_nuevas import svg,t,ln,pt,V,T,A,G,M,R,N
def pol(Q,c,op=.13,w=1.8): return '<polygon points="%s" fill="%s" fill-opacity="%g" stroke="%s" stroke-width="%g" stroke-linejoin="round"></polygon>'%(' '.join('%g,%g'%q for q in Q),c,op,c,w)
def dire(P,Q): return math.atan2(Q[1]-P[1],Q[0]-P[0])
def arco(P,Q1,Q2,r,c,op=.22):
    """sector del ángulo Q1 P Q2 (el menor)"""
    a,b=dire(P,Q1),dire(P,Q2); d=(b-a+math.pi)%(2*math.pi)-math.pi
    x=lambda s:(P[0]+r*math.cos(s),P[1]+r*math.sin(s)); p,q=x(a),x(a+d)
    return '<path d="M%g %gL%.2f %.2fA%g %g 0 0 %d %.2f %.2fZ" fill="%s" fill-opacity="%g" stroke="%s" stroke-width="1.6"></path>'%(P[0],P[1],p[0],p[1],r,r,d>0,q[0],q[1],c,op,c)
def bis(P,Q1,Q2,r):
    a,b=dire(P,Q1),dire(P,Q2); d=(b-a+math.pi)%(2*math.pi)-math.pi
    return P[0]+r*math.cos(a+d/2),P[1]+r*math.sin(a+d/2)+5
def recto(P,Q1,Q2,s=11):
    a,b=dire(P,Q1),dire(P,Q2); u=(math.cos(a)*s,math.sin(a)*s);v=(math.cos(b)*s,math.sin(b)*s)
    return '<path d="M%g %gL%g %gL%g %g" fill="none" stroke="%s" stroke-width="1.2"></path>'%(P[0]+u[0],P[1]+u[1],P[0]+u[0]+v[0],P[1]+u[1]+v[1],P[0]+v[0],P[1]+v[1],N)
def pie(P,X,Y):
    k=((P[0]-X[0])*(Y[0]-X[0])+(P[1]-X[1])*(Y[1]-X[1]))/((Y[0]-X[0])**2+(Y[1]-X[1])**2); return X[0]+k*(Y[0]-X[0]),X[1]+k*(Y[1]-X[1])
def seg(P,Q,c=N,w=1.8,ex=''): return ln(P[0],P[1],Q[0],Q[1],c,w,ex)
RAYA='stroke-dasharray="6 5"'
def pts(d,c=N):
    o=''
    for n,(P,dx,dy) in d.items(): o+=pt(P[0],P[1],c,3.6)+t(P[0]+dx,P[1]+dy,n,c)
    return o
def exterior(ang=None):
    a,b,c,d=(50,240),(125,65),(270,240),(400,240)
    o=pol([a,b,c],V)+seg(c,d,N,1.8,RAYA)+arco(c,b,d,34,R)+arco(a,b,c,28,A)+arco(b,a,c,26,M)
    x=bis(c,b,d,52); o+=t(x[0]+4,x[1],ang or '?',R)
    return svg(430,275,o+pts({'A':(a,-14,14),'B':(b,-4,-12),'C':(c,0,24),'D':(d,0,24)}))
def alturas():
    a,b,c=(210,30),(95,265),(325,265); d,e=pie(b,a,c),pie(c,a,b)
    o=pol([a,b,c],V)+seg(b,d,A,2.2)+seg(c,e,T,2.2)+recto(d,b,c)+recto(e,c,b)
    for p,q in((a,b),(a,c)):
        m=(p[0]*.62+q[0]*.38,p[1]*.62+q[1]*.38); u=dire(p,q)+math.pi/2; o+=ln(m[0]-7*math.cos(u),m[1]-7*math.sin(u),m[0]+7*math.cos(u),m[1]+7*math.sin(u),N,1.6)
    return svg(420,300,o+pts({'A':(a,0,-12),'B':(b,-14,14),'C':(c,14,14),'D':(d,17,2),'E':(e,-17,2)}))
def transversal(e1=None,e2=None,tipo='alt',y=(90,215),incl=0):
    """dos rectas y una transversal; e1, e2: etiquetas de los ángulos internos"""
    l=lambda x:y[0]+incl*(x-210); p=(250,0);q=(170,0); p=(250,l(250)); q=(170,y[1]); up=(p[0]+(p[0]-q[0])*.45,p[1]+(p[1]-q[1])*.45); dn=(q[0]+(q[0]-p[0])*.45,q[1]+(q[1]-p[1])*.45)
    o=ln(20,l(20),400,l(400),V,2)+ln(20,y[1],400,y[1],T,2)+seg(up,dn,N,1.8)
    izq=(20,l(20)); der=(400,y[1])
    o+=arco(p,izq,q,30,A)
    if tipo=='alt': o+=arco(q,der,p,30,A); b=bis(q,der,p,44); o+=t(b[0]+2,b[1]+3,e2,A,14,'start') if e2 else ''
    else: o+=arco(q,(20,y[1]),p,26,M); b=bis(q,(20,y[1]),p,44); o+=t(b[0]-2,b[1],e2,M,14,'end') if e2 else ''
    b=bis(p,izq,q,42); o+=t(b[0]-2,b[1]+4,e1,A,14,'end') if e1 else ''
    return svg(420,300,o+t(408,l(400)-9,'ℓ',V)+t(408,y[1]-9,'m',T)+t(up[0]+13,up[1]+8,'t',N))
def zigzag():
    # ángulos de 35 y 40 grados
    P=(110,150);Ay,By=55,265; xa=P[0]+(P[1]-Ay)/math.tan(math.radians(35)); xb=P[0]+(By-P[1])/math.tan(math.radians(40)); a,b=(xa,Ay),(xb,By)
    o=ln(20,Ay,400,Ay,V,2)+ln(20,By,400,By,T,2)+seg(P,a)+seg(P,b)+ln(20,P[1],400,P[1],A,1.6,RAYA)
    o+=arco(a,(20,Ay),P,40,V)+arco(b,(20,By),P,40,T)+arco(P,a,b,28,R)
    x=bis(a,(20,Ay),P,64);z=bis(b,(20,By),P,64)
    return svg(425,300,o+t(x[0]-4,x[1]+2,'35°',V)+t(z[0]-4,z[1]-1,'40°',T)+pts({'A':(a,0,-12),'B':(b,0,24),'P':(P,-16,-8)})+t(410,Ay-9,'ℓ',V)+t(410,By-9,'m',T)+t(410,P[1]-9,'n',A))
def papel():
    a,b,c=(30,170),(95,40),(195,170); o=pol([a,b,c],G,.06)+arco(a,b,c,38,A,.4)+arco(b,a,c,38,M,.4)+arco(c,a,b,38,V,.4)
    O=(315,170); f=lambda s,r=62:(O[0]+r*math.cos(s),O[1]-r*math.sin(s))
    al=math.atan2(130,65); ga=math.atan2(130,100); be=math.pi-al-ga; s=0
    for w,k in((al,A),(be,M),(ga,V)): o+=arco(O,f(s),f(s+w),62,k,.4); s+=w
    o+=ln(235,170,395,170,N,1.4,RAYA)+pt(O[0],O[1],N,3.6)+fl_(212,110,240,110)
    return svg(420,215,o+t(315,196,'?',R))
def fl_(x1,y1,x2,y2):
    from figuras_nuevas import fl
    return fl(x1,y1,x2,y2,G,1.6)
def ext110():
    # A=45, B=65, C=70 (exterior 110)
    a,c=(50,240),(270,240); h=220/(1/math.tan(math.radians(45))+1/math.tan(math.radians(70))); b=(50+h,240-h); d=(400,240)
    o=pol([a,b,c],V)+seg(c,d,N,1.8,RAYA)+arco(c,b,d,30,R)+arco(a,b,c,34,A); x=bis(c,b,d,56);z=bis(a,b,c,56)
    return svg(430,275,o+t(x[0]+6,x[1],'110°',R)+t(z[0]+2,z[1]+1,'45°',A)+pts({'A':(a,-14,14),'B':(b,0,-12),'C':(c,0,24)}))
def orden():
    a,b=(60,240),(350,240); L=290;x=L/(1+math.tan(math.radians(50))/math.tan(math.radians(60))); c=(60+x,240-x*math.tan(math.radians(50)))
    o=pol([a,b,c],V)+arco(a,b,c,32,A)+arco(b,a,c,32,T); p=bis(a,b,c,56);q=bis(b,a,c,56)
    return svg(410,275,o+t(p[0]+2,p[1],'50°',A)+t(q[0]-2,q[1],'60°',T)+pts({'A':(a,-14,14),'B':(b,14,14),'C':(c,0,-12)}))
def tercero():
    a,b,c=(50,235),(320,235),(135,115)
    o=ln(*a,*b,V,2.6)+ln(*a,*c,T,2.6)+ln(*c,*b,R,2,RAYA)
    o+='<path d="M%g %gA147 147 0 0 1 %g %g" fill="none" stroke="%s" stroke-width="1.2" stroke-dasharray="3 5"></path>'%(50+147*math.cos(1.35),235-147*math.sin(1.35),50+147*math.cos(.25),235-147*math.sin(.25),G)
    return svg(380,275,o+t(185,258,'9',V)+t(80,170,'5',T)+t(238,166,'x',R)+pt(*a,N,3.6)+pt(*b,N,3.6)+pt(*c,N,3.6))
def dist4():
    P=(210,50);H=(210,210);o=ln(30,210,390,210,V,2)+seg(P,H,A,2.4)+recto(H,P,(300,210)); k=40*3
    for s in(-1,1): o+=ln(210,50,210+s*k,210,T,1.8,RAYA)+pt(210+s*k,210,T,3.8)
    return svg(420,250,o+t(196,140,'4',A)+t(286,122,'5',T)+t(134,122,'5',T)+pts({'P':(P,0,-12),'H':(H,0,24)})+t(396,200,'ℓ',V))
def rio(sol=False):
    a,b=(95,70),(230,35); y=lambda x:215-.06*x; m=((a[0]+b[0])/2,(a[1]+b[1])/2); u=(b[0]-a[0],b[1]-a[1]); w=(-u[1],u[0])
    o='<path d="M20 %g L400 %g L400 %g L20 %g Z" fill="%s" fill-opacity=".14" stroke="none"></path>'%(y(20),y(400),y(400)+34,y(20)+34,T)+ln(20,y(20),400,y(400),T,2.4)
    if sol:
        k=(y(0)-.06*m[0]-m[1])/(w[1]+.06*w[0]); F=(m[0]+k*w[0],m[1]+k*w[1]); s=1.18*k
        o+=seg(a,b,N,1.4)+ln(m[0]-.25*w[0],m[1]-.25*w[1],m[0]+s*w[0],m[1]+s*w[1],V,2)+recto(m,b,F,10)+seg(F,a,A,2,RAYA)+seg(F,b,A,2,RAYA)+pt(*F,R,4.6)+t(F[0]+17,F[1]+20,'F',R)
    return svg(420,265,o+pts({'A':(a,-14,-8),'B':(b,12,-10)})+t(392,y(392)-9,'ℓ',T))
FIG={'exterior':exterior,'exterior70':lambda:exterior('70°'),'alturas':alturas,'casi':lambda:transversal(incl=.035),'alternosx':lambda:transversal('3x + 10','5x − 30'),'colateralesx':lambda:transversal('2x + 20','3x + 10','col'),
 'zigzag':zigzag,'papel':papel,'ext110':ext110,'orden':orden,'tercero':tercero,'dist4':dist4,'rio':rio,'riosol':lambda:rio(True)}
