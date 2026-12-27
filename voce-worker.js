/* Voce neurale Piper: gira tutta sul telefono, in un processo separato per non rallentare la mappa */
const ORT='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/',FON='https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize',HF='https://huggingface.co/rhasspy/piper-voices/resolve/main/it/it_IT/';
const VOCI={paola:'paola/medium/it_IT-paola-medium.onnx',serena:'serena/medium/it_IT-serena-medium.onnx',riccardo:'riccardo/x_low/it_IT-riccardo-x_low.onnx'};
let conf,sess,fonW,fonD,coda=Promise.resolve();
let solo=false;
async function prendi(url,quota){ // scarica una volta sola, poi resta in memoria sul dispositivo
 const c=await caches.open('leonida-voce').catch(()=>null),old=await c?.match(url);if(old)return old.arrayBuffer();if(solo)throw Error('assente');
 const r=await fetch(url);if(!r.ok)throw Error('Download non riuscito: '+r.status);
 const tot=+r.headers.get('content-length')||0,rd=r.body.getReader(),parti=[];let n=0;
 for(;;){const{done,value}=await rd.read();if(done)break;parti.push(value);n+=value.length;if(quota)postMessage({tipo:'scarico',n,tot})}
 const b=new Blob(parti);await c?.put(url,new Response(b)).catch(()=>{});return b.arrayBuffer()}
async function avvia(v){
 if(!self.ort){importScripts(ORT+'ort.wasm.min.js',FON+'.js');ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=ORT}
 fonW??=await prendi(FON+'.wasm');fonD??=await prendi(FON+'.data');
 const u=HF+VOCI[v];conf=JSON.parse(new TextDecoder().decode(await prendi(u+'.json')));const m=await prendi(u,true);
 await sess?.release();sess=await ort.InferenceSession.create(m,{executionProviders:['wasm']});await leggi('Pronta.')}
async function fonemi(testo){let out;
 const m=await createPiperPhonemize({wasmBinary:fonW,getPreloadedPackage:()=>fonD,locateFile:x=>x,print:s=>{out??=JSON.parse(s).phoneme_ids},printErr:()=>{}});
 try{m.callMain(['-l',conf.espeak.voice,'--input',JSON.stringify([{text:testo}]),'--espeak_data','/espeak-ng-data'])}catch(e){if(!out)throw e}
 if(!out)throw Error('Frase non leggibile');return out}
async function leggi(testo){const t0=performance.now(),id=await fonemi(testo),t1=performance.now();
 const r=await sess.run({input:new ort.Tensor('int64',BigInt64Array.from(id,BigInt),[1,id.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(id.length)),[1]),scales:new ort.Tensor('float32',Float32Array.of(.6,1,.7),[3])});
 return{pcm:r.output.data.slice(),hz:conf.audio.sample_rate,ms:performance.now()-t0,fon:t1-t0}}
onmessage=({data:d})=>{coda=coda.then(async()=>{try{if(d.voce){solo=!!d.solo;await avvia(d.voce);postMessage({tipo:'pronta',voce:d.voce})}else{const r=await leggi(d.testo);postMessage({tipo:'audio',id:d.id,...r},[r.pcm.buffer])}}catch(e){postMessage({tipo:'errore',id:d.id,testo:String(e?.message||e)})}})};
