/* ---------- Colori della mappa: cambia qui per creare il tuo look ---------- */
const THEMES={
 tramonto:{name:'tramonto',ground:'#f8d6bd',block:'#f4cbb8',school:'#f6d2a6',park:'#8dbb93',parkInk:'#74a783',wood:'#62a189',sand:'#ffe0a3',sandInk:'#f0c481',water:'#2a9db0',waterInk:'#6fcdca',shore:'#b9ece0',
  road:'#6a4a80',main:'#583a70',edge:'#ffe9d4',dash:'#ffd27a',path:'#fff0dd',rail:'#a5788f',b:['#fdb9b4','#f294b4','#bf86d3','#8566cb'],light:'#ffeee6',label:'#3a1f4d',halo:'#ffe6d3',roadText:'#fff1e2',
  sky:'#6a4fb0',horizon:'#ff9f86',haze:'#ffa48c',glow:0},
 giorno:{name:'giorno',ground:'#f8e8d3',block:'#f3dccb',school:'#fae6b4',park:'#a2d6a0',parkInk:'#83c18b',wood:'#74bd92',sand:'#fff0be',sandInk:'#f2d791',water:'#3dbfce',waterInk:'#92e6e2',shore:'#dbf8ee',
  road:'#8f80b3',main:'#77669f',edge:'#ffffff',dash:'#ffe08a',path:'#ffffff',rail:'#b9a3b8',b:['#fff1e2','#fbc9c0','#d5b0dd','#9d9ae0'],light:'#ffffff',label:'#3b2a5c',halo:'#fff6ea',roadText:'#ffffff',
  sky:'#48a9e6',horizon:'#ffe7d2',haze:'#ffe7d2',glow:0},
 notte:{name:'notte',ground:'#2f1d50',block:'#36225b',school:'#44285f',park:'#22505a',parkInk:'#2f6a6c',wood:'#1c424f',sand:'#775180',sandInk:'#8f6694',water:'#133c70',waterInk:'#2d6fae',shore:'#3b7fae',
  road:'#c9607f',main:'#f08a6c',edge:'#4b2468',dash:'#ffe6a8',path:'#7a58a0',rail:'#6b4c86',b:['#4d3484','#6b3f9e','#9a4aa8','#d8569c'],light:'#c9a6ff',label:'#ffe9d8',halo:'#231140',roadText:'#2b1230',
  sky:'#150b36',horizon:'#93407f',haze:'#5b2a73',glow:1},
 // pack Leonida: una versione per scorrere la mappa e una, più spenta, per la guida
 neonday:{name:'neonday',ground:'#cbc6d4',block:'#d1cbd8',school:'#d6cfd8',park:'#92c49d',parkInk:'#92c49d',wood:'#7fb58e',sand:'#f0cf94',sandInk:'#f0cf94',water:'#6fb4cd',waterInk:'#81bccf',shore:'#a9d6e6',road:'#e6dde2',main:'#eee4e2',edge:'#b9b2c6',dash:'#e3c987',path:'#ddd5dc',rail:'#a59fb6',b:['#aab6da', '#9ba9d2', '#8b9ac9', '#7989bc'],light:'#ffffff',label:'#23264a',halo:'#f5f1f6',roadText:'#33365a',roadHalo:'#f5eeee',sky:'#6fb4cd',horizon:'#dfe6ee',haze:'#d5d9e6',flat:1,glow:0,route:'#fe6abb',routeEdge:'#fbc4f2',alt:'#3fd0c4',altEdge:'#0f1730'},
 neonnight:{name:'neonnight',ground:'#111631',block:'#141a38',school:'#1a2042',park:'#0c4d46',parkInk:'#0c4d46',wood:'#0a423f',sand:'#403a31',sandInk:'#403a31',water:'#3a3c78',waterInk:'#4b4e81',shore:'#5a5ea0',road:'#6d7390',main:'#8a8fa4',edge:'#0a0e22',dash:'#c2bb98',path:'#3e4566',rail:'#3a4166',b:['#3f5184', '#4b5e94', '#586ca0', '#667aae'],light:'#c9d2ff',label:'#eef0ff',halo:'#0b0f24',roadText:'#ffffff',roadHalo:'#2a2f4c',sky:'#0b0d1c',horizon:'#3a2f66',haze:'#2a2550',flat:1,glow:0,route:'#fe6abb',routeEdge:'#fbc4f2',alt:'#3fd0c4',altEdge:'#0f1730'},
 neondayguida:{name:'neondayguida',ground:'#a5a8a7',block:'#a9abab',school:'#adaeae',park:'#9aa99d',parkInk:'#9aa99d',wood:'#8fa194',sand:'#c3b89f',sandInk:'#c3b89f',water:'#86aec4',waterInk:'#86aec4',shore:'#a5c4d3',road:'#c2bdc0',main:'#c9c4c7',edge:'#8d9294',dash:'#e8e3e4',path:'#b5b2b4',rail:'#8a8c92',b:['#93acd0', '#85a0c8', '#7792bd', '#6a84b0'],light:'#ffffff',label:'#20233d',halo:'#e9e7ea',roadText:'#2c2f4a',roadHalo:'#dedadd',sky:'#8fb0d2',horizon:'#d6d3da',haze:'#c9c6cf',flat:1,glow:0,route:'#fe6abb',routeEdge:'#fbc4f2',alt:'#3fd0c4',altEdge:'#0f1730'},
 neonnightguida:{name:'neonnightguida',ground:'#0d0f1f',block:'#0f1224',school:'#12162b',park:'#0c1f27',parkInk:'#0c1f27',wood:'#0a1b22',sand:'#262331',sandInk:'#262331',water:'#2b2456',waterInk:'#2b2456',shore:'#3d3474',road:'#383a4d',main:'#44465b',edge:'#1a1d30',dash:'#74768a',path:'#2a2c3f',rail:'#25283d',b:['#23355e', '#2b3f6d', '#33497a', '#3c5489'],light:'#aebcff',label:'#e6e9ff',halo:'#0a0c1a',roadText:'#ffffff',roadHalo:'#1a1d30',sky:'#090b17',horizon:'#2c2050',haze:'#1d1838',flat:1,glow:0,route:'#fe6abb',routeEdge:'#fbc4f2',alt:'#3fd0c4',altEdge:'#0f1730'}
};
const NAME=['coalesce',['get','name:it'],['get','name']];
const UI_FONT=['Kumbh Sans SemiBold','Kumbh Sans'],ZONE_STD=['Sansita Swashed Bold','Sansita Swashed'],ZONE_NEON=['Barlow Condensed Bold','Barlow Condensed'];
const zoom=(...s)=>['interpolate',['exponential',1.6],['zoom'],...s];

