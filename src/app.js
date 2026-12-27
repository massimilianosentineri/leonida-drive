/* ---------- Avvio e stato ---------- */
const $=i=>document.getElementById(i),DEMO=!!document.querySelector('meta[name=demo]'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('lido-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('lido-'+k,JSON.stringify(v));return true}catch{return false}}};
const FC=f=>({type:'FeatureCollection',features:f}),PT=(p,props)=>({type:'Feature',properties:props,geometry:{type:'Point',coordinates:p}});
const START=DEMO?{center:[7.4213,43.7352],zoom:16.1,pitch:62,bearing:-38}:{center:[12.4922,41.8902],zoom:15.6,pitch:60,bearing:-25};
let theme=THEMES[store.get('theme','tramonto')]?store.get('theme','tramonto'):'tramonto';
let custom=store.get('icons',{}),imgs={},gsize=store.get('size',100),saved=store.get('saved',[]),filter=null,sel=null,route=null,me=null,follow=false,drive=null,demo=null,map;

const dist=(a,b)=>{const r=Math.PI/180,x=(b[0]-a[0])*r*Math.cos((a[1]+b[1])/2*r),y=(b[1]-a[1])*r;return Math.hypot(x,y)*6371000};
const brg=(a,b)=>{const r=Math.PI/180;return(Math.atan2((b[0]-a[0])*Math.cos((a[1]+b[1])/2*r),b[1]-a[1])/r+360)%360};
const fmtD=m=>m<950?`${Math.max(10,Math.round(m/10)*10)} m`:`${(m/1000).toLocaleString('it-IT',{maximumFractionDigits:m<20000?1:0})} km`;
const fmtT=s=>{const m=Math.max(1,Math.round(s/60));return m<60?`${m} min`:`${Math.floor(m/60)} h ${m%60} min`};
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k.filter(x=>x!=null));return e};
let toastT;const toast=(m,ms=3200)=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,ms)};
const svgI=(d,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const X='M5 5l14 14M19 5L5 19';

/* ---------- Icone: originali o tue ---------- */
const opt=id=>({...custom[id],img:imgs[id]});
const loadImg=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src});
const badge=(id,css=40)=>{const c=drawIcon(CAT[id]||CAT.arrivo,opt(id),2);c.style.cssText=`width:${css}px;height:${css*IH/IW}px`;return c};
function mapImage(id){const c=drawIcon(CAT[id],opt(id));return c.getContext('2d').getImageData(0,0,IW,IH)}
function refreshIcon(id){if(map?.hasImage('i-'+id))map.updateImage('i-'+id,mapImage(id));if(id==='tu')paintMe();chips()}
async function loadCustom(){await Promise.all(Object.entries(custom).map(async([id,o])=>{if(o.src&&CAT[id])try{imgs[id]=await loadImg(o.src)}catch{}}))}
async function fileToSrc(f){ // qualsiasi immagine diventa un PNG di 256 px al massimo, con la trasparenza
 const u=URL.createObjectURL(f);try{const i=await loadImg(u),w=i.naturalWidth||256,h=i.naturalHeight||256,k=256/Math.max(w,h),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/png')}finally{URL.revokeObjectURL(u)}}
function keep(){if(!store.set('icons',custom))toast('Spazio esaurito su questo dispositivo: esporta il set per non perderlo')}
async function setFile(id,f){try{const src=await fileToSrc(f);custom[id]={mode:'pin',...custom[id],src};imgs[id]=await loadImg(src);keep();refreshIcon(id);return true}catch{return false}}
function resetIcon(id){delete custom[id];delete imgs[id];keep();refreshIcon(id)}

/* ---------- Mappa ---------- */
const state=()=>({size:gsize,filter,route:route?{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:route.coords}}:FC([]),
 alt:FC(route&&!drive&&routes.length>1?routes.flatMap((x,i)=>x===route?[]:[{type:'Feature',properties:{i},geometry:{type:'LineString',coordinates:x.coords}}]):[]),
 cams:FC(Array.isArray(route?.cams)?route.cams.map(c=>PT(c.at,{icon:'i-autovelox',k:.95})):[]),acc:ring(),
 saved:FC(saved.map(s=>PT(s.at,{...s,icon:'i-salvati',k:.8}))),sel:FC(sel?[PT(sel.at,{icon:'i-'+(sel.cat||'arrivo'),k:1.35})]:[])});
const src=()=>DEMO?{type:'vector',tiles:['demo://{z}/{x}/{y}'],minzoom:0,maxzoom:14,attribution:'<a href="https://openmaptiles.org/">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'}
 :{type:'vector',url:'https://tiles.openfreemap.org/planet',attribution:'<a href="https://openfreemap.org">OpenFreeMap</a> <a href="https://openmaptiles.org/">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'};
const restyle=()=>map.setStyle(mapStyle(THEMES[theme],src(),state()));
const push=()=>{const s=state();for(const k of['route','alt','cams','acc','saved','sel'])map.getSource(k)?.setData(s[k])};
function skin(){document.documentElement.dataset.map=theme;const T=THEMES[theme];$('haze').style.background=`linear-gradient(${T.haze}00,${T.haze}e6 32%,${T.haze}00)`;
 document.querySelector('meta[name=theme-color]').content=T.sky;
 $('theme').innerHTML=theme==='giorno'?'<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/></svg>'
  :theme==='notte'?'<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.500A8.700 8.700 0 0 1 9.500 4 8.700 8.700 0 1 0 20 14.500z"/></svg>'
  :'<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 14a5 5 0 0 1 10 0z"/><path d="M3 18h18M7 21.500h10M12 3.500v2.500M4.500 7.500l1.600 1.600M19.500 7.500l-1.600 1.600"/></svg>';
 $('theme').setAttribute('aria-label',`Luce: ${theme}. Tocca per cambiare`)}
const haze=()=>{ // foschia agganciata all'orizzonte
 const H=innerHeight,p=map.getPitch(),y=H/2+(map.getPadding().top-map.getPadding().bottom)/2-H/2/Math.tan(map.getVerticalFieldOfView()*Math.PI/360)*Math.tan((90-p)*Math.PI/180);
 $('haze').style.transform=`translateY(${Math.round(Math.max(-H*.1,Math.min(y,H))-H*.1)}px)`;$('haze').style.opacity=Math.max(0,Math.min(1,(p-35)/25));$('tilt').setAttribute('aria-pressed',map.getPitch()>20)};

const ring=()=>{if(!me||drive||!(me.acc>12))return FC([]);const[x,y]=me.at,k=me.acc/111320,c=[];for(let i=0;i<=40;i++){const a=i/20*Math.PI;c.push([x+Math.cos(a)*k/Math.cos(y*Math.PI/180),y+Math.sin(a)*k])}return{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[c]}}};
let mark,arrow;
function paintMe(){if(!arrow)return;const c=drawIcon(CAT.tu,opt('tu'),2);const w=drive?74:46;c.style.cssText=`width:${w}px;height:${w*IH/IW}px;display:block`;arrow.replaceChildren(c)}
function setMe(p,heading,acc){me={...me,at:p,heading:heading??me?.heading??0,acc:acc??me?.acc??10};if(!mark){arrow=el('div');paintMe();mark=new maplibregl.Marker({element:arrow,rotationAlignment:'map',pitchAlignment:'map'}).setLngLat(p).addTo(map)}
 mark.setLngLat(p).setRotation(me.heading);if(!drive&&acc!=null)map.getSource('acc')?.setData(ring())}

