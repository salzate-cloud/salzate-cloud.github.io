"""Figuras de las preguntas, ejemplos y retos (las etiquetas <text> se componen luego con LaTeX)."""
import math
from figuras_nuevas import rec, svg,t,ln,pt,V,T,A,G,M,R,N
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
def tic(p,q,n=1,c=N,k=.5):
    m=(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k); u=dire(p,q); w=u+math.pi/2; o=''
    for j in range(n):
        d=(j-(n-1)/2)*6; x,y=m[0]+d*math.cos(u),m[1]+d*math.sin(u); o+=ln(x-7*math.cos(w),y-7*math.sin(w),x+7*math.cos(w),y+7*math.sin(w),c,1.6)
    return o
def circ(P,r,c,op=0,w=1.8,ex=''): return '<circle cx="%g" cy="%g" r="%g" fill="%s" fill-opacity="%g" stroke="%s" stroke-width="%g" %s></circle>'%(P[0],P[1],r,c,op,c,w,ex)
def fle(x1,y1,x2,y2,c,w=2.4):
    from figuras_nuevas import fl
    return fl(x1,y1,x2,y2,c,w)
def tarjetas():
    o=''
    for k,(x,c) in enumerate((('A',V),('D',V),('4',A),('7',A))): o+='<rect x="%g" y="20" width="84" height="116" rx="10" fill="%s" fill-opacity=".12" stroke="%s" stroke-width="1.8"></rect>'%(12+k*102,c,c)+t(54+k*102,92,x,c,30)
    return svg(420,156,o)
def cruz():
    O=(210,130);r=math.radians;u=lambda g,l=150:(O[0]+l*math.cos(r(g)),O[1]-l*math.sin(r(g)))
    a,b,c,d=u(35),u(145),u(215),u(325)
    o=seg(a,c,V,2)+seg(b,d,T,2)+arco(O,b,c,34,A)+arco(O,d,a,34,A)+pt(*O,N)
    return svg(420,260,o+t(O[0]-86,O[1]+5,'4x − 10',A)+t(O[0]+88,O[1]+5,'2x + 30',A))
def mariposa():
    M=(210,140);a,c=(60,60),(60,235);b,d=(360,220),(360,45)
    return svg(420,280,pol([a,M,c],V)+pol([b,M,d],T)+seg(a,b)+seg(c,d)+tic(a,M,1,A)+tic(M,b,1,A)+tic(c,M,2,A)+tic(M,d,2,A)+arco(M,a,c,28,R)+arco(M,b,d,28,R)+pts({'A':(a,-14,2),'C':(c,-14,8),'B':(b,14,10),'D':(d,14,2),'M':(M,0,-14)}))
def isode():
    a,b,c=(210,35),(70,250),(350,250);d,e=(140,250),(280,250)
    return svg(420,285,pol([a,b,c],V)+seg(a,d,T,2)+seg(a,e,T,2)+tic(a,b,1,N)+tic(a,c,1,N)+tic(b,d,2,A)+tic(e,c,2,A)+pts({'A':(a,0,-12),'B':(b,-12,16),'C':(c,12,16),'D':(d,0,24),'E':(e,0,24)}))
def cometa():
    a,b,c,d=(60,140),(170,45),(370,140),(170,235)
    return svg(430,275,pol([a,b,c,d],V)+seg(a,c,N,1.8,RAYA)+tic(a,b,1,A)+tic(a,d,1,A)+tic(b,c,2,T)+tic(d,c,2,T)+pts({'A':(a,-14,4),'B':(b,0,-12),'C':(c,14,4),'D':(d,0,24)}))
def regular(n,r=105,O=(210,130),g=0): return [(O[0]+r*math.cos(math.radians(g+360*k/n)),O[1]-r*math.sin(math.radians(g+360*k/n))) for k in range(n)]
def hexagono():
    Q=regular(6); o=pol(Q,V)
    for k in(2,3,4): o+=seg(Q[0],Q[k],A,1.8,RAYA)
    return svg(420,262,o+''.join(pt(*q,N,3.6) for q in Q))
def parang():
    a,b,c,d=(50,215),(290,215),(330,55),(90,55); d=(20+70,55)
    # A obtuso (99) y B agudo (81): el lado AD se inclina un poco hacia la izquierda
    k=160/math.tan(math.radians(81)); a,b=(75,215),(320,215); d,c=(75-k,55),(320-k,55)
    x,y=bis(a,b,d,66),bis(b,a,c,68)
    return svg(400,250,pol([a,b,c,d],V)+arco(a,b,d,28,A)+arco(b,a,c,28,T)+t(x[0]+10,x[1],'3x + 15',A)+t(y[0]-6,y[1],'2x + 25',T)+pts({'A':(a,-12,16),'B':(b,12,16),'C':(c,12,-6),'D':(d,-12,-6)}))
