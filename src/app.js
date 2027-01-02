/* ---------- Avvio e stato ---------- */
const $=i=>document.getElementById(i),DEMO=!!document.querySelector('meta[name=demo]'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Su iPhone, dalla schermata Home, la pagina risulta più bassa dello schermo e sotto resta una fascia vuota: usa l'altezza vera */
const VH=()=>document.body.clientHeight||window.innerHeight;
const fitH=()=>{const S=navigator.standalone===true,p=matchMedia('(orientation:portrait)').matches;document.documentElement.style.setProperty('--h',S?Math.max(window.innerHeight,p?Math.max(screen.width,screen.height):Math.min(screen.width,screen.height))+'px':'100%');if(scrollY)scrollTo(0,0)};
fitH();for(const n of['resize','orientationchange','pageshow'])addEventListener(n,()=>{fitH();setTimeout(fitH,400)});
let walkWas=''; // mezzo scelto prima di tornare a piedi all'auto: resta quello salvato
const store={get(k,d){try{return JSON.parse(localStorage.getItem('lido-'+k))??d}catch{return d}},set(k,v){if(k==='nav'&&walkWas)v={...v,mode:walkWas};try{localStorage.setItem('lido-'+k,JSON.stringify(v));return true}catch{return false}}};
const FC=f=>({type:'FeatureCollection',features:f}),PT=(p,props)=>({type:'Feature',properties:props,geometry:{type:'Point',coordinates:p}});
const START=DEMO?{center:[7.4213,43.7352],zoom:16.1,pitch:62,bearing:-38}:{center:[12.4922,41.8902],zoom:15.6,pitch:60,bearing:-25};
/* Aspetto: pack di colori (Miami = "classica", Leonida = "neon") e luce (automatica con il sole, o fissa) */
const look={set:'classica',luce:'auto',...store.get('look',{})};
function sunAlt(at,t=Date.now()){const r=Math.PI/180,n=t/864e5-10957.5,L=280.46+.9856474*n,g=(357.528+.9856003*n)*r,l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))/r,ha=(280.46062+360.98564737*n+at[0]-ra)*r;return Math.asin(Math.sin(at[1]*r)*Math.sin(dec)+Math.cos(at[1]*r)*Math.cos(dec)*Math.cos(ha))/r}
function pickTheme(){const h=sunAlt(me?.at||store.get('view')?.center||START.center),auto=look.luce==='auto';if(look.set==='neon')return(auto?h>-2:look.luce!=='notte')?'neonday':'neonnight';return auto?h>7?'giorno':h>-5?'tramonto':'notte':look.luce}
let theme='tramonto';
let custom=store.get('icons',{}),imgs={},gsize=store.get('size',100),saved=store.get('saved',[]),filter=null,hide=store.get('hide',[]),sel=null,route=null,me=null,follow=false,drive=null,demo=null,map;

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
function setTiles(){const t=Object.values(custom).filter(o=>o.src&&o.mode==='solo').length>9,x=t!==TILES;TILES=t;return x}
function refreshIcon(id,all){if(!all&&setTiles())CATS.forEach(c=>refreshIcon(c.id,true));if(map?.hasImage('i-'+id))map.updateImage('i-'+id,mapImage(id));if(all)return;if(id==='tu')paintMe();chips()}
async function loadCustom(){await Promise.all(Object.entries(custom).map(async([id,o])=>{if(o.src&&CAT[id])try{imgs[id]=await loadImg(o.src)}catch{}}))}
async function fileToSrc(f){ // qualsiasi immagine diventa un PNG di 256 px al massimo, con la trasparenza
 const u=URL.createObjectURL(f);try{const i=await loadImg(u),w=i.naturalWidth||256,h=i.naturalHeight||256,k=256/Math.max(w,h),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/png')}finally{URL.revokeObjectURL(u)}}
function keep(){if(!store.set('icons',custom))toast('Spazio esaurito su questo dispositivo: esporta il set per non perderlo')}
async function setFile(id,f){try{const src=await fileToSrc(f);custom[id]={mode:'pin',...custom[id],src};imgs[id]=await loadImg(src);keep();refreshIcon(id);return true}catch{return false}}
function resetIcon(id){delete custom[id];delete imgs[id];keep();refreshIcon(id)}

/* ---------- Mappa ---------- */
let ztlMap={type:'FeatureCollection',features:[]},owMap=ztlMap;
// segnalazioni TomTom: categoria, icona, nome, plurale
const INC={1:['Incidente','incidente','incidenti'],2:['Nebbia','pericolo','tratti con nebbia'],3:['Pericolo','pericolo','pericoli'],5:['Ghiaccio','pericolo','tratti con ghiaccio'],7:['Corsia chiusa','lavori','corsie chiuse'],8:['Strada chiusa','chiusa','strade chiuse'],9:['Lavori in corso','lavori','lavori in corso'],10:['Vento forte','pericolo','tratti con vento forte'],11:['Allagamento','pericolo','allagamenti'],14:['Veicolo fermo','pericolo','veicoli fermi']};
const state=()=>({size:gsize,filter,hide,route:route||ghost?{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:drive?.geo?.ahead||(route||ghost).coords}}:FC([]),near:drive?.geo?.near||FC([]),
 alt:FC(drive?(drive.alts||[]).map((x,i)=>({type:'Feature',properties:{i},geometry:{type:'LineString',coordinates:x.line}})):route&&routes.length>1?routes.flatMap((x,i)=>x===route?[]:[{type:'Feature',properties:{i},geometry:{type:'LineString',coordinates:x.coords}}]):[]),
 flow:nav.flow&&ttKey()&&!DEMO?`code://api.tomtom.com/traffic/map/4/tile/flow/relative0/{z}/{x}/{y}.png?tileSize=512&key=${ttKey()}`:'',
 jam:FC(route&&Array.isArray(route.jams)?route.jams.filter(j=>!drive||j.b>drive.info.d+60).map(j=>({type:'Feature',properties:{mag:j.mag},geometry:{type:'LineString',coordinates:drive&&j.a<drive.info.d+60?drive.info.cut(drive.info.d+60,j.b):j.line}})):[]),
 ztl:ztlMap,ow:owMap,sig:FC((route?.sig||[]).map(o=>PT(o.at,{icon:o.k===1?'i-stop':'i-semaforo'}))),
 cams:FC([...(Array.isArray(route?.cams)?route.cams.map(c=>PT(c.at,{icon:'i-autovelox',k:.95})):[]),...(route?.inc||[]).filter(o=>!drive||o.b>drive.info.d).map(o=>PT(o.at,{icon:'i-'+INC[o.c][1],k:.95}))]),acc:ring(),
 saved:FC([...saved.map(s=>PT(s.at,{...s,icon:'i-salvati',k:.8})),...Object.entries(places).map(([k,p])=>PT(p.at,{name:CAT[k].name,cat:k,icon:'i-'+k,k:.9})),...(park?[PT(park.at,{name:'La tua auto',cat:'parcheggiata',icon:'i-parcheggiata',k:.95})]:[])]),sel:FC([...stops.map(s=>PT(s.at,{icon:'i-'+(s.cat||'arrivo'),k:1.05})),...(sel?[PT(sel.at,{icon:'i-'+(sel.cat||'arrivo'),k:1.35})]:[])])});
const src=()=>DEMO?{type:'vector',tiles:['demo://{z}/{x}/{y}'],minzoom:0,maxzoom:14,attribution:'<a href="https://openmaptiles.org/">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'}
 :{type:'vector',url:'https://tiles.openfreemap.org/planet',attribution:'<a href="https://openfreemap.org">OpenFreeMap</a> <a href="https://openmaptiles.org/">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'};
const mapT=()=>drive&&THEMES[theme+'guida']||THEMES[theme];
const restyle=()=>map.setStyle(mapStyle(mapT(),src(),state()));
function applyLook(){const t=pickTheme(),n=look.set==='neon',fam=n!==NEON;if(t===theme&&!fam)return;theme=t;NEON=n;skin();if(!map)return;if(fam){CATS.forEach(c=>refreshIcon(c.id,true));paintMe();chips();if(!$('studio').hidden)grid()}restyle()}
/* Vista predefinita: quella del pulsante a freccia e quella della guida */
const VIEW={map:{z:16.4,p:62},drive:{z:17.9,p:72},walk:{z:18,p:45}},LIM={map:{z:[14,19],p:[0,75]},drive:{z:[16,19.5],p:[25,78]},walk:{z:[15.5,20],p:[0,78]}},cams=store.get('cam',{}),cam={map:{...VIEW.map,...cams.map},drive:{...VIEW.drive,...cams.drive},walk:{...VIEW.walk,...cams.walk}},guideCam=()=>nav.mode==='pedestrian'?cam.walk:cam.drive;
/* Impostazioni: un elenco, e una pagina per ogni voce */
const btn=(cls,t,on,label)=>{const b=el('button',{className:cls,innerHTML:t,onclick:on});b.setAttribute('aria-label',label);return b};
const head=(t,sub,back=backTo,out)=>el('div',{className:'pick'},back===backTo?null:btn('x',svgI('M15 5l-7 7 7 7',18),()=>{out?.();back()},'Indietro'),el('div',{},el('h2',{textContent:t}),sub?el('small',{textContent:sub}):null),closeB(()=>{out?.();backTo()}));
const segm=(label,opts,now,on)=>{const s=el('div',{className:'seg'},...Object.entries(opts).map(([v,t])=>{const b=el('button',{textContent:t,onclick:()=>on(v)});b.setAttribute('aria-pressed',now===v);return b}));s.setAttribute('role','group');s.setAttribute('aria-label',label);return s};
const density=()=>Math.min(devicePixelRatio,nav.eco?1.5:2);
function settings(){const n=Object.keys(custom).length,row=(d,t,v,on)=>el('button',{className:'set',onclick:on},el('i',{innerHTML:svgI(d,22)}),el('span',{},el('b',{textContent:t}),el('small',{textContent:v})),el('i',{innerHTML:svgI('M9 5l7 7-7 7',16)}));
 $('hits').hidden=true;$('q').blur();
 sheet(head('Impostazioni'),el('div',{className:'sets'},
  row('M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4','Vista','Distanza e inclinazione della mappa',()=>viewPanel()),
  row('M4 8h13v8H4zM20 11v2M7 11v2M10 11v2','Risparmio batteria',nav.eco?'Acceso: guida a 30 fotogrammi, mappa meno definita':'Spento: tocca per consumare meno in guida',()=>{nav.eco=!nav.eco;store.set('nav',nav);map.setPixelRatio(density());const y=$('sheet').scrollTop;settings();$('sheet').scrollTop=y}),
  row('M12 4a8 8 0 1 0 0 16zM12 4a8 8 0 0 1 0 16','Colori e luce',`${look.set==='neon'?'Leonida':'Miami'}, luce ${{auto:'automatica',giorno:'di giorno',tramonto:'al tramonto',notte:'di notte'}[look.luce]}`,lookPanel),
  row('M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6','Voce della guida',nav.voice?VOICES[nav.voce]?.[0]||'Base':'Spenta',()=>voicePanel(settings)),
  row('M5 5h14v10h-8l-4 4v-4H5zM9 10h6','Avvisi vocali',!nav.voice?'Tutti spenti':SAY.filter(([k])=>sayOn(k)).length+' attivi su '+SAY.length,sayPanel),
  row('M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z','Musica alla partenza',nav.mus?spOn()?'Accesa, Spotify collegato':'Accesa, Spotify da collegare':'Spenta',()=>musicPanel(settings)),
  row('M12 4L2.500 20h19zM12 10v4.500M12 17.300v.2','Avvisi e bussola',[nav.cams&&'Autovelox',incOn()&&'Incidenti',nav.sig&&'Stop e semafori',nav.compass&&'Bussola'].filter(Boolean).join(', ')||'Tutto spento',alertPanel),
  row('M8 3h8v18H8zM12 7.500v.1M12 12v.1M12 16.500v.1','Traffico',ttKey()?'Attivo':'Da attivare, serve una chiave gratuita',()=>trafficPanel(settings)),
  row('M14 5l5 5L9 20H4v-5zM11.500 7.500l5 5','Icone',hide.length?`${shown().length-hide.length} categorie visibili su ${shown().length}`:n?`${n} personalizzate, tutte visibili`:'Aspetto e quali vedere sulla mappa',()=>{backTo();openStudio(true)}),
  row('M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1','Link da altre app','Apri qui i posti che ti mandano',linkPanel),
  row('M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 11v5.500M12 7.500v.1','Crediti','Mappe e servizi gratuiti usati',creditPanel)))}
/* Quali avvisi legge la voce; sullo schermo restano tutti */
const SAY=[['svolte','Indicazioni di svolta','Svolte, corsie, ricalcolo e arrivo'],['cams','Autovelox','Quelli fissi conosciuti'],['over','Limite superato','Quando vai oltre il limite segnato'],['inc','Incidenti, lavori e chiusure','Dati TomTom, con la tua chiave'],['code','Code e strade alternative','Dati TomTom, con la tua chiave'],['ztl','ZTL','Poco prima di entrarci'],['stop','Stop','Poco prima del segnale'],['sema','Semafori','Poco prima dell’incrocio']],sayOn=k=>k==='over'?nav.over:says(k);
function sayPanel(){const b=(t,d,on,f,off)=>{const x=el('button',{className:'set',disabled:!!off,onclick:()=>{f();store.set('nav',nav);if(!nav.voice)hush();const y=$('sheet').scrollTop;sayPanel();$('sheet').scrollTop=y}},el('span',{},el('b',{textContent:t}),el('small',{textContent:d})),el('u',{}));if(off)x.style.opacity=.45;x.setAttribute('role','switch');x.setAttribute('aria-checked',!!on);return x},gone={cams:!nav.cams,inc:!nav.inc,stop:!nav.sig,sema:!nav.sig};
 sheet(head('Avvisi vocali','Quelli spenti restano sullo schermo, ma la voce non li legge.',settings),el('div',{className:'sets'},b('Voce',nav.voice?'Accesa':'Spenta: nessun avviso parlato',nav.voice,()=>nav.voice=!nav.voice),...SAY.map(([k,t,d])=>b(t,gone[k]?'Spento del tutto in “Avvisi e bussola”':d,sayOn(k)&&!gone[k],()=>{if(k==='over')nav.over=!nav.over;else nav.say={...nav.say,[k]:!says(k)}},!nav.voice||gone[k]))))}
function creditPanel(){const l=[['Mappa','OpenFreeMap','https://openfreemap.org'],['Stile dei dati','© OpenMapTiles','https://openmaptiles.org/'],['Dati della mappa','© OpenStreetMap contributors','https://www.openstreetmap.org/copyright'],['Ricerca','Photon di komoot','https://photon.komoot.io'],['Ricerca','Nominatim','https://nominatim.org'],['Percorsi, corsie e limiti','Valhalla e OSRM, server FOSSGIS','https://routing.openstreetmap.de/about.html'],['Prezzi carburanti','MIMIT, licenza IODL 2.0','https://www.mimit.gov.it'],['Voci','Piper','https://github.com/rhasspy/piper'],['Voce Serena','committa, CC BY 4.0','https://huggingface.co/datasets/committa/serena-synthetic-it-27h'],['Traffico, incidenti e lavori','© TomTom','https://www.tomtom.com']];
 sheet(head('Crediti','Leonida è gratis grazie a loro.',settings),el('div',{className:'sets'},...l.map(([t,n,u])=>el('a',{className:'set',href:u,target:'_blank',rel:'noopener'},el('span',{},el('b',{textContent:n}),el('small',{textContent:t})),el('i',{innerHTML:svgI('M9 5l7 7-7 7',16)})))))}
function lookPanel(){const set=k=>v=>{look[k]=v;store.set('look',look);applyLook();lookPanel()};
 sheet(head('Colori e luce',look.luce==='auto'?'La luce segue il sole nel posto in cui sei.':'La luce resta fissa.',settings),el('span',{className:'fld',textContent:'Colori'}),segm('Colori',{neon:'Leonida',classica:'Miami'},look.set,set('set')),el('span',{className:'fld',textContent:'Luce'}),segm('Luce',{auto:'Auto',giorno:'Giorno',...(look.set==='neon'?{}:{tramonto:'Tramonto'}),notte:'Notte'},look.luce,set('luce')))}
function alertPanel(){const sw=(k,t,d,then)=>{const b=el('button',{className:'set',onclick:()=>{nav[k]=!nav[k];store.set('nav',nav);then?.();alertPanel()}},el('span',{},el('b',{textContent:t}),el('small',{textContent:d})),el('u',{}));b.setAttribute('role','switch');b.setAttribute('aria-checked',!!nav[k]);return b};
 sheet(head('Avvisi e bussola','',settings),el('div',{className:'sets'},sw('cams','Autovelox','Avvisa prima di quelli fissi conosciuti',()=>routes.forEach(r=>delete r.cams)),sw('inc','Incidenti, lavori e chiusure',ttKey()?'Avvisa lungo il percorso, dati TomTom':'Si attiva quando inserisci la chiave TomTom',()=>routes.forEach(r=>{delete r.inc})),sw('sig','Stop e semafori','Sulla mappa, lungo il percorso',()=>routes.forEach(r=>{delete r.sig})),sw('compass','Bussola da fermo','Freccia e mappa girano con il telefono',()=>nav.compass?askCompass():0)),el('small',{style:'margin-top:8px',textContent:'iPhone chiede il permesso per la bussola a ogni apertura e un sito non può evitarlo. Se la spegni non lo chiede più: la freccia gira comunque quando ti muovi.'}))}
const manB=()=>{const b=el('button',{className:'set',onclick:()=>{nav.man=!nav.man;store.set('nav',nav);b.setAttribute('aria-checked',nav.man)}},el('span',{},el('b',{textContent:'Vista animata agli incroci'}),el('small',{textContent:'Solo in auto: rotonde dall’alto che girano con te, svolte e svincoli in primo piano'})),el('u',{}));b.setAttribute('role','switch');b.setAttribute('aria-checked',!!nav.man);return b};
function viewPanel(k='map'){const c=cam[k],L=LIM[k],show=()=>{tuning=true;const h=$('sheet').offsetHeight;map.jumpTo({center:me?.at||map.getCenter(),zoom:c.z,pitch:c.p,padding:car()?{top:VH()*(k!=='map'?.42:0),bottom:0,left:leftPad,right:0}:{top:VH()*(k!=='map'?.24:.08),bottom:h+10,left:0,right:0}})},save=()=>store.set('cam',cam),out=()=>{tuning=false;if(me)locate();else map.setPadding(arrowPad)};
 const sl=(name,a,b,min,max,step,val,on,fmt)=>{const o=el('output',{textContent:fmt(val)}),i=el('input',{type:'range',min,max,step});i.value=val;i.setAttribute('aria-label',name);i.oninput=()=>{on(+i.value);o.textContent=fmt(+i.value);show()};i.onchange=save;return el('div',{className:'sl'},el('div',{},el('b',{textContent:name}),o),i,el('div',{},el('small',{textContent:a}),el('small',{textContent:b})))};
 const w=L.z[1]-L.z[0];
 sheet(head('Vista','',settings,out),segm('Quale vista',{map:'Mappa',drive:'In guida',walk:'A piedi'},k,viewPanel),el('small',{style:'margin:8px 0 0',textContent:{map:'Quando guardi la mappa senza un percorso avviato.',drive:'Mentre segui un percorso in auto o in bici.',walk:'Mentre segui un percorso a piedi.'}[k]}),k==='drive'?el('div',{className:'sets'},manB()):null,
  sl('Distanza dalla freccia','Vicina','Lontana',0,100,1,Math.round((L.z[1]-c.z)/w*100),v=>c.z=L.z[1]-w*v/100,v=>v+'%'),
  sl('Inclinazione','Dall’alto','Verso l’orizzonte',L.p[0],L.p[1],1,c.p,v=>c.p=v,v=>v+'°'),
  el('div',{className:'row'},el('button',{className:'act',textContent:'Valori iniziali',onclick:()=>{Object.assign(c,VIEW[k]);save();viewPanel(k)}}),el('button',{className:'act hot',textContent:'Fatto',onclick:()=>{out();settings()}})));show()}
function linkPanel(){const ol=(...t)=>el('ol',{className:'how'},...t.map(x=>el('li',{textContent:x})));
 sheet(head('Link da altre app','iPhone non permette a una web app di comparire tra le app di mappe. Ci sono due strade.',settings),el('div',{className:'row'},el('button',{className:'act hot',textContent:'Apri un link copiato',onclick:pasteLink})),
  el('span',{className:'fld',textContent:'Copia e incolla'}),ol('Tieni premuto il link e scegli “Copia”.','Apri Leonida, tocca la barra di ricerca e poi “Apri un link copiato”.'),
  el('span',{className:'fld',textContent:'Dal menu Condividi'}),el('small',{textContent:'Si prepara una volta, e serve per i link corti di Google Maps e Mappe.'}),ol('Apri l’app Comandi Rapidi e crea un comando chiamato “Leonida”.','Nelle informazioni del comando attiva la presenza nel foglio di condivisione, per URL e testo.','Aggiungi l’azione “Espandi URL” sull’input del comando.','Aggiungi “Copia negli appunti”.','Se Leonida compare nell’azione “Apri app”, aggiungila. Altrimenti aprila tu.','Da un link: Condividi, “Leonida”, poi “Apri un link copiato”.'))}
/* Legge un posto da un link di Google Maps, Mappe, Waze o OpenStreetMap, o da due coordinate */
function readLink(t){t=String(t||'').trim();
 const dec=s=>{try{return decodeURIComponent(s)}catch{return s}},ok=(a,o)=>Math.abs(a)<=90&&Math.abs(o)<=180?[+o,+a]:null,ll=s=>{const m=s&&String(s).match(/^\s*(?:loc:|ll\.)?(-?\d{1,2}(?:\.\d+)?)\s*,\s*\+?(-?\d{1,3}(?:\.\d+)?)(?![\d.]*\s*[a-z])/i);return m?ok(m[1],m[2]):null},tag=s=>s?.match(/\(([^)]+)\)\s*$/)?.[1];
 const geo=t.match(/^geo:([^?\s]*)(?:\?(\S*))?/i);if(geo){const q=dec((geo[2]||'').match(/(?:^|&)q=([^&]*)/)?.[1]||'').replace(/\+/g,' '),at=ll(q)||(/^0,0/.test(geo[1])?null:ll(geo[1]));return at?{at,name:tag(q)}:q?{q}:null}
 const raw=t.match(/https?:\/\/\S+/i)?.[0];if(!raw){const at=/^-?\d{1,2}\.\d+\s*,\s*-?\d{1,3}\.\d+$/.test(t)?ll(t):null;return at&&{at}}
 const rest=t.replace(raw,' ').replace(/\s+/g,' ').trim();let u;
 try{u=new URL(raw);for(let i=0;i<3;i++){const n=/^consent\./.test(u.hostname)?u.searchParams.get('continue'):/google\./.test(u.hostname)&&u.pathname==='/url'?u.searchParams.get('q')||u.searchParams.get('url'):'';if(!n)break;u=new URL(n)}}catch{return null}
 const h=u.hostname.replace(/^www\./,''),g=k=>u.searchParams.get(k),path=dec(u.pathname.replace(/\+/g,' ')),all=dec(u.href);
 if(/^(maps\.app\.goo\.gl|goo\.gl|g\.co|share\.google|maps\.apple)$/.test(h))return rest?{q:rest}:{short:true};
 const isMap=/(^|\.)google\.[a-z.]+$/.test(h)&&(/^maps\./.test(h)||/^\/maps/.test(u.pathname))||/^maps\.apple\.com$|(^|\.)waze\.com$|(^|\.)openstreetmap\.org$/.test(h);if(!isMap)return null;
 const last=r=>[...all.matchAll(r)].at(-1),w=all.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/),near=w&&ok(w[1],w[2]),clean=s=>s&&!/[°]/.test(s)&&!ll(s)?s.replace(/\+/g,' ').trim():undefined;
 const dir=path.split('/dir/')[1];if(dir){const e=dir.split('/').filter(x=>x&&!/^(@|data=|am=)/.test(x)).at(-1),m=last(/!1d(-?[\d.]+)!2d(-?[\d.]+)/g),at=ll(e)||m&&ok(m[2],m[1]);if(at)return{at,name:clean(e)};if(clean(e))return{q:clean(e),near}}
 if(/openstreetmap/.test(h)){const m=u.hash.match(/map=[\d.]+\/(-?[\d.]+)\/(-?[\d.]+)/),at=g('mlat')&&g('mlon')?ok(g('mlat'),g('mlon')):m?ok(m[1],m[2]):null;return at&&{at}}
 const gh=/waze/.test(h)&&path.match(/\/ul\/h([0-9b-hjkmnp-z]{5,12})/);if(gh){let a=[-90,90],o=[-180,180],e=true;for(const c of gh[1]){const n='0123456789bcdefghjkmnpqrstuvwxyz'.indexOf(c);for(let i=4;i>=0;i--){const r=e?o:a,m=(r[0]+r[1])/2;r[n>>i&1?0:1]=m;e=!e}}return{at:[(o[0]+o[1])/2,(a[0]+a[1])/2]}}
 const d3=last(/!3d(-?[\d.]+)!4d(-?[\d.]+)/g),keys=['destination','daddr','query','q','to','coordinate','ll'],at=d3?ok(d3[1],d3[2]):keys.map(k=>ll(g(k))).find(Boolean);
 const name=clean(path.match(/\/(?:place|search)\/([^/@]+)/)?.[1])||tag(g('q'))||[g('name'),g('destination'),g('daddr'),g('query'),g('q'),g('address')].map(clean).find(Boolean);
 return at?{at,name}:name?{q:name,near}:near?{at:near}:null}