/* ---------- Posizione ---------- */
let watch;
function locate(fly=true){
 if(DEMO){if(fly)map.flyTo({center:me.at,zoom:16.6,pitch:62,duration:900});toast('Zona di prova: la posizione è simulata');return}
 if(!navigator.geolocation)return toast('Questo browser non dà la posizione');
 follow=fly;$('locate').setAttribute('aria-pressed',true);
 const D=window.DeviceOrientationEvent;if(D?.requestPermission)D.requestPermission().then(r=>r==='granted'&&compass()).catch(()=>{});else compass();
 if(watch!=null){if(me&&fly)map.flyTo({center:me.at,zoom:Math.max(16,map.getZoom()),duration:900});return}
 let first=true,kv=null,prev=null; // filtro: pesa ogni lettura secondo la precisione dichiarata dal telefono
 watch=navigator.geolocation.watchPosition(({coords:c,timestamp:ts})=>{const raw=[c.longitude,c.latitude],a=c.accuracy||20;
  let sp=c.speed,h=c.heading;if(prev){const dt=Math.max(.2,(ts-prev.ts)/1000),m=dist(prev.raw,raw);if(sp==null||isNaN(sp))sp=dt<8&&m>a*.3?Math.min(60,m/dt):0;if((h==null||isNaN(h))&&m>Math.max(6,a*.4))h=brg(prev.raw,raw)}sp=Math.max(0,sp||0);if(h!=null&&(isNaN(h)||sp<1.2))h=null;
  let p=raw;if(kv!=null&&me&&!drive){const dt=Math.max(.2,(ts-prev.ts)/1000);kv+=dt*(sp*sp+2);const k=kv/(kv+a*a);p=[me.at[0]+(raw[0]-me.at[0])*k,me.at[1]+(raw[1]-me.at[1])*k];kv*=1-k;if(dist(p,raw)>a*2){p=raw;kv=a*a}}else kv=a*a;prev={raw,ts};
  if(drive&&!drive.sim){me.speed=sp;me.raw=raw;me.acc=a;drive.fix(raw,a,sp,h)}
  else if(!drive){setMe(p,h??undefined,a);me.speed=sp;me.raw=raw;if(follow)map.easeTo({center:p,...(first?{zoom:16.4,pitch:62}:{}),duration:first?1400:700})}
  if(first)toast(a>150?'Posizione approssimativa. In Impostazioni, Privacy, Localizzazione attiva “Posizione esatta” per Safari.':`Posizione trovata, precisione circa ${Math.round(a)} m`,a>150?7000:3000);first=false},
  e=>{if(e.code!==1&&me)return;if(e.code===1){navigator.geolocation.clearWatch(watch);watch=null;$('locate').setAttribute('aria-pressed',false)}toast(e.code===1?'Posizione bloccata: attivala nelle impostazioni del browser per questo sito':'Posizione non trovata, riprova all’aperto',5000)},{enableHighAccuracy:true,maximumAge:1000,timeout:20000})}
let comp=false;function compass(){if(comp)return;comp=true;const f=e=>{const h=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null);if(h!=null&&me&&!(me.speed>1.2)&&!drive)setMe(me.at,h)};
 addEventListener('ondeviceorientationabsolute'in window?'deviceorientationabsolute':'deviceorientation',f)}