def paref():
    a,b,c,d=(50,225),(290,225),(380,55),(140,55);m=lambda k:(b[0]+(d[0]-b[0])*k,b[1]+(d[1]-b[1])*k);e,f=m(.22),m(.78);O=m(.5)
    return svg(430,265,pol([a,b,c,d],V,.08)+pol([a,e,c,f],A,.18)+seg(b,d,N,1.5)+seg(a,c,N,1.3,RAYA)+tic(b,e,1,R)+tic(f,d,1,R)+pts({'A':(a,-12,14),'B':(b,12,16),'C':(c,14,-2),'D':(d,-10,-8),'E':(e,16,12),'F':(f,-14,-6),'O':(O,2,22)}))
def escalera(num=False):
    C=(90,240);g=math.radians(math.degrees(math.acos(.28)) if num else 58);L=215;a,b=(90,240-L*math.sin(g)),(90+L*math.cos(g),240);m=((a[0]+b[0])/2,(a[1]+b[1])/2)
    o=ln(90,10,90,240,G,3)+ln(90,240,360,240,G,3)+seg(a,b,A,4)+recto(C,a,b)
    if num: o+=t(m[0]+28,m[1]-4,'2,5 m',A)+t((C[0]+b[0])/2,264,'0,7 m',N)+t(72,140,'h',R)
    else:
        for h in(35,75): g2=math.radians(h);p,q=(90,240-L*math.sin(g2)),(90+L*math.cos(g2),240); o+=seg(p,q,A,1.3,'stroke-opacity=".45"')
        o+=seg(C,m,R,2,RAYA)+pt(*m,R,4.6)+t(m[0]+16,m[1]-6,'M',R)+t(74,258,'C',N)+pt(*C,N,3.6)
    return svg(380,275,o)
def varignon():
    Q=[(50,190),(150,40),(370,80),(270,245)];m=lambda p,q:((p[0]+q[0])/2,(p[1]+q[1])/2);H=[m(Q[k],Q[(k+1)%4]) for k in range(4)]
    return svg(420,280,pol(Q,V,.1)+''.join(tic(Q[k],Q[(k+1)%4],1,N,.25)+tic(Q[k],Q[(k+1)%4],1,N,.75) for k in range(0))+''.join(pt(*h,A,4.6) for h in H)+pts({'A':(Q[0],-14,8),'B':(Q[1],-4,-12),'C':(Q[2],14,0),'D':(Q[3],2,24)}))
def cuaderno():
    o=''.join(ln(20,40+k*38,400,40+k*38,T,1.4) for k in range(6)); p,q=(90,14),(330,256); f=lambda y:p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])
    o+=ln(*p,*q,A,6,'stroke-opacity=".75"')+''.join(pt(f(40+k*38),40+k*38,N,4.2) for k in range(6)); return svg(420,270,o)
def tales():
    a=(190,30);b,c=(60,250),(370,250);m=lambda p,k:(a[0]+(p[0]-a[0])*k,a[1]+(p[1]-a[1])*k);d,e=m(b,.4),m(c,.4);h=lambda p,q,dx,dy,s,k:t((p[0]+q[0])/2+dx,(p[1]+q[1])/2+dy,s,k)
    return svg(420,285,pol([a,b,c],V)+seg(d,e,A,2.4)+h(a,d,-16,0,'4',R)+h(d,b,-16,0,'6',R)+h(a,e,16,0,'5',T)+h(e,c,16,0,'?',T)+pts({'A':(a,0,-10),'B':(b,-14,12),'C':(c,14,12),'D':(d,-16,0),'E':(e,16,0)}))
def pizza():
    o=''
    for P,r in(((115,130),100),((285,130),50),((390,130),50)):
        o+=circ(P,r,A,.22,2.2)+''.join(seg(P,(P[0]+r*math.cos(k*math.pi/4),P[1]+r*math.sin(k*math.pi/4)),A,1.1) for k in range(8))
    return svg(450,280,o+t(115,258,'40 cm',N,14)+t(285,208,'20 cm',N,14)+t(390,208,'20 cm',N,14))