function openLink(t){const r=readLink(t);$('hits').hidden=true;
 if(!r)return toast('Qui non trovo un posto. Copia un link di Google Maps, Mappe o Waze.',6000);
 if(r.short)return toast('Questo link corto non dice dov’è il posto. Aprilo con il comando “Leonida”: lo trovi in Impostazioni, Link da altre app.',9000);
 if(!drive)sheet();$('q').blur();
 if(r.at){$('q').value='';$('clear').hidden=true;return pick({name:r.name||'Posizione ricevuta',cat:'',at:r.at,pin:!r.name},true)}
 unfollow();if(r.near)map.jumpTo({center:r.near,zoom:14});$('q').value=r.q;$('clear').hidden=false;search(r.q,true)}
async function pasteLink(){let t;try{t=await navigator.clipboard.readText()}catch{toast('Non posso leggere gli appunti: tieni premuta la barra di ricerca e scegli “Incolla”.',6000);return}openLink(t)}
const backTo=()=>{if(route)choose(routes.indexOf(route));else if(sel)pick(sel);else sheet()};
const push=()=>{const s=state();for(const k of['route','near','alt','jam','cams','acc','saved','sel'])map.getSource(k)?.setData(s[k])};
function skin(){document.documentElement.dataset.map=theme;document.documentElement.classList.toggle('neon',NEON);const T=THEMES[theme];$('haze').style.background=`linear-gradient(${T.haze}00,${T.haze}e6 32%,${T.haze}00)`;
 document.querySelector('meta[name=theme-color]').content=T.sky;document.documentElement.style.setProperty('--bg',NEON?T.sky:'#f2c4b3');
 $('theme').setAttribute('aria-label','Impostazioni')}
const haze=()=>{ // foschia agganciata all'orizzonte
 const H=VH(),p=map.getPitch(),y=H/2+(map.getPadding().top-map.getPadding().bottom)/2-H/2/Math.tan(map.getVerticalFieldOfView()*Math.PI/360)*Math.tan((90-p)*Math.PI/180);
 $('haze').style.transform=`translateY(${Math.round(Math.max(-H*.1,Math.min(y,H))-H*.1)}px)`;$('haze').style.opacity=Math.max(0,Math.min(1,(p-35)/25));$('tilt').setAttribute('aria-pressed',map.getPitch()>20)};

const ring=()=>{if(!me||drive||!(me.acc>12))return FC([]);const[x,y]=me.at,k=me.acc/111320,c=[];for(let i=0;i<=40;i++){const a=i/20*Math.PI;c.push([x+Math.cos(a)*k/Math.cos(y*Math.PI/180),y+Math.sin(a)*k])}return{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[c]}}};
let mark,arrow;
function paintMe(){if(!arrow)return;const c=drawIcon(CAT.tu,opt('tu'),2);const w=drive?74:46;c.style.cssText=`width:${w}px;height:${w*IH/IW}px;display:block`;arrow.replaceChildren(c);mark?.setPitchAlignment(NEON&&!custom.tu?'viewport':'map')}
function setMe(p,heading,acc){me={...me,at:p,heading:heading??me?.heading??0,acc:acc??me?.acc??10};if(!mark){arrow=el('div');paintMe();mark=new maplibregl.Marker({element:arrow,rotationAlignment:'map',pitchAlignment:'map'}).setLngLat(p).addTo(map);paintMe()}
 mark.setLngLat(p).setRotation(me.heading);if(!drive&&acc!=null)map.getSource('acc')?.setData(ring())}

/* ---------- Posizione ---------- */
let watch,live=null; // live: ultima lettura filtrata, da cui stimare la posizione a ogni fotogramma fuori dalla guida
const speedAt=(l,t)=>Math.max(0,l.v+l.a*Math.min(t,1.5))*Math.max(0,Math.min(1,2-t/1.6)), // senza nuove letture rallenta e in circa 3 secondi si ferma
 headAt=(l,t)=>l.h+l.w*Math.min(t,1.2);
function ahead(l,t){if(!l.ok||l.h==null||l.v<1)return l.at;let[x,y]=l.at;const n=Math.max(1,Math.ceil(t/.25)),dt=t/n,kx=111320*Math.cos(y*Math.PI/180);for(let i=0;i<n;i++){const u=(i+.5)*dt,s=speedAt(l,u)*dt,r=headAt(l,u)*Math.PI/180;x+=Math.sin(r)*s/kx;y+=Math.cos(r)*s/110540}return[x,y]}
/* Fuori dalla guida la freccia avanza da sola tra una lettura del GPS e l'altra */
let ringT=0,ringOn=false,glideT=0;
const mpp=(lat,z)=>78271.5*Math.cos(lat*Math.PI/180)/2**z; // metri per pixel
function glide(){if(!live||!me?.at)return;const now=performance.now(),dt=Math.min(.3,(now-glideT)/1000),age=Math.min(4,(performance.now()-live.t)/1000),tg=ahead(live,age),far=dist(me.at,tg),go=live.ok&&live.h!=null&&live.v>=1&&age<4;let p=tg,h=me.heading;
 if(live.v<.5&&far<1.5&&me.speed<.5)p=me.at; // da fermi niente micro-movimenti, risparmia batteria
 else
 if(far<Math.max(60,live.v*4)){const q=go?ahead({...live,at:me.at,v:speedAt(live,age),a:0,h:headAt(live,age),w:0},dt):me.at,k=1-Math.exp(-dt*2.5);p=[q[0]+(tg[0]-q[0])*k,q[1]+(tg[1]-q[1])*k]}
 if(live.h!=null&&!still())h=(h+turnTo(h,headAt(live,age))*(1-Math.exp(-dt*6))+360)%360;
 if(dist(p,me.at)<Math.max(.02,.5*mpp(p[1],map.getZoom()))&&Math.abs(turnTo(me.heading,h))<.4)return;glideT=now;setMe(p,h);if(me.acc>12&&now-ringT>150){ringT=now;map.getSource('acc')?.setData(ring())}}
function locate(fly=true){
 if(DEMO){if(fly)map.flyTo({center:me.at,zoom:16.6,pitch:62,duration:900});toast('Zona di prova: la posizione è simulata');return}
 if(!navigator.geolocation)return toast('Questo browser non dà la posizione');
 follow=fly;$('locate').setAttribute('aria-pressed',true);
 askCompass();
 if(watch!=null){if(me&&fly)map.flyTo({center:me.at,zoom:cam.map.z,pitch:cam.map.p,...(me.sure?{bearing:me.heading}:{}),padding:arrowPad,duration:reduce?0:900});return}
 let first=true,kv=null,prev=null; // filtro: pesa ogni lettura secondo la precisione dichiarata dal telefono
 watch=navigator.geolocation.watchPosition(({coords:c,timestamp:ts})=>{const raw=[c.longitude,c.latitude],a=c.accuracy||20;
  let sp=c.speed,h=c.heading;if(prev){const dt=Math.max(.2,(ts-prev.ts)/1000),m=dist(prev.raw,raw);if(sp==null||isNaN(sp))sp=dt<8&&m>a*.3?Math.min(60,m/dt):0;if((h==null||isNaN(h))&&m>Math.max(6,a*.4))h=brg(prev.raw,raw)}sp=Math.max(0,sp||0);if(h!=null&&(isNaN(h)||sp<1.2))h=null;
  let p=raw;const gap=prev?Math.max(.2,(ts-prev.ts)/1000):1;if(kv!=null&&live&&!drive){const e=ahead(live,Math.min(gap,3));kv+=gap*(sp*sp*.3+2);const k=kv/(kv+a*a);p=[e[0]+(raw[0]-e[0])*k,e[1]+(raw[1]-e[1])*k];kv*=1-k;if(dist(p,raw)>a*2){p=raw;kv=a*a}}else kv=a*a;prev={raw,ts};
  const late=Date.now()-ts,ok=live&&gap<4;live=drive?null:{at:p,ok:!!ok,v:sp,a:ok?Math.max(-4,Math.min(2,(sp-live.v)/gap)):0,h,w:ok&&h!=null&&live.h!=null?Math.max(-40,Math.min(40,turnTo(live.h,h)/gap)):0,t:performance.now()-(late>0&&late<3000?Math.min(late,1000):0)};
  if(drive&&!drive.sim){sensor(sp<3||nav.mode==='pedestrian');me.speed=sp;me.raw=raw;me.acc=a;drive.fix(raw,a,sp,h)}
  else if(!drive){if(park?.live){if(sp>2.5&&Date.now()-park.t<9e5&&dist(park.at,raw)<1500)setPark(raw,true);else if(sp<.6||Date.now()-park.t>9e5){park.live=false;store.set('park',park)}}me??={};me.speed=sp;me.raw=raw;if(h!=null)me.sure=true;if(first||!me.at)setMe(p,h!=null&&!still()?h:undefined,a);else{me.acc=a;if(a<=12&&ringOn)map.getSource('acc')?.setData(ring());ringOn=a>12}sensor(sp<3);if(follow&&first)map.easeTo({center:p,zoom:cam.map.z,pitch:cam.map.p,padding:arrowPad,duration:1400})}
  if(first)toast(a>150?'Posizione approssimativa. In Impostazioni, Privacy, Localizzazione attiva “Posizione esatta” per Safari.':`Posizione trovata, precisione circa ${Math.round(a)} m`,a>150?7000:3000);first=false},
  e=>{if(e.code!==1&&me)return;if(e.code===1){navigator.geolocation.clearWatch(watch);watch=null;$('locate').setAttribute('aria-pressed',false)}toast(e.code===1?'Posizione bloccata: attivala nelle impostazioni del browser per questo sito':'Posizione non trovata, riprova all’aperto',5000)},{enableHighAccuracy:true,maximumAge:1000,timeout:20000})}
/* Bussola: da fermi la freccia e la mappa girano con il telefono */
let comp=false,cH=0,cT=0,touching=0,spin=false,viewT=0;
const turnTo=(a,b)=>(b-a+540)%360-180,still=()=>nav.compass&&Date.now()-cT<1500&&!(me?.speed>1.2);
const turned=e=>{const h=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null);if(h==null||h<0)return;cH=(h+(screen.orientation?.angle??window.orientation??0)+360)%360;cT=Date.now()};
let sensing=false;const sensor=on=>{on=on&&comp&&nav.compass;if(on===sensing)return;sensing=on;(on?addEventListener:removeEventListener)('ondeviceorientationabsolute'in window?'deviceorientationabsolute':'deviceorientation',turned)}; // sopra i 10 km/h non serve: si spegne
function compass(){if(comp)return;comp=true;sensor(true)}
function askCompass(){const D=window.DeviceOrientationEvent;if(comp||DEMO||!D||!nav.compass)return;if(D.requestPermission)D.requestPermission().then(r=>r==='granted'&&compass()).catch(()=>{});else compass()} // su iPhone il permesso si può chiedere solo dopo un tocco
function followLoop(){let last=0,go=false,quiet=0; // askCompass() all'avvio riesce solo se il permesso c'è già
 // al massimo 30 fotogrammi al secondo; se non si muove nulla controlla solo ogni tanto
 const next=()=>quiet>15?setTimeout(()=>requestAnimationFrame(f),drive?500:150):requestAnimationFrame(f);
 const f=t=>{if(t-last<30)return requestAnimationFrame(f);const dt=Math.min(.2,(t-last)/1000);last=t;quiet++;if(drive)live=null;else if(me)tick(dt);next()};
 const tick=dt=>{const was=me.at;glide();if(was!==me.at)quiet=0;
  if(still()){const x=turnTo(me.heading,cH);go=Math.abs(x)>(go?.2:1);if(go){quiet=0;setMe(me.at,(me.heading+x*Math.min(1,dt*9)+360)%360);me.sure=true}}
  if(!follow||tuning||touching||map.isMoving()||!$('studio').hidden)return;
  const c=map.getCenter().toArray();if(was){c[0]+=me.at[0]-was[0];c[1]+=me.at[1]-was[1]} // la mappa scorre insieme alla freccia
  const m=dist(c,me.at),x=me.sure?turnTo(map.getBearing(),me.heading):0;const P=map.getPadding(),q=Math.min(1,dt*7),near=['top','bottom','left','right'].every(n=>Math.abs((P[n]||0)-arrowPad[n])<1);if(m<.3&&Math.abs(x)<.3&&near&&(!was||dist(was,me.at)<.02))return;
  quiet=0;const k=Math.min(1,dt*5);spin=true;map.jumpTo({center:[c[0]+(me.at[0]-c[0])*k,c[1]+(me.at[1]-c[1])*k],bearing:map.getBearing()+x*Math.min(1,dt*7),...(near?{}:{padding:Object.fromEntries(Object.entries(arrowPad).map(([n,v])=>[n,(P[n]||0)+(v-(P[n]||0))*q]))})});spin=false};
 requestAnimationFrame(f)}
function unfollow(){follow=false;$('locate').setAttribute('aria-pressed',false)}