/* ---------- Ricerca ---------- */
let qT,qN=0;
async function search(q,full){
 const n=++qN,c=map.getCenter().toArray();let r=[];
 if(DEMO){const k=q.toLocaleLowerCase('it').normalize('NFD').replace(/\p{M}/gu,'');const hit=s=>s.toLocaleLowerCase('it').normalize('NFD').replace(/\p{M}/gu,'').includes(k);
  r=demo.places.filter(p=>hit(p[0])||hit(CAT[catOf(p[1],p[2])]?.name||'')).map(p=>({name:p[0],cat:catOf(p[1],p[2]),at:[p[3],p[4]]}));
  demo.graph.names.forEach((s,i)=>{if(s&&hit(s)){const e=demo.graph.edges.find(e=>e[4]===i);if(e){const m=Math.floor(e[6].length/4)*2;r.push({name:s,cat:'',sub:'Strada',at:[e[6][m],e[6][m+1]]})}}});
  r.sort((a,b)=>dist(c,a.at)-dist(c,b.at));r=r.slice(0,12)}
 else{const near=`&lon=${c[0].toFixed(3)}&lat=${c[1].toFixed(3)}&zoom=12&location_bias_scale=0.1`,num=q.match(/\b\d{1,4}[a-z]?\b/i)?.[0],isStreet=/^(via|viale|v\.|piazza|piazzale|p\.zza|corso|largo|vicolo|strada|contrada|localit|lungo|salita|calle)/i.test(q);
  const ph=(t,x)=>ask(`https://photon.komoot.io/api/?q=${encodeURIComponent(t)}${near}&limit=8${x}`).then(j=>j.features.map(({properties:p,geometry:g})=>({name:p.name||[p.street,p.housenumber].filter(Boolean).join(' ')||p.city||'Senza nome',cat:catOf(p.osm_value,p.osm_value),road:p.osm_key==='highway'&&!p.housenumber,
   sub:[p.name&&[p.street,p.housenumber].filter(Boolean).join(' '),p.city||p.county,p.countrycode!=='IT'&&p.country].filter(Boolean).join(', '),at:g.coordinates})));
  const no=()=>ask(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&accept-language=it&q=${encodeURIComponent(q)}`).then(j=>j.map(x=>{const a=x.address||{},road=[a.road,a.house_number].filter(Boolean).join(' ');return{name:x.name||road||x.display_name.split(',')[0],cat:catOf(x.type,x.type),road:x.category==='highway',sub:[x.name&&x.name!==a.road?road:'',a.city||a.town||a.village||a.municipality||a.county,a.country_code!=='it'&&a.country].filter(Boolean).join(', '),at:[+x.lon,+x.lat]}}));
  const got=await Promise.allSettled([ph(q,''),...(isStreet?[ph(num?q.replace(num,' ').replace(/\s+/g,' '):q,'&layer=street')]:[]),...(full?[no()]:[])]);
  if(got.every(g=>g.status==='rejected')){if(n===qN){$('hits').replaceChildren(el('p',{textContent:'La ricerca non risponde. Controlla la connessione e riprova.'}));$('hits').hidden=false}return}
  const flat=t=>t.toLocaleLowerCase('it').normalize('NFD').replace(/\p{M}/gu,''),words=flat(q).split(/[^a-z0-9]+/).filter(w=>w.length>1||/\d/.test(w)),seen=new Set;
  const score=p=>{const t=' '+flat(p.name+' '+p.sub).replace(/[^a-z0-9]+/g,' ')+' ';return words.reduce((a,w)=>a+(t.includes(' '+w+' ')?(/^\d/.test(w)?.6:1):t.includes(' '+w)?.5:0),0)};
  r=got.flatMap(g=>g.value||[]).map((p,k)=>({...p,s:score(p)-Math.min(.9,Math.log10(1+dist(c,p.at)/1000)*.3)-k*.01})).sort((a,b)=>b.s-a.s).filter(p=>{const k=flat(p.name+'|'+p.sub);return seen.has(k)?false:seen.add(k)}).slice(0,9);
  if(num&&isStreet)r.forEach(p=>{if(p.road)p.sub+=`, civico ${num} non segnato sulla mappa`})}
 if(n!==qN)return;
 $('hits').replaceChildren(...(r.length?r.map(p=>{const b=el('button',{},badge(p.cat||'arrivo',34),el('span',{},el('b',{textContent:p.name}),el('small',{textContent:[p.sub||CAT[p.cat]?.name,fmtD(dist(me?.at||c,p.at))].filter(Boolean).join(', ')})));b.onclick=()=>{$('hits').hidden=true;$('q').blur();pick(p,true)};return b}):[el('p',{textContent:`Nessun risultato per “${q}”. Prova con un nome più corto.`})]));
 $('hits').hidden=false}

/* ---------- Scheda del posto ---------- */
const sheet=(...k)=>{k=k.filter(Boolean);$('sheet').replaceChildren(...k);$('sheet').hidden=!k.length;lift()};
const lift=()=>{const h=$('sheet').hidden?0:$('sheet').offsetHeight+10,wide=innerWidth>=820,tall=!wide&&h>innerHeight*.4;$('side').style.visibility=tall?'hidden':'';if(tall)$('zone').classList.remove('on');$('side').style.bottom=$('zone').style.bottom=wide||!h?'':`calc(var(--b) + ${h+36}px)`};
const closeB=f=>{const b=el('button',{className:'x',innerHTML:svgI(X,18),onclick:f});b.setAttribute('aria-label','Chiudi');return b};
const isSaved=p=>saved.findIndex(s=>dist(s.at,p.at)<8&&s.name===p.name);
function pick(p,fly){sel=p;route=null;routes=[];planN++;push();
 const from=me?.at,save=el('button',{className:'act'}),go=el('button',{className:'act hot go',textContent:'Portami qui'});
 const lab=()=>save.textContent=isSaved(p)<0?'Salva':'Salvato';lab();
 save.onclick=()=>{const i=isSaved(p);i<0?saved.push({name:p.name,cat:p.cat||'',at:p.at}):saved.splice(i,1);store.set('saved',saved);lab();push()};
 go.onclick=()=>plan(p);
 const sub=el('small',{textContent:[p.sub||CAT[p.cat]?.name,from&&`a ${fmtD(dist(from,p.at))}`].filter(Boolean).join(', ')});
 sheet(el('div',{className:'pick'},badge(p.cat||'arrivo',50),el('div',{},el('h2',{textContent:p.name}),sub),closeB(()=>{sel=null;push();sheet()})),el('div',{className:'row'},go,save));
 if(p.pin&&!DEMO)fetch(`https://photon.komoot.io/reverse?lon=${p.at[0]}&lat=${p.at[1]}`).then(r=>r.json()).then(j=>{const q=j.features?.[0]?.properties;if(q&&sel===p)sub.textContent=[[q.street||q.name,q.housenumber].filter(Boolean).join(' '),q.city].filter(Boolean).join(', ')}).catch(()=>{});
 if(fly)map.flyTo({center:p.at,zoom:Math.max(16.4,map.getZoom()),pitch:Math.max(50,map.getPitch()),duration:reduce?0:1300,padding:{bottom:120}})}

/* ---------- Percorso: opzioni, servizi, alternative ---------- */
const nav={mode:'auto',tolls:false,highways:false,ferry:false,voice:true,cams:true,...store.get('nav',{})};
const MODES={auto:['Auto','In auto','routed-car'],bicycle:['Bici','In bici','routed-bike'],pedestrian:['A piedi','A piedi','routed-foot']};
const TURN={'sharp right':'Svolta decisa a destra','right':'Svolta a destra','slight right':'Tieni la destra','straight':'Prosegui dritto','slight left':'Tieni la sinistra','left':'Svolta a sinistra','sharp left':'Svolta decisa a sinistra','uturn':'Fai inversione'};
const say=s=>{const on=s.name?` in ${s.name}`:'';if(s.type==='arrive')return`Arrivo a ${route?.to?.name||'destinazione'}`;if(s.text)return s.text.replace(/\.$/,'');if(s.type==='depart')return`Parti${on}`;
 if(/roundabout|rotary/.test(s.type)&&!/^exit/.test(s.type))return`Alla rotonda${s.exit?` prendi la ${s.exit}ª uscita`:' prosegui'}${on}`;return(TURN[s.mod]||'Prosegui')+on};
const ARR={'sharp right':'M7 20V6l10 10M17 9v7h-7','right':'M6 20v-8a3 3 0 0 1 3-3h10M14 4l5 5-5 5','slight right':'M8 20v-7l8-8M9.500 5H16v6.500','straight':'M12 20V4M6 10l6-6 6 6','slight left':'M16 20v-7L8 5M14.500 5H8v6.500','left':'M18 20v-8a3 3 0 0 0-3-3H5M10 4L5 9l5 5','sharp left':'M17 20V6L7 16M7 9v7h7','uturn':'M17 20V9a5 5 0 0 0-10 0v8M3 13l4 4 4-4',arrive:'M6 21V4l12 4.500L6 13',round:'M12 21v-5M12 16a4.500 4.500 0 1 1 4.300-3.200M20 9l-3.700 3.900L13 9.500'};
const arrOf=s=>ARR[s.type==='arrive'?'arrive':/roundabout|rotary/.test(s.type)?'round':s.mod]||ARR.straight;
const modOf=a=>{a=(a+540)%360-180;const s=a>0?'right':'left',x=Math.abs(a);return x<22?'straight':x<52?'slight '+s:x<125?s:x<165?'sharp '+s:'uturn'};
const angle=(a,b)=>Math.abs((a-b+540)%360-180);

function localRoute(a,b){ // zona di prova: Dijkstra sul grafo incluso nella pagina
 const E=demo.graph.edges,pt=(e,i)=>[e[6][2*i],e[6][2*i+1]],len=e=>e[6].length/2;
 const near=p=>{let r={d:1e9};E.forEach((e,j)=>{for(let i=0;i<len(e);i++){const d=dist(p,pt(e,i));if(d<r.d)r={d,j,i}}});return r};
 const S=near(a),D=near(b);if(!E.adj){E.adj={};E.forEach((e,j)=>{(E.adj[e[0]]??=[]).push([j,1]);if(!e[2])(E.adj[e[1]]??=[]).push([j,0])})}
 const seg=(e,i,k)=>{const o=[];if(i<=k)for(let n=i;n<=k;n++)o.push(pt(e,n));else for(let n=i;n>=k;n--)o.push(pt(e,n));return o},cost=(c,e)=>{let m=0;for(let i=1;i<c.length;i++)m+=dist(c[i-1],c[i]);return m/(e[3]/3.6)};
 const s=E[S.j],t=E[D.j],best={},from={},Q=[];const put=(n,c,f)=>{if(c<(best[n]??1e9)){best[n]=c;from[n]=f;Q.push([c,n])}};
 let end={c:1e9};if(S.j===D.j&&(S.i<=D.i||!s[2])){const c=seg(s,S.i,D.i);end={c:cost(c,s),parts:[[c,s]]}}
 let q=seg(s,S.i,len(s)-1);put(s[1],cost(q,s),{c:q,e:s});if(!s[2]){q=seg(s,S.i,0);put(s[0],cost(q,s),{c:q,e:s})}
 const done={};while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[m][0])m=i;const[c,n]=Q.splice(m,1)[0];if(done[n]||c>end.c)continue;done[n]=1;
  for(const[x,y]of[[t[0],0],[t[1],1]])if(n===x&&(y===0||!t[2])){const g=seg(t,y?len(t)-1:0,D.i),k=c+cost(g,t);if(k<end.c)end={c:k,n,last:[g,t]}}
  for(const[j,f]of E.adj[n]||[]){const e=E[j],g=f?seg(e,0,len(e)-1):seg(e,len(e)-1,0);put(f?e[1]:e[0],c+cost(g,e),{c:g,e,p:n})}}
 if(end.c>=1e9)throw 0;
 let parts=end.parts;if(!parts){parts=[end.last];for(let n=end.n;n!=null;){const f=from[n];parts.unshift([f.c,f.e]);n=f.p}}
 parts=parts.filter(p=>p[0].length>1);if(!parts.length)throw 0;
 const coords=[],steps=[];let at=0,prev=null;
 for(const[c,e]of parts){const nm=demo.graph.names[e[4]];if(!prev)steps.push({type:'depart',name:nm,at:0});else{const a=brg(prev.at(-2),prev.at(-1)),m=modOf(brg(c[0],c[1])-a);if((nm!==steps.at(-1).name&&m!=='straight')||!/straight|slight/.test(m))steps.push({type:'turn',mod:m,name:nm,at});else steps.at(-1).name||=nm}
  for(let i=1;i<c.length;i++)at+=dist(c[i-1],c[i]);coords.push(...(coords.length?c.slice(1):c));prev=c}
 steps.push({type:'arrive',at});return{coords,steps,distance:at,duration:end.c}}