function mapStyle(T,src,st){
 const ZONE_FONT=T.flat?ZONE_NEON:ZONE_STD,RC=T.route||(T.glow?'#ff5c9c':'#e5287b'),RE=T.routeEdge||'#fff3e6';
 const L=[],cls=(...c)=>['match',['get','class'],c,true,false];
 const add=(id,type,layer,paint,o={})=>L.push({id,type,...(layer?{source:'map','source-layer':layer}:{}),paint,...o});
 const pat=n=>`p-${n}-${T.name}`;
 L.push({id:'bg',type:'background',paint:{'background-color':T.ground}});
 add('block','fill','landuse',{'fill-color':T.block},{filter:cls('residential','commercial','retail','industrial','suburb','neighbourhood')});
 add('yard','fill','landuse',{'fill-color':T.school},{filter:cls('school','university','kindergarten','college','library')});
 const green=['match',['get','class'],['grass','farmland','wetland'],true,false];
 add('green','fill','landcover',{'fill-color':T.park},{filter:green});
 add('parkfill','fill','park',{'fill-color':T.park,'fill-opacity':zoom(8,.25,13,.5)},{filter:['!=',['get','class'],'protected_area']});
 add('field','fill','landuse',{'fill-color':T.park},{filter:cls('pitch','playground','cemetery','stadium','track','zoo','theme_park')});
 if(!T.flat)add('green-t','fill','landcover',{'fill-pattern':pat('erba'),'fill-opacity':.8},{filter:green,minzoom:13});
 add('wood','fill','landcover',{'fill-color':T.wood},{filter:cls('wood')});
 if(!T.flat)add('wood-t','fill','landcover',{'fill-pattern':pat('bosco'),'fill-opacity':.85},{filter:cls('wood'),minzoom:12});
 add('sand','fill','landcover',{'fill-color':T.sand},{filter:cls('sand','rock')});
 if(!T.flat)add('sand-t','fill','landcover',{'fill-pattern':pat('sabbia')},{filter:cls('sand'),minzoom:13});
 add('shore','line','water',{'line-color':T.shore,'line-width':zoom(11,1,15,7,18,26),'line-opacity':.85},{filter:['!=',['get','brunnel'],'tunnel'],layout:{'line-join':'round'}});
 add('water','fill','water',{'fill-color':T.water},{filter:['!=',['get','brunnel'],'tunnel']});
 if(!T.flat)add('water-t','fill','water',{'fill-pattern':pat('acqua'),'fill-opacity':zoom(11,0,13,.75)},{filter:['!=',['get','brunnel'],'tunnel'],minzoom:11});
 add('river','line','waterway',{'line-color':T.water,'line-width':zoom(9,.6,14,3,18,16)},{filter:['!=',['get','brunnel'],'tunnel'],layout:{'line-cap':'round','line-join':'round'}});
 add('pier','fill','transportation',{'fill-color':T.path},{filter:['all',['==',['geometry-type'],'Polygon'],cls('pier','path','bridge')]});
 add('runway','line','aeroway',{'line-color':T.main,'line-width':zoom(10,1,14,12,18,130)},{filter:['==',['geometry-type'],'LineString']});
 // strade: bordo chiaro, asfalto viola, angoli tondi
 const line=['==',['geometry-type'],'LineString'],tun=['==',['get','brunnel'],'tunnel'],rc={layout:{'line-cap':'round','line-join':'round'}};
 const main=['motorway','trunk','primary'],mid=['secondary','tertiary'],low=['minor','service','track','busway'];
 const w={low:zoom(12,.4,14,2.4,16,9,18,30,20,90),mid:zoom(9,.5,13,3,15,9,16,15,18,46,20,130),main:zoom(6,.6,11,2.4,13,4.4,15,11,16,17.5,18,54,20,150)};
 const edge={low:zoom(12,.8,14,4,16,12.5,18,37,20,104),mid:zoom(9,1,13,5,15,12.5,16,19.5,18,55,20,146),main:zoom(6,1.2,11,4,13,6.8,15,15,16,22.5,18,65,20,170)};
 const svc=['match',['get','class'],['service','track'],.55,1];
 const k=e=>e.map((v,i)=>i>=4&&i%2===0?['*',v,svc]:v);
 add('path','line','transportation',{'line-color':T.path,'line-width':zoom(14,1,16,3,18,9),'line-opacity':.9},{filter:['all',line,cls('path','pier'),['!',tun]],minzoom:14,...rc});
 add('tunnel','line','transportation',{'line-color':T.main,'line-width':w.mid,'line-opacity':.22},{filter:['all',line,tun,cls(...main,...mid,'minor')],minzoom:12,...rc});
 add('ferry','line','transportation',{'line-color':T.shore,'line-width':1.6,'line-dasharray':[3,3]},{filter:cls('ferry')});
 if(T.glow)add('glow','line','transportation',{'line-color':T.main,'line-width':zoom(9,3,14,18,18,90),'line-blur':zoom(9,3,14,16,18,70),'line-opacity':.45},{filter:['all',line,cls(...main,...mid),['!',tun]],...rc});
 add('low-e','line','transportation',{'line-color':T.edge,'line-width':k(edge.low)},{filter:['all',line,cls(...low),['!',tun]],minzoom:12,...rc});
 add('mid-e','line','transportation',{'line-color':T.edge,'line-width':edge.mid},{filter:['all',line,cls(...mid),['!',tun]],minzoom:9,...rc});
 add('main-e','line','transportation',{'line-color':T.edge,'line-width':edge.main},{filter:['all',line,cls(...main),['!',tun]],...rc});
 add('low','line','transportation',{'line-color':T.road,'line-width':k(w.low)},{filter:['all',line,cls(...low),['!',tun]],minzoom:12,...rc});
 add('mid','line','transportation',{'line-color':T.road,'line-width':w.mid},{filter:['all',line,cls(...mid),['!',tun]],minzoom:9,...rc});
 add('main','line','transportation',{'line-color':T.main,'line-width':w.main},{filter:['all',line,cls(...main),['!',tun]],...rc});
 add('dash','line','transportation',{'line-color':T.dash,'line-width':zoom(15,.8,18,3.4,20,8),'line-dasharray':[5,5]},{filter:['all',line,cls(...main,...mid),['!',tun],['!=',['get','oneway'],1],['!=',['get','ramp'],1]],minzoom:15.3});
 add('rail','line','transportation',{'line-color':T.rail,'line-width':zoom(10,.8,15,3,18,9),'line-dasharray':[1.4,.7]},{filter:['all',cls('rail','transit'),['!',tun]],minzoom:10});
 add('border','line','boundary',{'line-color':T.label,'line-width':1.4,'line-opacity':.45,'line-dasharray':[4,3]},{filter:['all',['<=',['get','admin_level'],4],['!=',['get','maritime'],1]]});
 // sensi unici: freccette lungo la strada, solo da vicino
 add('ow','symbol','transportation',{'icon-opacity':['interpolate',['linear'],['zoom'],15.8,0,16.3,.92]},{filter:['all',line,cls('minor','service','tertiary','secondary','primary','trunk'),['in',['get','oneway'],['literal',[1,-1]]],['!',tun]],minzoom:15.8,layout:{'symbol-placement':'line','symbol-spacing':110,'icon-image':'ow-'+T.label,'icon-size':['interpolate',['linear'],['zoom'],16,1,18,1.500,20,2.400],'icon-rotate':['match',['get','oneway'],-1,180,0],'icon-rotation-alignment':'map','icon-pitch-alignment':'map','icon-keep-upright':false,'icon-allow-overlap':true,'icon-ignore-placement':true,'icon-padding':0}});
 if(st.flow)L.push({id:'flow',type:'raster',source:'flow',minzoom:6,paint:{'raster-opacity':.75}});
 // percorso
 const rl={layout:{'line-cap':'round','line-join':'round'},source:'route'},al={...rl,source:'alt'};
 L.push({id:'acc',type:'fill',source:'acc',paint:{'fill-color':'#d92672','fill-opacity':.16,'fill-outline-color':'#d92672'}});
 add('alt-e','line',null,{'line-color':T.altEdge||'#2f1840','line-width':zoom(10,6.5,16,14,19,44)},al);
 add('alt','line',null,{'line-color':T.alt||'#d9b8d6','line-width':zoom(10,3.5,16,9,19,30)},al);
 add('route-e','line',null,{'line-color':RE,'line-width':zoom(10,8,16,17,19,52)},rl);
 add('route','line',null,{'line-color':RC,'line-width':zoom(10,4.5,16,10.5,19,34)},rl);
 // in guida: il tratto vicino alla freccia sfuma e quello già percorso sparisce
 const fade=c=>['interpolate',['linear'],['line-progress'],0,c+'00',.25,c+'22',1,c],near=k=>({source:'near',filter:['==',['get','k'],k]});
 add('near-e','line',null,{'line-color':RE,'line-width':zoom(10,8,16,17,19,52)},{...near('mid'),layout:rl.layout});
 add('near-fe','line',null,{'line-gradient':fade(RE),'line-width':zoom(10,8,16,17,19,52)},near('fade'));
 add('near','line',null,{'line-color':RC,'line-width':zoom(10,4.5,16,10.5,19,34)},{...near('mid'),layout:rl.layout});
 add('near-f','line',null,{'line-gradient':fade(RC),'line-width':zoom(10,4.5,16,10.5,19,34)},near('fade'));
 add('jam','line',null,{'line-color':['match',['get','mag'],1,'#ffb02e',4,'#1c0d36','#9c1022'],'line-width':zoom(10,3,16,7,19,24)},{layout:{'line-cap':'butt','line-join':'round'},source:'jam'});
 // edifici 3D
 const h=['coalesce',['get','render_height'],6];
 add('b3','fill-extrusion','building',{
  'fill-extrusion-color':['interpolate',['linear'],['+',h,['*',2.2,['%',['round',h],4]]],4,T.b[0],16,T.b[1],45,T.b[2],110,T.b[3]],
  'fill-extrusion-height':['interpolate',['linear'],['zoom'],14,0,15.2,h],
  'fill-extrusion-base':['interpolate',['linear'],['zoom'],14,0,15.2,['coalesce',['get','render_min_height'],0]],
  'fill-extrusion-opacity':1,'fill-extrusion-vertical-gradient':true},{minzoom:14,filter:['!=',['get','hide_3d'],true]});
 // scritte
 const txt=(id,layer,filter,layout,paint,o={})=>add(id,'symbol',layer,{'text-color':T.label,'text-halo-color':T.halo,'text-halo-width':1.8,...paint},{filter,layout:{'text-font':UI_FONT,'text-field':NAME,...layout},...o});
 // ZTL: velo scuro trasparente e contorno rosso, sopra gli edifici così si vede anche in 3D
 const dark=/night|notte/.test(T.name);
 L.push({id:'ztl',type:'fill',source:'ztl',minzoom:10,paint:{'fill-color':dark?'#b01226':'#5e1420','fill-opacity':dark?.24:.36,'fill-antialias':false}},
  {id:'ztl-e',type:'line',source:'ztl',minzoom:10,layout:{'line-join':'miter'},paint:{'line-color':dark?'#e0253a':'#7d0b17','line-width':zoom(10,1.2,14,3,16,5.5,18,8)}});
 txt('road-n','transportation_name',cls(...main,...mid,'minor','service'),{'symbol-placement':'line','text-size':zoom(13,11,16,13,19,22),'text-rotation-alignment':'map','text-pitch-alignment':'viewport','symbol-spacing':320},{'text-color':T.roadText,'text-halo-color':T.roadHalo||T.main,'text-halo-width':1.6},{minzoom:14});
 txt('sea-n','water_name',['!=',['get','class'],'swimming_pool'],{'text-size':14,'text-max-width':7,'symbol-placement':'point'},{'text-color':T.shore,'text-halo-color':T.water,'text-halo-width':1.5},{minzoom:9});
 const icon=['concat','i-',CAT_EXPR];
 const iconSize=['interpolate',['linear'],['zoom'],13.5,.62*st.size/100,16,.86*st.size/100,18,1.12*st.size/100];
 const poi=['all',['!=',CAT_EXPR,''],...(st.filter?[['in',CAT_EXPR,['literal',st.filter]]]:st.hide.length?[['!',['in',CAT_EXPR,['literal',st.hide]]]]:[])];
 L.push({id:'poi',type:'symbol',source:'map','source-layer':'poi',minzoom:st.filter?12.5:13.6,filter:poi,layout:{
  'icon-image':icon,'icon-size':iconSize,'icon-anchor':'bottom','icon-padding':st.filter?0:3,'symbol-sort-key':['+',['*',CAT_RANK,20],['coalesce',['get','rank'],30]],
  'text-field':['step',['zoom'],'',st.filter?15.4:16.6,NAME],'text-font':UI_FONT,'text-size':13,'text-anchor':'top','text-offset':[0,.15],'text-max-width':8,'text-optional':true},
  paint:{'text-color':T.label,'text-halo-color':T.halo,'text-halo-width':1.8}});
 if(st.filter||!st.hide.includes('aeroporto'))L.push({id:'air',type:'symbol',source:'map','source-layer':'aerodrome_label',minzoom:9,layout:{'icon-image':'i-aeroporto','icon-size':iconSize,'icon-anchor':'bottom','text-field':['step',['zoom'],'',12,NAME],'text-font':UI_FONT,'text-size':13,'text-anchor':'top','text-optional':true},paint:{'text-color':T.label,'text-halo-color':T.halo,'text-halo-width':1.8}});
 txt('zone-n','place',cls('suburb','neighbourhood','quarter','village','hamlet'),{'text-font':ZONE_FONT,'text-size':zoom(11,13,15,21,17,28),'text-max-width':7,'text-padding':14},{'text-halo-width':2.4},{minzoom:11,maxzoom:17});
 txt('city-n','place',cls('city','town'),{'text-font':ZONE_FONT,'text-size':['interpolate',['linear'],['zoom'],4,13,8,['match',['get','class'],'city',22,15],12,['match',['get','class'],'city',36,24]],'text-max-width':8,'symbol-sort-key':['coalesce',['get','rank'],20]},{'text-halo-width':2.6},{minzoom:4,maxzoom:13.5});
 txt('land-n','place',cls('country'),{'text-font':ZONE_FONT,'text-size':20,'text-max-width':7},{'text-halo-width':2.4},{maxzoom:6});
 const pin=(id,source)=>L.push({id,type:'symbol',source,...(source==='cams'?{minzoom:9.5}:{}),layout:{'icon-image':['get','icon'],'icon-size':['*',st.size/100,['get','k']],'icon-anchor':'bottom','icon-allow-overlap':true,'icon-ignore-placement':source!=='saved'}});
 L.push({id:'sig',type:'symbol',source:'sig',minzoom:13.5,layout:{'icon-image':['get','icon'],'icon-size':['interpolate',['linear'],['zoom'],13.5,.42*st.size/100,16,.8*st.size/100,18,1.150*st.size/100],'icon-anchor':'bottom','icon-allow-overlap':true,'icon-ignore-placement':true}});
 pin('saved','saved');pin('cams','cams');pin('sel','sel');
 return{version:8,name:'Leonida Drive '+T.name,sources:{map:src,route:{type:'geojson',data:st.route},alt:{type:'geojson',data:st.alt},near:{type:'geojson',lineMetrics:true,data:st.near},jam:{type:'geojson',data:st.jam},ztl:{type:'geojson',data:st.ztl},...(st.flow?{flow:{type:'raster',tiles:[st.flow],tileSize:512,maxzoom:20,attribution:'© TomTom'}}:{}),cams:{type:'geojson',data:st.cams},sig:{type:'geojson',data:st.sig},acc:{type:'geojson',data:st.acc},saved:{type:'geojson',data:st.saved},sel:{type:'geojson',data:st.sel}},layers:L,
  light:{anchor:'map',position:[1.4,235,48],color:T.light,intensity:T.glow?.3:.3},
  sky:{'sky-color':T.sky,'horizon-color':T.horizon,'fog-color':T.haze,'sky-horizon-blend':.85,'horizon-fog-blend':.6,'fog-ground-blend':.6,'atmosphere-blend':0}};
}