def plato():
    O=(200,260);r=205;p=lambda g:(O[0]+r*math.cos(math.radians(g)),O[1]-r*math.sin(math.radians(g)));a,b,c=p(125),p(95),p(62);i,f=p(132),p(52)
    o='<path d="M%g %gA%g %g 0 0 1 %g %gL%g %gL%g %gL%g %gZ" fill="%s" fill-opacity=".16" stroke="none"></path>'%(*i,r,r,*f,268,150,205,128,140,165,T)
    o+='<path d="M%g %gA%g %g 0 0 1 %g %g" fill="none" stroke="%s" stroke-width="3"></path><path d="M%g %gL%g %gL%g %gL%g %gL%g %g" fill="none" stroke="%s" stroke-width="1.4"></path>'%(*i,r,r,*f,T,*f,268,150,205,128,140,165,*i,G)
    return svg(400,200,o+pts({'A':(a,-10,-8),'B':(b,0,-12),'C':(c,12,-8)}))
def cuerda():
    O=(200,130);r=110;d=66;x=88;y=O[1]+d;a,b,h=(O[0]-x,y),(O[0]+x,y),(O[0],y)
    return svg(400,265,circ(O,r,N)+ln(40,y,360,y,V,2)+seg(O,h,A,2.2)+seg(O,b,T,2.2)+recto(h,O,b)+t(184,170,'3',A)+t(258,152,'5',T)+pts({'O':(O,-12,-8),'H':(h,0,24),'A':(a,-6,24),'B':(b,6,24)}))
def diametro():
    O=(200,135);r=110;a,b=(90,135),(310,135);g=math.radians(70);c=(O[0]+r*math.cos(g),O[1]-r*math.sin(g));x=bis(a,b,c,62)
    return svg(400,265,circ(O,r,N)+pol([a,b,c],V)+arco(a,b,c,34,A)+t(x[0]+4,x[1]+1,'35°',A)+pt(*O,N,3.6)+t(200,158,'O',N)+pts({'A':(a,-14,5),'B':(b,14,5),'C':(c,8,-12)}))
def rectcirc():
    O=(200,130);r=110;g=math.radians(32);w,h=r*math.cos(g),r*math.sin(g);Q=[(O[0]-w,O[1]+h),(O[0]+w,O[1]+h),(O[0]+w,O[1]-h),(O[0]-w,O[1]-h)]
    return svg(400,262,circ(O,r,N)+pol(Q,V)+seg(Q[0],Q[2],A,2.2)+t(200,O[1]+h+20,'a',V)+t(O[0]+w-14,O[1]+5,'b',V)+t(186,118,'d',A))
def tierra():
    O=(200,150);return svg(400,300,circ(O,100,T,.16,2)+circ(O,122,A,0,2.4,'stroke-dasharray="7 5"')+seg(O,(300,150),T,1.8)+ln(300,150,322,150,R,3)+t(250,142,'R',T)+t(340,155,'x',R)+pt(*O,N,3.6))
def cubo():
    a,b,c,d=(90,240),(260,240),(340,185),(170,185);u=lambda p:(p[0],p[1]-150);e,f,g,h=map(u,(a,b,c,d))
    o=''.join(seg(p,q,N,2) for p,q in((a,b),(b,c),(a,e),(b,f),(c,g),(e,f),(f,g),(g,h),(h,e)))+''.join(seg(p,q,G,1.4,RAYA) for p,q in((a,d),(d,c),(d,h)))
    return svg(430,275,o+pts({'A':(a,-12,14),'B':(b,2,24),'C':(c,15,6),'D':(d,13,-8),'E':(e,-14,0),'F':(f,-8,20),'G':(g,14,-4),'H':(h,-2,-12)}))
def helado():
    O=(200,85);r=62;return svg(400,300,'<path d="M138 90L262 90L200 288Z" fill="%s" fill-opacity=".25" stroke="%s" stroke-width="2"></path>'%(A,A)+circ(O,r,R,.16,2)+seg(O,(262,85),R,2)+t(232,77,'3',R)+ln(290,90,290,288,G,1.4)+ln(284,90,296,90,G,1.4)+ln(284,288,296,288,G,1.4)+t(310,194,'10',N)+pt(*O,N,3.2))
def bus():
    f=lambda x,y:(40+x*42,255-y*38);a,b=f(1,2),f(7,5);o=ln(40,255,390,255,G,1.4)+ln(40,255,40,30,G,1.4)+''.join(ln(40+k*42,252,40+k*42,258,G,1.2) for k in range(1,9))+''.join(ln(37,255-k*38,43,255-k*38,G,1.2) for k in range(1,6))
    m=((a[0]+b[0])/2,(a[1]+b[1])/2);return svg(420,280,o+fle(*a,*b,V,2.4)+pt(*m,A,5)+pts({'A':(a,-4,22),'B':(b,12,-8)})+t(m[0]-6,m[1]-14,'?',A))