function decode6(s){const o=[];let i=0,la=0,lo=0;const n=()=>{let r=0,k=0,b;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<k;k+=5}while(b>=32);return r&1?~(r>>1):r>>1};while(i<s.length){la+=n();lo+=n();o.push([lo/1e6,la/1e6])}return o}
const VT={1:'d',2:'d',3:'d',4:'a',5:'a',6:'a',9:'slight right',10:'right',11:'sharp right',12:'uturn',13:'uturn',14:'sharp left',15:'left',16:'slight left',18:'slight right',19:'slight left',20:'slight right',21:'slight left',23:'slight right',24:'slight left',26:'r',37:'slight right',38:'slight left'};
function fromValhalla(t){const coords=t.legs.flatMap(l=>decode6(l.shape)),cum=[0];for(let i=1;i<coords.length;i++)cum.push(cum[i-1]+dist(coords[i-1],coords[i]));
 return{coords,distance:t.summary.length*1000,duration:t.summary.time,toll:!!t.summary.has_toll,highway:!!t.summary.has_highway,ferry:!!t.summary.has_ferry,via:'Valhalla',
  steps:t.legs.flatMap(l=>l.maneuvers).filter(m=>m.type!==27).map(m=>{const k=VT[m.type];return{type:k==='d'?'depart':k==='a'?'arrive':k==='r'?'roundabout':'turn',mod:k&&k.length>1?k:'straight',exit:m.roundabout_exit_count,name:m.street_names?.[0]||'',text:m.instruction,voice:m.verbal_pre_transition_instruction,at:cum[Math.min(m.begin_shape_index,cum.length-1)]}})}}
const ask=async(u,o={},ms=14000)=>{const c=new AbortController,t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{...o,signal:c.signal});return await r.json()}finally{clearTimeout(t)}};
async function getRoutes(a,b,heading){
 if(DEMO)return[localRoute(a,b)];
 const co={};if(nav.mode==='auto'){if(nav.tolls)co.use_tolls=0;if(nav.highways)co.use_highways=0}if(nav.ferry)co.use_ferry=0;
 const from={lat:a[1],lon:a[0]};if(heading!=null&&nav.mode==='auto'){from.heading=Math.round(heading);from.heading_tolerance=60}
 try{const j=await ask('https://valhalla1.openstreetmap.de/route?json='+encodeURIComponent(JSON.stringify({locations:[from,{lat:b[1],lon:b[0]}],costing:nav.mode,costing_options:{[nav.mode]:co},alternates:heading==null?2:0,language:'it-IT',units:'kilometers'})));
  if(!j.trip)throw j;const r=[j.trip,...(j.alternates||[]).map(x=>x.trip)].map(fromValhalla);
  if(nav.tolls)r.sort((x,y)=>x.toll-y.toll);return r}
 catch(e){ // servizio di riserva, senza opzioni
  const j=await ask(`https://routing.openstreetmap.de/${MODES[nav.mode][2]}/route/v1/driving/${a.join()};${b.join()}?overview=full&geometries=geojson&steps=true`),r=j.routes[0];let at=0;
  return[{coords:r.geometry.coordinates,distance:r.distance,duration:r.duration,via:'OSRM',spare:true,steps:r.legs.flatMap(l=>l.steps).map(s=>{const o={type:s.maneuver.type,mod:s.maneuver.modifier,exit:s.maneuver.exit,name:s.name,at};at+=s.distance;return o})}]}}

/* Autovelox fissi segnati su OpenStreetMap lungo il percorso */
const CELL=.5,camKey=p=>Math.floor(p[1]/CELL)+','+Math.floor(p[0]/CELL),nap=ms=>new Promise(r=>setTimeout(r,ms));
let camBox=store.get('cams',{});
async function loadCams(r){r.cams=null;if(DEMO||!nav.cams||nav.mode!=='auto')return;
 const cells=[...new Set(r.coords.map(camKey))],old=Date.now()-14*864e5,todo=cells.filter(k=>!(camBox[k]?.[0]>old));let ok=true;
 for(let i=0;i<todo.length&&ok;i+=16){const part=todo.slice(i,i+16),q='[out:json][timeout:25];('+part.map(k=>{const[a,b]=k.split(',').map(v=>v*CELL);return`node["highway"="speed_camera"](${a},${b},${a+CELL},${b+CELL});`}).join('')+');out;';ok=false;
  for(const wait of[0,2500,6000]){if(wait)await nap(wait);if(route!==r)return;try{const j=await ask('https://overpass.private.coffee/api/interpreter',{method:'POST',body:new URLSearchParams({data:q})},28000);if(!Array.isArray(j.elements)||j.remark)throw 0;
   part.forEach(k=>camBox[k]=[Date.now(),[]]);j.elements.forEach(n=>camBox[camKey([n.lon,n.lat])]?.[1].push([n.lon,n.lat,parseInt(n.tags?.maxspeed)||0]));ok=true;break}catch{}}}
 store.set('cams',camBox);const T=track(r),have=cells.filter(k=>camBox[k]);
 r.cams=!ok&&!have.length?'no':have.flatMap(k=>camBox[k][1]).map(([x,y,max])=>{const m=T.project([x,y]);return{at:[x,y],d:m.d,x:m.x,max}}).filter(c=>c.x<40).sort((a,b)=>a.d-b.d);r.camPart=!ok;
 if(route===r){push();$('camn')&&($('camn').textContent=camText(r))}}
