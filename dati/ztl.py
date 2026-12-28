# Zone a traffico limitato in Italia da OpenStreetMap: contorni semplificati
# Uso: python dati/ztl.py zone.geojson ztl.json
import sys,json,math,datetime,collections
def semplifica(p,tol): # Douglas-Peucker, in metri
    k=math.cos(math.radians(p[0][1]));q=[(x*111320*k,y*110540) for x,y in p];tieni={0,len(p)-1};pila=[(0,len(p)-1)]
    if q[0]==q[-1]: # anello chiuso: parte dal punto più lontano
        m=max(range(len(q)),key=lambda i:math.dist(q[0],q[i]));tieni.add(m);pila=[(0,m),(m,len(p)-1)]
    while pila:
        a,b=pila.pop();best,ib=0,None
        for i in range(a+1,b):
            (x,y),(x1,y1),(x2,y2)=q[i],q[a],q[b];dx,dy=x2-x1,y2-y1;l=dx*dx+dy*dy
            t=max(0,min(1,((x-x1)*dx+(y-y1)*dy)/l)) if l else 0;d=math.hypot(x-x1-t*dx,y-y1-t*dy)
            if d>best: best,ib=d,i
        if best>tol: tieni.add(ib);pila+=[(a,ib),(ib,b)]
    return[[round(p[i][0],5),round(p[i][1],5)] for i in sorted(tieni)]
out,visti=[],set()
for f in json.load(open(sys.argv[1]))['features']:
    t,g=f['properties'],f['geometry']
    if t.get('boundary')!='limited_traffic_zone': continue
    for pol in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']] if g['type']=='Polygon' else []):
        a=semplifica(pol[0],6)
        if len(a)<4 or str(a) in visti: continue
        visti.add(str(a));out.append([t.get('name') or t.get('description') or 'ZTL',t.get('opening_hours') or t.get('motor_vehicle:conditional') or t.get('access:conditional') or '',a])
print(len(out),'zone,',sum(bool(z[1]) for z in out),'con orari,',sum(len(z[2]) for z in out),'punti')
for z in out: print(z[0][:60],'|',z[1][:80],'|',z[2][0],len(z[2]))
json.dump(dict(data=datetime.date.today().isoformat(),fonte='© OpenStreetMap contributors, ODbL',zone=out),open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))
