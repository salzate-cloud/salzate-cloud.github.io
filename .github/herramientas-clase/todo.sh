set -e
R=/home/claude/salzate-cloud.github.io/geometria-basica
cd /home/claude/herr; python3 construye.py /home/claude/orig $R
python3 notacion.py $R/clase/semana${SEM:-*}.html $R/en/clase/semana${SEM:-*}.html
python3 coloca.py $R
python3 - <<'P'
import re,glob,hashlib
R='/home/claude/salzate-cloud.github.io/geometria-basica/'
v=hashlib.md5(open(R+'clase/assets/clase.js','rb').read()+b''.join(open(x,'rb').read() for x in sorted(glob.glob(R+'clase/assets/escenas*.js')))+open(R+'clase/assets/escenas.css','rb').read()+open(R+'clase/assets/clase-base.css','rb').read()+open(R+'clase/assets/geo.js','rb').read()+open(R+'clase/assets/pizarra.js','rb').read()).hexdigest()[:8]
for f in glob.glob(R+'clase/semana*.html')+glob.glob(R+'en/clase/semana*.html'):
    s=open(f).read(); s=re.sub(r'(clase(?:-base)?\.(?:js|css)|/escenas(?:-\d\d)?\.(?:js|css)|/geo\.js|/geo3d\.js|/pizarra\.js)\?v=\w+',r'\1?v='+v,s); open(f,'w').write(s)
P