/* ---------- Ricerca ---------- */
let qT,qN=0;
async function search(q,full){
 const n=++qN,c=map.getCenter().toArray();let r=[];
 if(DEMO){const k=q.toLocaleLowerCase('it').normalize('NFD').replace(/\p{M}/gu,'');const hit=s=>s.toLocaleLowerCase('it').normalize('NFD').replace(/\p{M}/gu,'').includes(k);
  r=demo.places.filter(p=>hit(p[0])||hit(CAT[catOf(p[1],p[2])]?.name||'')).map(p=>({name:p[0],cat:catOf(p[1],p[2]),at:[p[3],p[4]]}));
  demo.graph.names.forEach((s,i)=>{if(s&&hit(s)){const e=demo.graph.edges.find(e=>e[4]===i);if(e){const m=Math.floor(e[6].length/4)*2;r.push({name:s,cat:'',sub:'Strada',at:[e[6][m],e[6][m+1]]})}}});
  r.sort((a,b)=>dist(c,a.at)-dist(c,b.at));r=r.slice(0,12)}
 else{const near=`&lon=${c[0].toFixed(3)}&lat=${c[1].toFixed(3)}&zoom=12&location_bias_scale=0.1`,num=q.match(/\b\d{1,4}[a-z]?\b/i)?.[0],isStreet=/^(via|viale|v\.|piazza|piazzale|p\.zza|corso|largo|vicolo|strada|contrada|localit|lungo|salita|calle)/i.test(q);
  const ph=(t,x)=>ask(`https://photon.komoot.io/api/?q=${encodeURIComponent(t)}${near}&limit=8${x}`).then(j=>j.features.map(({properties:p,geometry:g})=>({name:p.name||[p.street,p.housenumber].filter(Boolean).join(' ')||p.city||'Senza nome',osm:p.osm_type?p.osm_type+p.osm_id:'',cat:catOf(p.osm_value,p.osm_value),road:p.osm_key==='highway'&&!p.housenumber,
   sub:[p.name&&[p.street,p.housenumber].filter(Boolean).join(' '),p.city||p.county,p.countrycode!=='IT'&&p.country].filter(Boolean).join(', '),at:g.coordinates})));
  const no=()=>ask(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&accept-language=it&q=${encodeURIComponent(q)}`).then(j=>j.map(x=>{const a=x.address||{},road=[a.road,a.house_number].filter(Boolean).join(' ');return{name:x.name||road||x.display_name.split(',')[0],osm:x.osm_type?x.osm_type[0].toUpperCase()+x.osm_id:'',cat:catOf(x.type,x.type),road:x.category==='highway',sub:[x.name&&x.name!==a.road?road:'',a.city||a.town||a.village||a.municipality||a.county,a.country_code!=='it'&&a.country].filter(Boolean).join(', '),at:[+x.lon,+x.lat]}}));
  const flat=t=>t.toLocaleLowerCase('it').normalize('NFD').replace(/\p{M}/gu,'');let own=[];
  const got=await Promise.allSettled([ph(q,''),...(isStreet?[ph(num?q.replace(num,' ').replace(/\s+/g,' '):q,'&layer=street')]:[]),...(full?[no()]:[])]);
  own=mine().filter(p=>flat(p.name+' '+(p.sub||'')).includes(flat(q))).slice(0,3);if(got.every(g=>g.status==='rejected')&&!own.length){if(n===qN){$('hits').replaceChildren(el('p',{textContent:'La ricerca non risponde. Controlla la connessione e riprova.'}));$('hits').hidden=false}return}
  const words=flat(q).split(/[^a-z0-9]+/).filter(w=>w.length>1||/\d/.test(w)),seen=new Set;
  const score=p=>{const t=' '+flat(p.name+' '+p.sub).replace(/[^a-z0-9]+/g,' ')+' ';return words.reduce((a,w)=>a+(t.includes(' '+w+' ')?(/^\d/.test(w)?.6:1):t.includes(' '+w)?.5:0),0)};
  r=got.flatMap(g=>g.value||[]).map((p,k)=>({...p,s:score(p)-Math.min(.9,Math.log10(1+dist(c,p.at)/1000)*.3)-k*.01})).sort((a,b)=>b.s-a.s).filter(p=>{const k=flat(p.name+'|'+p.sub);return seen.has(k)?false:seen.add(k)}).slice(0,9);r=[...own,...r.filter(p=>!own.some(o=>dist(o.at,p.at)<30))];
  if(num&&isStreet)r.forEach(p=>{if(p.road)p.sub+=`, civico ${num} non segnato sulla mappa`})}
 if(n!==qN)return;
 $('hits').replaceChildren(...(r.length?r.map(p=>{const b=el('button',{},badge(p.cat||'arrivo',34),el('span',{},el('b',{textContent:p.name}),el('small',{textContent:[p.sub||CAT[p.cat]?.name,fmtD(dist(me?.at||c,p.at))].filter(Boolean).join(', ')})));b.onclick=()=>{$('hits').hidden=true;$('q').blur();pick(p,true)};return b}):[el('p',{textContent:`Nessun risultato per “${q}”. Prova con un nome più corto.`})]));
 $('hits').hidden=false}

/* Casa, lavoro e ultime destinazioni: solo su questo dispositivo */
let assign=null;const places=store.get('places',{}),mini=p=>({osm:p.osm||'',name:p.name,cat:p.cat||'',sub:p.sub||'',at:p.at}),home1=k=>({name:CAT[k].name,cat:k,sub:places[k].sub,at:places[k].at});
const mine=()=>[...Object.keys(places).map(home1),...saved,...store.get('recent',[])].filter((p,i,a)=>a.findIndex(q=>dist(q.at,p.at)<30)===i);
function remember(p){if(DEMO||p.cat==='parcheggiata'||places[p.cat]||p.pin&&p.name==='Punto sulla mappa')return;store.set('recent',[mini(p),...store.get('recent',[]).filter(q=>dist(q.at,p.at)>30)].slice(0,8))}
function startAssign(k){assign=k;$('hits').hidden=true;route=null;routes=[];planN++;push();sheet(el('div',{className:'pick'},badge(k,50),el('div',{},el('h2',{textContent:`Imposta ${CAT[k].name}`}),el('small',{textContent:'Cerca l’indirizzo o toccalo sulla mappa.'})),closeB(()=>{assign=null;sheet()})));$('q').value='';$('q').focus()}
function suggest(){if(DEMO)return;const row=(p,on,sub)=>{const b=el('button',{onclick:on},badge(p.cat||'arrivo',34),el('span',{},el('b',{textContent:p.name}),el('small',{textContent:sub})));return b},go=p=>()=>{$('hits').hidden=true;$('q').blur();if(adding||assign||!me)return pick(p,true);pick(p);plan(p)},far=p=>[p.sub,me&&fmtD(dist(me.at,p.at))].filter(Boolean).join(', ');
 const fix=adding||assign?[]:['casa','lavoro'].map(k=>places[k]?el('div',{className:'duo'},row(home1(k),go(home1(k)),far(home1(k))),el('button',{className:'mini',textContent:'Cambia',onclick:()=>startAssign(k)})):row({name:`Imposta ${CAT[k].name}`,cat:k},()=>startAssign(k),'Per partire con un tocco'));
 const rec=store.get('recent',[]),own=new Set(Object.values(places).map(p=>p.at.join())),list=[...saved,...rec].filter((p,i,a)=>!own.has(p.at.join())&&a.findIndex(q=>dist(q.at,p.at)<30)===i);
 const mia=adding||assign||!me?[]:park?[el('div',{className:'duo'},row(carP(),()=>{$('hits').hidden=true;$('q').blur();const p=carP();pick(p);walkTo(p)},far(carP())),el('button',{className:'mini',textContent:'Aggiorna',onclick:()=>{setPark(me.raw||me.at);toast('Auto salvata dove sei ora');suggest()}}))]:[row({name:'Ho parcheggiato qui',cat:'parcheggiata'},()=>{setPark(me.raw||me.at);toast('Auto salvata dove sei ora');suggest()},'Per ritrovare l’auto')];
 $('hits').replaceChildren(...fix,...mia,row({name:'Apri un link copiato',cat:'arrivo'},pasteLink,'Da Google Maps, Mappe, Waze o WhatsApp'),...list.map(p=>row(isSaved(p)<0?p:{...p,cat:p.cat||'salvati'},go(p),far(p))),...(rec.length?[el('button',{className:'mini',textContent:'Cancella le destinazioni recenti',onclick:()=>{store.set('recent',[]);suggest()}})]:[]));$('hits').hidden=!$('hits').children.length}

/* ---------- Scheda del posto ---------- */
let low=''; // pannello abbassato: vale finché resta lo stesso tipo di pannello
const sheet=(...k)=>{k=k.filter(Boolean);tags();const g=k.find(x=>x.classList?.contains('grip'));if(g?.dataset.k!==low)low='';$('sheet').classList.toggle('low',!!low);$('sheet').replaceChildren(...k);if(g)g.setAttribute('aria-label',low?'Alza il pannello':'Abbassa il pannello');$('sheet').hidden=!k.length;lift()};
/* Maniglia: un tocco o uno scorrimento abbassa il pannello e la mappa si riadatta */
const grip=(k,fit)=>{const g=el('button',{className:'grip',onclick:()=>g.put(!low)});g.dataset.k=k;g.put=v=>{if(!!low===v)return;low=v?k:'';$('sheet').classList.toggle('low',v);$('sheet').scrollTop=0;g.setAttribute('aria-label',v?'Alza il pannello':'Abbassa il pannello');lift();fit?.()};return g};
/* Cartellini sulla mappa, per esempio i prezzi dei carburanti */
let tagM=[];
// se due cartellini si coprono resta leggibile il primo (il più conveniente), l'altro diventa un tondino
function tidy(){const put=[];for(const m of tagM){const q=map.project(m.getLngLat()),hit=put.some(r=>Math.abs(r.x-q.x)<76&&Math.abs(r.y-q.y)<34);m.getElement().classList.toggle('mini',hit&&!m.on);if(!hit||m.on)put.push(q)}}
function tags(l=[],on,f){tagM.forEach(m=>m.remove());tagM=l.map(o=>{const b=el('button',{className:'tag'+(o===on?' on':''),textContent:o.tag,onclick:e=>{e.stopPropagation();f(o)}});const m=new maplibregl.Marker({element:b,anchor:'center'}).setLngLat(o.at).addTo(map);m.on=o===on;return m});if(l.length){if(on)tagM.sort((a,b)=>b.on-a.on);tidy()}}
/* Inquadra dei punti nello spazio lasciato libero dai pannelli */
function frame(pts,max=17,o={}){if(!pts.length)return;const bb=pts.reduce((b,c)=>b.extend(c),new maplibregl.LngLatBounds(pts[0],pts[0])),wide=wideUI(),was=map.getPadding(),none={top:0,bottom:0,left:0,right:0},sh=$('sheet').hidden?0:$('sheet').offsetHeight;
 map.setPadding(none);const view=map.cameraForBounds(bb,{padding:car()?{top:90,bottom:60,left:leftPad+50,right:90}:{top:o.top||150,bottom:wide?80:Math.min(VH()*.56,sh+(o.gap||50)),left:wide?470:56,right:80},maxZoom:max,bearing:o.bearing??map.getBearing()});map.setPadding(was);if(view)map[o.ease?'easeTo':'flyTo']({...view,padding:none,pitch:o.pitch??40,duration:reduce?0:o.ms??1200})}
// schermo largo e basso (telefono girato, schermo dell'auto): pannelli a sinistra, strada a destra
const carQ=matchMedia('(orientation:landscape) and (max-height:760px)'),car=()=>carQ.matches,wideUI=()=>innerWidth>=820||car();let leftPad=0,tuning=false,arrowPad={top:0,bottom:0,left:0,right:0};
// dove sta la freccia quando la mappa la segue: a tre quarti dello schermo, più su se un pannello la coprirebbe
const setArrowPad=()=>{const H=VH(),s=$('sheet'),open=!s.hidden,y=car()?H*.68:Math.max(H*.3,Math.min(H*.75,open?H-s.offsetHeight-90:H)),o=Math.round(2*y-H);arrowPad={top:Math.max(0,o),bottom:Math.max(0,-o),left:open?leftPad:0,right:0}};
const lift=()=>{leftPad=car()?($('turn').hidden?$('bar'):$('turn')).getBoundingClientRect().right+6:0;const h=$('sheet').hidden?0:$('sheet').offsetHeight+10,wide=wideUI(),tall=!wide&&h>VH()*.4;$('side').style.visibility=tall?'hidden':'';if(tall)$('zone').classList.remove('on');$('side').style.bottom=$('zone').style.bottom=wide||!h?'':`calc(var(--b) + ${h+36}px)`;$('gui').style.bottom=car()||!h?'':`calc(var(--b) + ${h+36}px)`;$('lim').style.bottom=car()?'':`calc(var(--b) + ${h+36}px)`;setArrowPad()};
const closeB=f=>{const b=el('button',{className:'x',innerHTML:svgI(X,18),onclick:f});b.setAttribute('aria-label','Chiudi');return b};
const isSaved=p=>saved.findIndex(s=>dist(s.at,p.at)<8&&s.name===p.name);
let stops=[],tripTo=null,adding=null,ghost=null; // ghost: percorso che resta disegnato mentre si sceglie una tappa
// tappe intermedie, destinazione a cui appartengono, destinazione mentre se ne sceglie una
async function detour(r,l,box){try{const n=(await getRoutes(me.at,[...l,r.to],undefined,false))[0];if(!box.isConnected)return;const s=n.duration-r.duration,m=n.distance-r.distance;box.textContent=s<50&&m<400?'È di strada, nessuna deviazione':`Allunga di ${fmtT(s)}${m>100?' e '+fmtD(m):''}`}catch{if(box.isConnected)box.textContent='Deviazione non calcolabile ora'}lift()}
const nearby=(r,at)=>{const T=track(r),q=T.project(at).d,w=Math.max(900,dist(T.pos(q),at));return[at,T.pos(q),T.pos(q-w),T.pos(q+w)]};
const devBox=()=>el('p',{className:'keep',style:'margin-top:8px;font-weight:700',textContent:'Calcolo la deviazione…'});
function addStop(p){assign=null;adding=p;ghost=route;route=null;routes=[];planN++;push();
 sheet(el('div',{className:'pick'},el('div',{},el('h2',{textContent:'Aggiungi una tappa'}),el('small',{textContent:`Cerca un posto o toccalo sulla mappa. Destinazione: ${p.name}`})),closeB(()=>backToPlan())));$('q').value='';$('clear').hidden=true;$('q').focus()}
function backToPlan(undo){const p=adding;adding=ghost=null;sel=p;push();plan(p,undo)}
/* Orari, telefono e sito da OpenStreetMap, chiesti solo quando si apre un posto */
const DAYS=['Mo','Tu','We','Th','Fr','Sa','Su'],GG=['lunedì','martedì','mercoledì','giovedì','venerdì','sabato','domenica'],hm=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function festa(d){const k=(d.getMonth()+1)*100+d.getDate();if([101,106,425,501,602,815,1101,1208,1225,1226].includes(k)||d.getFullYear()>2025&&k===1004)return true;const y=d.getFullYear(),a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b>>2)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c>>2)-h-c%4)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114,e=new Date(y,(n/31|0)-1,n%31+2);return e.getMonth()===d.getMonth()&&e.getDate()===d.getDate()}
function readHours(t){t=String(t||'').trim();if(!t)return null;if(/^(Mo-Su )?(24\/7|0?0:00-24:00)$/.test(t))return{always:true};
 const w=DAYS.map(()=>[]);let ph;const D='(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)',S=D+'(?:-'+D+')?',re=new RegExp('^('+S+'(?:\\s*,\\s*'+S+')*)?\\s*:?\\s*(.*)$');
 for(const r of t.split(/;|,\s*(?=(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)[^;]*?\d)(?<=\d,\s*)/)){const x=r.trim();if(!x)continue;const m=x.match(re),what=m[2].trim();let iv;
  if(/^(off|closed)$/i.test(what))iv=[];else if(what==='24/7')iv=[[0,1440]];else{iv=[];for(const p of what.split(',')){const h=p.trim().match(/^(\d{1,2}):(\d\d)\s*-\s*(\d{1,2}):(\d\d)$/);if(!h)return null;const a=h[1]*60+ +h[2];let b=h[3]*60+ +h[4];if(b<=a)b+=1440;iv.push([a,b])}iv.sort((a,b)=>a[0]-b[0])}
  if(!m[1]){w.forEach((_,i)=>w[i]=iv);continue}
  for(const s of m[1].split(',')){const[a,b]=s.trim().split('-');if(a==='SH')continue;if(a==='PH'){ph=iv;continue}for(let i=DAYS.indexOf(a),z=DAYS.indexOf(b||a),n=0;n<7;i=(i+1)%7,n++){w[i]=iv;if(i===z)break}}}
 return{w,ph}}
function openNow(h,now=new Date){if(h.always)return{open:true,text:'Aperto 24 ore su 24'};const m=now.getHours()*60+now.getMinutes(),day=k=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+k),iv=k=>{const d=day(k);return festa(d)&&h.ph?h.ph:h.w[(d.getDay()+6)%7]},unsure=festa(now)&&!h.ph?'. Oggi è festivo: potrebbe cambiare':'';
 for(const k of[-1,0])for(const[a,b]of iv(k)){const x=m-k*1440;if(x>=a&&x<b){let e=b;if(k===0&&b===1440){const n=iv(1).find(i=>i[0]===0);if(n)e=n[1]}return{open:true,text:(k===0&&a===0&&b===1440&&e===1440?'Aperto fino a mezzanotte':`Aperto, chiude alle ${hm(e)}`)+unsure}}}
 for(let k=0;k<8;k++){const n=iv(k).find(i=>k||i[0]>m);if(n)return{open:false,text:`Chiuso, apre ${k===0?'':k===1?'domani ':GG[(day(k).getDay()+6)%7]+' '}alle ${hm(n[0])}`+unsure}}
 return{open:false,text:'Chiuso'}}
const infoC=new Map;let infoT=0;
async function osmInfo(p){if(infoC.has(p.osm))return infoC.get(p.osm);const w=Math.max(0,infoT+1100-Date.now());infoT=Date.now()+w;if(w)await new Promise(r=>setTimeout(r,w));if(sel!==p)return null;
 const x=(await ask(`https://nominatim.openstreetmap.org/lookup?osm_ids=${p.osm}&format=jsonv2&extratags=1&addressdetails=1&accept-language=it`,{},9000))[0]||null;if(x&&dist([+x.lon,+x.lat],p.at)>400){infoC.set(p.osm,null);return null}infoC.set(p.osm,x);return x} // troppo lontano: non è lo stesso posto
async function fillInfo(p,box,sub){let x;try{x=await osmInfo(p)}catch{return}if(!x||sel!==p||!box.isConnected)return;const t=x.extratags||{},a=x.address||{},street=[a.road,a.house_number].filter(Boolean).join(' '),raw=t.opening_hours,h=readHours(raw);
 if(street&&!p.sub)sub.textContent=[street,me&&`a ${fmtD(dist(me.at,p.at))}`].filter(Boolean).join(', ');
 const kids=[];if(h){const s=openNow(h);kids.push(el('b',{className:s.open?'open':'shut',textContent:s.text}))}
 const more=[];if(h&&!h.always){const f=i=>i.length?i.map(([a,b])=>`${hm(a)}-${hm(b)}`).join(', '):'chiuso';more.push(el('ul',{className:'orari'},...h.w.map((v,i)=>el('li',{className:i===(new Date().getDay()+6)%7?'oggi':''},el('span',{textContent:GG[i]}),el('span',{textContent:f(v)}))),h.ph?el('li',{},el('span',{textContent:'festivi'}),el('span',{textContent:f(h.ph)})):null))}else if(raw&&!h)more.push(el('small',{textContent:'Orari: '+raw}));
 const extra=[t.fee==='yes'&&'A pagamento',t.fee==='no'&&'Gratuito',t.charge,t.capacity&&`${t.capacity} posti`,t.wheelchair==='yes'&&'Accessibile in sedia a rotelle',t.takeaway==='yes'&&'Da asporto'].filter(Boolean).join(', ');
 const tel=(t.phone||t['contact:phone']||t['contact:mobile']||'').split(/[;,]/)[0].replace(/[^\d+]/g,''),web=(t.website||t['contact:website']||t.url||'').split(';')[0].trim(),links=[];
 if(tel.length>5)links.push(el('a',{className:'act',href:'tel:'+tel,textContent:'Chiama'}));if(web){let u;try{u=new URL(/^https?:/i.test(web)?web:'https://'+web)}catch{}if(u&&/^https?:$/.test(u.protocol))links.push(el('a',{className:'act',href:u.href,target:'_blank',rel:'noopener',textContent:'Sito'}))}
 if(extra)kids.push(el('small',{textContent:extra}));if(more.length)kids.push(raw&&!h?more[0]:el('details',{ontoggle:lift},el('summary',{textContent:'Orari della settimana'}),more[0]));if(links.length)kids.push(el('div',{className:'row',style:'margin-top:8px'},...links));
 box.replaceChildren(...kids);lift()}
/* Dove ho parcheggiato: si salva da solo quando finisce una guida in auto */
let park=store.get('park',null);
const setPark=(at,live)=>{park={at,t:Date.now(),live:!!live};store.set('park',park);push()},noPark=()=>{park=null;store.set('park',null);push()};
const parkSub=()=>{const d=new Date(park.t),h=d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});return`Parcheggiata ${d.toDateString()===new Date().toDateString()?'':'il '+d.toLocaleDateString('it-IT',{day:'numeric',month:'long'})+' '}alle ${h}`},carP=()=>({name:'La tua auto',cat:'parcheggiata',sub:parkSub(),at:park.at});
function walkTo(p){walkWas||=nav.mode;nav.mode='pedestrian';plan(p)}
function pick(p,fly){if(p.cat==='parcheggiata'&&park)p.sub=parkSub();else if(walkWas){nav.mode=walkWas;walkWas=''}const mia=p.cat==='parcheggiata'&&!assign&&!adding;sel=p;route=null;routes=[];planN++;if(!adding&&p!==tripTo){stops=[];tripTo=null}if(!adding)ghost=null;push();const dev=adding&&ghost&&!DEMO?devBox():null;
 const from=me?.at,save=el('button',{className:'act'}),go=el('button',{className:'act hot go',textContent:assign?`Usa come ${CAT[assign].name}`:adding?'Aggiungi tappa':'Portami qui'});
 const lab=()=>save.textContent=isSaved(p)<0?'Salva':'Salvato';lab();if(mia){save.textContent='Togli';go.textContent='Torna a piedi'}
 save.onclick=()=>{if(mia){noPark();sel=null;push();return sheet()}const i=isSaved(p);i<0?saved.push({osm:p.osm||'',name:p.name,cat:p.cat||'',at:p.at}):saved.splice(i,1);store.set('saved',saved);lab();push()};
 go.onclick=()=>{if(assign){const k=assign;assign=null;places[k]={sub:p.pin?sub.textContent||p.name:[p.name,p.sub].filter(Boolean).join(', '),at:p.at};store.set('places',places);toast(`${CAT[k].name} impostata`.replace('Lavoro impostata','Lavoro impostato'));return pick(home1(k))}if(mia)return walkTo(p);if(!adding)return plan(p);stops.push(p);backToPlan(()=>stops.splice(stops.indexOf(p),1))};
 const info=el('div',{className:'info'}),sub=el('small',{textContent:[p.sub||CAT[p.cat]?.name,from&&`a ${fmtD(dist(from,p.at))}`].filter(Boolean).join(', ')});
 sheet(dev?grip('tappa',()=>frame(nearby(ghost,p.at),15)):null,el('div',{className:'pick'},badge(p.cat||'arrivo',50),el('div',{},el('h2',{textContent:p.name}),sub),closeB(()=>{if(adding)return backToPlan();assign=null;sel=null;stops=[];tripTo=null;push();sheet()})),dev,info,el('div',{className:'row keep'},go,save));if(dev)detour(ghost,[...stops,p],dev);if(p.osm&&!DEMO&&!mia)fillInfo(p,info,sub);
 if(p.pin&&!DEMO)fetch(`https://photon.komoot.io/reverse?lon=${p.at[0]}&lat=${p.at[1]}`).then(r=>r.json()).then(j=>{const q=j.features?.[0]?.properties;if(q&&sel===p)sub.textContent=[[q.street||q.name,q.housenumber].filter(Boolean).join(' '),q.city].filter(Boolean).join(', ')}).catch(()=>{});
 if(fly&&dev)unfollow(),frame(nearby(ghost,p.at),15);else if(fly)unfollow(),map.flyTo({center:p.at,zoom:Math.max(16.4,map.getZoom()),pitch:Math.max(50,map.getPitch()),duration:reduce?0:1300,padding:{top:0,bottom:car()?0:120,left:leftPad,right:0}})}

/* ---------- Percorso: opzioni, servizi, alternative ---------- */
const nav={mode:'auto',tolls:false,highways:false,ferry:false,voice:true,cams:true,traffic:true,flow:false,voce:'base',duck:true,over:true,compass:true,ztl:true,inc:true,sig:true,man:true,mus:false,eco:false,fuel:0,...store.get('nav',{})};
const MODES={auto:['Auto','In auto','routed-car'],bicycle:['Bici','In bici','routed-bike'],pedestrian:['A piedi','A piedi','routed-foot']};
const TURN={'sharp right':'Svolta decisa a destra','right':'Svolta a destra','slight right':'Tieni la destra','straight':'Prosegui dritto','slight left':'Tieni la sinistra','left':'Svolta a sinistra','sharp left':'Svolta decisa a sinistra','uturn':'Fai inversione'};
const say=s=>{const on=s.name?` in ${s.name}`:'';if(s.type==='stop')return`Arrivo alla tappa: ${s.stop.name}`;if(s.type==='arrive')return`Arrivo a ${route?.to?.name||'destinazione'}`;if(s.text)return s.text.replace(/\.$/,'');if(s.type==='depart')return`Parti${on}`;
 if(/roundabout|rotary/.test(s.type)&&!/^exit/.test(s.type))return`Alla rotonda${s.exit?` prendi la ${s.exit}ª uscita`:' prosegui'}${on}`;return(TURN[s.mod]||'Prosegui')+on};
const ARR={'sharp right':'M7 20V6l10 10M17 9v7h-7','right':'M6 20v-8a3 3 0 0 1 3-3h10M14 4l5 5-5 5','slight right':'M8 20v-7l8-8M9.500 5H16v6.500','straight':'M12 20V4M6 10l6-6 6 6','slight left':'M16 20v-7L8 5M14.500 5H8v6.500','left':'M18 20v-8a3 3 0 0 0-3-3H5M10 4L5 9l5 5','sharp left':'M17 20V6L7 16M7 9v7h7','uturn':'M17 20V9a5 5 0 0 0-10 0v8M3 13l4 4 4-4',arrive:'M6 21V4l12 4.500L6 13',round:'M12 21v-5M12 16a4.500 4.500 0 1 1 4.300-3.200M20 9l-3.700 3.900L13 9.500'};
const arrOf=s=>ARR[/arrive|stop/.test(s.type)?'arrive':/roundabout|rotary/.test(s.type)?'round':s.mod]||ARR.straight;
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
const LANE={1:'straight',2:'straight',4:'sharp left',8:'left',16:'slight left',32:'slight right',64:'right',128:'sharp right',256:'uturn',512:'slight left',1024:'slight right'};
const lanesV=l=>l?.map(x=>{const use=x.active||x.valid,m=use||x.directions||2;return{on:!!use,mod:LANE[m&-m]||'straight'}});
/* Tempi di viaggio. Valhalla è molto prudente (15-20 km/h nelle vie di città, 95 in autostrada): le sue velocità medie si correggono con questa tabella. Con la chiave TomTom vale invece il tempo reale, punto per punto */
const REAL=[[0,0],[10,16],[15,25],[20,30],[33,42],[50,58],[72,77],[86,88],[96,113],[110,122]];
const realSpeed=v=>{let i=1;while(i<REAL.length-1&&v>REAL[i][0])i++;const[a,b]=REAL[i-1],[c,e]=REAL[i];return b+(Math.min(v,c)-a)*(e-b)/(c-a)};
const secAt=(P,d)=>{let i=1;while(i<P.at.length-1&&P.at[i]<d)i++;const a=P.at[i-1],b=P.at[i];return P.s[i-1]+(P.s[i]-P.s[i-1])*Math.max(0,Math.min(1,(d-a)/(b-a||1)))};
const leftSec=(r,d=0,tot=r.distance)=>{const P=r.prof||{at:[0,tot],s:[0,r.duration]};return Math.max(0,P.s.at(-1)-secAt(P,d))+(P.live?0:delayOf(r,d))};
// quanto vai più piano o più svelto della stima: si impara guidando, per mezzo
const paceKey=r=>nav.mode==='auto'?(r.prof?.live?'traffico':'auto'):nav.mode,paceOf=r=>Math.max(.7,Math.min(1.4,+store.get('pace',{})[paceKey(r)]||1)),timeOf=r=>leftSec(r)*paceOf(r);
/* Dal cartello: numero o nome dell'uscita, strada e direzione */
function signOf(m){const g=m.sign||{},f=k=>(g[k]||[]).map(x=>x.text).filter(Boolean),n=f('exit_number_elements')[0]||'',name=f('exit_name_elements')[0]||'',road=f('exit_branch_elements').slice(0,2).join(' / '),to=f('exit_toward_elements').filter(t=>t.toLowerCase()!==name.toLowerCase()).slice(0,3).join(', ');return{n,name,road,to}}
const TITLE={'sharp right':'Curva stretta a destra','right':'Svolta a destra','slight right':'Mantieni la destra','straight':'Prosegui dritto','slight left':'Mantieni la sinistra','left':'Svolta a sinistra','sharp left':'Curva stretta a sinistra','uturn':'Inversione a U'};
function headline(s){const g=s.sign||{},k=s.kind,side=/left/.test(s.mod)?'sinistra':'destra',dir=[g.road,g.to&&'verso '+g.to].filter(Boolean).join(' ');
 if(s.type==='stop')return['Tappa',s.stop.name];if(s.type==='arrive')return['Arrivo',route?.to?.name||'Destinazione'];if(s.type==='depart')return['Parti',s.name];
 if(/roundabout|rotary/.test(s.type))return[s.exit?`Rotonda, ${s.exit}ª uscita`:'Rotonda',dir||s.name];
 if(k===20||k===21||g.n||(s.type==='off ramp'))return[g.n?`Uscita ${g.n}`:g.name?`Uscita ${g.name}`:`Uscita a ${side}`,[g.n&&g.name,dir].filter(Boolean).join(', ')||s.name];
 if(k===17||k===18||k===19||s.type==='on ramp')return[k===17?'Prendi lo svincolo':`Svincolo a ${side}`,dir||s.name];
 if(k===25||k===37||k===38||s.type==='merge')return['Immettiti',dir||s.name];if(k===28)return['Prendi il traghetto',s.name];
 return[TITLE[s.mod]||'Prosegui dritto',dir||s.name]}
/* Corsie da tenere, a parole */
function laneWords(l){if(!(l?.length>1))return'';const on=l.map((x,i)=>x.on?i:-1).filter(i=>i>=0),n=l.length,k=on.length;if(!k||k===n||on.at(-1)-on[0]!==k-1)return'';
 const q=['','','due','tre','quattro'][k]||k;if(on[0]===0)return k===1?'la corsia di sinistra':`le ${q} corsie di sinistra`;if(on.at(-1)===n-1)return k===1?'la corsia di destra':`le ${q} corsie di destra`;return k===1?(n===3?'la corsia centrale':`la ${ORD[on[0]+1]} corsia da sinistra`):`le ${q} corsie centrali`}
const laneSide=(T,s)=>{if(s.lanes?.length>1||s.type!=='turn'||!/left|right/.test(s.mod))return'';const l=T.r.lim?.lan?.findLast(x=>x.a<s.at-3&&x.b>s.at-60);return l?.n>1?(/left/.test(s.mod)?'sinistra':'destra'):''}; // senza il disegno delle corsie, ma sapendo che sono più di una
function fromValhalla(t,to){const coords=[],cum=[],steps=[],prof={at:[0],s:[0]};let sum=0;
 t.legs.forEach((l,n)=>{const c=decode6(l.shape),base=coords.length,last=n===t.legs.length-1;for(const p of c){cum.push(coords.length?cum.at(-1)+dist(coords.at(-1),p):0);coords.push(p)}
  for(const m of l.maneuvers){const k=VT[m.type],P=cum[Math.min(base+m.end_shape_index,cum.length-1)];if(m.time>0){const v=m.length*3600/m.time;sum+=nav.mode==='auto'&&m.type!==28&&v>1?m.length*3600/realSpeed(v):m.time;prof.at.push(P);prof.s.push(sum)}
   if(m.type===27&&steps.at(-1)?.kind===26&&m.sign&&!steps.at(-1).sign.to&&!steps.at(-1).sign.road)steps.at(-1).sign=signOf(m);if(m.type===27&&steps.at(-1)?.kind===26)steps.at(-1).out=cum[Math.min(base+m.begin_shape_index,cum.length-1)];if(m.type===27||(n&&k==='d'))continue;const stop=k==='a'&&!last;
   steps.push({type:stop?'stop':k==='d'?'depart':k==='a'?'arrive':k==='r'?'roundabout':'turn',stop:stop?to[n]:undefined,kind:m.type,sign:signOf(m),mod:k&&k.length>1?k:'straight',exit:m.roundabout_exit_count,name:m.street_names?.[0]||'',text:stop?'':m.instruction,voice:stop?'':m.verbal_pre_transition_instruction,lanes:lanesV(m.lanes),at:cum[Math.min(base+m.begin_shape_index,cum.length-1)]})}});
 return{coords,distance:t.summary.length*1000,duration:sum||t.summary.time,prof,toll:!!t.summary.has_toll,highway:!!t.summary.has_highway,ferry:!!t.summary.has_ferry,via:'Valhalla',steps}}
function fromOsrm(r,to){let at=0;const steps=[];
 r.legs.forEach((l,n)=>{for(const s of l.steps){const m=s.maneuver,stop=m.type==='arrive'&&n<r.legs.length-1;
   if(!(n&&m.type==='depart'))steps.push({type:stop?'stop':m.type,stop:stop?to[n]:undefined,mod:m.modifier,exit:m.exit,name:s.name,at,lanes:s.intersections?.[0]?.lanes?.map(x=>({on:x.valid,mod:x.valid&&x.indications.includes(m.modifier)?m.modifier:ARR[x.indications[0]]?x.indications[0]:'straight'}))});
   at+=s.distance}});
 return{coords:r.geometry.coordinates,distance:r.distance,duration:r.duration,via:'OSRM',spare:true,steps}}
const ask=async(u,o={},ms=14000)=>{const c=new AbortController,t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{...o,signal:c.signal});return await r.json()}finally{clearTimeout(t)}};
let vT=0;const valhalla=async(q,o)=>{const w=Math.max(0,vT+1100-Date.now());vT=Date.now()+w;if(w)await new Promise(r=>setTimeout(r,w));return ask('https://valhalla1.openstreetmap.de/'+q,o)}; // al massimo una richiesta al secondo
/* Zone a traffico limitato note a OpenStreetMap (ztl.json): il percorso le evita, tranne se si parte o si arriva dentro */
let ztlP;const loadZtl=()=>ztlP??=ask('ztl.json',{},20000).then(j=>j.zone.map(z=>{const x=z[2].map(p=>p[0]),y=z[2].map(p=>p[1]);z.box=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];z.giro=z[2].reduce((s,p,i)=>s+(i?dist(z[2][i-1],p):0),0);return z})).then(l=>{ztlMap=FC(l.map(z=>({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[z[2]]}})));map?.getSource('ztl')?.setData(ztlMap);return l}).catch(()=>{ztlP=null;return[]});
function inZone(p,z,edge=0){const b=z.box;if(p[0]<b[0]||p[0]>b[2]||p[1]<b[1]||p[1]>b[3])return false;let c=false;const r=z[2],kx=111320*Math.cos(p[1]*Math.PI/180),ky=110540;
 for(let i=0,j=r.length-1;i<r.length;j=i++){const[x1,y1]=r[i],[x2,y2]=r[j];if((y1>p[1])!==(y2>p[1])&&p[0]<(x2-x1)*(p[1]-y1)/(y2-y1)+x1)c=!c;
  if(edge){const ax=(x1-p[0])*kx,ay=(y1-p[1])*ky,dx=(x2-x1)*kx,dy=(y2-y1)*ky,t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(ax+t*dx,ay+t*dy)<edge)return false}} // le strade sul confine non contano
 return c}
