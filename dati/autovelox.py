# Autovelox fissi in Italia da OpenStreetMap: [lon, lat, limite, sensi di marcia controllati]
# Uso: python dati/autovelox.py estratto.osm.pbf autovelox.json
import sys,re,json,math,datetime,osmium
lim=lambda t:int(m[0]) if (m:=re.match(r'\d+',t.get('maxspeed',''))) else 0
pos,cam,rel,vie={},{},[],{}
class L(osmium.SimpleHandler):
    def node(s,n):
        if n.location.valid(): pos[n.id]=(n.location.lon,n.location.lat)
        if n.tags.get('highway')=='speed_camera': cam[n.id]=[lim(n.tags),set()]
    def way(s,w): vie[w.id]=[n.ref for n in w.nodes]
    def relation(s,r):
        if r.tags.get('enforcement') in('maxspeed','average_speed'): rel.append((lim(r.tags),[(m.type,m.ref,m.role) for m in r.members]))
L().apply_file(sys.argv[1])
def verso(a,b):
    r=math.pi/180;return round((math.atan2((b[0]-a[0])*math.cos((a[1]+b[1])/2*r),b[1]-a[1])/r+360)%360)
for v,ms in rel: # la relazione dice da dove a dove passa il traffico controllato
    p=lambda ruolo:[pos[i] for t,i,x in ms if t=='n' and x==ruolo and i in pos]
    dev=[i for t,i,x in ms if t=='n' and x=='device' and i in pos]
    for d in dev:
        c=cam.setdefault(d,[v,set()]);c[0]=c[0] or v
        for f in p('from'):
            for g in p('to') or [pos[d]]:
                if f!=g: c[1].add(verso(f,g))
out=sorted([round(pos[i][0],5),round(pos[i][1],5),v]+([sorted(s)] if s else []) for i,(v,s) in cam.items() if i in pos)
assert len(out)>500,len(out)
json.dump(dict(data=datetime.date.today().isoformat(),fonte='© OpenStreetMap contributors, ODbL',punti=out),open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'autovelox,',sum(len(o)>3 for o in out),'con senso di marcia')