const camText=r=>(r.cams==='no'?'Autovelox: dati non disponibili ora':!r.cams?'Cerco gli autovelox…':r.cams.length?`Autovelox fissi segnalati: ${r.cams.length}`:'Nessun autovelox fisso segnalato')+(r.camPart&&r.cams!=='no'?' (dati incompleti)':'');

/* Geometria del percorso */
function toSeg(p,A,B){const kx=Math.cos(A[1]*Math.PI/180),vx=(B[0]-A[0])*kx,vy=B[1]-A[1],t=Math.max(0,Math.min(1,((p[0]-A[0])*kx*vx+(p[1]-A[1])*vy)/((vx*vx+vy*vy)||1))),q=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];return{x:dist(p,q),t,q}}
function track(r){const c=r.coords,cum=[0];for(let i=1;i<c.length;i++)cum.push(cum[i-1]+dist(c[i-1],c[i]));const tot=cum.at(-1);
 const seg=d=>{let a=1,b=c.length-1;while(a<b){const m=a+b>>1;cum[m]<d?a=m+1:b=m}return a};
 const pos=d=>{d=Math.max(0,Math.min(tot,d));const i=seg(d),t=(d-cum[i-1])/((cum[i]-cum[i-1])||1);return[c[i-1][0]+(c[i][0]-c[i-1][0])*t,c[i-1][1]+(c[i][1]-c[i-1][1])*t]};
 const k=tot/(r.steps.at(-1).at||tot);
 return{r,tot,pos,steps:r.steps.map(s=>({...s,at:s.at*k})),dir:d=>brg(pos(Math.min(d,tot-2)),pos(Math.min(tot,d+16))),
  project(p,from=0,to=tot){let b={x:1e9,d:from};for(let i=Math.max(1,seg(from));i<c.length&&cum[i-1]<=to;i++){const s=toSeg(p,c[i-1],c[i]);if(s.x<b.x)b={x:s.x,d:cum[i-1]+(cum[i]-cum[i-1])*s.t}}return b}}}

/* Scheda del percorso */
let routes=[],planN=0;
async function plan(p){
 if(!me){toast('Prima attiva la posizione con il pulsante a freccia');locate();return}
 const n=++planN,b=$('sheet').querySelector('.go');if(b){b.disabled=true;b.textContent='Calcolo…'}
 let r;try{r=await getRoutes(me.at,p.at)}catch{if(n!==planN)return;if(b){b.disabled=false;b.textContent='Portami qui'}toast(navigator.onLine===false?'Sei senza connessione':`Nessun percorso ${MODES[nav.mode][1].toLowerCase()} trovato fino a qui`);return}
 if(n!==planN||sel!==p)return;routes=r;r.forEach(x=>x.to=p);choose(0,true)}
function choose(i,fit){route=routes[i];const p=route.to;push();if(route.cams===undefined)loadCams(route);
 const tog=(k,t)=>{const b=el('button',{className:'tog',textContent:t,onclick:()=>{nav[k]=!nav[k];store.set('nav',nav);if(k==='cams'){routes.forEach(r=>delete r.cams);choose(i)}else plan(p)}});b.setAttribute('aria-pressed',nav[k]);return b};
 const seg=el('div',{className:'seg'},...Object.entries(MODES).map(([k,[t]])=>{const b=el('button',{textContent:t,onclick:()=>{nav.mode=k;store.set('nav',nav);plan(p)}});b.setAttribute('aria-pressed',nav.mode===k);return b}));seg.setAttribute('role','group');seg.setAttribute('aria-label','Mezzo');
 const fee=r=>r.spare||nav.mode!=='auto'?'':r.toll?', con pedaggio':', senza pedaggi';
 const alts=routes.length>1?el('div',{className:'alts'},...routes.map((r,j)=>{const b=el('button',{onclick:()=>choose(j)},el('b',{textContent:fmtT(r.duration)}),el('span',{textContent:fmtD(r.distance)+fee(r)}));b.setAttribute('aria-pressed',j===i);return b})):null;
 const warn=route.spare&&(nav.tolls||nav.highways||nav.ferry)?'Il servizio principale non risponde: questo percorso ignora le esclusioni.':nav.mode==='auto'&&nav.tolls&&route.toll?'Non c’è un’alternativa ragionevole senza pedaggi: questo percorso ne ha.':nav.mode==='auto'&&nav.highways&&route.highway?'Un tratto di autostrada resta necessario.':nav.ferry&&route.ferry?'Il traghetto resta necessario.':'';
 const go=el('button',{className:'act hot',textContent:'Parti',onclick:()=>startDrive(false)}),sim=el('button',{className:'act'+(DEMO?' hot':''),textContent:DEMO?'Guarda il percorso':'Anteprima',onclick:()=>startDrive(true)});
 const T=track(route);
 sheet(el('div',{className:'pick'},badge(p.cat||'arrivo',50),el('div',{},el('h2',{textContent:`${fmtT(route.duration)}, ${fmtD(route.distance)}`}),el('small',{textContent:`${DEMO?'In auto':MODES[nav.mode][1]} fino a ${p.name}${alts?'':fee(route)}`+(nav.mode==='auto'?', traffico escluso':'')})),closeB(()=>{planN++;pick(p)})),
  DEMO?null:seg,alts,el('div',{className:'row'},DEMO?null:go,sim),DEMO||nav.mode!=='auto'?(DEMO?null:el('div',{className:'togs'},tog('ferry','Evita traghetti'))):el('div',{className:'togs'},tog('tolls','Evita pedaggi'),tog('highways','Evita autostrade'),tog('ferry','Evita traghetti'),tog('cams','Avvisi autovelox')),
  warn?el('p',{className:'warn',textContent:warn}):null,!DEMO&&nav.mode==='auto'&&nav.cams?el('small',{id:'camn',style:'margin-top:8px',textContent:camText(route)}):null,
  el('details',{},el('summary',{textContent:'Tutte le indicazioni'}),el('ol',{},...T.steps.map((s,j)=>el('li',{},el('span',{innerHTML:svgI(arrOf(s),22)}),el('span',{textContent:say(s)}),el('small',{textContent:T.steps[j+1]?fmtD(T.steps[j+1].at-s.at):''}))))),
  DEMO?null:el('small',{style:'margin-top:10px',innerHTML:`Percorso di ${route.via}, server <a style="color:inherit" href="https://routing.openstreetmap.de/about.html">FOSSGIS</a>. Strada sbagliata? <a style="color:inherit" href="https://www.openstreetmap.org/fixthemap">Segnalala</a>`}));
 $('sheet').querySelector('details').ontoggle=lift;
 if(!fit)return;const bb=route.coords.reduce((b,c)=>b.extend(c),new maplibregl.LngLatBounds(route.coords[0],route.coords[0])),wide=innerWidth>=820;
 map.fitBounds(bb,{padding:{top:150,bottom:wide?80:Math.min(innerHeight*.56,$('sheet').offsetHeight+50),left:wide?470:40,right:80},pitch:40,duration:reduce?0:1200,maxZoom:17})}