function ztlOn(r,zs){const T=track(r),x=r.coords.map(p=>p[0]),y=r.coords.map(p=>p[1]),min=l=>l.reduce((a,b)=>a<b?a:b),max=l=>l.reduce((a,b)=>a>b?a:b),b=[min(x),min(y),max(x),max(y)],near=zs.filter(z=>z.box[0]<b[2]&&z.box[2]>b[0]&&z.box[1]<b[3]&&z.box[3]>b[1]),out=[];if(!near.length)return out;
 for(let d=0;d<=T.tot;d+=15){const p=T.pos(d);for(const z of near)if(inZone(p,z,7)){const l=out.findLast(o=>o.z===z);if(l&&d-l.b<120)l.b=d;else out.push({z,a:d,b:d})}}
 return out.filter(o=>o.b-o.a>=30)}
const zName=z=>/ztl|z\.t\.l|traffico limitato/i.test(z[0])?z[0]:`ZTL ${z[0]}`;
async function getRoutes(a,to,heading,alts){let rs=await getRoutes0(a,to,heading,alts);if(DEMO||nav.mode!=='auto')return rs;
 const zs=await Promise.race([loadZtl(),new Promise(r=>setTimeout(()=>r([]),4000))]),ends=[a,...to.map(p=>p.at)],no=[];let giro=0;rs.forEach(r=>r.ztl=ztlOn(r,zs));if(!nav.ztl||rs[0].spare)return rs;
 for(let k=0;k<2;k++){const bad=[...new Set(rs.flatMap(r=>r.ztl.map(o=>o.z)))].filter(z=>!no.includes(z)&&!ends.some(p=>inZone(p,z))).sort((x,y)=>x.giro-y.giro).filter(z=>giro+z.giro<9800&&(giro+=z.giro));if(!bad.length)break;no.push(...bad); // Valhalla accetta al massimo 10 km di contorni in tutto
  try{const n=await getRoutes0(a,to,heading,alts,no);if(n[0].spare)break;n.forEach(r=>{r.ztl=ztlOn(r,zs);r.ztlNo=no.slice()});rs=n}catch{break}}
 return rs}
async function getRoutes0(a,to,heading,alts=heading==null,no){ // to: tappe in ordine, poi la destinazione
 if(DEMO)return[localRoute(a,to.at(-1).at)];
 const co={};if(nav.mode==='auto'){if(nav.tolls)co.use_tolls=0;if(nav.highways)co.use_highways=0}if(nav.ferry)co.use_ferry=0;
 const from={lat:a[1],lon:a[0]};if(heading!=null&&nav.mode==='auto'){from.heading=Math.round(heading);from.heading_tolerance=60}
 try{const q={locations:[from,...to.map(p=>({lat:p.at[1],lon:p.at[0]}))],costing:nav.mode,costing_options:{[nav.mode]:co},alternates:alts&&to.length<2?2:0,turn_lanes:true,language:'it-IT',units:'kilometers',...(no?{exclude_polygons:no.map(z=>z[2])}:{})},j=await(no?valhalla('route',{method:'POST',body:JSON.stringify(q)}):valhalla('route?json='+encodeURIComponent(JSON.stringify(q))));
  if(!j.trip){if(no)throw Error('ztl');throw j}const r=[j.trip,...(j.alternates||[]).map(x=>x.trip)].map(x=>fromValhalla(x,to));
  if(nav.tolls)r.sort((x,y)=>x.toll-y.toll);return r}
 catch(e){if(no)throw e; // servizio di riserva, senza opzioni
  const j=await ask(`https://routing.openstreetmap.de/${MODES[nav.mode][2]}/route/v1/driving/${[a,...to.map(p=>p.at)].map(p=>p.join()).join(';')}?overview=full&geometries=geojson&steps=true`);
  return[fromOsrm(j.routes[0],to)]}}

/* Limiti di velocità segnati su OpenStreetMap, chiesti a pezzi di 40 km mentre si guida */
function encode6(c){let o='',a=0,b=0;const n=v=>{v=v<0?~(v<<1):v<<1;while(v>=32){o+=String.fromCharCode((32|v&31)+63);v>>>=5}o+=String.fromCharCode(v+63)};for(const[x,y]of c){const p=Math.round(y*1e6),q=Math.round(x*1e6);n(p-a);n(q-b);a=p;b=q}return o}
async function loadLimits(T,d){const L=T.r.lim??={list:[],lan:[],to:0,next:0,fail:0};
 if(DEMO||nav.mode!=='auto'||L.busy||L.to>=T.tot-5||d<L.to-5000||Date.now()<L.next)return;
 L.busy=true;const a=L.to,b=Math.min(T.tot,a+40000,...T.steps.filter(s=>s.type==='stop'&&s.at>a+5).map(s=>s.at));
 try{const j=await valhalla('trace_attributes',{method:'POST',body:JSON.stringify({encoded_polyline:encode6(T.cut(a,b)),costing:'auto',shape_match:'walk_or_snap',filters:{action:'include',attributes:['edge.speed_limit','edge.lane_count','edge.traversability','edge.begin_shape_index','edge.end_shape_index','shape']}})});
  const c=decode6(j.shape),cum=[0];for(let i=1;i<c.length;i++)cum.push(cum[i-1]+dist(c[i-1],c[i]));const k=(b-a)/cum.at(-1);if(!(k>.93&&k<1.07))throw 0; // strada diversa dalla nostra: meglio nessun cartello
  for(const e of j.edges){const v=+e.speed_limit||0,x=a+cum[e.begin_shape_index]*k,y=a+cum[e.end_shape_index]*k,l=L.list.at(-1),n=e.traversability==='both'?1:e.lane_count||1,w=L.lan.at(-1);if(w&&w.n===n)w.b=y;else L.lan.push({a:x,b:y,n});if(l&&l.v===v)l.b=y;else L.list.push({a:x,b:y,v})}
  L.to=b;L.fail=0}
 catch{if(++L.fail>2){L.to=b;L.fail=0}else L.next=Date.now()+15000*L.fail}finally{L.busy=false}}
const limitAt=(r,d)=>r.lim?.list.find(l=>d>=l.a&&d<l.b)?.v||0;

/* Traffico TomTom: solo con la chiave personale, che resta su questo dispositivo */
function ttKey(){const k=store.get('tomtom','');return/^[\w-]{16,80}$/.test(k)?k:''}
const jamsOn=()=>!DEMO&&nav.traffic&&nav.mode==='auto'&&!!ttKey();
const delayOf=(r,d=0)=>Array.isArray(r.jams)?r.jams.reduce((s,j)=>s+j.delay*Math.max(0,Math.min(1,(j.b-d)/(j.b-j.a||1))),0):0;
async function loadTraffic(T,from=0){const r=T.r;if(!jamsOn()||r.jamBusy)return;r.jamBusy=true;r.jams??=null;
 try{const pts=[];for(const p of T.cut(from,T.tot))if(!pts.length||dist(pts.at(-1),p)>Math.max(25,(T.tot-from)/3000))pts.push(p);const e=T.pos(T.tot),f=p=>p[1].toFixed(6)+','+p[0].toFixed(6);if(dist(pts.at(-1),e)>1)pts.push(e);
  const j=await ask(`https://api.tomtom.com/routing/1/calculateRoute/${f(pts[0])}:${f(e)}/json?traffic=true&travelMode=car&sectionType=traffic&extendedRouteRepresentation=distance&extendedRouteRepresentation=travelTime&key=${ttKey()}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({supportingPoints:pts.map(p=>({latitude:+p[1].toFixed(6),longitude:+p[0].toFixed(6)}))})},20000);
  const t=j.routes[0],c=t.legs.flatMap(l=>l.points.map(p=>[p.longitude,p.latitude])),cum=[0];for(let i=1;i<c.length;i++)cum.push(cum[i-1]+dist(c[i-1],c[i]));const k=(T.tot-from)/cum.at(-1);if(!(k>.93&&k<1.07))throw 0;
  const pr=(t.progress||[]).filter(x=>x.travelTimeInSeconds!=null&&cum[x.pointIndex]!=null),secs=t.summary?.travelTimeInSeconds;if(pr.length>1)r.prof={live:true,at:pr.map(x=>from+cum[x.pointIndex]*k),s:pr.map(x=>x.travelTimeInSeconds)};else if(secs>0)r.prof={live:true,at:[from,T.tot],s:[0,secs]};
  r.jams=(t.sections||[]).filter(s=>s.sectionType==='TRAFFIC').map(s=>{const a=from+cum[s.startPointIndex]*k,b=from+cum[s.endPointIndex]*k;return{a,b,delay:s.delayInSeconds||0,closed:s.simpleCategory==='ROAD_CLOSURE',mag:s.simpleCategory==='ROAD_CLOSURE'?4:s.magnitudeOfDelay||0,line:T.cut(a,b)}}).filter(x=>x.b>x.a&&(x.closed||x.delay>20))}
 catch{if(!Array.isArray(r.jams))r.jams='no'}finally{r.jamBusy=false}
 if(route===r)push();if(!drive&&route&&routes.includes(r)&&$('sheet').querySelector('.plan'))choose(routes.indexOf(route))}
function trafficPanel(back=backTo){
 const key=ttKey(),top=head('Traffico',key?'La tua chiave TomTom è salvata solo su questo dispositivo.':'Serve una chiave gratuita di TomTom. Resta solo su questo dispositivo.',back);
 if(key){const flow=el('button',{className:'act hot',textContent:nav.flow?'Nascondi dalla mappa':'Mostra sulla mappa',onclick:()=>{nav.flow=!nav.flow;store.set('nav',nav);restyle();traffI();back()}}),no=el('button',{className:'act',textContent:'Togli la chiave',onclick:()=>{store.set('tomtom','');nav.flow=false;store.set('nav',nav);routes.forEach(r=>{delete r.jams;delete r.inc});restyle();traffI();trafficPanel(back)}});
  return sheet(top,el('div',{className:'row'},flow,no))}
 const inp=el('input',{className:'inp',type:'text',placeholder:'Incolla qui la chiave',autocomplete:'off',spellcheck:false}),ok=el('button',{className:'act hot',textContent:'Salva'});inp.setAttribute('aria-label','Chiave TomTom');inp.setAttribute('autocapitalize','off');
 ok.onclick=async()=>{const k=inp.value.trim();if(!/^[\w-]{16,80}$/.test(k))return toast('Questa non sembra una chiave TomTom');ok.disabled=true;
  try{const r=await fetch('https://api.tomtom.com/traffic/map/4/tile/flow/relative0/12/2189/1522.png?tileSize=256&key='+k);if(r.status===401||r.status===403){toast('TomTom non accetta questa chiave');return}if(!r.ok)throw 0}catch{toast('TomTom non risponde: riprova tra poco');return}finally{ok.disabled=false}
  store.set('tomtom',k);nav.traffic=nav.flow=true;store.set('nav',nav);routes.forEach(r=>{delete r.jams;delete r.inc});restyle();traffI();toast('Traffico e segnalazioni attivati');back()};
 sheet(top,inp,el('div',{className:'row'},ok),el('small',{style:'margin-top:10px',innerHTML:'Si crea su <a style="color:inherit" href="https://developer.tomtom.com" target="_blank" rel="noopener">developer.tomtom.com</a>. Con il traffico attivo, TomTom riceve la linea del percorso e la zona di mappa che guardi.'}))}
const traffI=()=>{$('traffic').hidden=DEMO||!ttKey();$('traffic').setAttribute('aria-pressed',!!(nav.flow&&ttKey()))};

/* Incidenti, lavori e chiusure di TomTom lungo il percorso, con la stessa chiave del traffico */
const incOn=()=>!DEMO&&nav.inc&&nav.mode==='auto'&&!!ttKey();
function onRoute(T,near,g){const src=g?.type==='Point'?[g.coordinates]:g?.type==='LineString'?g.coordinates:[];if(!src.length)return null;let len=0;for(let i=1;i<src.length;i++)len+=dist(src[i-1],src[i]);
 const pts=[src[0]],gap=Math.max(15,len/80);let c=0;for(let i=1;i<src.length;i++){const[p,q]=[src[i-1],src[i]],l=dist(p,q);for(let x=gap-c;x<l;x+=gap)pts.push([p[0]+(q[0]-p[0])*x/l,p[1]+(q[1]-p[1])*x/l]);c=(c+l)%gap}if(src.length>1)pts.push(src.at(-1));
 const hit=pts.filter(near).map(p=>({p,...T.project(p)})).filter(m=>m.x<22);if(!hit.length)return null;
 if(len<10)return{at:hit[0].p,a:hit[0].d,b:hit[0].d+30};
 const a=hit[0].d,b=hit.at(-1).d;return b-a>=Math.min(40,len*.5)?{at:hit[0].p,a,b}:null} // chi va in senso opposto o attraversa soltanto non conta
async function loadInc(T,from=0,max=8){const r=T.r;if(!incOn()||r.incBusy)return;r.incBusy=true;
 try{const cell=p=>Math.floor(p[0]*400)+','+Math.floor(p[1]*400),cells=new Set,seen=new Set,found=[];let at=from,n=0;for(let d=from;d<=T.tot;d+=100)cells.add(cell(T.pos(d)));cells.add(cell(T.pos(T.tot)));
  const near=p=>{const x=Math.floor(p[0]*400),y=Math.floor(p[1]*400);for(let i=-1;i<2;i++)for(let k=-1;k<2;k++)if(cells.has((x+i)+','+(y+k)))return true;return false};
  while(at<T.tot-5&&n<max){let b=[180,90,-180,-90],e=at;for(let d=at;;d=Math.min(T.tot,d+500)){const[x,y]=T.pos(d),q=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)];if(d>at&&(q[2]-q[0])*(q[3]-q[1])*111*111*Math.cos(y*Math.PI/180)>2500)break;b=q;e=d;if(d>=T.tot)break} // riquadri piccoli: TomTom ne accetta fino a 10.000 km²
   if(n++)await new Promise(r=>setTimeout(r,250));
   const j=await ask(`https://api.tomtom.com/traffic/services/5/incidentDetails?key=${ttKey()}&bbox=${[b[0]-.002,b[1]-.002,b[2]+.002,b[3]+.002].map(v=>v.toFixed(5)).join()}&fields=${encodeURIComponent('{incidents{type,geometry{type,coordinates},properties{id,iconCategory}}}')}&language=it-IT&categoryFilter=${Object.keys(INC).join()}&timeValidityFilter=present`,{},15000);
   if(!Array.isArray(j.incidents))throw 0;for(const x of j.incidents){const p=x.properties||{},c=p.iconCategory;if(!INC[c]||seen.has(p.id))continue;seen.add(p.id);const m=onRoute(T,near,x.geometry);if(m)found.push({...m,c,id:p.id})}
   at=e}
  found.sort((a,b)=>a.a-b.a);const out=[];for(const o of found){const l=out.findLast(x=>x.c===o.c);if(l&&o.a-l.b<300)l.b=Math.max(l.b,o.b);else out.push(o)} // tratti vicini dello stesso tipo: un avviso solo
  r.inc=[...out,...(r.inc||[]).filter(o=>o.a>at)];r.incTo=at;r.incNo=false}
 catch{r.inc??=[];r.incNo=true}finally{r.incBusy=false}
 if(route===r){map.getSource('cams')?.setData(state().cams);const e=$('incn');if(e&&!drive){e.replaceChildren(...incNote(r));lift()}}}
const incNote=r=>{if(!r.inc||r.incBusy)return[el('small',{textContent:'Cerco incidenti e lavori…'})];if(r.incNo)return[el('small',{textContent:'Incidenti e lavori: dati non disponibili ora'})];const n={};r.inc.forEach(o=>n[o.c]=(n[o.c]||0)+1);const shut=n[8];delete n[8];
 const t=Object.entries(n).map(([c,k])=>k===1?INC[c][0].toLowerCase():`${k} ${INC[c][2]}`).join(', '),part=r.incTo<track(r).tot-5?` nei primi ${fmtD(r.incTo)}`:'';
 return[shut?el('p',{className:'warn',textContent:`TomTom segnala ${shut>1?shut+' strade chiuse sul percorso, la prima':'una strada chiusa sul percorso,'} tra ${fmtD(r.inc.find(o=>o.c===8).a)}.`}):null,t||!shut?el('small',{textContent:t?`Sul percorso${part}: ${t}`:`Nessun incidente o cantiere segnalato${part}`}):null].filter(Boolean)};

