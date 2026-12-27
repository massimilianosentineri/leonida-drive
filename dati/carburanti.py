# Prezzi dei carburanti dagli open data del Ministero (MIMIT): [lon, lat, marchio, dove, benzina, gasolio, gpl, metano] in millesimi di euro
# Uso: python dati/carburanti.py anagrafica.csv prezzi.csv carburanti.json
import sys,json,datetime,re
def righe(f):
    b=open(f,'rb').read()
    try: t=b.decode('utf-8-sig')
    except UnicodeDecodeError: t=b.decode('latin-1')
    r=t.splitlines();sep='|' if r[1].count('|')>r[1].count(';') else ';'
    h=[x.strip().strip('"').lower() for x in r[1].split(sep)]
    for l in r[2:]:
        c=[x.strip().strip('"') for x in l.split(sep)]
        if len(c)==len(h): yield dict(zip(h,c))
TIPI={'benzina':0,'gasolio':1,'gpl':2,'metano':3}
oggi=datetime.datetime.now();P={}
for r in righe(sys.argv[2]):
    k=TIPI.get(r['desccarburante'].lower())
    if k is None: continue
    try: v=round(float(r['prezzo'].replace(',','.'))*1000);d=datetime.datetime.strptime(r['dtcomu'][:10],'%d/%m/%Y')
    except ValueError: continue
    if not 300<v<4000 or (oggi-d).days>8: continue # prezzi vecchi o sbagliati
    s=r['isself']=='1';p=P.setdefault(r['idimpianto'],[None]*4)
    if p[k] is None or (s,-v)>(p[k][0],-p[k][1]): p[k]=(s,v) # self se c'è, altrimenti servito
out=[]
for r in righe(sys.argv[1]):
    p=P.get(r['idimpianto'])
    if not p: continue
    try: y,x=float(r['latitudine']),float(r['longitudine'])
    except ValueError: continue
    if not(35<y<47.5 and 6<x<19): continue
    dove=re.sub(r'\s+',' ',r['indirizzo']).title()[:46]+', '+r['comune'].title()
    out.append([round(x,5),round(y,5),r['bandiera'],dove]+[a[1] if a else 0 for a in p])
assert len(out)>8000,len(out)
json.dump(dict(data=oggi.date().isoformat(),fonte='MIMIT, Osservaprezzi carburanti (IODL 2.0)',punti=sorted(out)),open(sys.argv[3],'w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'distributori')
