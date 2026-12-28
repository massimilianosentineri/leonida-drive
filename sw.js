/* App e mappa anche senza rete. Percorsi, ricerca e traffico passano sempre dalla rete */
const APP='leonida-app-3',MAPPA='leonida-mappa-1',LIB='https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl';
const BASE=['./','manifest.webmanifest','icona-180.png','icona-192.png','autovelox.json','ztl.json','voce-worker.js',LIB+'.js',LIB+'.css'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>Promise.allSettled(BASE.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(k=>Promise.all(k.filter(n=>/^leonida-(app|mappa)-/.test(n)&&n!==APP&&n!==MAPPA).map(n=>caches.delete(n))))])));
let n=0;
async function salva(nome,req,r){if(!r.ok&&r.type!=='opaque')return;const c=await caches.open(nome);await c.put(req,r);if(nome===MAPPA&&++n%150===0){const k=await c.keys();if(k.length>3000)await Promise.all(k.slice(0,600).map(x=>c.delete(x)))}} // al massimo circa 3000 riquadri
async function primaCopia(e,nome){const h=await caches.match(e.request);if(h)return h;const r=await(e.request.url.startsWith('https://cdn.jsdelivr.net/')?fetch(e.request.url,{credentials:'omit'}):fetch(e.request));e.waitUntil(salva(nome,e.request,r.clone()).catch(()=>{}));return r}
async function primaRete(e,ms,chiave=e.request){const rete=fetch(e.request).then(r=>{e.waitUntil(salva(APP,chiave,r.clone()).catch(()=>{}));return r});const h=await caches.match(chiave);if(!h)return rete;return Promise.race([rete.catch(()=>h),new Promise(ok=>setTimeout(()=>ok(h),ms))])}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.hostname==='tiles.openfreemap.org')return e.respondWith(/\.(pbf|png|webp)$/.test(u.pathname)?primaCopia(e,MAPPA):primaRete(e,2500));
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(primaCopia(e,APP));
 if(u.hostname==='cdn.jsdelivr.net'&&!/piper_phonemize\.(data|wasm)$/.test(u.pathname))return e.respondWith(primaCopia(e,APP)); // versioni fisse; i file della voce li conserva voce-worker.js
 if(u.pathname.endsWith('/carburanti.json'))return e.respondWith(primaRete(e,6000));
 if(u.origin===location.origin)e.respondWith(primaRete(e,3500,e.request.mode==='navigate'&&!u.pathname.endsWith('prova-voce.html')?new Request('./'):e.request))});
