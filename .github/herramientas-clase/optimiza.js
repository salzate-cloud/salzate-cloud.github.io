()=>{
 // Coloca cada etiqueta en el sitio libre más cercano a su posición original.
 const res=[];
 document.querySelectorAll('svg.actfig').forEach((v,iv)=>{
  const G=[...v.querySelectorAll('g.etq')]; if(!G.length) return;
  const enAct=!!v.closest('.act');
  const vb=v.getAttribute('viewBox').split(/[ ,]+/).map(Number);
  const W=enAct?380:530,H=enAct?430:500, esc=Math.min(W/vb[2],H/vb[3]);
  const E=G.map(g=>{const d=g.dataset,pal=d.pal==='1',fs=+d.fs;let q=(pal?19:fs>=14?25:22)/esc; q=Math.max(fs*.95,Math.min(fs*1.7,q)); if(G.length>16)q=Math.min(q,fs*1.3);
    return {g,x:+d.x,y:+d.y,an:d.an,w:+d.w,h:+d.h,p:+d.p,fs:q,fmin:Math.min(q,fs*.9),dx:0,dy:0,pal,rot:d.tr||''}});
  E.forEach(e=>{const m=vb[2]*.97; if(e.w*e.fs>m)e.fs=m/e.w; e.fmin=Math.min(e.fmin,e.fs)});
  const caja=(e,dx,dy,fs)=>{const w=e.w*fs,x0=e.x+dx-(e.an==='middle'?w/2:e.an==='end'?w:0);return[x0,e.y+dy-e.h*fs,x0+w,e.y+dy+e.p*fs]};
  // obstáculos: trazos muestreados y puntos
  const O=[],R=[],inv=v.getScreenCTM()?null:null;
  [...v.querySelectorAll('line,circle,path,polyline,polygon,rect,ellipse')].forEach(el=>{
    if(el.closest('defs')||el.closest('g.etq')||el.closest('clipPath,mask'))return;
    const at=n=>{let k=el;while(k&&k!==v){const z=k.getAttribute(n);if(z!==null)return z;k=k.parentNode}return null};
    const st=at('stroke'),so=+(at('stroke-opacity')??1)*(+(at('opacity')??1)),sw=+(at('stroke-width')??1);
    const pt=el.tagName==='circle'&&el.r.baseVal.value<5.2;
    let L=0;try{L=el.getTotalLength()}catch(e){} if(!L||!isFinite(L))return;
    if(!pt&&(!st||st==='none'||/#fff|white/i.test(st)))return;
    const tenue=so<.35||/#e[0-9a-f]e|#d[0-9a-f]d|linea/i.test(st||'');
    let M=null;{let k=el;const T=[];while(k&&k!==v){const b=k.transform&&k.transform.baseVal.consolidate();if(b)T.unshift(b.matrix);k=k.parentNode}T.forEach(m=>M=M?M.multiply(m):m)}
    const n=Math.max(4,Math.min(900,Math.ceil(L/1)));
    for(let i=0;i<=n;i++){let p=el.getPointAtLength(L*i/n);if(M)p=p.matrixTransform(M);O.push([p.x,p.y,pt?3:tenue?.15:1,pt?1:sw/2])}
    if(el.getAttribute('marker-end')){const a=el.getPointAtLength(L),b=el.getPointAtLength(Math.max(0,L-7*sw)),k=6.3*sw/Math.max(.01,Math.hypot(a.x-b.x,a.y-b.y));for(let q=0;q<=1;q+=.25)for(const s of[-.5,0,.5]){const nx=-(a.y-b.y),ny=a.x-b.x;O.push([a.x+(b.x-a.x)*k*q+nx*s*q*.9,a.y+(b.y-a.y)*k*q+ny*s*q*.9,1.5,1])}}
    if(el.tagName==='rect'&&L>40){const b=el.getBBox();R.push([b.x,b.y,b.x+b.width,b.y+b.height])}
  });
  const coste=(e,dx,dy,fs)=>{const b=caja(e,dx,dy,fs),m=fs*.09;let t=0;
    for(const o of O){const z=m+o[3];if(o[0]>b[0]-z&&o[0]<b[2]+z&&o[1]>b[1]-z&&o[1]<b[3]+z)t+=o[2]*(o[0]>b[0]&&o[0]<b[2]&&o[1]>b[1]&&o[1]<b[3]?1:.5)}
    let s=0;for(const f of E){if(f===e)continue;const c=caja(f,f.dx,f.dy,f.fs),ax=Math.min(b[2],c[2])-Math.max(b[0],c[0])+fs*.22,ay=Math.min(b[3],c[3])-Math.max(b[1],c[1])+fs*.12;if(ax>0&&ay>0)s+=12+ax*ay*.6}
    const P=5;let f=0;f+=Math.max(0,vb[0]-P-b[0])+Math.max(0,b[2]-vb[0]-vb[2]-P)+Math.max(0,vb[1]-P-b[1])+Math.max(0,b[3]-vb[1]-vb[3]-P);
    return t*2.2+s+f*6};
  const pen=(e,dx,dy,fs)=>{const d=Math.hypot(dx,dy)/e.fs0;return d*(e.pal||e.w>3?1.6:3.4)+(d>1.35&&!(e.w>3)?(d-1.35)*14:0)+(1-fs/e.fs0)*14};
  E.forEach(e=>e.fs0=e.fs);
  // las etiquetas cortas crecen alejándose: corregir el centro óptico no hace falta, solo si chocan
  for(let v0=0;v0<5;v0++){let cambio=false;
   for(const e of E.slice().sort((a,b)=>a.w-b.w)){
    if(e.rot)continue;
    const c0=coste(e,e.dx,e.dy,e.fs);if(c0<.4&&v0>0)continue;if(c0<.4)continue;
    let mj=[c0+pen(e,e.dx,e.dy,e.fs),e.dx,e.dy,e.fs];const rm=(e.w>3?3.6:2.1)*e.fs0;
    for(const k of[1,.92,.84,.76]){const fs=Math.max(e.fs0*k,Math.min(e.fmin,e.fs0));
     for(let r=0;r<=rm;r+=e.fs0*.12)for(let a=0;a<(r?32:1);a++){const dx=r*Math.cos(a*Math.PI/16),dy=r*Math.sin(a*Math.PI/16),q=pen(e,dx,dy,fs);if(q>=mj[0])continue;const c=coste(e,dx,dy,fs)+q;if(c<mj[0]-1e-6)mj=[c,dx,dy,fs]}}
    if(mj[1]!==e.dx||mj[2]!==e.dy||mj[3]!==e.fs){[,e.dx,e.dy,e.fs]=mj;cambio=true}
   } if(!cambio)break}
  // ampliar el lienzo si algo queda justo
  let b=[vb[0],vb[1],vb[0]+vb[2],vb[1]+vb[3]];E.forEach(e=>{const c=caja(e,e.dx,e.dy,e.fs);b=[Math.min(b[0],c[0]-3),Math.min(b[1],c[1]-3),Math.max(b[2],c[2]+3),Math.max(b[3],c[3]+3)]});
  v.querySelectorAll('circle,polygon').forEach(el=>{if(el.closest('defs,mask,clipPath'))return;const q=el.getBBox();if(q.width>vb[2]*1.7||q.height>vb[3]*1.7)return;b=[Math.min(b[0],q.x-3),Math.min(b[1],q.y-3),Math.max(b[2],q.x+q.width+3),Math.max(b[3],q.y+q.height+3)]});
  const s=v.closest('.slide');
  res.push({iv,n:[...document.querySelectorAll('.slide')].indexOf(s)+1,aria:v.getAttribute('aria-label'),vb:[b[0],b[1],b[2]-b[0],b[3]-b[1]].map(z=>+z.toFixed(1)),
   L:E.map(e=>{const c=caja(e,e.dx,e.dy,e.fs);return{x:+c[0].toFixed(2),y:+(e.y+e.dy).toFixed(2),fs:+e.fs.toFixed(2),r:+coste(e,e.dx,e.dy,e.fs).toFixed(1),t:e.g.dataset.tex,d:+(Math.hypot(e.dx,e.dy)/e.fs0).toFixed(2)}})});
 });
 return res}