/* Stop e semafori sul percorso, nel tuo senso di marcia: file per riquadri di mezzo grado in segnali/, da dati/segnali.py */
const sigC=new Map,sigFile=k=>{if(!sigC.has(k))sigC.set(k,fetch(`segnali/${k}.json`).then(r=>r.ok?r.json():r.status===404?[]:Promise.reject()).then(l=>{const[x,y]=k.split('_').map(Number),o=[];for(let i=0;i<l.length;i+=3)o.push([x/2+l[i]/1e5,y/2+l[i+1]/1e5,Math.floor(l[i+2]/1000),l[i+2]%1000]);return o}).catch(()=>{sigC.delete(k);return[]}));return sigC.get(k)};
async function loadSig(r){r.sig=[];if(DEMO||!nav.sig||nav.mode==='pedestrian')return;const T=track(r),ks=new Set;for(let d=0;;d=Math.min(T.tot,d+300)){const p=T.pos(d);ks.add(Math.floor(p[0]*2)+'_'+Math.floor(p[1]*2));if(d>=T.tot)break}
 const all=(await Promise.all([...ks].map(sigFile))).flat(),out=[],box=new Map,hit=new Map,c=r.coords;
 for(const p of all){const k=Math.floor(p[0]*3000)+','+Math.floor(p[1]*3000);box.has(k)?box.get(k).push(p):box.set(k,[p])} // caselle di circa 30 metri: veloce anche su percorsi lunghi
 for(let i=1,at=0;i<c.length;i++){const l=dist(c[i-1],c[i]),n=Math.ceil(l/20)||1;for(let j=0;j<=n;j++){const x=Math.floor((c[i-1][0]+(c[i][0]-c[i-1][0])*j/n)*3000),y=Math.floor((c[i-1][1]+(c[i][1]-c[i-1][1])*j/n)*3000);for(let u=-1;u<2;u++)for(let w=-1;w<2;w++)for(const p of box.get((x+u)+','+(y+w))||[]){const m=toSeg(p,c[i-1],c[i]);if(m.x<4&&!(hit.get(p)?.x<=m.x))hit.set(p,{p,x:m.x,d:at+l*m.t})}}at+=l}
 for(const{p,d}of[...hit.values()].sort((m,n)=>m.d-n.d)){if(p[3]!==999&&angle(p[3],brg(T.pos(d-14),T.pos(Math.max(2,d-1))))>55)continue;const l=out.findLast(o=>o.k===p[2]);if(l&&d-l.d<45)continue;out.push({at:[p[0],p[1]],k:p[2],d})} // un incrocio ha più semafori: ne basta uno
 r.sig=out;if(route===r)map.getSource('sig')?.setData(state().sig)}

/* Autovelox fissi segnati su OpenStreetMap lungo il percorso */
let camList; // elenco per l'Italia, nel file autovelox.json accanto alla pagina
const list1=(l,at=0)=>{const g=new Map;l.forEach(p=>{const k=Math.round(p[0]*50)+','+Math.round(p[1]*50);g.has(k)?g.get(k).push(p):g.set(k,[p])});return g}; // caselle di circa 2 km
function along(T,grid,max){const seen=new Set,out=[],step=700;for(let d=0;;d=Math.min(T.tot,d+step)){const[x,y]=T.pos(d),a=Math.round(x*50),b=Math.round(y*50);for(let i=-1;i<2;i++)for(let k=-1;k<2;k++){const key=(a+i)+','+(b+k);if(!seen.has(key)){seen.add(key);for(const p of grid.get(key)||[]){const m=T.project(p);if(m.x<max)out.push({p,d:m.d,x:m.x})}}}if(d>=T.tot)break}return out.sort((a,b)=>a.d-b.d)}
async function loadCams(r){r.cams=null;if(DEMO||!nav.cams||nav.mode!=='auto')return;
 try{camList??=list1((await ask('autovelox.json',{},25000)).punti);const T=track(r);
  r.cams=along(T,camList,40).filter(({p,d})=>!p[3]||p[3].some(q=>angle(q,T.dir(d))<80)).map(({p,d,x})=>({at:[p[0],p[1]],d,x,max:p[2]}))} // se il senso di marcia è noto, scarta quelli rivolti dall'altra parte
 catch{r.cams='no'}
 if(route===r){push();$('camn')&&($('camn').textContent=camText(r))}}
/* Prezzi dei carburanti dal Ministero, aggiornati ogni mattina nel ramo "dati" */
const FUEL=['Benzina','Gasolio','GPL','Metano'];let fuelD;
/* Un distributore lungo il percorso: dove si trova e quanto fa deviare */
function fuelCard(o,l,r){const s={name:o.p[2],cat:'benzina',sub:o.p[3],at:o.at},T=track(r),all=[...stops,s].map(s=>[T.project(s.at).d,s]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),dev=devBox(),n=++fuelN,see=()=>frame(nearby(r,o.at),15);
 const add=el('button',{className:'act hot',textContent:'Aggiungi tappa',onclick:()=>{stops=all;const to=r.to;sel=to;plan(to,()=>stops.splice(stops.indexOf(s),1))}});
 sheet(grip('pompa',see),el('div',{className:'pick'},badge('benzina',50),el('div',{},el('h2',{textContent:o.tag+', '+o.p[2]}),el('small',{textContent:`${o.p[3]}, dopo ${fmtD(o.d)}`})),closeB(fuelPanel)),dev,el('div',{className:'row keep'},add,el('button',{className:'act',textContent:'Altri prezzi',onclick:fuelPanel})));
 unfollow();see();tags(l,o,x=>fuelCard(x,l,r));detour(r,all,dev)}
async function fuelPanel(){const head=t=>el('div',{className:'pick'},el('div',{},el('h2',{textContent:'Carburante'}),el('small',{textContent:t})),closeB(()=>{fuelN++;backTo()})),n=++fuelN,r=route;
 const seg=el('div',{className:'seg'},...FUEL.map((t,i)=>{const b=el('button',{textContent:t,onclick:()=>{nav.fuel=i;store.set('nav',nav);fuelPanel()}});b.setAttribute('aria-pressed',nav.fuel===i);return b}));seg.setAttribute('role','group');seg.setAttribute('aria-label','Carburante');
 if(!fuelD)sheet(head('Cerco i prezzi…'),seg);
 try{if(!fuelD){const j=await ask('https://raw.githubusercontent.com/massimilianosentineri/leonida-drive/dati/carburanti.json',{},25000);fuelD={data:j.data,grid:list1(j.punti)}}}catch{if(n===fuelN)sheet(head('Prezzi non disponibili ora. Riprova tra poco.'));return}
 if(n!==fuelN||drive)return;const f=nav.fuel+4,c=me?.at||map.getCenter().toArray();let l;
 if(r)l=along(track(r),fuelD.grid,600);else{l=[];const a=Math.round(c[0]*50),b=Math.round(c[1]*50);for(let i=-6;i<7;i++)for(let k=-5;k<6;k++)for(const p of fuelD.grid.get((a+i)+','+(b+k))||[]){const d=dist(c,p);if(d<9000)l.push({p,d})}}
 l=l.filter(o=>o.p[f]).sort((a,b)=>a.p[f]-b.p[f]||a.d-b.d).slice(0,7).map(o=>({...o,at:[o.p[0],o.p[1]],tag:(o.p[f]/1000).toLocaleString('it-IT',{minimumFractionDigits:3})+' €'}));
 const open=o=>r?fuelCard(o,l,r):pick({name:o.p[2],cat:'benzina',sub:o.p[3],at:o.at},true),see=()=>frame([...l.map(o=>o.at),...(r?r.coords:[c])]);
 sheet(grip('benzina',see),head(l.length?`I più convenienti ${r?'lungo il percorso':'entro 9 km'}. Prezzi del ${new Date(fuelD.data).toLocaleDateString('it-IT',{day:'numeric',month:'long'})}, self dove c’è.`:`Nessun prezzo recente ${r?'lungo il percorso':'qui vicino'}.`),seg,
  el('div',{className:'fuel'},...l.map(o=>{const{p,d,tag}=o;return el('button',{onclick:()=>open(o)},el('b',{textContent:tag}),el('span',{},p[2],el('small',{textContent:`${p[3]}, ${r?`dopo ${fmtD(d)}`:fmtD(d)}`})))})),el('small',{style:'margin-top:10px',textContent:r?'Toccane uno, qui o sulla mappa, per vedere quanto fa deviare. Fonte: MIMIT.':'Fonte: MIMIT.'}));
 if(l.length){unfollow();see();tags(l,null,open)}}
let fuelN=0;
const camText=r=>(r.cams==='no'?'Autovelox: dati non disponibili ora':!r.cams?'Cerco gli autovelox…':r.cams.length?`Autovelox fissi segnalati: ${r.cams.length}`:'Nessun autovelox fisso segnalato');

/* Geometria del percorso */
function toSeg(p,A,B){const kx=Math.cos(A[1]*Math.PI/180),vx=(B[0]-A[0])*kx,vy=B[1]-A[1],t=Math.max(0,Math.min(1,((p[0]-A[0])*kx*vx+(p[1]-A[1])*vy)/((vx*vx+vy*vy)||1))),q=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];return{x:dist(p,q),t,q}}
function track(r){const c=r.coords,cum=[0];for(let i=1;i<c.length;i++)cum.push(cum[i-1]+dist(c[i-1],c[i]));const tot=cum.at(-1);
 const seg=d=>{let a=1,b=c.length-1;while(a<b){const m=a+b>>1;cum[m]<d?a=m+1:b=m}return a};
 const pos=d=>{d=Math.max(0,Math.min(tot,d));const i=seg(d),t=(d-cum[i-1])/((cum[i]-cum[i-1])||1);return[c[i-1][0]+(c[i][0]-c[i-1][0])*t,c[i-1][1]+(c[i][1]-c[i-1][1])*t]};
 const k=tot/(r.steps.at(-1).at||tot);
 return{r,tot,pos,cut:(a,b)=>[pos(a),...c.slice(seg(a),seg(b)),pos(b)],steps:r.steps.map(s=>({...s,at:s.at*k,...(s.out?{out:s.out*k}:{})})),dir:d=>brg(pos(Math.min(d,tot-2)),pos(Math.min(tot,d+16))),
  project(p,from=0,to=tot){let b={x:1e9,d:from};for(let i=Math.max(1,seg(from));i<c.length&&cum[i-1]<=to;i++){const s=toSeg(p,c[i-1],c[i]);if(s.x<b.x)b={x:s.x,d:cum[i-1]+(cum[i]-cum[i-1])*s.t}}return b}}}

/* Scheda del percorso */
let routes=[],planN=0;
async function plan(p,undo){tripTo=p;remember(p);
 if(!me){toast('Prima attiva la posizione con il pulsante a freccia');locate();return}
 const n=++planN,b=$('sheet').querySelector('.go');if(b){b.disabled=true;b.textContent='Calcolo…'}
 let r;try{r=await getRoutes(me.at,[...stops,p])}catch{if(n!==planN)return;undo?.();if(!route)pick(p);toast(navigator.onLine===false?'Sei senza connessione':`Nessun percorso ${MODES[nav.mode][1].toLowerCase()} trovato fino a qui`);return}
 if(n!==planN||sel!==p)return;routes=r;r.forEach(x=>x.to=p);choose(0,true)}
const ztlNote=r=>{if(nav.mode!=='auto'||!r.ztl)return[];const seen=new Set,l=r.ztl.filter(o=>!seen.has(o.z)&&seen.add(o.z)).map(o=>{const end=inZone(r.to.at,o.z);return el('p',{className:'warn',textContent:`${end?'La destinazione è dentro':'Il percorso entra in'} una zona a traffico limitato: ${zName(o.z)}. Controlla orari e permessi.`})});
 if(r.ztlNo?.length&&!l.length)l.push(el('small',{style:'margin-top:8px',textContent:r.ztlNo.length>1?`Evita ${r.ztlNo.length} zone a traffico limitato.`:`Evita la zona a traffico limitato: ${zName(r.ztlNo[0])}.`}));return l};
let optOpen=false;
function choose(i,fit){route=routes[i];const p=route.to;push();if(route.cams===undefined)loadCams(route);if(route.sig===undefined)loadSig(route);if(route.inc===undefined)loadInc(track(route));for(const r of routes)if(r.jams===undefined)loadTraffic(track(r));const wasOpen=$('sheet').querySelector('.plan-d')?.open&&!fit;
 const tog=(k,t)=>{const b=el('button',{className:'tog',textContent:t,onclick:()=>{nav[k]=!nav[k];store.set('nav',nav);plan(p)}});b.setAttribute('aria-pressed',nav[k]);return b};
 const seg=el('div',{className:'seg'},...Object.entries(MODES).map(([k,[t]])=>{const b=el('button',{textContent:t,onclick:()=>{walkWas='';nav.mode=k;store.set('nav',nav);plan(p)}});b.setAttribute('aria-pressed',nav.mode===k);return b}));seg.setAttribute('role','group');seg.setAttribute('aria-label','Mezzo');
 const fee=r=>r.spare||nav.mode!=='auto'?'':r.toll?', con pedaggio':', senza pedaggi';
 const alts=routes.length>1?el('div',{className:'alts'},...routes.map((r,j)=>{const b=el('button',{onclick:()=>choose(j)},el('b',{textContent:fmtT(timeOf(r))}),el('span',{textContent:fmtD(r.distance)+fee(r)}));b.setAttribute('aria-pressed',j===i);return b})):null;
 const warn=route.spare&&(nav.tolls||nav.highways||nav.ferry)?'Il servizio principale non risponde: questo percorso ignora le esclusioni.':nav.mode==='auto'&&nav.tolls&&route.toll?'Non c’è un’alternativa ragionevole senza pedaggi: questo percorso ne ha.':nav.mode==='auto'&&nav.highways&&route.highway?'Un tratto di autostrada resta necessario.':nav.ferry&&route.ferry?'Il traghetto resta necessario.':'',shut=Array.isArray(route.jams)&&route.jams.some(j=>j.closed)?'TomTom segnala una strada chiusa su questo percorso.':'';
 const late=delayOf(route),traf=nav.mode!=='auto'?'':!jamsOn()?', traffico escluso':route.jams==='no'?', traffico non disponibile':!route.jams?', cerco il traffico…':late>=60?`, ${fmtT(late)} di coda inclusi`:', traffico scorrevole';
 const tb=el('button',{className:'tog',textContent:'Traffico',onclick:()=>{if(!ttKey())return trafficPanel();nav.traffic=!nav.traffic;store.set('nav',nav);routes.forEach(r=>delete r.jams);choose(i)}});tb.setAttribute('aria-pressed',jamsOn());
 const mini=(d,l,f)=>{const b=el('button',{className:'x',innerHTML:svgI(d,16),onclick:f});b.setAttribute('aria-label',l);return b},tappe=stops.length?el('ol',{className:'stops'},...stops.map((s,j)=>el('li',{},el('b',{textContent:j+1}),el('span',{textContent:s.name}),el('span',{style:'display:flex;gap:6px'},j?mini('M12 20V4M6 10l6-6 6 6',`Anticipa ${s.name}`,()=>{stops.splice(j-1,2,s,stops[j-1]);plan(p)}):null,mini(X,`Togli ${s.name}`,()=>{stops.splice(j,1);plan(p)}))))):null,
  più=DEMO||stops.length>7?null:el('button',{className:'act',textContent:'Aggiungi tappa',onclick:()=>addStop(p)});
 const go=el('button',{className:'act hot',textContent:'Parti',onclick:()=>startDrive(false)}),sim=el('button',{className:'act'+(DEMO?' hot':''),textContent:DEMO?'Guarda il percorso':'Anteprima',onclick:()=>startDrive(true)});
 const T=track(route),auto=nav.mode==='auto',on=[auto&&nav.tolls,auto&&nav.highways,nav.ferry].filter(Boolean).length,opts=el('details',{open:optOpen,ontoggle:()=>{optOpen=opts.open;lift()}},el('summary',{textContent:on?`Opzioni del percorso (${on} attive)`.replace('(1 attive)','(1 attiva)'):'Opzioni del percorso'}),el('div',{className:'togs',style:'margin-top:0'},auto?tog('tolls','Evita pedaggi'):null,auto?tog('highways','Evita autostrade'):null,auto?tog('ztl','Evita ZTL'):null,tog('ferry','Evita traghetti'),auto?tb:null));
 sheet(DEMO?null:grip('percorso',()=>{unfollow();frame(route.coords)}),el('div',{className:'pick plan'},badge(p.cat||'arrivo',50),el('div',{},el('h2',{textContent:`${fmtT(timeOf(route))}, ${fmtD(route.distance)}`}),el('small',{textContent:`${DEMO?'In auto':MODES[nav.mode][1]} fino a ${p.name}${alts?'':fee(route)}`+traf})),closeB(()=>{planN++;pick(p)})),
  DEMO?null:seg,alts,tappe,el('div',{className:'row keep'},DEMO?null:go,sim),DEMO?null:el('div',{className:'row',style:'margin-top:8px'},più,nav.mode==='auto'?el('button',{className:'act',textContent:'Carburante',onclick:fuelPanel}):null),!DEMO&&nav.mode==='auto'?el('div',{className:'sets'},musB(()=>{if(nav.mus&&!spOn())toast('In guida trovi il pulsante per aprire la playlist. Per l’avvio automatico: Impostazioni, Musica',6000)},spOn()?'Playlist su Spotify, parte da sola':'Playlist su Spotify')):null,DEMO?null:opts,
  shut?el('p',{className:'warn',textContent:shut}):null,...ztlNote(route),
  warn?el('p',{className:'warn',textContent:warn}):null,!DEMO&&nav.mode==='auto'&&nav.cams?el('small',{id:'camn',style:'margin-top:8px',textContent:camText(route)}):null,incOn()?el('div',{id:'incn',style:'margin-top:4px'},...incNote(route)):null,
  el('details',{},el('summary',{textContent:'Tutte le indicazioni'}),el('ol',{},...T.steps.map((s,j)=>el('li',{},el('span',{innerHTML:svgI(arrOf(s),22)}),el('span',{},el('b',{style:'display:block',textContent:headline(s)[0]}),headline(s)[1]),el('small',{textContent:T.steps[j+1]?fmtD(T.steps[j+1].at-s.at):''}))))),
  DEMO?null:el('small',{style:'margin-top:10px',innerHTML:`Percorso di ${route.via}, server <a style="color:inherit" href="https://routing.openstreetmap.de/about.html">FOSSGIS</a>. Strada sbagliata? <a style="color:inherit" href="https://www.openstreetmap.org/fixthemap">Segnalala</a>`}));
 const det=[...$('sheet').querySelectorAll('details')].at(-1);det.classList.add('plan-d');det.open=!!wasOpen;det.ontoggle=lift;
 if(!fit)return;unfollow();frame(route.coords)}

/* ---------- Musica: alla partenza Spotify avvia la playlist scelta ---------- */
const SP={list:'37i9dQZF1DZ06evO0A4tuM',scope:'user-modify-playback-state user-read-playback-state'},spList=()=>store.get('sp-list',SP.list),spId=()=>store.get('sp-id',''),spOn=()=>!!(spId()&&store.get('sp-tok',null)?.refresh_token),spBack=()=>location.origin+location.pathname.replace(/index\.html$/,''),spUrl=()=>'https://open.spotify.com/playlist/'+spList();
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');let spWait=null;
async function spToken(body){const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:spId(),...body})}),j=await r.json().catch(()=>({}));
 if(!r.ok){if(j.error==='invalid_grant'&&body.refresh_token)store.set('sp-tok',null);throw Error('accesso')}const t={access_token:j.access_token,refresh_token:j.refresh_token||body.refresh_token,exp:Date.now()+(j.expires_in-60)*1000};store.set('sp-tok',t);return t}