/* ---------- Voce ---------- */
const spoken=m=>m<950?`${Math.round(m/50)*50||50} metri`:m<1300?'un chilometro':`${(Math.round(m/100)/10).toString().replace('.',',').replace(/,0$/,'')} chilometri`;
function speak(t,now){if(!nav.voice||!('speechSynthesis'in window))return;if(now)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='it-IT';const v=speechSynthesis.getVoices().find(v=>/^it/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}

/* ---------- Guida: camera dietro la freccia ---------- */
function startDrive(sim){
 let T=track(route),d=0,target=0,v=0,fixT=0,acc=0,free=null,off=0,busy=false,tryT=0,b=T.dir(0),z=17.7,raf,last,lock,lastUi=0,weak=false,said=new Set;
 const home=me,to=route.to,foot=nav.mode==='pedestrian'&&!DEMO;
 $('top').hidden=$('side').hidden=true;$('zone').classList.remove('on');$('turn').hidden=false;
 const big=el('b'),sub=el('small'),kmh=el('span',{style:'font-weight:700;white-space:nowrap;align-self:center'}),mute=el('button',{className:'x',onclick:()=>{nav.voice=!nav.voice;store.set('nav',nav);if(!nav.voice)window.speechSynthesis?.cancel();muteI()}}),stop=el('button',{className:'act',textContent:'Fine',onclick:()=>end()});
 const muteI=()=>{mute.innerHTML=svgI(nav.voice?'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18.300 6.200a8 8 0 0 1 0 11.600':'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5',22);mute.setAttribute('aria-label',nav.voice?'Togli la voce':'Attiva la voce')};muteI();mute.style.alignSelf='center';
 sheet(el('div',{id:'hud'},el('div',{style:'flex:1'},big,sub),kmh,mute,stop));stop.style.flex='none';
 const eta=s=>new Date(Date.now()+s*1000).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
 const ui=()=>{const i=Math.max(1,T.steps.findIndex(s=>s.at>d+6)),s=T.steps[i]||T.steps.at(-1),m=Math.max(0,s.at-d),left=T.tot-d,cam=Array.isArray(T.r.cams)&&T.r.cams.find(c=>c.d>d&&c.d-d<Math.max(400,v*20));
  $('turn').innerHTML=svgI(arrOf(s),46);$('turn').append(el('div',{},el('b',{textContent:free?'Fuori percorso':fmtD(m)}),el('span',{textContent:free?(busy?'Ricalcolo…':'Cerco la strada giusta'):say(s)}),weak&&!free&&!sim?el('em',{textContent:'GPS debole, posizione stimata'}):cam?el('em',{textContent:`Autovelox tra ${fmtD(cam.d-d)}${cam.max?`, limite ${cam.max}`:''}`}):null));
  const sec=T.r.duration*left/T.tot;big.textContent=fmtT(sec);sub.textContent=`${fmtD(left)}, arrivo ${eta(sec)}`;kmh.textContent=!sim&&v>1?Math.round(v*3.6)+' km/h':'';
  if(free||sim)return;
  const far=v>19?800:v>9?300:foot?0:200,near=Math.max(foot?15:35,v*6),key=T.steps.indexOf(s);
  if(m<near&&!said.has('n'+key)){said.add('n'+key).add('f'+key);speak(s.type==='arrive'?'Stai per arrivare a destinazione':s.voice||say(s),true)}
  else if(far&&m<far&&m>near*1.6&&!said.has('f'+key)){said.add('f'+key);const t=s.type==='arrive'?'sarai arrivato':say(s);speak(`Tra ${spoken(m)}, ${t[0].toLowerCase()+t.slice(1)}`)}
  if(cam&&!said.has('c'+cam.d)){said.add('c'+cam.d);speak(`Autovelox tra ${spoken(cam.d-d)}${cam.max?`, limite ${cam.max}`:''}`)}};
 const cam=p=>map.jumpTo({center:p,bearing:b,zoom:z,pitch:72,padding:{top:innerHeight*.34,bottom:0,left:0,right:0}});
 const wake=()=>{if(document.visibilityState==='visible')navigator.wakeLock?.request('screen').then(l=>{drive?lock=l:l.release()}).catch(()=>{})};document.addEventListener('visibilitychange',wake);
 const end=msg=>{cancelAnimationFrame(raf);drive=null;lock?.release?.();document.removeEventListener('visibilitychange',wake);paintMe();$('turn').hidden=true;$('top').hidden=$('side').hidden=false;if(sim&&home)setMe(home.at,home.heading,home.acc);map.easeTo({pitch:60,zoom:16.3,padding:{top:0,bottom:0,left:0,right:0},duration:900});pick(to);if(msg){toast(msg);if(!sim)speak(msg,true)}};
 async function reroute(p,h){if(busy||Date.now()-tryT<6000)return;busy=true;tryT=Date.now();toast('Ricalcolo il percorso');
  try{const r=(await getRoutes(p,to.at,v>3?h:undefined))[0];if(!drive)return;r.to=to;route=r;routes=[r];T=track(r);d=target=T.project(me.at,0,300).d;free=null;off=0;said=new Set;push();loadCams(r);speak('Ho ricalcolato il percorso',true)}
  catch{if(drive)toast('Non riesco a ricalcolare: riprovo tra poco')}finally{busy=false}}
 drive={sim,end,get info(){return{d,target,v,free,off,weak,tot:T.tot}},
  fix(p,a=10,speed=0,h=null){
   if(a>80){acc=a;return} // lettura troppo imprecisa: meglio stimare che saltare
   acc=a;v=speed;fixT=performance.now();const lim=Math.max(foot?22:30,a*1.1+15);
   let m=T.project(p,Math.max(0,target-80),target+Math.max(300,v*20));if(m.x>lim){const g=T.project(p);if(g.x<lim&&g.x<m.x*.5)m=g}
   const wrong=h!=null&&v>4&&m.x<=lim&&angle(h,T.dir(m.d))>115;
   if(m.x>lim||wrong){off++;if(off>=2&&!wrong)free=p;if(off>=(m.x>120?2:3)){free=p;setMe(p,h??undefined,a);reroute(p,h)}return}
   off=0;free=null;target=m.d;if(T.tot-target<Math.max(18,Math.min(a,35)))end('Sei arrivato')}};
 paintMe();wake();map.stop();if(sim)ui();
 if(!sim){fixT=performance.now();speak(say(T.steps[0]),true);drive.fix(me.raw||me.at,me.acc,0);if(!drive)return;d=target}
 const pv=Math.max(16,T.tot/70);
 const step=t=>{const dt=Math.min(.1,(t-(last??t))/1000);last=t;let p,w;
  if(sim){d+=pv*dt;if(d>=T.tot)return end('Percorso finito')}
  else{const age=(performance.now()-fixT)/1000;weak=age>5;const est=Math.min(T.tot,target+v*Math.min(age,30));d+=(est-d)*Math.min(1,dt*3)} // tra una lettura e l’altra, e in galleria, la freccia continua alla velocità attuale
  if(free){p=free;w=me.heading}else{p=T.pos(d);w=T.dir(d);setMe(p,w)}
  b+=((w-b+540)%360-180)*Math.min(1,dt*3.2);const zt=sim?17.7:17.9-Math.min(2,v*3.6/65);z+=(zt-z)*Math.min(1,dt);cam(p);
  if(t-lastUi>250){lastUi=t;ui()}if(drive)raf=requestAnimationFrame(step)};
 raf=requestAnimationFrame(step)}

/* ---------- Nome della zona, come quando entri in un quartiere ---------- */
let zone='',zT;
function showZone(){if(drive||route||map.getZoom()<12.500||!$('studio').hidden)return;const c=map.getCenter().toArray();let b=null,bd=map.getZoom()>14.500?1500:4000;
 for(const f of map.querySourceFeatures('map',{sourceLayer:'place',filter:['in',['get','class'],['literal',['suburb','neighbourhood','quarter','village','town','city','hamlet']]]})){const d=dist(c,f.geometry.coordinates);if(d<bd){bd=d;b=f.properties['name:it']||f.properties.name}}
 if(!b||b===zone)return;zone=b;$('zone').textContent=b;$('zone').classList.add('on');clearTimeout(zT);zT=setTimeout(()=>$('zone').classList.remove('on'),3400)}

/* ---------- Filtri ---------- */
function chips(){const a=$('chips'),x=a.scrollLeft;a.replaceChildren(...GROUPS.map(([n,ic,ids],i)=>{const b=el('button',{className:'stick'},badge(ic,28),n);b.setAttribute('aria-pressed',filter===ids);b.onclick=()=>{filter=filter===ids?null:ids;chips();restyle()};return b}));a.scrollLeft=x}

/* ---------- Pagina delle icone ---------- */
let cur=null;
function grid(){$('grid').replaceChildren(...[...CATS.filter(c=>!c.rank),...CATS.filter(c=>c.rank)].map(c=>{const b=el('button',{className:custom[c.id]?'mine':''},badge(c.id,46),c.name);b.onclick=()=>edit(c.id);
  b.ondragover=e=>{e.preventDefault();b.classList.add('over')};b.ondragleave=()=>b.classList.remove('over');b.ondrop=async e=>{e.preventDefault();b.classList.remove('over');const f=e.dataTransfer.files[0];if(f)done(await setFile(c.id,f),c.id)};return b}))}
const done=(ok,id)=>{toast(ok?`Icona cambiata: ${CAT[id].name}`:'Questo file non è un’immagine leggibile. Usa PNG, JPG, SVG o WebP.');cur?edit(cur):grid()};
function edit(id){cur=id;const o=opt(id),c=CAT[id],T=THEMES[theme];$('all').hidden=true;$('edit').hidden=$('back').hidden=false;$('stitle').textContent=c.name;
 for(const[k,s]of[['big',112],['mini',44]]){const n=badge(id,s);n.id=k;$(k).replaceWith(n)}
 const pc=document.createElement('canvas');pc.width=pc.height=128;const g=pc.getContext('2d');g.fillStyle=T.water;g.fillRect(0,0,128,128);const tmp=document.createElement('canvas');tmp.width=tmp.height=128;tmp.getContext('2d').putImageData(drawPattern('acqua',T),0,0);g.drawImage(tmp,0,0);
 const st=document.querySelector('.stage');st.style.background=`linear-gradient(100deg,${T.ground} 0 46%,${T.edge} 46% 48%,${T.main} 48% 66%,${T.edge} 66% 68%,transparent 68%),url(${pc.toDataURL()}) 0 0/64px`;
 $('mode').hidden=!o.img;document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',(o.mode||'pin')===b.dataset.m));
 $('colbox').hidden=!!o.img&&o.mode==='solo';$('isize').value=o.size||100;$('collab').textContent=id==='tu'?'Colore della freccia':'Colore del gettone';$('reset').disabled=!custom[id];
 const now=(o.color||c.color).toLowerCase(),cols=[...new Set([c.color,...Object.values(C)])].slice(0,11),free=!cols.includes(now),inp=el('input',{type:'color',id:'cfree',value:now});inp.setAttribute('aria-label','Altro colore');inp.oninput=()=>{tweak({color:inp.value},false)};
 $('sw').replaceChildren(...cols.map(v=>{const b=el('button',{style:`background:${v}`,onclick:()=>tweak({color:v})});b.setAttribute('aria-label','Colore '+v);b.setAttribute('aria-pressed',v===now);return b}),(()=>{const l=el('label',{},inp);l.setAttribute('aria-pressed',free);return l})())}
function tweak(p,full=true){custom[cur]={...custom[cur],...p};keep();refreshIcon(cur);if(full)edit(cur);else{for(const[k,s]of[['big',112],['mini',44]]){const n=badge(cur,s);n.id=k;$(k).replaceWith(n)}$('reset').disabled=false}}
function home(){cur=null;$('all').hidden=false;$('edit').hidden=$('back').hidden=true;$('stitle').textContent='Le tue icone';grid()}
function openStudio(on){$('studio').hidden=!on;$('zone').classList.remove('on');const small=innerWidth<820;if(small)$('side').hidden=$('chips').hidden=on;$('sheet').style.visibility=on?'hidden':'';if(!small)$('top').hidden=on;if(on)home();map.easeTo({padding:on?(small?{top:0,bottom:innerHeight*.62,left:0,right:0}:{top:0,bottom:0,left:440,right:0}):{top:0,bottom:0,left:0,right:0},duration:350})}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\.[a-z0-9]+$/,'').replace(/[^a-z0-9]/g,'');
async function many(fs){let ok=0,no=[];for(const f of fs){const n=norm(f.name),c=CATS.find(c=>norm(c.id)===n||norm(c.name)===n)||CATS.find(c=>n.length>2&&(norm(c.name).startsWith(n)||n.startsWith(norm(c.id))));if(c&&await setFile(c.id,f))ok++;else no.push(f.name)}
 grid();toast((ok?`Icone cambiate: ${ok}. `:'')+(no.length?`Senza categoria: ${no.slice(0,3).join(', ')}${no.length>3?` e altre ${no.length-3}`:''}`:''),6000)}