def maleta():
    o=ln(20,240,400,240,G,1.6)+'<rect x="70" y="130" width="80" height="100" rx="8" fill="%s" fill-opacity=".22" stroke="%s" stroke-width="2"></rect>'%(A,A)+circ((88,235),6,N,1)+circ((132,235),6,N,1)
    p=(150,135);q=(290,45);return svg(420,265,o+fle(*p,*q,V,2.8)+fle(p[0],p[1],290,135,T,2.8)+seg(q,(290,135),G,1.4,RAYA)+arco(p,(290,135),q,40,R)+t(206,72,'F',V)+t(226,160,'?',T)+t(207,124,'θ',R)+fle(190,212,330,212,N,1.8)+t(260,204,'d',N))
def puerta():
    o=ln(70,40,70,60,G,8)+ln(70,50,340,50,A,8)+circ((70,50),8,N,1)
    for x,l,c in((120,40,G),(320,110,V)): o+=fle(x,58+l+6,x,60,c,2.8)
    return svg(400,210,o+fle(390,50,350,50,R,2.8)+t(70,92,'O',N)+t(320,190,'F',V))
def conj(a,b,d,e):
    return svg(420,280,circ((210,140),130,T,.14)+circ((180,160),70,V,.2)+t(180,165,a,V)+t(255,55,b,T)+pt(300,150,R,4.6)+t(300,136,d,R))
def primos():
    return svg(420,250,circ((160,130),90,V,.18)+circ((265,130),95,T,.14)+t(120,75,'primos',V)+t(300,75,'impares',T)+t(212,120,'3, 5, 7',N)+t(290,150,'9, 15',N)+pt(105,150,R,5)+t(105,136,'2',R))
def cadena():
    o='';E=['n = 246','múltiplo de 6','múltiplo de 3','la suma de cifras es 12']
    for k,x in enumerate(E):
        y=14+k*68; o+=rec(90,y,240,40,(A,V,V,T)[k])+t(210,y+25,x,(A,V,V,T)[k])
        if k<3: o+=fle(210,y+42,210,y+66,G,2)
    return svg(420,275,o)
def obtuso():
    O=(210,190);a=(370,190);g=math.radians(109.5);b=(O[0]+150*math.cos(g),O[1]-150*math.sin(g))
    return svg(420,230,arco(O,a,b,40,A)+fle(*O,*a,V)+fle(*O,*b,T)+t(384,195,'u',V)+t(b[0]-14,b[1]-2,'v',T)+t(248,150,'θ',A))
def octagono():
    Q=regular(8,108,(210,130),22.5);O=(210,130)
    return svg(420,262,pol(Q,R)+seg(O,Q[0],A,2)+seg(O,Q[1],A,2)+arco(O,Q[0],Q[1],30,A)+pt(*O,N,3.6)+t(200,150,'O',N))
def dron():
    p,q,r=(110,40),(110,225),(300,225)
    return svg(420,262,ln(30,225,390,225,G,2)+seg(p,q,A,2,RAYA)+seg(p,r,V,2.4)+recto(q,p,r)+t(92,138,'12',A)+t(205,246,'5',N)+t(218,122,'?',R)+pts({'P':(p,0,-12),"P'":(q,-16,20),'Q':(r,14,20)}))
FIG={'exterior':exterior,'exterior70':lambda:exterior('70°'),'alturas':alturas,'casi':lambda:transversal(incl=.035),'alternosx':lambda:transversal('3x + 10','5x − 30'),'colateralesx':lambda:transversal('2x + 20','3x + 10','col'),
 'zigzag':zigzag,'papel':papel,'ext110':ext110,'orden':orden,'tercero':tercero,'dist4':dist4,'rio':rio,'riosol':lambda:rio(True),'tarjetas':tarjetas,'cruz':cruz,'mariposa':mariposa,'isode':isode,'cometa':cometa,'hexagono':hexagono,'parang':parang,'paref':paref,'escalera':escalera,'escaleranum':lambda:escalera(True),'varignon':varignon,'cuaderno':cuaderno,'tales':tales,'pizza':pizza,'plato':plato,'tri':plato,'cuerda':cuerda,'diametro':diametro,'rectcirc':rectcirc,'tierra':tierra,'cubo':cubo,'helado':helado,'bus':bus,'maleta':maleta,'puerta':puerta,'dron':dron,'multiplos6':lambda:conj('múltiplos de 6','pares','4',''),'primos':primos,'cadena':cadena,'obtuso':obtuso,'octagono':octagono}