async function spAsk(path,method='GET',body){let t=store.get('sp-tok',null);if(!t)throw Error('accesso');if(Date.now()>t.exp)t=await(spWait??=spToken({grant_type:'refresh_token',refresh_token:t.refresh_token}).finally(()=>spWait=null));
 const r=await fetch('https://api.spotify.com/v1/me/player'+path,{method,headers:{Authorization:'Bearer '+t.access_token,...(body?{'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body),signal:AbortSignal.timeout?.(9000)});
 if(!r.ok)throw Error(r.status===404?'chiuso':r.status===403?'premium':r.status===401?'accesso':'rete');return r.status===200?r.json().catch(()=>null):null}
async function spLogin(){const v=b64(crypto.getRandomValues(new Uint8Array(48))),st=b64(crypto.getRandomValues(new Uint8Array(12)));store.set('sp-pkce',{v,st});const c=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
 location.href='https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id:spId(),response_type:'code',redirect_uri:spBack(),scope:SP.scope,state:st,code_challenge_method:'S256',code_challenge:c})}
/* Ritorno dalla pagina di accesso di Spotify */
async function spReturn(){const q=new URLSearchParams(location.search),p=store.get('sp-pkce',null);if(!q.get('state')||!(q.get('code')||q.get('error')))return;history.replaceState(null,'',location.pathname);store.set('sp-pkce',null);
 if(!p||p.st!==q.get('state')||!q.get('code'))return toast('Collegamento a Spotify annullato');
 try{await spToken({grant_type:'authorization_code',code:q.get('code'),redirect_uri:spBack(),code_verifier:p.v});nav.mus=true;store.set('nav',nav);toast('Spotify collegato: la musica parte con te')}catch{toast('Spotify non ha accettato il collegamento: riprova',5000)}}
/* Avvia la playlist; se sta già suonando non la fa ricominciare */
async function spPlay(){const uri='spotify:playlist:'+spList(),now=await spAsk('');if(now?.context?.uri===uri){if(!now.is_playing)await spAsk('/play'+(now.device?.id?'?device_id='+now.device.id:''),'PUT');return}
 const l=((await spAsk('/devices'))?.devices||[]).filter(d=>d.id&&!d.is_restricted),pad=navigator.maxTouchPoints>1&&/Mac|iPad/.test(navigator.userAgent)&&!/iPhone/.test(navigator.userAgent),dev=l.find(d=>d.is_active)||l.find(d=>d.type===(pad?'Tablet':'Smartphone'))||l.find(d=>/^(Smartphone|Tablet)$/.test(d.type));
 if(!dev)throw Error('chiuso');await spAsk('/play?device_id='+dev.id,'PUT',{context_uri:uri})}
const spWhy={chiuso:'Apri Spotify un attimo, poi torna qui',premium:'Spotify non lo permette: serve Premium',accesso:'Spotify da ricollegare',rete:'Spotify non risponde'};
const musB=(after,sub)=>{const b=el('button',{className:'set',onclick:()=>{nav.mus=!nav.mus;store.set('nav',nav);b.setAttribute('aria-checked',nav.mus);after?.()}},el('span',{},el('b',{textContent:'Musica alla partenza'}),el('small',{textContent:sub||'Quando tocchi “Parti”, solo in auto'})),el('u',{}));b.setAttribute('role','switch');b.setAttribute('aria-checked',!!nav.mus);return b};
function musicPanel(back=backTo){const inp=(v,p,l)=>{const i=el('input',{className:'inp',type:'text',value:v,placeholder:p,autocomplete:'off',spellcheck:false});i.setAttribute('aria-label',l);i.setAttribute('autocapitalize','off');return i},small=h=>el('small',{style:'display:block;margin-top:8px',innerHTML:h});
 const li=inp(spUrl(),'Link della playlist','Link della playlist'),save=()=>{const m=li.value.match(/playlist[/:]([A-Za-z0-9]{22})/);if(!m){toast('Incolla il link di una playlist di Spotify');return false}store.set('sp-list',m[1]);return true};li.onchange=save;
 const open=el('a',{className:'act',textContent:'Apri la playlist',href:spUrl(),target:'_blank',rel:'noopener',style:'display:grid;place-items:center;text-decoration:none',onclick:e=>{if(save())open.href=spUrl();else e.preventDefault()}});
 const test=el('button',{className:'act hot',textContent:'Prova ora',onclick:async()=>{if(!save())return;test.disabled=true;try{await spPlay();toast('Musica avviata')}catch(e){toast(spWhy[e.message]||spWhy.rete,5000);if(!spOn())musicPanel(back)}test.disabled=false}});
 const id=inp(spId(),'Client ID di Spotify','Client ID di Spotify'),link=el('button',{className:'act hot',textContent:'Collega Spotify',onclick:()=>{const k=id.value.trim();if(!/^[0-9a-f]{32}$/i.test(k))return toast('Il Client ID ha 32 caratteri, lettere e numeri');if(!save())return;store.set('sp-id',k);spLogin()}});
 const copy=el('button',{className:'act',textContent:'Copia indirizzo',onclick:()=>navigator.clipboard.writeText(spBack()).then(()=>toast('Indirizzo copiato'),()=>toast(spBack(),8000))});
 sheet(head('Musica alla partenza',spOn()?'Spotify è collegato su questo dispositivo.':'Senza collegamento, in guida trovi un pulsante per aprire la playlist.',back),el('div',{className:'sets'},musB()),
  el('span',{className:'fld',textContent:'Playlist'}),li,el('div',{className:'row'},spOn()?test:null,open),
  ...(spOn()?[small('Spotify deve essere stato aperto da poco sul telefono, altrimenti non riceve il comando. Ogni 6 mesi Spotify chiede di ricollegarsi.'),el('div',{className:'row'},el('button',{className:'act',textContent:'Scollega Spotify',onclick:()=>{store.set('sp-tok',null);musicPanel(back)}}))]
  :[el('span',{className:'fld',textContent:'Avvio automatico, serve Spotify Premium'}),small('1. Su <a style="color:inherit" href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">developer.spotify.com</a> crea un’app e scegli “Web API”.<br>2. Come “Redirect URI” incolla l’indirizzo che copi qui sotto.<br>3. Copia il “Client ID” e incollalo qui. Non serve nessuna password o “secret”.'),id,el('div',{className:'row'},link,copy)]))}

/* ---------- Voce ---------- */
const spoken=m=>m<950?`${Math.round(m/50)*50||50} metri`:m<1300?'un chilometro':`${(Math.round(m/100)/10).toString().replace('.',',').replace(/,0$/,'')} chilometri`;
function speakBase(t,now){if(!('speechSynthesis'in window))return;if(now)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='it-IT';const v=speechSynthesis.getVoices().find(v=>/^it/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u);return u}
/* Voci neurali Piper: calcolate sul telefono da voce-worker.js; se mancano o tardano parla la voce di base */
const VOICES={base:['Base','Quella del telefono, niente da scaricare'],paola:['Paola','Naturale, circa 90 MB'],serena:['Serena','Naturale, circa 90 MB'],riccardo:['Riccardo','Più leggera, circa 60 MB']};
const V={ready:'',gen:0,cache:new Map,q:[],src:null};
// Musica di altre app: mentre la voce parla si abbassa ('transient'), poi l'audio si libera e il volume torna com'era
const sess=t=>{try{if(navigator.audioSession&&navigator.audioSession.type!==t)navigator.audioSession.type=t}catch{}};let idleT;
function idle(ms=450){clearTimeout(idleT);if(!nav.duck)return;idleT=setTimeout(()=>{if(V.src||V.q.length||V.ac?.state!=='running')return;V.ac.suspend().then(()=>{if(!V.src&&!V.q.length)sess('auto')}).catch(()=>{})},ms)}
function unlock(){if(nav.voce==='base')return sess('auto');sess(nav.duck?'transient':'playback');idle(2500);try{V.ac??=new(window.AudioContext||window.webkitAudioContext);V.ac.onstatechange=()=>pump();if(V.ac.state!=='running')V.ac.resume().catch(()=>{})}catch{}} // l'audio si sblocca solo durante un tocco
function hush(){idle(1200);V.q=[];const s=V.src;V.src=null;try{s?.stop()}catch{}window.speechSynthesis?.cancel()}
function loadVoice(v,only,say=()=>{}){ // only: usa solo i file già scaricati, senza consumare dati
 V.w?.terminate();V.w=null;V.ready='';V.err='';V.busy=false;V.gen++;V.cache.clear();if(v==='base')return Promise.resolve();
 V.busy=true;store.set('vtry',+store.get('vtry',0)+1); // conta gli avvii interrotti da un blocco
 return new Promise((ok,no)=>{const g=V.gen,w=V.w=new Worker('voce-worker.js'),fail=m=>{if(g===V.gen){store.set('vtry',0);V.busy=false;V.ready='';w.terminate();V.w=null}no(Error(m))};
  w.onerror=e=>fail(e.message||'avvio');
  w.onmessage=({data:d})=>{if(g!==V.gen)return;
   if(d.tipo==='scarico')say(d.n===d.tot?'Avvio la voce…':`Scarico: ${Math.round(d.n/1e6)}${d.tot?` di ${Math.round(d.tot/1e6)}`:''} MB`);
   else if(d.tipo==='pronta'){store.set('vtry',0);V.busy=false;V.ready=v;ok()}
   else if(d.tipo==='errore'){if(d.id==null)fail(d.testo);else V.cache.delete(d.id)}
   else if(d.tipo==='audio'){V.cache.set(d.id,d);if(V.cache.size>40)V.cache.delete(V.cache.keys().next().value);pump()}};
  w.postMessage({voce:v,solo:only})})}
function prep(t,k){t=clean(t);if(nav.voice&&says(k)&&V.ready&&!V.cache.has(t)){V.cache.set(t,null);V.w.postMessage({id:t,testo:t.replace(/[.\s]*$/,'.')})}}
function pump(){if(!V.src&&!V.q.length)idle();if(V.src||!V.q.length)return;const it=V.q[0],a=V.cache.get(it.t),live=V.ac?.state==='running',wait=live?it.by:it.by-1500;
 if(a&&live){V.q.shift();const b=V.ac.createBuffer(1,a.pcm.length,a.hz);b.copyToChannel(a.pcm,0);const s=V.src=V.ac.createBufferSource();s.buffer=b;s.connect(V.ac.destination);s.onended=()=>{if(V.src===s){V.src=null;pump()}};s.start();V.last=it.t}
 else if(Date.now()>wait){V.q.shift();const s=V.src={stop(){}},end=()=>{if(V.src===s){V.src=null;pump()}},u=speakBase(it.t);if(u)u.onend=end;setTimeout(end,1500+it.t.length*90)}}
const ORD=['','prima','seconda','terza','quarta','quinta','sesta','settima','ottava'],clean=t=>t.replace(/\b([1-8])[aª](?=\s)/g,(_,n)=>ORD[n]).replace(/\. poi /g,', poi ');
const says=k=>!k||(nav.say?.[k]??!['stop','sema'].includes(k)); // avvisi che la voce legge; stop e semafori partono spenti
function speak(t,now,k){if(!nav.voice||!says(k))return;t=clean(t);if(!V.ready){if(!V.busy&&!V.err)startVoice();return void speakBase(t,now)}if(now)hush();unlock();prep(t);V.q.push({t,by:Date.now()+2400});setTimeout(pump,950);setTimeout(pump,2450);pump()}
/* All'apertura riprende la voce scelta, se è già sul dispositivo. La scelta resta salvata anche se un avvio non riesce */
const vtry=n=>store.set('vtry',n);
addEventListener('pagehide',()=>{if(V.busy)vtry(Math.max(0,+store.get('vtry',0)-1))}); // chiudere l'app durante l'avvio non è un guasto
async function startVoice(){
 if(DEMO||nav.voce==='base'||V.ready||V.busy)return;
 if(+store.get('vtry',0)>=3){vtry(0);V.err='bloccata';return toast('La voce scelta ha bloccato l’app più volte: per ora uso quella di base. Puoi riprovarla da Impostazioni.',7000)}
 for(let k=0;k<2;k++){const v=nav.voce;try{return await loadVoice(v,true)}catch(e){if(nav.voce!==v||V.ready||V.busy)return;V.err=e.message;if(/assente/.test(e.message))break;await new Promise(r=>setTimeout(r,1500));if(V.busy||V.ready)return}}
 toast(/assente/.test(V.err)?`La voce ${VOICES[nav.voce][0]} non è più sul telefono: toccala in Impostazioni per riscaricarla`:`La voce ${VOICES[nav.voce][0]} non è partita: toccala in Impostazioni per riprovare`,7000)}
function voicePanel(back=backTo){const st=el('small',{style:'margin-top:10px;min-height:20px',textContent:nav.voce==='base'?'Il download si fa una volta sola, meglio con il Wi-Fi.':V.ready?`Voce attiva: ${VOICES[V.ready][0]}`:V.busy?'La voce si sta avviando: tra qualche secondo è pronta.':`La voce non è attiva${V.err?` (${V.err})`:''}. Toccala per riprovare.`});st.setAttribute('role','status');
 const bs=Object.entries(VOICES).map(([k,[n,d]])=>{const b=el('button',{className:'vox'},el('b',{textContent:n}),el('small',{textContent:d}));b.setAttribute('aria-pressed',nav.voce===k);
  b.onclick=async()=>{const prev=nav.voce;nav.voce=k;unlock();bs.forEach(x=>x.disabled=true);hush();st.textContent=k==='base'?'':'Preparo la voce…';
   try{if(k!==V.ready)await loadVoice(k,false,t=>st.textContent=t);store.set('nav',nav);if(k!=='base')navigator.storage?.persist?.().catch(()=>{});st.textContent=`Voce attiva: ${n}`;const t='Tra 300 metri, svolta a destra';if(!drive){if(nav.voice)speak(t,true);else st.textContent+='. L’audio della guida è spento.'}}
   catch(e){nav.voce=prev;store.set('nav',nav);if(prev!=='base')loadVoice(prev,true).catch(()=>{});st.textContent=navigator.onLine===false?'Sei senza connessione: questa voce va prima scaricata.':`Questa voce non si è avviata (${e.message}).`}
   bs.forEach((x,i)=>{x.disabled=false;x.setAttribute('aria-pressed',Object.keys(VOICES)[i]===nav.voce)})};return b});
 const mus=k=>{nav.duck=k==='abbassa';store.set('nav',nav);if(nav.voce!=='base'){hush();speak('Tra 300 metri, svolta a destra',true)}voicePanel(back)};
 sheet(head('Voce della guida','',back),...bs,st,el('span',{className:'fld',textContent:'Musica di altre app mentre parla'}),segm('Musica di altre app',{abbassa:'Abbassa',ferma:'Metti in pausa'},nav.duck?'abbassa':'ferma',mus),el('small',{style:'margin-top:8px',textContent:nav.voce==='base'?'Con la voce Base ci pensa iPhone: abbassa la musica e poi la rialza.':'Avvia la musica e tocca “Abbassa” per provare. Se non senti la voce, controlla la levetta del silenzioso; se resta muta usa “Metti in pausa” o la voce Base.'}))}

const lanes=l=>{const d=el('div',{className:'lanes'},...l.map(x=>el('i',{className:x.on?'on':'',innerHTML:svgI(ARR[x.mod]||ARR.straight,24)})));d.setAttribute('aria-label',`Corsie consigliate: ${l.map((x,i)=>x.on?i+1:0).filter(Boolean).join(', ')} da sinistra`);return d};

/* ---------- Guida: camera dietro la freccia ---------- */
function startDrive(sim){unlock();
 const startAt=me?.at||route.coords[0],pc={t:Date.now(),d:0,act:0,exp:0};let T=track(route),d=0,target=0,v=0,fixT=0,acc=0,free=null,off=0,busy=false,tryT=0,b=T.dir(0),aw=b,z=guideCam().z-.2,raf,last,lock,lastUi=0,weak=false,said=new Set,wait=T.steps.filter(s=>s.type==='stop'),jamAt=Date.now(),incAt=Date.now(),stillT=0,altAt=0,overT=0,overL=0,overS=0,B=0,nearD=-99,nearT=0,ahead,preT=0;
 let turnH='';const pv=Math.max(16,T.tot/70),home=me,to=route.to,foot=nav.mode==='pedestrian'&&!DEMO;
 $('top').hidden=$('side').hidden=true;$('zone').classList.remove('on');$('turn').hidden=false;
 const big=el('b'),sub=el('small'),kmh=el('span',{style:'font-weight:700;white-space:nowrap;align-self:center'}),mute=el('button',{className:'x',onclick:()=>{nav.voice=!nav.voice;store.set('nav',nav);if(!nav.voice)hush();else unlock();muteI()}}),stop=el('button',{className:'act',textContent:'Fine',onclick:()=>end()});
 const muteI=()=>{mute.innerHTML=svgI(nav.voice?'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18.300 6.200a8 8 0 0 1 0 11.600':'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5',22);mute.setAttribute('aria-label',nav.voice?'Togli la voce':'Attiva la voce')};muteI();mute.style.alignSelf='center';
 const next=el('span',{style:'flex:1;font-weight:600'}),skip=el('button',{className:'tog',textContent:'Salta',onclick:()=>{const w=wait.shift();if(!w)return;stops=stops.filter(s=>s!==w.stop);nextI();tryT=0;reroute(me.raw||me.at,me.heading)}}),nrow=el('div',{className:'nexts'},next,sim?null:skip);
 // vista in guida: '' segue l'auto, 'libera' dopo un gesto, 'tutto' mostra l'intero percorso con le alternative
 let view='',viewT=0,moved=false,back=null,alts=[],altN=0,altT=0,altD=0,altMsg='';const vrow=el('div',{hidden:true,style:'padding-bottom:10px;margin-bottom:10px;border-bottom:1.5px solid var(--field)'});
 const gui=()=>{$('gui').hidden=false;$('centra').hidden=!view;$('tutto').setAttribute('aria-pressed',view==='tutto');document.documentElement.classList.toggle('libera',!!view);vrow.hidden=view!=='tutto';nrow.hidden=!wait.length||car()&&view==='tutto';if(view!=='tutto'&&alts.length){alts=[];push()}lift()};
 const gest=e=>{if(!e.originalEvent)return;viewT=Date.now();moved=true;if(!view){view='libera';back=null;gui()}},GEST=['dragstart','zoomstart','rotatestart','pitchstart'];GEST.forEach(n=>map.on(n,gest));
 const center=()=>{if(!view)return;const c=map.getCenter();map.stop();back=reduce?null:{t:performance.now(),c:[c.lng,c.lat],z:map.getZoom(),b:map.getBearing(),p:map.getPitch(),P:map.getPadding()};view='';altN++;gui()};
 const overview=()=>frame([...T.cut(d,T.tot),...alts.flatMap(a=>a.line)],16,{ease:true,pitch:0,bearing:0,ms:800,gap:60,top:$('turn').getBoundingClientRect().bottom+30});
 const all=()=>{if(view==='tutto')return center();view='tutto';viewT=Date.now();moved=false;back=null;altMsg='';altUI();gui();overview();findAlts()};
 const fac=()=>sim?paceOf(T.r):Math.max(.6,Math.min(1.6,(600*paceOf(T.r)+pc.act)/(600+pc.exp)));
 const altUI=()=>{const now=leftSec(T.r,d,T.tot)*fac(),card=(t,s,on,f)=>{const b=el('button',{onclick:f},el('b',{textContent:t}),el('span',{textContent:s}));b.setAttribute('aria-pressed',on);return b};
  const y=vrow.querySelector('.alts')?.scrollLeft||0;vrow.replaceChildren(el('div',{style:'display:flex;align-items:center;gap:10px'},el('span',{style:'flex:1;font-weight:600',textContent:altMsg||'Tutto il percorso'}),el('button',{className:'tog',textContent:'Torna alla guida',onclick:center})),alts.length?el('div',{className:'alts'},card(fmtT(now),`Attuale, ${fmtD(T.tot-d)}`,true,()=>{}),...alts.map((a,i)=>{const s=leftSec(a.r,a.from)*fac(),x=s-now;return card(fmtT(s),`${Math.abs(x)<50?'Stesso tempo':x<0?`${fmtT(-x)} in meno`:`${fmtT(x)} in più`}, ${fmtD(a.r.distance-a.from)}${a.r.toll?', con pedaggio':''}`,false,()=>swap(i))})):'');if(y)vrow.querySelector('.alts').scrollLeft=y;lift()};
 // un'alternativa conta solo se si stacca davvero dal percorso attuale
 const differs=r=>{const t=track(r),s=Math.max(40,t.tot/200);let o=0;for(let x=0;x<t.tot;x+=s)if(T.project(t.pos(x),Math.max(0,d-200)).x>45)o+=s;return o>Math.max(150,t.tot*.01)};
 const findAlts=async()=>{if(sim||DEMO)return;const n=++altN,ok=()=>n===altN&&drive&&view==='tutto';altT=Date.now();altD=d;if(stops.length){altMsg='Con le tappe niente alternative';return altUI()}
  if(!alts.length){altMsg='Cerco altre strade…';altUI()}let rs;try{rs=await getRoutes(me.raw||me.at,[to],v>3?me.heading:undefined,true)}catch{if(ok()){altMsg='Alternative non disponibili ora';altUI()}return}if(!ok())return;
  rs.forEach(r=>r.to=to);alts=rs.filter(r=>!r.spare&&differs(r)).slice(0,3).map(r=>({r,line:r.coords,from:0}));altMsg=alts.length?'Tocca una strada per cambiare':'Nessuna alternativa utile: sei già sulla strada migliore';push();altUI();if(!moved)overview();
  if(jamsOn())for(const a of alts.slice()){await loadTraffic(track(a.r));if(!ok())return;altUI()}};
 const swap=i=>{const a=alts[i];if(!a)return;viewT=Date.now();const old={r:T.r,line:T.cut(d,T.tot),from:d},rest=alts.filter(x=>x!==a);T.r.used=true;adopt(a.r,'Cambio strada',true);old.r.used=true;alts=[old,...rest];altN++;altT=Date.now();altD=d;altMsg='Strada cambiata';push();altUI()};
 const nextI=()=>{nrow.hidden=!wait.length;if(wait.length)next.textContent=`Tappa: ${wait[0].stop.name}`;lift()};
 const arow=el('div',{className:'nexts',hidden:true}),mrow=el('div',{className:'nexts',hidden:true});
 // musica: se Spotify è chiuso resta un pulsante per aprirlo, e al ritorno si riprova da soli
 let musT=0;const mOff=()=>{musT=0;mrow.hidden=true;if(drive)lift()},mAsk=t=>{mrow.replaceChildren(el('span',{style:'flex:1;font-weight:600',textContent:t}),el('a',{className:'tog',style:'display:grid;place-items:center;color:inherit;text-decoration:none',textContent:'Apri',href:spUrl(),target:'_blank',rel:'noopener',onclick:()=>{if(!musT)setTimeout(mOff,500)}}),el('button',{className:'tog',textContent:'No',onclick:mOff}));mrow.hidden=false;lift()};
 const music=async()=>{if(!spOn())return mAsk('Musica su Spotify');try{await spPlay();if(drive){mOff();toast('Musica avviata')}}catch(e){if(!drive)return;musT=e.message==='chiuso'?Date.now():0;mAsk(spWhy[e.message]||spWhy.rete)}};
 sheet(vrow,arow,mrow,nrow,el('div',{id:'hud'},el('div',{style:'flex:1'},big,sub),kmh,mute,stop));stop.style.flex='none';nextI();
 const reached=()=>{const w=wait.shift();if(!sim){stops=stops.filter(s=>s!==w.stop);speak(`Sei arrivato alla tappa ${w.stop.name}`,true,'svolte')}toast(`Tappa raggiunta: ${w.stop.name}`);push();nextI()};
 // disegna solo la strada davanti: il pezzo vicino cambia spesso ma è corto, il resto quasi mai
 const paintRoute=(t,force)=>{if(!force&&(t-nearT<110||Math.abs(d-nearD)<1.5))return;nearT=t;nearD=d;const a=Math.min(T.tot,d+5),e=Math.min(T.tot,d+60);if(force||e>B-15&&B<T.tot||e<B-2*Math.max(600,pv*14)){B=Math.min(T.tot,d+(sim?Math.max(600,pv*14):900));ahead=T.cut(B,T.tot);force=true}
  const line=(k,x,y)=>y-x<1?[]:[{type:'Feature',properties:{k},geometry:{type:'LineString',coordinates:T.cut(x,y)}}];drive.geo={ahead,near:FC([...line('fade',a,e),...line('mid',e,B)])};map.getSource('near')?.setData(drive.geo.near);if(force){const s=state();map.getSource('route')?.setData(s.route);map.getSource('jam')?.setData(s.jam)}};
 const neon=NEON&&!DEMO,blip=(e,ang,p,q)=>{const top=leftPad?24:$('turn').getBoundingClientRect().bottom+20,bot=leftPad?VH()-24:$('sheet').getBoundingClientRect().top-20,lf=leftPad+22,w=innerWidth,c=map.project(p),t=q&&map.project(q);let x,y;if(t&&dist(p,q)<260&&t.x>lf&&t.x<w-20&&t.y>top&&t.y<bot){x=t.x;y=t.y}else{const r=ang*Math.PI/180,X=Math.sin(r),Y=-Math.cos(r),k=Math.min(X>0?(w-22-c.x)/X:X<0?(lf-c.x)/X:1e9,Y>0?(bot-c.y)/Y:Y<0?(top-c.y)/Y:1e9);x=c.x+X*k;y=c.y+Y*k}e.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`};
 const adopt=(r,msg,keep)=>{r.to=to;route=r;routes=[r];T=track(r);wait=T.steps.filter(s=>s.type==='stop');jamAt=Date.now();arow.hidden=true;nextI();d=target=T.project(me.at,0,r.used?T.tot:300).d;free=null;off=0;if(!keep&&view==='tutto'){alts=[];altUI();setTimeout(findAlts,300)}said=new Set;push();paintRoute(0,true);loadCams(r);loadSig(r);if(r.inc===undefined)loadInc(T,0,3);if(r.jams===undefined)loadTraffic(T).then(seekAlt);speak(msg,true,'svolte')};
 // con molta coda cerca un'altra strada, al massimo ogni 5 minuti
 const seekAlt=async()=>{const cur=()=>leftSec(T.r,d,T.tot),TT=T;if(sim||!drive||free||busy||delayOf(T.r,d)<240||Date.now()-altAt<300000)return;altAt=Date.now();
  try{const rs=await getRoutes(me.raw||me.at,[...stops,to],v>3?me.heading:undefined,true);for(const r of rs)await loadTraffic(track(r));if(!drive||T!==TT||free)return;const ok=rs.filter(r=>Array.isArray(r.jams)).sort((a,b)=>leftSec(a)-leftSec(b))[0],gain=ok?cur()-leftSec(ok):0;if(gain<180)return;
   arow.replaceChildren(el('span',{style:'flex:1;font-weight:600',textContent:`Altra strada: ${fmtT(gain)} in meno`}),el('button',{className:'tog',textContent:'Cambia',onclick:()=>adopt(ok,'Cambio strada')}),el('button',{className:'tog',textContent:'No',onclick:()=>{arow.hidden=true;lift()}}));arow.hidden=false;lift();speak(`C’è coda. Con un’altra strada risparmi ${Math.round(gain/60)} minuti`,false,'code');setTimeout(()=>{if(!arow.hidden){arow.hidden=true;if(drive)lift()}},40000)}catch{}};
 const eta=s=>new Date(Date.now()+s*1000).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
 const ui=()=>{const i=Math.max(1,T.steps.findIndex(s=>s.at>d+6)),s=T.steps[i]||T.steps.at(-1),m=Math.max(0,s.at-d),left=T.tot-d,cam=Array.isArray(T.r.cams)&&T.r.cams.find(c=>c.d>d&&c.d-d<Math.max(400,v*20)),zt=!foot&&T.r.ztl?.find(o=>o.b>d&&o.a-d<Math.max(300,v*20)),inc=T.r.inc?.find(o=>d<Math.min(o.b,o.a+300)&&o.a-d<Math.max(500,v*35)),jam=Array.isArray(T.r.jams)&&T.r.jams.find(j=>j.b>d&&j.a-d<Math.max(1500,v*60)),lim=free||nav.mode!=='auto'?0:limitAt(T.r,d);
  loadLimits(T,d);$('lim').hidden=!lim;$('lim').textContent=lim||'';kmh.classList.toggle('over',!sim&&lim>0&&v*3.6>lim+3);
  if(sim&&wait[0]&&d>=wait[0].at)reached();
  if(!sim&&!free&&incOn()&&Date.now()-incAt>300000){incAt=Date.now();loadInc(T,d,3)}
  if(!sim&&jamsOn()&&Date.now()-jamAt>300000){jamAt=Date.now();const old=delayOf(T.r,d),TT=T;loadTraffic(TT,d).then(()=>{const now=delayOf(TT.r,d);if(!drive||T!==TT)return;if(now-old>180)speak(`Il traffico è aumentato: ${Math.round(now/60)} minuti di coda sul percorso`,false,'code');seekAlt()})}
  if(neon&&!view){const p=me.at,q=wait[0]?.stop.at||to.at;blip($('dotD'),brg(p,q)-b,p,q);blip($('dotN'),-b,p)}
  if(!sim&&Date.now()-preT>15000){preT=Date.now();prefetch(T,d)}
  if(!sim&&nav.over&&lim&&v*3.6>lim+5){overT||=Date.now();const now=Date.now();if(now-overT>2500&&(overL!==lim||now-overS>90000)&&now-overS>20000){overL=lim;overS=now;speak(`Stai superando il limite di ${lim}`)}}else overT=0;
  const H=headline(s),nx=T.steps[T.steps.indexOf(s)+1],soon=!free&&nx&&s.type!=='arrive'&&nx.at-s.at<(v>19?600:250)&&m<(v>19?2000:600)?nx:null,laneD=sim?500:v>19?2000:v>9?900:400,side=!free&&!foot&&m<laneD?laneSide(T,s):'';
  // dentro la rotonda resta scritta l'uscita da prendere
  const rd=free?null:T.steps.find(x=>x.out&&d>=x.at-6&&d<x.out-3&&/roundabout|rotary/.test(x.type));
  const tn=el('div');if(rd){tn.innerHTML=svgI(arrOf(rd),46);tn.append(el('div',{},el('b',{textContent:fmtD(rd.out-d)}),el('strong',{textContent:rd.exit?`Prendi la ${rd.exit}ª uscita`:headline(rd)[0]}),headline(rd)[1]?el('span',{textContent:headline(rd)[1]}):null,s!==rd?el('small',{className:'then',innerHTML:svgI(arrOf(s),20)},el('span',{textContent:'Poi: '+headline(s)[0].toLowerCase()})):null))}
  else{tn.innerHTML=svgI(arrOf(s),46);tn.append(el('div',{},el('b',{textContent:free?'Fuori percorso':fmtD(m)}),free?el('span',{textContent:busy?'Ricalcolo…':'Cerco la strada giusta'}):el('strong',{textContent:H[0]}),!free&&H[1]?el('span',{textContent:H[1]}):null,weak&&!free&&!sim?el('em',{textContent:'GPS debole, posizione stimata'}):cam?el('em',{textContent:`Autovelox tra ${fmtD(cam.d-d)}${cam.max?`, limite ${cam.max}`:''}`}):zt?el('em',{textContent:`${zt.a>d?`ZTL tra ${fmtD(zt.a-d)}`:'Sei in una ZTL'}: ${zName(zt.z)}`}):inc?el('em',{textContent:`${INC[inc.c][0]} ${inc.a>d?`tra ${fmtD(inc.a-d)}`:'qui'}`}):jam?el('em',{textContent:jam.closed?`Strada chiusa ${jam.a>d?`tra ${fmtD(jam.a-d)}`:'segnalata qui'}`:`Coda ${jam.a>d?`tra ${fmtD(jam.a-d)}`:'in corso'}, ritardo ${fmtT(delayOf({jams:[jam]},d))}`}):null,!free&&s.lanes?.length>1&&s.lanes.some(l=>l.on)&&m<laneD?lanes(s.lanes):side?el('small',{className:'keep',textContent:`Tieniti a ${side}`}):null,soon?el('small',{className:'then',innerHTML:svgI(arrOf(soon),20)},el('span',{textContent:'Poi: '+headline(soon)[0].toLowerCase()})):null))}
  if(tn.innerHTML!==turnH){turnH=tn.innerHTML;$('turn').replaceChildren(...tn.childNodes)}
  const raw=leftSec(T.r,d,T.tot);if(!sim){const now=Date.now(),dt=(now-pc.t)/1000;if(pc.r===T.r&&pc.P===T.r.prof&&!free&&d>=pc.d){stillT=v<.5?stillT+dt:0;if(stillT<180&&dt<30&&d-pc.d<60*dt+40){pc.act+=dt;pc.exp+=Math.max(0,pc.left-raw)}}Object.assign(pc,{t:now,d,r:T.r,P:T.r.prof,left:raw})}
  if(touching)viewT=Date.now();if(view&&(sim||v>2)&&Date.now()-viewT>(view==='tutto'?60000:20000))center(); // in marcia la vista torna da sola
  else if(view==='tutto'&&Date.now()-altT>60000&&Math.abs(d-altD)>300)findAlts();
  const sec=raw*fac();big.textContent=fmtT(sec);sub.textContent=`${fmtD(left)}, arrivo ${eta(sec)}`;kmh.textContent=!sim&&v>1?Math.round(v*3.6)+' km/h':'';
  if(free||sim)return;
  const farT=x=>{const t=s.type==='stop'?`arriverai alla tappa ${s.stop.name}`:s.type==='arrive'?'sarai arrivato':say(s);const w=foot?'':laneWords(s.lanes),sd=foot?'':laneSide(T,s);return`Tra ${spoken(x)}, ${t[0].toLowerCase()+t.slice(1)}${w?`. Tieni ${w}`:sd?`. Tieniti a ${sd}`:''}`},nearT=s.type==='stop'?`Stai per arrivare alla tappa ${s.stop.name}`:s.type==='arrive'?'Stai per arrivare a destinazione':s.voice||say(s),camT=(c,x)=>`Autovelox tra ${spoken(x)}${c.max?`, limite ${c.max}`:''}`;
  const far=v>19?1200:v>9?400:foot?0:200,near=Math.max(foot?15:35,v*6),key=T.steps.indexOf(s);
  if(m<near&&!said.has('n'+key)){said.add('n'+key).add('f'+key);speak(nearT,true,'svolte')}
  else if(far&&m<far&&m>near*1.6&&!said.has('f'+key)){said.add('f'+key);speak(farT(m),false,'svolte')}
  else if(far&&m>=far&&m<far+60+v*10)prep(farT(far),'svolte'); // la voce neurale prepara gli avvisi in anticipo
  if(m<Math.max(400,v*25)&&!said.has('n'+key))prep(nearT,'svolte');
  if(inc&&inc.a>d+40&&!said.has('i'+inc.id)){said.add('i'+inc.id);speak(`Attenzione, tra ${spoken(inc.a-d)} ${INC[inc.c][0].toLowerCase()}`,false,'inc')}
  if(zt&&zt.a>d&&!said.has('z'+zt.a)){said.add('z'+zt.a);speak(`Attenzione, tra ${spoken(zt.a-d)} zona a traffico limitato`,false,'ztl')}
  if(cam&&!said.has('c'+cam.d)){said.add('c'+cam.d);speak(camT(cam,cam.d-d),false,'cams')}
  const sg=T.r.sig?.find(o=>o.d>d+25),sk=sg&&(sg.k===1?'stop':'sema');if(sg&&sg.d-d<Math.max(120,v*9)&&!said.has('s'+sg.d)){said.add('s'+sg.d);speak(`${sg.k===1?'Stop':'Semaforo'} tra ${spoken(sg.d-d)}`,false,sk)}
  else if(V.ready&&Array.isArray(T.r.cams)){const r=Math.max(400,v*20),c=T.r.cams.find(c=>c.d-d>=r&&c.d-d<r+v*8);if(c)prep(camT(c,r),'cams')}};
 // vista agli incroci, solo in auto: rotonde e inversioni dall'alto, svolte ravvicinate, svincoli e immissioni in prospettiva
 let tilt=guideCam().p,lead=0;
 const manView=sp=>{if(!nav.man||nav.mode!=='auto'||free||reduce)return null;const from=Math.max(90,sp*8);
  for(const s of T.steps){const k=s.kind,round=/roundabout|rotary/.test(s.type),ramp=k>=17&&k<=25||k===37||k===38||/ramp|merge|fork/.test(s.type),end=round?(s.out||s.at+45)+12:s.at+(ramp?70:14);if(d>end)continue;if(s.at-d>(ramp?Math.max(from,sp*11):from))return null;
   if(!round&&(s.type!=='turn'&&!ramp||s.mod==='straight'))continue;const c=cam.drive,u=s.mod==='uturn';
   if(round||u){if(!s.size){const l=T.cut(Math.max(0,s.at-15),Math.min(T.tot,(s.out||s.at+45)+25));let D=45;for(const x of l)for(const y of l)D=Math.max(D,dist(x,y));s.size=D}
    const px=Math.min(innerWidth-leftPad,VH()*.55),fit=Math.log2(78271.5*Math.cos(me.at[1]*Math.PI/180)*px*.62/s.size);
    return{p:Math.min(c.p,u?30:15),z:Math.max(16.4,Math.min(18.9,fit)),pad:leftPad?.3:.2,turn:round}}
   if(ramp)return{p:Math.min(c.p,58),z:Math.min(LIM.drive.z[1],c.z+(sp>19?-.35:.1)),pad:leftPad?.46:.4};
   return{p:Math.min(c.p,/sharp/.test(s.mod)?38:48),z:Math.min(LIM.drive.z[1],c.z+.35),pad:leftPad?.4:.3}}
  return null};
 const shoot=p=>{if(view||touching)return;const top=VH()*((leftPad?.42:.34)+lead),c=map.getCenter(),P=map.getPadding(); // fermi al semaforo la mappa non si ridisegna
  if(back){const o=back,k0=Math.min(1,(performance.now()-o.t)/750),k=1-(1-k0)**3,mix=(a,b)=>a+(b-a)*k;if(k0>=1)back=null;return map.jumpTo({center:[mix(o.c[0],p[0]),mix(o.c[1],p[1])],zoom:mix(o.z,z),bearing:o.b+turnTo(o.b,b)*k,pitch:mix(o.p,tilt),padding:{top:mix(o.P.top||0,top),bottom:mix(o.P.bottom||0,0),left:mix(o.P.left||0,leftPad),right:mix(o.P.right||0,0)}})}
  if(dist([c.lng,c.lat],p)<.25*mpp(p[1],z)&&Math.abs(turnTo(map.getBearing(),b))<.05&&Math.abs(map.getZoom()-z)<.002&&Math.abs(map.getPitch()-tilt)<.05&&Math.abs(P.top-top)<.5&&Math.abs(P.left-leftPad)<.5&&!P.bottom&&!P.right)return;
  map.jumpTo({center:p,bearing:b,zoom:z,pitch:tilt,padding:{top,bottom:0,left:leftPad,right:0}})};
 const wake=()=>{if(document.visibilityState==='visible'&&musT&&Date.now()-musT<6e5)setTimeout(music,600);if(document.visibilityState==='visible')unlock(),navigator.wakeLock?.request('screen').then(l=>{drive?lock=l:l.release()}).catch(()=>{})};document.addEventListener('visibilitychange',wake);
 const end=msg=>{if(!sim&&pc.exp>240){const p=store.get('pace',{}),k=paceKey(T.r);p[k]=Math.max(.7,Math.min(1.4,paceOf(T.r)*.6+pc.act/pc.exp*.4));store.set('pace',p)}if(!sim&&nav.mode==='auto'&&!DEMO&&me&&(msg||dist(startAt,me.at)>150)){const at=me.raw||me.at,near=msg||dist(at,to.at)<1500;if(near||v<1){setPark(at,true);if(msg)msg+=', auto salvata qui'}else noPark()}cancelAnimationFrame(raf);drive=null;view='';alts=[];altN++;GEST.forEach(n=>map.off(n,gest));$('gui').hidden=true;document.documentElement.classList.remove('guida','libera');$('lim').hidden=true;if(THEMES[theme+'guida'])restyle();lock?.release?.();document.removeEventListener('visibilitychange',wake);paintMe();$('turn').hidden=true;$('top').hidden=$('side').hidden=false;if(sim&&home)setMe(home.at,home.heading,home.acc);map.easeTo({pitch:cam.map.p,zoom:cam.map.z,padding:{top:0,bottom:0,left:0,right:0},duration:900});pick(to);if(msg){toast(msg);if(!sim)speak(msg.split(',')[0],true,'svolte')}};
 async function reroute(p,h){if(busy||Date.now()-tryT<6000)return;busy=true;tryT=Date.now();toast('Ricalcolo il percorso');
  try{const r=(await getRoutes(p,[...stops,to],v>3?h??undefined:undefined))[0];if(drive)adopt(r,'Ho ricalcolato il percorso')}
  catch{if(drive)toast('Non riesco a ricalcolare: riprovo tra poco')}finally{busy=false}}
 drive={sim,end,all,center,swap,get alts(){return alts},get view(){return view},get info(){return{cut:T.cut,d,target,v,free,off,weak,tot:T.tot}},
  fix(p,a=10,speed=0,h=null){
   if(a>80){acc=a;return} // lettura troppo imprecisa: meglio stimare che saltare
   acc=a;v=speed;fixT=performance.now();const lim=Math.max(foot?22:30,a*1.1+15);
   if(wait[0]&&dist(p,wait[0].stop.at)<45)reached();const cap=wait[0]?wait[0].at+30:T.tot; // non saltare oltre una tappa non ancora raggiunta
   let m=T.project(p,Math.max(0,target-80),Math.min(cap,target+Math.max(300,v*20)));if(m.x>lim){const g=T.project(p,0,cap);if(g.x<lim&&g.x<m.x*.5)m=g}
   const wrong=h!=null&&v>4&&m.x<=lim&&angle(h,T.dir(m.d))>115;
   if(m.x>lim||wrong){off++;if(off>=2&&!wrong)free=p;if(off>=(m.x>120?2:3)){free=p;setMe(p,h??undefined,a);reroute(p,h)}return}
   off=0;free=null;if(speed>=.6||Math.abs(m.d-target)>Math.max(6,Math.min(a,15)))target=m.d; // da fermi il tremolio del GPS non muove la freccia
   if(wait[0]&&target>=wait[0].at-20)reached();if(!wait.length&&T.tot-target<Math.max(18,Math.min(a,35))){stops=[];end('Sei arrivato')}}};
 document.documentElement.classList.add('guida');gui();push();paintRoute(0,true);if(THEMES[theme+'guida'])restyle();paintMe();wake();map.stop();if(sim)ui();else setTimeout(seekAlt,4000);
 if(!sim&&nav.mus&&nav.mode==='auto'&&!DEMO)music();
 if(!sim){fixT=performance.now();speak(say(T.steps[0]),true,'svolte');drive.fix(me.raw||me.at,me.acc,0);if(!drive)return;d=target}
 const step=t=>{if(nav.eco&&last!=null&&t-last<30){raf=requestAnimationFrame(step);return}const dt=Math.min(.1,(t-(last??t))/1000);last=t;let p,w;
  if(sim){d+=pv*dt;if(d>=T.tot)return end('Percorso finito')}
  else{const age=(performance.now()-fixT)/1000;weak=age>5;const est=Math.min(T.tot,target+v*Math.min(age,30));d+=(est-d)*Math.min(1,dt*3)} // tra una lettura e l’altra, e in galleria, la freccia continua alla velocità attuale
  if(free){p=free;w=me.heading}else{p=T.pos(d);w=T.dir(d)}
  if(!sim&&nav.compass&&Date.now()-cT<1500&&(foot||v<1.2))w=cH; // fermi o a piedi comanda la bussola
  aw+=turnTo(aw,w)*(sim?1:Math.min(1,dt*9));if(dist(me.at,p)>.02||Math.abs(turnTo(me.heading,aw))>.1)setMe(p,(aw+360)%360);
  const mv=manView(sim?Math.min(pv,22):v),ez=1-Math.exp(-dt*1.7);if(nav.mode==='auto'){tilt+=((mv?.p??guideCam().p)-tilt)*ez;lead+=((mv?mv.pad-(leftPad?.42:.34):0)-lead)*ez}else tilt=guideCam().p;
  b+=((w-b+540)%360-180)*Math.min(1,dt*(mv?.turn?6:3.2)); // il davanti dell’auto resta in alto, in rotonda ancora più da vicino
  const zt=mv?mv.z:sim?guideCam().z-.2:guideCam().z-(foot?0:Math.min(2,v*3.6/65));z+=(zt-z)*(mv?ez:Math.min(1,dt));shoot(p);if(!free)paintRoute(t);
  if(t-lastUi>250){lastUi=t;ui()}if(drive)raf=requestAnimationFrame(step)};
 raf=requestAnimationFrame(step)}

/* ---------- Sensi unici: ogni via si divide da incrocio a incrocio e le frecce stanno nel mezzo ---------- */
const CARS=['minor','service','tertiary','secondary','primary','trunk','motorway'];let owSig='';
function oneWays(){const o=map.getCenter(),kx=111320*Math.cos(o.lat*Math.PI/180),ky=110540,M=650,lines=[],grid=new Map,seen=new Set;
 for(const f of map.querySourceFeatures('map',{sourceLayer:'transportation',filter:['in',['get','class'],['literal',CARS]]})){const q=f.properties;if(q.brunnel==='tunnel')continue;
  for(const g of f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.type==='MultiLineString'?f.geometry.coordinates:[]){const c=g.map(p=>[(p[0]-o.lng)*kx,(p[1]-o.lat)*ky]);if(c.length<2||!c.some(p=>Math.abs(p[0])<M&&Math.abs(p[1])<M))continue;
   const id=c[0].map(Math.round)+'|'+c.at(-1).map(Math.round)+'|'+c.length;if(seen.has(id))continue;seen.add(id);lines.push({c,ow:q.class==='motorway'?0:q.oneway===1?1:q.oneway===-1?-1:0})}}
 const G=30,cells=(a,b,fn)=>{for(let x=Math.floor((Math.min(a[0],b[0])-3)/G);x<=Math.floor((Math.max(a[0],b[0])+3)/G);x++)for(let y=Math.floor((Math.min(a[1],b[1])-3)/G);y<=Math.floor((Math.max(a[1],b[1])+3)/G);y++)fn(x+','+y)};
 lines.forEach((l,i)=>{for(let k=1;k<l.c.length;k++){const s={a:l.c[k-1],b:l.c[k],i,k};if(Math.abs(s.a[0])>M*1.3&&Math.abs(s.b[0])>M*1.3)continue;cells(s.a,s.b,k=>{grid.has(k)?grid.get(k).push(s):grid.set(k,[s])})}});
 const near=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return{t,x:Math.hypot(a[0]+dx*t-p[0],a[1]+dy*t-p[1])}},ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,out=[],put=new Map;
 lines.forEach((l,i)=>{if(!l.ow)return;const c=l.c,cum=[0];for(let k=1;k<c.length;k++)cum.push(cum[k-1]+Math.hypot(c[k][0]-c[k-1][0],c[k][1]-c[k-1][1]));const tot=cum.at(-1);if(tot<22)return;const cut=[0,tot];
  for(let k=1;k<c.length;k++){const a=c[k-1],b=c[k],len=cum[k]-cum[k-1],A=ang(a,b);if(!len)continue;if(k>1&&Math.abs((A-ang(c[k-2],a)+540)%360-180)>35)cut.push(cum[k-1]); // una curva secca di solito è un incrocio
   const done=new Set;cells(a,b,key=>{for(const s of grid.get(key)||[]){if(s.i===i&&Math.abs(s.k-k)<2||done.has(s))continue;done.add(s);const g=Math.abs((ang(s.a,s.b)-A+540)%180-0),d=Math.min(g,180-g);if(d<20)continue; // stessa strada che prosegue
     const p=near(s.a,a,b),q=near(s.b,a,b);if(p.x<2.5)cut.push(cum[k-1]+len*p.t);if(q.x<2.5)cut.push(cum[k-1]+len*q.t);if(p.x<2.5||q.x<2.5)continue;
     const e=near(a,s.a,s.b),f=near(b,s.a,s.b);if(e.x<2.5)cut.push(cum[k-1]);if(f.x<2.5)cut.push(cum[k]);if(e.x<2.5||f.x<2.5)continue;
     const r=[b[0]-a[0],b[1]-a[1]],w=[s.b[0]-s.a[0],s.b[1]-s.a[1]],D=r[0]*w[1]-r[1]*w[0];if(!D)continue;const t=((s.a[0]-a[0])*w[1]-(s.a[1]-a[1])*w[0])/D,u=((s.a[0]-a[0])*r[1]-(s.a[1]-a[1])*r[0])/D;if(t>=0&&t<=1&&u>=0&&u<=1)cut.push(cum[k-1]+len*t)}})}
  cut.sort((x,y)=>x-y);const at=d=>{let k=1;while(k<c.length-1&&cum[k]<d)k++;const t=(d-cum[k-1])/(cum[k]-cum[k-1]||1);return[c[k-1][0]+(c[k][0]-c[k-1][0])*t,c[k-1][1]+(c[k][1]-c[k-1][1])*t]};
  for(let j=1;j<cut.length;j++){const x=cut[j-1],L=cut[j]-x;if(L<24)continue;const n=Math.max(1,Math.round(L/75));for(let m=0;m<n;m++){const d=x+L*(m+.5)/n,p=at(d),u=at(d-5),w=at(d+5);if(Math.abs(p[0])>M||Math.abs(p[1])>M)continue;if(Math.abs((ang(u,p)-ang(p,w)+540)%360-180)>25)continue;const dirA=ang(u,w);let cross=false;cells([p[0]-7,p[1]-7],[p[0]+7,p[1]+7],key=>{if(!cross)for(const s of grid.get(key)||[]){if(s.i===i)continue;const g=(ang(s.a,s.b)-dirA+540)%180;if(Math.min(g,180-g)>=20&&near(p,s.a,s.b).x<10){cross=true;break}}});if(cross)continue; // troppo vicina a un'altra via
    
    const r=(-ang(u,w)+(l.ow<0?180:0)+360)%360,cx=Math.floor(p[0]/20),cy=Math.floor(p[1]/20);let dup=false;for(let e=-1;e<2;e++)for(let f=-1;f<2;f++)for(const z of put.get((cx+e)+','+(cy+f))||[])if(Math.hypot(z[0]-p[0],z[1]-p[1])<20&&Math.abs((z[2]-r+540)%360-180)<40&&Math.abs(Math.sin((z[2]+Math.atan2(z[1]-p[1],z[0]-p[0])*180/Math.PI)*Math.PI/180)*Math.hypot(z[0]-p[0],z[1]-p[1]))<2.5)dup=true;if(dup)continue; // stesso tratto ripetuto in due riquadri vicini
    const key=cx+','+cy;put.has(key)?put.get(key).push([p[0],p[1],r]):put.set(key,[[p[0],p[1],r]]);out.push({type:'Feature',properties:{r:Math.round(r)},geometry:{type:'Point',coordinates:[o.lng+p[0]/kx,o.lat+p[1]/ky]}})}}});
 return{type:'FeatureCollection',features:out}}
function owTick(){if(document.hidden||!map?.getSource('ow')||map.getZoom()<15.6)return;const c=map.getCenter(),k=Math.round(c.lng*500)+','+Math.round(c.lat*700)+','+map.isSourceLoaded('map');if(k===owSig)return;owSig=k;owMap=oneWays();map.getSource('ow').setData(owMap)}

/* ---------- Nome della zona, come quando entri in un quartiere ---------- */
let zone='',zT;
function showZone(){if(drive||route||map.getZoom()<12.500||!$('studio').hidden)return;const c=map.getCenter().toArray();if(!DEMO&&dist(c,START.center)<4000&&!(me&&dist(c,me.at)<2e4))return;let b=null,bd=map.getZoom()>14.500?1500:4000;
 for(const f of map.querySourceFeatures('map',{sourceLayer:'place',filter:['in',['get','class'],['literal',['suburb','neighbourhood','quarter','village','town','city','hamlet']]]})){const d=dist(c,f.geometry.coordinates);if(d<bd){bd=d;b=f.properties['name:it']||f.properties.name}}
 if(!b||b===zone)return;zone=b;$('zone').textContent=b;$('zone').classList.add('on');clearTimeout(zT);zT=setTimeout(()=>$('zone').classList.remove('on'),3400)}

/* ---------- Filtri ---------- */
function chips(){const a=$('chips'),x=a.scrollLeft;a.replaceChildren(...GROUPS.map(([n,ic,ids],i)=>{const b=el('button',{className:'stick'},badge(ic,28),n);b.setAttribute('aria-pressed',filter===ids);b.onclick=()=>{filter=filter===ids?null:ids;chips();restyle();if(filter===ids&&n==='Benzina'&&!route&&!adding&&!assign&&!DEMO)fuelPanel()};return b}));a.scrollLeft=x}

/* ---------- Pagina delle icone ---------- */
let cur=null,picking=false,hideT;
/* Quali categorie si vedono sulla mappa: i filtri in alto le mostrano comunque */
const BASIC=['benzina','parcheggio','ospedale','farmacia','polizia','treno','aeroporto','spesa'],shown=()=>CATS.filter(c=>c.rank);
function setHide(l){hide=l;store.set('hide',hide);grid();clearTimeout(hideT);hideT=setTimeout(restyle,150)}
function pickMode(on){picking=on;document.querySelectorAll('#what button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.p==='1')===on));$('looks').hidden=on;$('quick').hidden=!on;$('hint').textContent=on?'Tocca una categoria per mostrarla o nasconderla. I filtri in alto, come “Bere”, la fanno vedere comunque.':'Tocca un’icona per cambiarla con un tuo file. Le modifiche si vedono subito sulla mappa e restano su questo dispositivo.';grid()}
function pickGrid(){const n=shown().filter(c=>!hide.includes(c.id)).length;$('stitle').textContent=`Sulla mappa: ${n} di ${shown().length}`;
 $('grid').replaceChildren(...shown().map(c=>{const on=!hide.includes(c.id),b=el('button',{className:on?'on':'off',onclick:()=>{const y=$('all').parentElement.scrollTop;setHide(on?[...hide,c.id]:hide.filter(x=>x!==c.id));$('all').parentElement.scrollTop=y}},badge(c.id,46),c.name);b.setAttribute('aria-pressed',on);return b}))}
function grid(){if(picking)return pickGrid();$('stitle').textContent='Le tue icone';$('grid').replaceChildren(...[...CATS.filter(c=>!c.rank),...CATS.filter(c=>c.rank)].map(c=>{const b=el('button',{className:custom[c.id]?'mine':''},badge(c.id,46),c.name);b.onclick=()=>edit(c.id);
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
function home(){cur=null;$('all').hidden=false;$('edit').hidden=$('back').hidden=true;grid()}
function openStudio(on){$('studio').hidden=!on;$('zone').classList.remove('on');const small=!wideUI();if(small)$('side').hidden=$('chips').hidden=on;$('sheet').style.visibility=on?'hidden':'';if(!small)$('top').hidden=on;if(on){home();pickMode(false)}map.easeTo({padding:on?(small?{top:0,bottom:VH()*.62,left:0,right:0}:{top:0,bottom:0,left:car()?leftPad:440,right:0}):{top:0,bottom:0,left:0,right:0},duration:350})}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\.[a-z0-9]+$/,'').replace(/[^a-z0-9]/g,'');
async function many(fs){let ok=0,no=[];for(const f of fs){const n=norm(f.name),c=CATS.find(c=>norm(c.id)===n||norm(c.name)===n)||CATS.find(c=>n.length>2&&(norm(c.name).startsWith(n)||n.startsWith(norm(c.id))));if(c&&await setFile(c.id,f))ok++;else no.push(f.name)}
 grid();toast((ok?`Icone cambiate: ${ok}. `:'')+(no.length?`Senza categoria: ${no.slice(0,3).join(', ')}${no.length>3?` e altre ${no.length-3}`:''}`:''),6000)}
async function exportSet(){const data=JSON.stringify({lido:1,size:gsize,icons:custom}),filename='icone-leonida-drive.json';
 try{const d=await window.claude?.use?.('downloads');if(d){await d.save({filename,data});return}}catch{return}
 if(DEMO)return toast('Il salvataggio non è disponibile in questa vista');
 const a=el('a',{href:URL.createObjectURL(new Blob([data],{type:'application/json'})),download:filename});document.body.append(a);a.click();a.remove()}
/* Foglio unico con tutte le icone: riga e colonna di ogni categoria, su caselle di 96 px in un'immagine di 1380x1452 */
const SHEET={ristoranti:[1,5],fast:[3,4],gelato:[2,13],bar:[1,0],locali:[0,10],spesa:[2,10],moda:[2,1],gioielli:[5,13],negozi:[2,2],capelli:[4,10],benzina:[4,7],officina:[6,9],parcheggio:[4,6],hotel:[8,11],casa:[8,11],banca:[0,9],farmacia:[2,3],scuola:[6,1],spettacoli:[8,5],parchi:[10,10],sport:[4,9],porto:[8,10],vista:[1,6],bus:[1,4],treno:[9,12],aeroporto:[0,3],acqua:[5,12],arrivo:[8,7],salvati:[7,13]};
async function importSheet(f){const u=URL.createObjectURL(f);
 try{const i=await loadImg(u),w=i.naturalWidth,h=i.naturalHeight,q=w/1380,s=96;if(w<600||Math.abs(w/h-1380/1452)>.012)return toast('Non riconosco questo foglio di icone. Per singole immagini usa “Carica più file”.',6000);
  const c=document.createElement('canvas');c.width=c.height=s*2;const g=c.getContext('2d',{willReadFrequently:true}),o=document.createElement('canvas');o.width=o.height=128;const k=o.getContext('2d');k.imageSmoothingQuality='high';const out={};let clear=false;
  for(const[id,[r,n]]of Object.entries(SHEET)){g.clearRect(0,0,s*2,s*2);g.drawImage(i,n*s*q,r*s*q,s*q,s*q,0,0,s*2,s*2);const d=g.getImageData(0,0,s*2,s*2).data;let a=s*2,b=s*2,x=-1,y=-1;
   for(let p=3,t=0;p<d.length;p+=4,t++)if(d[p]>20){const X=t%(s*2),Y=t/(s*2)|0;if(X<a)a=X;if(X>x)x=X;if(Y<b)b=Y;if(Y>y)y=Y}else clear=true;
   if(x<0)continue;const W=x-a+1,H=y-b+1,z=128/Math.max(W,H);k.clearRect(0,0,128,128);k.drawImage(c,a,b,W,H,64-W*z/2,64-H*z/2,W*z,H*z);out[id]={mode:'solo',size:90,src:o.toDataURL('image/png')}}
  if(!clear)return toast('Questo foglio non ha lo sfondo trasparente: usa il file originale PNG o WebP, scelto da File',7000);
  Object.assign(custom,out);await loadCustom();keep();CATS.forEach(c=>refreshIcon(c.id));restyle();grid();toast(`Icone cambiate: ${Object.keys(out).length}`)}
 catch{toast('Non riesco a leggere questa immagine')}finally{URL.revokeObjectURL(u)}}
async function importSet(f){if(!/json/i.test(f.type+f.name))return importSheet(f);try{const j=JSON.parse(await f.text());if(!j.lido||typeof j.icons!=='object')throw 0;const out={};
  for(const[id,o]of Object.entries(j.icons))if(CAT[id]&&o){const n={};if(/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(o.src))n.src=o.src;if(/^#[0-9a-f]{6}$/i.test(o.color))n.color=o.color;if(o.size>=50&&o.size<=150)n.size=+o.size;n.mode=o.mode==='solo'?'solo':'pin';out[id]=n}
  custom=out;imgs={};await loadCustom();keep();if(j.size>=60&&j.size<=160){gsize=+j.size;store.set('size',gsize);$('gsize').value=gsize}CATS.forEach(c=>refreshIcon(c.id));restyle();grid();toast('Set importato')}catch{toast('Questo file non è un set di icone esportato da questa app')}}

/* ---------- Comandi ---------- */
function wire(){
 $('q').onfocus=()=>{$('toast').hidden=true;if(!$('q').value.trim())suggest()};
 $('q').oninput=()=>{const q=$('q').value.trim();if(/^geo:|https?:\/\/\S{6}/i.test(q)||/^-?\d+\.\d{3,}\s*,\s*-?\d+\.\d{3,}$/.test(q)){clearTimeout(qT);qN++;$('q').value='';$('clear').hidden=true;return openLink(q)}$('clear').hidden=!q;clearTimeout(qT);if(q.length<2){qN++;$('hits').hidden=true;if(!q&&document.activeElement===$('q'))suggest();return}qT=setTimeout(()=>search(q),DEMO?120:420)};
 $('q').onkeydown=e=>{if(e.key==='Enter'){clearTimeout(qT);if($('q').value.trim())search($('q').value.trim(),true)}if(e.key==='Escape')$('clear').click()};
 $('clear').onclick=()=>{$('q').value='';$('q').oninput()};
 $('done').onclick=()=>openStudio(false);$('back').onclick=home;
 $('theme').onclick=()=>{if(!$('studio').hidden)openStudio(false);if(!adding&&!assign)settings()};
 $('tilt').onclick=()=>map.easeTo({pitch:map.getPitch()>20?0:cam.map.p>20?cam.map.p:62,bearing:map.getPitch()>20?0:map.getBearing(),duration:700});
 $('locate').onclick=()=>locate();$('traffic').onclick=()=>{nav.flow=!nav.flow;store.set('nav',nav);restyle();traffI();toast(nav.flow?'Sulla mappa vedi solo code e rallentamenti':'Traffico nascosto')};traffI();
 document.querySelectorAll('#what button').forEach(b=>b.onclick=()=>pickMode(b.dataset.p==='1'));document.querySelectorAll('#quick button').forEach(b=>b.onclick=()=>setHide(b.dataset.q==='all'?[]:shown().map(c=>c.id).filter(id=>b.dataset.q==='none'||!BASIC.includes(id))));
 $('file').onclick=()=>$('f1').click();$('f1').onchange=async()=>{const f=$('f1').files[0];$('f1').value='';if(f)done(await setFile(cur,f),cur)};
 $('many').onclick=()=>$('f2').click();$('f2').onchange=()=>{const f=[...$('f2').files];$('f2').value='';if(f.length)many(f)};
 $('load').onclick=()=>$('f3').click();$('f3').onchange=()=>{const f=$('f3').files[0];$('f3').value='';if(f)importSet(f)};
 $('save').onclick=exportSet;$('reset').onclick=()=>{resetIcon(cur);edit(cur)};
 let sure;$('wipe').onclick=()=>{const b=$('wipe');if(!sure){b.textContent='Tocca ancora per confermare';sure=setTimeout(()=>{sure=0;b.textContent='Ripristina tutte'},3000);return}clearTimeout(sure);sure=0;b.textContent='Ripristina tutte';custom={};imgs={};keep();CATS.forEach(c=>refreshIcon(c.id));grid();toast('Icone originali ripristinate')};
 document.querySelectorAll('#mode button').forEach(b=>b.onclick=()=>tweak({mode:b.dataset.m}));
 $('isize').oninput=()=>tweak({size:+$('isize').value},false);
 $('gsize').value=gsize;$('gsize').oninput=()=>{gsize=+$('gsize').value;store.set('size',gsize);clearTimeout(qT);qT=setTimeout(restyle,80)};
 let held=0;const pt=(x,y)=>{const f=map.queryRenderedFeatures([[x-12,y-12],[x+12,y+12]],{layers:['poi','saved','air'].filter(l=>map.getLayer(l))})[0];if(!f){const s=map.queryRenderedFeatures([[x-10,y-10],[x+10,y+10]],{layers:['road-n']})[0],l=map.unproject([x,y]);return s?{name:s.properties['name:it']||s.properties.name,cat:'',sub:'Strada',at:[l.lng,l.lat]}:null}const p=f.properties,o='-NWR'[+f.id%10];return{osm:p.osm||(f.layer.id==='poi'&&f.id>10&&/[NWR]/.test(o)?o+Math.floor(f.id/10):''),name:p['name:it']||p.name||CAT[catOf(p.class,p.subclass)]?.name||'Posto',cat:f.layer.id==='air'?'aeroporto':p.cat||catOf(p.class,p.subclass),at:f.geometry.coordinates.slice()}};
 map.on('click',e=>{$('hits').hidden=true;$('q').blur();if(drive){const a=drive.alts.length&&map.queryRenderedFeatures([[e.point.x-12,e.point.y-12],[e.point.x+12,e.point.y+12]],{layers:['alt']})[0];if(a)drive.swap(a.properties.i);return}if(Date.now()-held<900)return;const al=routes.length>1&&map.queryRenderedFeatures([[e.point.x-9,e.point.y-9],[e.point.x+9,e.point.y+9]],{layers:['alt']})[0];if(al)return choose(al.properties.i);const p=pt(e.point.x,e.point.y);if(p)pick(p);else if(sel&&!route&&!adding){sel=null;stops=[];tripTo=null;push();sheet()}});
 const drop=l=>{held=Date.now();if(!drive)pick({name:'Punto sulla mappa',cat:'',at:[l.lng,l.lat],pin:true})};
 map.on('contextmenu',e=>drop(e.lngLat));
 let hold;map.on('touchstart',e=>{clearTimeout(hold);if(e.originalEvent.touches.length===1)hold=setTimeout(()=>{drop(e.lngLat);addEventListener('touchend',()=>held=Date.now(),{once:true,capture:true})},600)});for(const n of['touchend','touchmove','touchcancel','movestart'])map.on(n,()=>clearTimeout(hold));
 map.on('zoomend',()=>tagM.length&&tidy());map.on('moveend',()=>tagM.length&&tidy());map.on('dragstart',unfollow);map.on('rotatestart',e=>{if(e.originalEvent)unfollow()});for(const n of['touchstart','touchend','touchcancel'])$('map').addEventListener(n,e=>{touching=e.touches.length},{passive:true,capture:true});$('map').addEventListener('mousedown',()=>touching=1,true);addEventListener('mouseup',()=>touching=0,true);
 {let y0=null;const s=$('sheet');s.addEventListener('touchstart',e=>{y0=s.querySelector('.grip')&&e.target.closest('.grip,.pick')&&s.scrollTop<2?e.touches[0].clientY:null},{passive:true});s.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;if(Math.abs(dy)>28)s.querySelector('.grip')?.put(dy>0)},{passive:true})}
 $('tutto').onclick=()=>drive?.all();$('centra').onclick=()=>drive?.center();askCompass();addEventListener('click',askCompass,{once:true});followLoop();
 map.on('pitch',haze);map.on('moveend',()=>{if(spin&&Date.now()-viewT<2000)return;viewT=Date.now();showZone();if(!drive&&!DEMO)store.set('view',{center:map.getCenter().toArray(),zoom:map.getZoom(),pitch:map.getPitch(),bearing:map.getBearing()})});
 addEventListener('resize',lift);carQ.addEventListener('change',()=>{lift();if(!drive)map.setPadding({top:0,bottom:0,left:0,right:0})});addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('studio').hidden)cur?home():openStudio(false)})}

/* Scarica in anticipo la mappa dei prossimi 30 km: la conserva sw.js, così serve anche senza segnale */
const preSeen=new Set;async function prefetch(T,d){const tpl=map.getSource('map')?.tiles?.[0];if(!tpl||!navigator.serviceWorker?.controller||navigator.onLine===false)return;const l=[],n=2**14;
 for(let x=d;x<Math.min(T.tot,d+30000);x+=600){const[lo,la]=T.pos(x),X=(lo+180)/360*n,r=la*Math.PI/180,Y=(1-Math.asinh(Math.tan(r))/Math.PI)/2*n;for(const[z,m]of[[14,.45],[13,.3],[12,0],[11,0]]){const q=2**(14-z);for(const i of m?[-m,m]:[0])for(const k of m?[-m,m]:[0]){const u=tpl.replace('{z}',z).replace('{x}',Math.floor(X/q+i)).replace('{y}',Math.floor(Y/q+k));if(!preSeen.has(u)){preSeen.add(u);l.push(u)}}}}
 const go=async()=>{while(l.length){const u=l.shift();try{const r=await fetch(u,{priority:'low'});await r.arrayBuffer()}catch{preSeen.delete(u)}}};go();go()}

async function start(back={}){
 setArrowPad(); setTiles();applyLook();skin();if(!DEMO)navigator.serviceWorker?.register('sw.js').catch(()=>{});
 if(DEMO){demo=await(await fetch('demo-data.json')).json();const raw=demo.blobs.map(b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)));
  maplibregl.addProtocol('demo',async r=>{const i=demo.tiles[r.url.slice(7)];return{data:i==null?new ArrayBuffer(0):raw[i].slice().buffer}})}
 await Promise.all([loadCustom(),Promise.race([Promise.all(['600 24px "Kumbh Sans"','700 24px "Sansita Swashed"',...(NEON?['700 24px "Barlow Condensed"']:[])].map(f=>document.fonts.load(f,'Aàè'))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{})]);
 const view=back.view||(!DEMO&&store.get('view'))||START;
 // traffico: dalle immagini di TomTom si toglie il verde, restano solo i rallentamenti
 maplibregl.addProtocol('code',async(q,ab)=>{const r=await fetch(q.url.replace('code:','https:'),{signal:ab.signal});if(!r.ok)throw Error('traffico '+r.status);const im=await createImageBitmap(await r.blob()),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);im.close();
  const d=g.getImageData(0,0,c.width,c.height),x=d.data;for(let i=0;i<x.length;i+=4)if(x[i+3]&&x[i+1]>=x[i])x[i+3]=0;g.putImageData(d,0,0);return{data:await createImageBitmap(c),cacheControl:r.headers.get('cache-control'),expires:r.headers.get('expires')}});
 map=new maplibregl.Map({container:'map',style:mapStyle(mapT(),src(),state()),...view,pixelRatio:density(),maxPitch:80,minZoom:DEMO?12:2,maxZoom:20,attributionControl:false,fadeDuration:200,canvasContextAttributes:{antialias:true},...(DEMO?{maxBounds:[[7.33,43.68],[7.53,43.79]]}:{}),
  locale:{'AttributionControl.ToggleAttribution':'Mostra i crediti'}});
 window.lido=map;
 map.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-left'); // le licenze vogliono i crediti in un angolo: una "i", aperta all'avvio e chiusa al primo tocco
 addEventListener('pointerdown',e=>{if(!e.target.closest?.('.maplibregl-ctrl-attrib'))document.querySelectorAll('.maplibregl-ctrl-attrib').forEach(a=>{a.classList.remove('maplibregl-compact-show');a.removeAttribute('open')})});
 map.on('styleimagemissing',({id})=>{if(map.hasImage(id))return;if(id.startsWith('ow-')){const c=document.createElement('canvas');c.width=66;c.height=36;const g=c.getContext('2d');g.lineCap=g.lineJoin='round';const p=new Path2D('M8 18h46M42 7l13 11-13 11');g.strokeStyle=/night|notte/.test(mapT().name)?'#0c0e1e':'#ffffff';g.lineWidth=13;g.stroke(p);g.strokeStyle=id.slice(3);g.lineWidth=7;g.stroke(p);map.addImage(id,g.getImageData(0,0,66,36),{pixelRatio:3})}else if(id.startsWith('i-')&&CAT[id.slice(2)])map.addImage(id,mapImage(id.slice(2)),{pixelRatio:3});else if(id.startsWith('p-')){const[,k,t]=id.split('-');map.addImage(id,drawPattern(k,THEMES[t]),{pixelRatio:2})}else map.addImage(id,{width:1,height:1,data:new Uint8Array(4)})});
 let warned;map.on('error',e=>{console.warn(e.error?.message||e);if(!DEMO&&!warned&&/fetch|load|network/i.test(e.error?.message||'')){warned=1;toast('Mappa non raggiungibile: controlla la connessione',5000)}});
 for(const n of['style.load','load'])map.on(n,push); // ciò che è arrivato mentre la mappa si caricava
 wire();chips();haze();setInterval(applyLook,60000);document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&applyLook());
 // limite di 30 ridisegni al secondo anche per quelli chiesti da MapLibre (scritte che sfumano); mai mentre si tocca la mappa o in un'animazione
 {const ask=map.triggerRepaint.bind(map);let lastR=0,wait=0;map.on('render',()=>lastR=performance.now());map.triggerRepaint=()=>{if(drive&&!nav.eco||touching||map.isMoving())return ask();const w=32-(performance.now()-lastR);if(w<9)return ask();wait||=setTimeout(()=>{wait=0;ask()},w-9)}}
 map.once('load',()=>{spReturn();setInterval(owTick,900);setTimeout(startVoice,1500);if(!DEMO)loadZtl();showZone();if(DEMO){setMe([7.42085,43.73475],-38);if(!back.view)toast('Prova su Monaco: tocca un’icona, poi “Portami qui”',5000)}else{const k=location.href.search(/[?#&]link=/);if(k>0){let t=location.href.slice(k+6);try{t=decodeURIComponent(t)}catch{}history.replaceState(null,'',location.pathname);locate(false);openLink(t)}else locate(!back.view)}});
 if(back.q){$('q').value=back.q;$('q').oninput()}
 window.claude?.hot?.snapshot?.(()=>({q:$('q').value,view:{center:map.getCenter().toArray(),zoom:map.getZoom(),pitch:map.getPitch(),bearing:map.getBearing()}}));
}
{const go=d=>start(d||{}).catch(e=>{console.error(e);toast('La mappa non si è avviata. Ricarica la pagina.',9000)}),h=window.claude?.hot;h?.ready?h.ready(go):go(h?.data)}