async function exportSet(){const data=JSON.stringify({lido:1,size:gsize,icons:custom}),filename='icone-leonida-drive.json';
 try{const d=await window.claude?.use?.('downloads');if(d){await d.save({filename,data});return}}catch{return}
 if(DEMO)return toast('Il salvataggio non è disponibile in questa vista');
 const a=el('a',{href:URL.createObjectURL(new Blob([data],{type:'application/json'})),download:filename});document.body.append(a);a.click();a.remove()}
async function importSet(f){try{const j=JSON.parse(await f.text());if(!j.lido||typeof j.icons!=='object')throw 0;const out={};
  for(const[id,o]of Object.entries(j.icons))if(CAT[id]&&o){const n={};if(/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(o.src))n.src=o.src;if(/^#[0-9a-f]{6}$/i.test(o.color))n.color=o.color;if(o.size>=50&&o.size<=150)n.size=+o.size;n.mode=o.mode==='solo'?'solo':'pin';out[id]=n}
  custom=out;imgs={};await loadCustom();keep();if(j.size>=60&&j.size<=160){gsize=+j.size;store.set('size',gsize);$('gsize').value=gsize}CATS.forEach(c=>refreshIcon(c.id));restyle();grid();toast('Set importato')}catch{toast('Questo file non è un set di icone esportato da questa app')}}

/* ---------- Comandi ---------- */
function wire(){
 $('q').onfocus=()=>{$('toast').hidden=true};
 $('q').oninput=()=>{const q=$('q').value.trim();$('clear').hidden=!q;clearTimeout(qT);if(q.length<2){qN++;$('hits').hidden=true;return}qT=setTimeout(()=>search(q),DEMO?120:420)};
 $('q').onkeydown=e=>{if(e.key==='Enter'){clearTimeout(qT);if($('q').value.trim())search($('q').value.trim(),true)}if(e.key==='Escape')$('clear').click()};
 $('clear').onclick=()=>{$('q').value='';$('q').oninput()};
 $('icons').onclick=()=>openStudio($('studio').hidden);$('done').onclick=()=>openStudio(false);$('back').onclick=home;
 $('theme').onclick=()=>{const k=Object.keys(THEMES);theme=k[(k.indexOf(theme)+1)%k.length];store.set('theme',theme);skin();restyle()};
 $('tilt').onclick=()=>map.easeTo({pitch:map.getPitch()>20?0:62,bearing:map.getPitch()>20?0:map.getBearing(),duration:700});
 $('locate').onclick=()=>locate();
 $('file').onclick=()=>$('f1').click();$('f1').onchange=async()=>{const f=$('f1').files[0];$('f1').value='';if(f)done(await setFile(cur,f),cur)};
 $('many').onclick=()=>$('f2').click();$('f2').onchange=()=>{const f=[...$('f2').files];$('f2').value='';if(f.length)many(f)};
 $('load').onclick=()=>$('f3').click();$('f3').onchange=()=>{const f=$('f3').files[0];$('f3').value='';if(f)importSet(f)};
 $('save').onclick=exportSet;$('reset').onclick=()=>{resetIcon(cur);edit(cur)};
 let sure;$('wipe').onclick=()=>{const b=$('wipe');if(!sure){b.textContent='Tocca ancora per confermare';sure=setTimeout(()=>{sure=0;b.textContent='Ripristina tutte'},3000);return}clearTimeout(sure);sure=0;b.textContent='Ripristina tutte';custom={};imgs={};keep();CATS.forEach(c=>refreshIcon(c.id));grid();toast('Icone originali ripristinate')};
 document.querySelectorAll('#mode button').forEach(b=>b.onclick=()=>tweak({mode:b.dataset.m}));
 $('isize').oninput=()=>tweak({size:+$('isize').value},false);
 $('gsize').value=gsize;$('gsize').oninput=()=>{gsize=+$('gsize').value;store.set('size',gsize);clearTimeout(qT);qT=setTimeout(restyle,80)};
 let held=0;const pt=(x,y)=>{const f=map.queryRenderedFeatures([[x-12,y-12],[x+12,y+12]],{layers:['poi','saved','air'].filter(l=>map.getLayer(l))})[0];if(!f){const s=map.queryRenderedFeatures([[x-10,y-10],[x+10,y+10]],{layers:['road-n']})[0],l=map.unproject([x,y]);return s?{name:s.properties['name:it']||s.properties.name,cat:'',sub:'Strada',at:[l.lng,l.lat]}:null}const p=f.properties;return{name:p['name:it']||p.name||CAT[catOf(p.class,p.subclass)]?.name||'Posto',cat:f.layer.id==='air'?'aeroporto':p.cat||catOf(p.class,p.subclass),at:f.geometry.coordinates.slice()}};
 map.on('click',e=>{$('hits').hidden=true;$('q').blur();if(drive||Date.now()-held<900)return;const al=routes.length>1&&map.queryRenderedFeatures([[e.point.x-9,e.point.y-9],[e.point.x+9,e.point.y+9]],{layers:['alt']})[0];if(al)return choose(al.properties.i);const p=pt(e.point.x,e.point.y);if(p)pick(p);else if(sel&&!route){sel=null;push();sheet()}});
 const drop=l=>{held=Date.now();if(!drive)pick({name:'Punto sulla mappa',cat:'',at:[l.lng,l.lat],pin:true})};
 map.on('contextmenu',e=>drop(e.lngLat));
 let hold;map.on('touchstart',e=>{clearTimeout(hold);if(e.originalEvent.touches.length===1)hold=setTimeout(()=>{drop(e.lngLat);addEventListener('touchend',()=>held=Date.now(),{once:true,capture:true})},600)});for(const n of['touchend','touchmove','touchcancel','movestart'])map.on(n,()=>clearTimeout(hold));
 map.on('dragstart',()=>{follow=false;$('locate').setAttribute('aria-pressed',false)});map.on('pitch',haze);map.on('moveend',()=>{showZone();if(!drive&&!DEMO)store.set('view',{center:map.getCenter().toArray(),zoom:map.getZoom(),pitch:map.getPitch(),bearing:map.getBearing()})});
 addEventListener('resize',lift);addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('studio').hidden)cur?home():openStudio(false)})}

