# Stop e semafori in Italia da OpenStreetMap, con il verso di marcia a cui valgono
# Uso: python dati/segnali.py strade.osm.pbf segnali/      (strade.osm.pbf: solo strade per auto, con i loro nodi)
# Un file per ogni riquadro di mezzo grado, x_y.json: numeri a tre a tre [lon, lat, codice]
# lon e lat in centomillesimi di grado dall'angolo del riquadro; codice = tipo*1000 + verso (999 = tutti), tipo 1 stop, 2 semaforo
import sys,os,json,math,collections,osmium
def tipo(t):
    h=t.get('highway')
    if h=='stop': return 1
    if h=='traffic_signals' or h=='crossing' and (t.get('crossing') in('traffic_signals','signals') or t.get('crossing:signals')=='yes'): return 2
seg={}
class A(osmium.SimpleHandler): # segnali
    def node(s,n):
        k=tipo(n.tags) if n.tags else None
        if k: seg[n.id]=(k,n.tags.get('traffic_signals:direction') or n.tags.get('direction') or '',n.tags.get('stop')=='all')
vie=[]
class B(osmium.SimpleHandler): # strade che contengono un segnale
    def way(s,w):
        r=[n.ref for n in w.nodes]
        if not any(i in seg for i in r): return
        o=w.tags.get('oneway');vie.append((r,-1 if o=='-1' else 1 if o in('yes','1','true') or w.tags.get('junction') in('roundabout','circular') or w.tags.get('highway')=='motorway' else 0))
pos,vic={},collections.defaultdict(set)
class C(osmium.SimpleHandler): # posizione e strade che si toccano nei nodi che servono
    def node(s,n):
        if n.id in serve: pos[n.id]=(n.location.lon,n.location.lat)
    def way(s,w):
        r=[n.ref for n in w.nodes]
        for i,a in enumerate(r):
            if a in serve: vic[a].update(r[max(0,i-1):i]+r[i+1:i+2])
A().apply_file(sys.argv[1]);B().apply_file(sys.argv[1])
serve={i for r,_ in vie for i in r}
C().apply_file(sys.argv[1])
def m(a,b): k=math.cos(math.radians(a[1]));return math.hypot((b[0]-a[0])*111320*k,(b[1]-a[1])*110540)
def verso(a,b): k=math.cos(math.radians(a[1]));return round(math.degrees(math.atan2((b[0]-a[0])*k,b[1]-a[1])))%360
def incrocio(da,a): # metri fino al primo incrocio andando da "da" verso "a"
    d=0
    while d<70:
        d+=m(pos[da],pos[a])
        if len(vic[a])>2: return d
        p=[x for x in vic[a] if x!=da and x in pos]
        if not p: return 1e9
        da,a=a,p[0]
    return 1e9
su=collections.defaultdict(list)
for r,o in vie:
    for i,a in enumerate(r):
        if a in seg: su[a].append((r[i-1] if i else None,r[i+1] if i+1<len(r) else None,o))
out=collections.defaultdict(list);n=collections.Counter()
for a,l in su.items():
    k,d,tutti=seg[a]
    if a not in pos: continue
    versi=set();bivio=len(vic[a])>2
    if tutti or bivio and k==2: versi={999}
    elif bivio: n['stop su un incrocio, verso ignoto']+=1;continue
    else:
        for p,q,o in l:
            avanti=lambda:verso(pos[a],pos[q]) if q in pos and not p else verso(pos[p],pos[a]) if p in pos else None
            indietro=lambda:verso(pos[a],pos[p]) if p in pos and not q else verso(pos[q],pos[a]) if q in pos else None
            if o: versi.add(avanti() if o>0 else indietro())
            elif d=='forward': versi.add(avanti())
            elif d=='backward': versi.add(indietro())
        versi.discard(None)
        if len(l)>1 and len(versi)>1 and all(o for _,_,o in l): versi={min(versi)}
        if not versi and d!='both':
            v=sorted((incrocio(a,x),x) for x in vic[a] if x in pos) # senza indicazioni vale verso l'incrocio più vicino
            if v and v[0][0]<1e9 and (len(v)<2 or v[1][0]>v[0][0]*1.3):
                altro=[x for _,x in v if x!=v[0][1]];versi={verso(pos[altro[0]],pos[a]) if altro else verso(pos[a],pos[v[0][1]])}
        if not versi:
            if k==1: n['stop senza verso']+=1;continue
            versi={999}
    x,y=pos[a];cx,cy=math.floor(x*2),math.floor(y*2)
    for v in versi: out[cx,cy]+=[round((x-cx/2)*1e5),round((y-cy/2)*1e5),k*1000+v];n[('','stop','semafori')[k]]+=1
print(dict(n),len(out),'riquadri')
if __name__=='__main__':
    os.makedirs(sys.argv[2],exist_ok=True)
    for (x,y),l in out.items(): json.dump(l,open(f'{sys.argv[2]}/{x}_{y}.json','w'),separators=(',',':'))