/* ---------- Texture disegnate a mano (ripetibili, 128 px) ---------- */
function drawPattern(kind,T){
 const s=128,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d',{willReadFrequently:true});g.lineCap='round';
 const wrap=(x,y,f)=>{for(const dx of[-s,0,s])for(const dy of[-s,0,s]){g.save();g.translate(x+dx,y+dy);f();g.restore()}};
 if(kind==='acqua'){g.strokeStyle=T.waterInk;g.lineWidth=3.2;for(const[x,y,w]of[[10,22,30],[74,40,38],[26,78,40],[92,96,26],[50,116,20]])wrap(x,y,()=>{g.globalAlpha=.75;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w/4,-7,w/2,0);g.quadraticCurveTo(w*.75,7,w,0);g.stroke()})}
 if(kind==='erba'){g.strokeStyle=T.parkInk;g.lineWidth=3;for(const[x,y]of[[16,24],[60,12],[104,38],[36,66],[84,80],[14,106],[62,112],[112,116]])wrap(x,y,()=>{g.beginPath();g.moveTo(-5,-6);g.lineTo(-1,2);g.moveTo(5,-7);g.lineTo(1,2);g.stroke()})}
 if(kind==='bosco'){for(const[x,y,r]of[[22,26,15],[74,18,12],[108,56,16],[52,66,14],[16,92,12],[84,104,15],[48,118,10]])wrap(x,y,()=>{g.fillStyle='rgba(47,24,64,.22)';g.beginPath();g.arc(4,5,r,0,7);g.fill();g.fillStyle=T.park;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle=T.wood;g.beginPath();g.arc(3,3,r*.62,0,7);g.fill()})}
 if(kind==='sabbia'){g.fillStyle=T.sandInk;for(let i=0;i<46;i++){const x=(i*47.3)%s,y=(i*81.7)%s;wrap(x,y,()=>{g.beginPath();g.arc(0,0,1.3+(i%3)*.6,0,7);g.fill()})}}
 return g.getImageData(0,0,s,s);
}