async function start(back={}){
 skin();
 if(DEMO){demo=await(await fetch('demo-data.json')).json();const raw=demo.blobs.map(b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)));
  maplibregl.addProtocol('demo',async r=>{const i=demo.tiles[r.url.slice(7)];return{data:i==null?new ArrayBuffer(0):raw[i].slice().buffer}})}
 await Promise.all([loadCustom(),Promise.race([Promise.all(['600 24px "Kumbh Sans"','700 24px "Sansita Swashed"'].map(f=>document.fonts.load(f,'Aàè'))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{})]);
 const view=back.view||(!DEMO&&store.get('view'))||START;
 map=new maplibregl.Map({container:'map',style:mapStyle(THEMES[theme],src(),state()),...view,maxPitch:80,minZoom:DEMO?12:2,maxZoom:20,attributionControl:false,fadeDuration:200,canvasContextAttributes:{antialias:true},...(DEMO?{maxBounds:[[7.33,43.68],[7.53,43.79]]}:{}),
  locale:{'AttributionControl.ToggleAttribution':'Mostra i crediti'}});
 window.lido=map;
 map.addControl(new maplibregl.AttributionControl({compact:false}),'bottom-left');
 map.on('styleimagemissing',({id})=>{if(map.hasImage(id))return;if(id.startsWith('i-')&&CAT[id.slice(2)])map.addImage(id,mapImage(id.slice(2)),{pixelRatio:3});else if(id.startsWith('p-')){const[,k,t]=id.split('-');map.addImage(id,drawPattern(k,THEMES[t]),{pixelRatio:2})}else map.addImage(id,{width:1,height:1,data:new Uint8Array(4)})});
 let warned;map.on('error',e=>{console.warn(e.error?.message||e);if(!DEMO&&!warned&&/fetch|load|network/i.test(e.error?.message||'')){warned=1;toast('Mappa non raggiungibile: controlla la connessione',5000)}});
 wire();chips();haze();
 map.once('load',()=>{showZone();if(DEMO){setMe([7.42085,43.73475],-38);if(!back.view)toast('Prova su Monaco: tocca un’icona, poi “Portami qui”',5000)}else locate(!back.view)});
 if(back.q){$('q').value=back.q;$('q').oninput()}
 window.claude?.hot?.snapshot?.(()=>({q:$('q').value,view:{center:map.getCenter().toArray(),zoom:map.getZoom(),pitch:map.getPitch(),bearing:map.getBearing()}}));
}
{const go=d=>start(d||{}).catch(e=>{console.error(e);toast('La mappa non si è avviata. Ricarica la pagina.',9000)}),h=window.claude?.hot;h?.ready?h.ready(go):go(h?.data)}
