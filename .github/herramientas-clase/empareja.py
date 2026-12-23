import re,glob,json,difflib
from bs4 import BeautifulSoup
R='/home/claude/orig/'
def txt(e):
    e=BeautifulSoup(str(e),'html.parser')
    for k in e.select('.katex'):
        a=k.select_one('annotation'); k.replace_with(' '+(a.text if a else '')+' ')
    return re.sub(r'\s+',' ',e.get_text(' ')).strip()
L={}
for c in range(13):
    b=BeautifulSoup(open(R+'cap%02d.html'%c),'html.parser')
    for e in b.select('[id^=e]'):
        if re.fullmatch(r'e\d+-\d+-\d+',e['id']):
            bb=e.select_one('.bbody') or e; L[e['id']]=(e.get('class'),txt(e.select_one('.btit') or ''),txt(bb),c)
if __name__=='__main__':
    print(len(L),list(L.items())[:2]); M={};mal=[]
    for f in sorted(glob.glob(R+'clase/semana*.html')):
        b=BeautifulSoup(open(f),'html.parser')
        for i,s in enumerate(b.select('section.slide')):
            k=s.select_one('.caja[id]')
            if not k: continue
            d=k.select_one('.bbody'); [x.decompose() for x in d.select('details')]; t=txt(d); c=int(k['id'].split('-')[0][1:])
            nom=txt(k.select_one('.bnom') or '').strip(' ·')
            best=max(((difflib.SequenceMatcher(None,t[:500],v[2][:500],autojunk=False).ratio()+(.25 if nom and nom.lower() in v[1].lower() else 0),q) for q,v in L.items() if v[3]==c),default=(0,''))
            M[k['id']]=best[1] if best[0]>.55 else None
            if best[1]!=k['id'] or best[0]<.75: print(f[-7:-5],i+1,k['id'],nom[:40],'->',best[1],L[best[1]][1][:60],round(best[0],2))
    json.dump(M,open('/home/claude/herr/pareja.json','w'))
