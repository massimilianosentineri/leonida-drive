/* ---------- Icone originali: griglia 24x24. f=pieno, s=tratto, x=foro, z=tratto forato ---------- */
const C={cibo:'#e8505b',bere:'#c93a8e',spesa:'#e0821f',negozi:'#8450d4',auto:'#2f7fd0',salute:'#d5324a',cultura:'#c9661c',verde:'#2b9270',mare:'#138fa0',notte:'#5b4bc4',civico:'#6b5a90'};
const circ=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;
// id, nome, colore, priorità, disegno, [class], [subclass]
const CATS=[
['ristoranti','Ristoranti',C.cibo,3,[['f','M4 15.500a8 8 0 0 1 16 0z'],['f','M2.500 17h19v2.300h-19z'],['f',circ(12,6,1.7)],['z','M7.500 13.500a5 5 0 0 1 3-3.400',1.3]],['restaurant'],[]],
['fast','Fast food',C.cibo,4,[['f','M12 21.500L3.800 7.200q8.200-4.600 16.400 0z'],['x',circ(9.6,9.8,1.5)],['x',circ(14.300,10.600,1.5)],['x',circ(12,15,1.4)]],['fast_food'],['food_court']],
['caffe','Caffè',C.spesa,4,[['f','M4.500 10h12v5a4.500 4.500 0 0 1-4.500 4.500H9A4.500 4.500 0 0 1 4.500 15z'],['s','M16.500 11.800h1.200a2.300 2.300 0 0 1 0 4.600h-1.400',2],['s','M8.300 4.200q1.200 1.500 0 3.200M12.500 4.200q1.200 1.500 0 3.200',1.8]],['cafe'],[]],
['gelato','Gelaterie',C.bere,3,[['f','M7.300 13h9.400L12 22z'],['f',circ(9,9.500,3.4)],['f',circ(15,9.500,3.4)],['f',circ(12,5.600,3.400)],['z','M8 13.200h8',1.1]],['ice_cream'],[]],
['bar','Bar',C.bere,4,[['f','M7.500 3h9l-.5 5.800a4 4 0 0 1-8 0z'],['s','M12 12.500v7M8.300 20h7.400',2.2],['z','M9 7h6',1.4]],['bar','beer'],['pub','biergarten']],
['locali','Locali notturni',C.notte,2,[['f',circ(12,12,9)],['z',circ(12,12,5.900),1.2],['x',circ(12,12,2.900)],['f',circ(12,12,1.100)]],[],['nightclub']],
['spesa','Supermercati',C.spesa,3,[['s','M2.800 4.200h2.600l2.500 10.600h9.600',2.2],['f','M6.500 6.800h14.700l-2.300 6.600H8z'],['f',circ(9,18.900,1.900)],['f',circ(16.500,18.900,1.900)]],['grocery'],['supermarket','convenience','marketplace','greengrocer']],
['forno','Forni e alimentari',C.spesa,5,[['f','M4.800 11.500A3.700 3.700 0 0 1 7.500 5h9a3.700 3.700 0 0 1 2.700 6.500V19H4.800z'],['z','M8.500 9l2 3M12 9l2 3M15.500 9l1.500 2.400',1.4]],['bakery','butcher','alcohol_shop'],['confectionery','deli','pastry','chocolate','seafood','cheese','alcohol','wine']],
['moda','Abbigliamento',C.negozi,6,[['s','M12 10V8.400c1.500-.4 2.200-1.400 2-2.600a2.100 2.100 0 0 0-4.100-.1',2],['s','M12 10l-9 6.800h18z',2.300]],['clothing_store'],['clothes','shoes','bag','boutique','fashion_accessories']],
['gioielli','Gioiellerie',C.negozi,7,[['f','M7 4.500h10l4.500 5.300L12 20.500 2.500 9.800z'],['z','M3 9.800h18M8.700 9.800L12 19l3.300-9.200L12 4.800z',1.1]],[],['jewelry','watches']],
['negozi','Negozi',C.negozi,8,[['f','M5 8.500h14l1.200 12H3.800z'],['s','M8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500',2],['z','M8.700 12a3.300 3.300 0 0 0 6.600 0',1.5]],['shop','bicycle','toys','music'],[]],
['capelli','Parrucchieri',C.negozi,8,[['f','M3.500 5.500h17v5.500h-17z'],['s','M5 11v7.300M8.500 11v7.300M12 11v7.300M15.500 11v7.300M19 11v7.300',1.900]],['hairdresser'],['beauty','barber']],
['benzina','Benzina',C.auto,1,[['f','M4.500 5.500a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2V18.500h-9z'],['f','M3 19h12v2H3z'],['x','M6.700 6h4.600v4H6.700z'],['s','M14 12h1.500v4.700a1.800 1.800 0 0 0 3.600 0V9.500L16.500 7',1.8]],['fuel'],['charging_station']],
['officina','Auto e officine',C.auto,6,[['f','M20.700 7.300a5.300 5.300 0 0 1-7 5.200l-6.500 6.600a2.400 2.400 0 0 1-3.400-3.400l6.600-6.500a5.300 5.300 0 0 1 6.700-6.700L13.800 5.800l.7 3.700 3.700.7z']],['car','motorcycle'],['car_repair','car_wash','motorcycle','car_rental']],
['parcheggio','Parcheggi',C.auto,9,[['s','M9 20V4.800h4.200a4.300 4.300 0 0 1 0 8.600H9',3.300]],['parking'],[]],
['hotel','Hotel',C.notte,4,[['s','M3 5.500V19M3 16h18v3',2.200],['f','M10.800 8.500H17a4 4 0 0 1 4 4V16H10.800z'],['f',circ(7,11.500,2.100)]],['lodging','campsite'],['hotel','hostel','motel','guest_house']],
['banca','Banche e bancomat',C.civico,8,[['f',circ(12,12,9)],['z','M15.800 8a4.700 4.700 0 1 0 0 8M6.800 10.700h6.200M6.800 13.300h5.700',1.800]],['bank','atm'],['bureau_de_change']],
['ospedale','Ospedali e medici',C.salute,1,[['f','M9.300 3.500h5.400v5.800h5.800v5.400h-5.800v5.800H9.300v-5.800H3.500V9.300h5.800z']],['hospital','doctors','dentist','veterinary'],['clinic','doctors','dentist']],
['farmacia','Farmacie',C.verde,3,[['s','M8.200 15.800l7.600-7.600',8.600],['z','M9.300 9.300l5.400 5.400',1.700]],['pharmacy'],[]],
['polizia','Polizia',C.auto,2,[['f','M12 2.500l8 3v6c0 5-3.500 8.300-8 10-4.500-1.700-8-5-8-10v-6z'],['x','M12 7l1.500 3.200 3.500.4-2.600 2.400.7 3.500-3.100-1.800-3.100 1.800.7-3.500L7 10.600l3.500-.4z']],['police'],[]],
['pompieri','Vigili del fuoco',C.salute,3,[['f','M12 2c1 4.200 6.300 5.700 6.300 11.700a6.300 6.300 0 0 1-12.600 0c0-2.700 1.300-4.300 2.600-5.700.2 1.900 1 2.800 2 3C10 8 10.500 4.800 12 2z'],['x','M12 13c.6 1.800 2.500 2.300 2.500 4.300a2.500 2.500 0 0 1-5 0c0-1.900 1.800-2.400 2.500-4.300z']],['fire_station'],[]],
['posta','Poste',C.spesa,8,[['f','M3 6h18v12.500H3z'],['z','M3.800 7l8.200 6.300L20.200 7',1.700]],['post'],['post_office']],
['scuola','Scuole e biblioteche',C.cultura,7,[['f','M12 4.500l10.500 5L12 14.500l-10.500-5z'],['f','M6 13v4.300c1.700 1.400 3.700 2 6 2s4.300-.6 6-2V13l-6 2.900z'],['s','M21 10v6',1.600]],['school','college','library'],['library','kindergarten','university']],
['musei','Musei e arte',C.cultura,3,[['f','M3 4.500h18v15H3z'],['x','M5.500 7h13v10h-13z'],['f','M6 17l4.300-5.500 3 3.500 1.900-2 3 4z'],['f',circ(15.500,9.700,1.300)]],['museum','castle','monument','art_gallery'],['museum','gallery','arts_centre']],
['spettacoli','Cinema e teatri',C.notte,3,[['f','M2.500 6.500h19v3.300a2.200 2.200 0 0 0 0 4.400v3.300h-19v-3.300a2.200 2.200 0 0 0 0-4.400z'],['z','M14.800 8v1.500M14.800 11.300v1.500M14.800 14.500V16',1.600]],['cinema','theatre','music','casino'],['casino']],
['parchi','Parchi e giardini',C.verde,7,[['s','M13 21.500c.6-4.500.2-7.500-1.200-10.500',2.500],['s','M11.800 11C9.500 7.800 6 7.800 3.500 10.800M11.800 11C11 7 8 5 5 5.500M11.800 11c.7-4.200 4-6 7.200-5M11.800 11c3.200-1.800 6.600-.5 8.500 3',2.400]],['park','garden','playground','dog_park'],[]],
['sport','Sport',C.verde,6,[['f',circ(12,12,9)],['z','M12 3v18M3 12h18M5.700 5.700c3.400 3.300 3.400 9.300 0 12.600M18.300 5.700c-3.400 3.300-3.400 9.300 0 12.600',1.300]],['stadium','sports_centre','pitch','golf','ice_rink','water_park','swimming'],['sports_centre','stadium','fitness_centre','fitness_station']],
['porto','Porti e traghetti',C.mare,1,[['f','M11.200 2.500v12.300H3.500z'],['f','M13 5.500l6.300 9.300H13z'],['f','M2.500 16.500h19l-3 4.500h-13z']],['harbor','ferry_terminal','scuba_diving'],['marina']],
['vista','Panorami e attrazioni',C.mare,2,[['f','M3 8.500a2 2 0 0 1 2-2h3L9.700 4h4.600L16 6.500h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],['x',circ(12,12.800,4.200)],['f',circ(12,12.800,2.200)]],['attraction','zoo'],['viewpoint','theme_park']],
['bus','Fermate bus',C.auto,10,[['f','M2.500 6.500a1.500 1.500 0 0 1 1.500-1.500h15.500a2 2 0 0 1 2 2v10h-19z'],['x','M5 7.500h4v4H5zM10.500 7.500h4v4h-4zM16 7.500h3.500v4H16z'],['f',circ(7,17.500,2.300)],['f',circ(17,17.500,2.300)],['x',circ(7,17.500,.9)],['x',circ(17,17.500,.9)]],['bus'],['bus_stop','bus_station']],
['treno','Treni e metro',C.auto,1,[['f','M7.500 3h9A2.500 2.500 0 0 1 19 5.500V15a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5.500A2.500 2.500 0 0 1 7.500 3z'],['x','M7.500 6h9v4.800h-9z'],['x',circ(8.700,14.200,1.200)],['x',circ(15.300,14.200,1.200)],['s','M8.500 18.500L6.500 21M15.500 18.500l2 2.500',1.900]],['railway'],['station','subway']],
['aeroporto','Aeroporti',C.auto,1,[['f','M10.300 4c.7-1.800 2.700-1.800 3.400 0v5.200l8 5v2.300l-8-2.500v4.200l2.300 1.700v1.800L12 20.500l-4 1.200v-1.800l2.300-1.700V14l-8 2.500v-2.300l8-5z']],['aerialway','airport'],[]],
['municipio','Municipio e uffici',C.civico,6,[['f','M12 3l9.500 5v1.800h-19V8z'],['s','M5.500 11.500v5.500M9.800 11.500v5.500M14.200 11.500v5.500M18.500 11.500v5.500',2.200],['f','M2.500 18.500h19V21h-19z']],['town_hall'],['townhall','courthouse','diplomatic','government']],
['culto','Luoghi di culto',C.civico,8,[['f','M12 2.500c3.700 2.700 7 5 7 9.500v9H5v-9c0-4.500 3.300-6.800 7-9.500z'],['x','M9.500 21v-5a2.500 2.500 0 0 1 5 0v5z']],['place_of_worship'],[]],
['acqua','Fontanelle e bagni',C.mare,11,[['f','M12 2.500c3.500 4.600 6.500 7.800 6.500 12a6.500 6.500 0 0 1-13 0c0-4.200 3-7.400 6.500-12z'],['z','M9 15a3.200 3.200 0 0 0 3 3.200',1.700]],['toilets','drinking_water'],[]],
['tu','La tua freccia','#d92672',0,[['f','M12 2.500l8 18.500-8-4.300L4 21z']],[],[]],
['parcheggiata','La tua auto','#e0901f',0,[['f','M6.300 4.500h11.400l2.800 7v8.500h-3.300v-2.300H6.800V20H3.500v-8.500z'],['x','M7.900 6.700h8.200l1.700 4.300H6.200z'],['x',circ(7,14.300,1.300)],['x',circ(17,14.300,1.300)]],[],[]],
['casa','Casa','#2b9270',0,[['f','M12 3l9.500 8.500h-2.700V20.500H5.200v-9H2.500z'],['x','M10 20.500v-6h4v6z']],[],[]],
['lavoro','Lavoro','#2f7fd0',0,[['f','M3 8h18v12H3z'],['s','M8.500 7.500V5h7v2.500',2],['z','M3.500 13.500h17',1.500]],[],[]],
['arrivo','Destinazione','#d92672',0,[['f','M5.500 3h2.300v18.500H5.500z'],['f','M8.500 4l12 4.700-12 4.800z']],[],[]],
['autovelox','Autovelox fissi','#d5324a',0,[['f','M3.500 4h14a1.500 1.500 0 0 1 1.500 1.500v7a1.500 1.500 0 0 1-1.500 1.500h-14z'],['f','M8.500 14h4v7.500h-4z'],['x',circ(12.800,9,3.200)],['f',circ(12.800,9,1.400)],['s','M21.300 6.500v5',1.900]],[],[]],
['incidente','Incidenti','#d5324a',0,[['f','M12 1.500l2.600 5 5.300-2-1.800 5.300 4.900 2.700-5 2.500 1.700 5.500-5.400-2L12 22.500l-2.400-4-5.300 2L6 15 1 12.500l4.900-2.700L4.100 4.500l5.300 2z'],['z','M12 8.300v4.700M12 16.300v.1',2.300]],[],[]],
['lavori','Lavori in corso','#e0901f',0,[['f','M10.300 2.500h3.400l1.500 5H8.800z'],['f','M8.100 9.700h7.800l1.500 5H6.600z'],['f','M5.900 16.900h12.200l.6 1.900H21.500V22h-19v-3.200h2.800z']],[],[]],
['chiusa','Strade chiuse','#b3202e',0,[['f',circ(12,12,9.500)],['x','M5.800 9.900h12.400v4.200H5.800z']],[],[]],
['pericolo','Pericoli','#e0901f',0,[['f','M12 2.200L23 21.500H1z'],['z','M12 9v5.500M12 18v.1',2.400]],[],[]],
['stop','Stop','#d5202f',0,[['k','M6.800 9.900c-.5-.6-2.200-.6-2.200.6 0 1.500 2.300.8 2.300 2.300 0 1.300-1.900 1.300-2.500.5M8.400 9.800h3M9.900 9.800v4.200M14.300 9.800a1.300 2.100 0 1 0 .01 0M17.500 14V9.800h1.100a1.200 1.200 0 0 1 0 2.400h-1.100',1.300]],[],[]],
['semaforo','Semafori','#3a3f55',0,[['f','M9 1.500h6a2.500 2.500 0 0 1 2.500 2.500v16a2.500 2.500 0 0 1-2.500 2.500H9A2.500 2.500 0 0 1 6.500 20V4A2.500 2.500 0 0 1 9 1.500z'],['c',circ(12,5.800,2.300),'#ff4b3e'],['c',circ(12,12,2.300),'#ffc400'],['c',circ(12,18.200,2.300),'#35c759']],[],[]],
['salvati','Posti salvati','#e0821f',0,[['f','M12 2.800l2.800 6 6.600.8-4.900 4.500 1.300 6.500-5.800-3.300-5.800 3.300 1.300-6.500-4.900-4.500 6.600-.8z']],[],[]]
].map(([id,name,color,rank,art,cls,sub])=>({id,name,color,rank,art,cls,sub}));
const CAT=Object.fromEntries(CATS.map(c=>[c.id,c]));
const catOf=(cls,sub)=>(CATS.find(c=>c.sub.includes(sub))||CATS.find(c=>c.cls.includes(cls))||{}).id||'';
const CAT_EXPR=(()=>{ // la stessa regola di catOf, come espressione per il motore mappa
 const m=(key,k,fb)=>['match',['coalesce',['get',key],''],...CATS.filter(c=>c[k].length).flatMap(c=>[c[k].filter((v,i,a)=>a.indexOf(v)===i&&!CATS.slice(0,CATS.indexOf(c)).some(o=>o[k].includes(v))),c.id]).reduce((a,v,i,s)=>{if(i%2===0&&v.length)a.push(v,s[i+1]);return a},[]),fb];
 return m('subclass','sub',m('class','cls',''))})();
const CAT_RANK=['match',CAT_EXPR,...CATS.filter(c=>c.rank).flatMap(c=>[c.id,c.rank]),20];
const GROUPS=[['Mangiare','ristoranti',['ristoranti','fast','gelato','caffe','forno']],['Bere','bar',['bar','locali','caffe']],['Spesa','spesa',['spesa','forno']],['Negozi','negozi',['negozi','moda','gioielli','capelli']],['Benzina','benzina',['benzina','officina']],['Parcheggi','parcheggio',['parcheggio']],['Salute','ospedale',['ospedale','farmacia']],['Da vedere','vista',['vista','musei','spettacoli','parchi']],['Mare','porto',['porto','sport']],['Trasporti','treno',['treno','bus','porto','aeroporto']],['Dormire','hotel',['hotel']],['Servizi','municipio',['banca','posta','polizia','pompieri','municipio','acqua']]];

const IW=96,IH=112; // misura fissa di ogni icona, a densità 3x
function glyph(g,art,color,ink){for(const[t,d,w]of art){const p=new Path2D(d),col=t==='x'||t==='z'?color:ink;if(t==='s'||t==='z'){g.strokeStyle=col;g.lineWidth=w||2;g.lineCap=g.lineJoin='round';g.stroke(p)}else if(t==='k'){g.strokeStyle='#fff';g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(p)}else{g.fillStyle=t==='c'?w:col;g.fill(p)}}} // c: colore proprio, k: tratto bianco
function contain(g,img,x,y,w,h){const iw=img.naturalWidth||img.width||1,ih=img.naturalHeight||img.height||1,k=Math.min(w/iw,h/ih);g.drawImage(img,x-iw*k/2,y-ih*k/2,iw*k,ih*k)}
let NEON=false,TILES=false; // tessere chiare con simbolo nero: con il pack Leonida o insieme a un set di icone importato
const TILE={[C.cibo]:'#d7e4f8',[C.bere]:'#d7e4f8',[C.spesa]:'#d7e4f8',[C.negozi]:'#ffd9d6',[C.auto]:'#d7e4f8',[C.salute]:'#c9a6f7',[C.cultura]:'#ffffff',[C.verde]:'#b8e8b9',[C.mare]:'#9fb6f7',[C.notte]:'#9fb6f7',[C.civico]:'#7edb80','#d92672':'#ff6abb'};
// disegni più pieni per le tessere: colore, forma (q quadrata, o ottagono, c cerchio), simbolo
const BOLD={
stop:['#e0202f','o',[['k','M6.800 9.900c-.5-.6-2.200-.6-2.200.6 0 1.500 2.300.8 2.300 2.300 0 1.300-1.900 1.300-2.500.5M8.400 9.800h3M9.900 9.800v4.200M14.300 9.800a1.300 2.100 0 1 0 .01 0M17.500 14V9.800h1.100a1.200 1.200 0 0 1 0 2.400h-1.100',1.300]]],
semaforo:['#ffffff','q',[['f','M9 1.500h6a2.500 2.500 0 0 1 2.500 2.500v16a2.500 2.500 0 0 1-2.500 2.500H9A2.500 2.500 0 0 1 6.500 20V4A2.500 2.500 0 0 1 9 1.500z'],['c',circ(12,5.800,2.300),'#ff4b3e'],['c',circ(12,12,2.300),'#ffc400'],['c',circ(12,18.200,2.300),'#35c759']]],
incidente:['#ff8a7a','o',[['f','M12 1.500l2.600 5 5.300-2-1.800 5.300 4.900 2.700-5 2.500 1.700 5.500-5.400-2L12 22.500l-2.400-4-5.300 2L6 15 1 12.500l4.900-2.700L4.100 4.500l5.300 2z'],['z','M12 8.300v4.700M12 16.300v.1',2.300]]],
lavori:['#ffb84d','o',[['f','M10.300 2.500h3.400l1.500 5H8.800z'],['f','M8.100 9.700h7.800l1.500 5H6.600z'],['f','M5.900 16.900h12.200l.6 1.900H21.500V22h-19v-3.200h2.800z']]],
chiusa:['#ff8a7a','o',[['f',circ(12,12,9.500)],['x','M5.800 9.900h12.400v4.200H5.800z']]],
pericolo:['#ffd35f','o',[['f','M12 2.200L23 21.500H1z'],['z','M12 9v5.500M12 18v.1',2.400]]],
autovelox:['#ffd35f','o',[['f','M3.500 4.500h11.500a1.800 1.800 0 0 1 1.800 1.800v6.400a1.800 1.800 0 0 1-1.800 1.800H3.500z'],['x',circ(11.300,9.500,3.300)],['f',circ(11.300,9.500,1.700)],['f','M6 14h3.400v7H6z'],['f','M3.500 19.500h8.400V22H3.500z'],['s','M19.300 6.800a4.600 4.600 0 0 1 0 5.400M21.700 4.600a8 8 0 0 1 0 9.800',1.700]]],
caffe:['#d7e4f8','q',[['f','M3.500 8.800h13.300v5.400a5 5 0 0 1-5 5H8.500a5 5 0 0 1-5-5z'],['s','M17 10.700h1.300a2.500 2.500 0 0 1 0 5h-1.900',2.300],['s','M8 2.600c1.700 1.500-.7 2.500.2 4.100M12.300 2.600c1.700 1.500-.7 2.500.2 4.100',1.900],['f','M2.500 20.300h15.500v2.200H2.500z']]],
forno:['#d7e4f8','q',[['f','M4.200 12.200A4.600 4.600 0 0 1 6.600 3.800h10.800a4.600 4.600 0 0 1 2.400 8.400v6.600a2 2 0 0 1-2 2H6.200a2 2 0 0 1-2-2z'],['z','M8 8.500l2.300 3.600M12.200 8.500l2.300 3.600M8 14l2.300 3.600M12.200 14l2.300 3.600',1.700]]],
ospedale:['#c9a6f7','c',[['f','M9.100 3.800h5.800v5.300h5.300v5.800h-5.300v5.300H9.100v-5.300H3.800V9.100h5.300z']]],
polizia:['#9fb6f7','q',[['f','M12 1.800c2.300 1.600 5 2.300 8.500 2.300v7.200c0 5.300-3.600 8.800-8.500 11-4.900-2.200-8.500-5.700-8.500-11V4.100c3.500 0 6.200-.7 8.500-2.300z'],['x','M12 6l1.700 3.600 4 .5-2.900 2.700.8 3.900-3.600-2-3.600 2 .8-3.900-2.900-2.700 4-.5z']]],
pompieri:['#ffd9d6','q',[['f','M12.300 1.500c.9 4 7 6 7 12.600a7.300 7.300 0 0 1-14.600 0c0-3 1.500-4.900 3-6.500.2 2 1 3 2.100 3.300C9.600 7.500 10.200 4 12.300 1.500z'],['x','M12.200 12.300c.6 1.900 2.900 2.600 2.900 5a3 3 0 0 1-6 0c0-2.200 2.400-2.900 3.100-5z']]],
posta:['#b8e8b9','q',[['f','M4 5h16a2 2 0 0 1 2 2v10.500a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z'],['z','M3.800 7.500L12 13.700l8.200-6.200M4 17.300l4.800-4.500M20 17.300l-4.800-4.500',1.700]]],
musei:['#9fb6f7','q',[['s','M8 6.500L12 2.300l4 4.200',1.800],['f','M2.500 6h19v15.500h-19z'],['x','M5 8.500h14V19H5z'],['f','M5 19l4.800-6.800 3.200 4.200 2-2.300L19 19z'],['f',circ(15.600,11.300,1.500)]]],
municipio:['#ffffff','q',[['f','M12 5l10 5.200v1.900H2V10.200z'],['s','M12 5V1.700h4',1.600],['f','M4 13.200h3v5H4zM8.300 13.200h2.900v5H8.300zM12.800 13.200h2.900v5h-2.900zM17 13.200h3v5h-3z'],['f','M2 19.300h20v2.500H2z']]],
culto:['#c9a6f7','c',[['s','M12 1.700v5.500M9.900 3.700h4.200',1.700],['f','M12 6l4.300 4v3l5 2.700v6H2.700v-6l5-2.700v-3z'],['x','M10 21.700v-3.500a2 2 0 0 1 4 0v3.500z'],['x',circ(12,12.300,1.300)]]]};
function tilePath(g,sh,m){const x=6.500+m,y=14.500+m,w=83-2*m;g.beginPath();if(sh==='c')g.arc(48,56,w/2,0,7);else if(sh==='o'){const k=24-m*.6;g.moveTo(x+k,y);g.lineTo(x+w-k,y);g.lineTo(x+w,y+k);g.lineTo(x+w,y+w-k);g.lineTo(x+w-k,y+w);g.lineTo(x+k,y+w);g.lineTo(x,y+w-k);g.lineTo(x,y+k);g.closePath()}else g.roundRect(x,y,w,w,20-m)}
function drawTile(g,cat,o,k){const[bc,sh,art]=BOLD[cat.id]||[cat.id==='salvati'||cat.id==='parcheggiata'?'#ffd35f':cat.id==='casa'?'#27e6cf':TILE[cat.color]||'#ffffff','q',cat.art],fill=o.color||bc;
 g.fillStyle='#000';tilePath(g,sh,0);g.fill();g.fillStyle=fill;tilePath(g,sh,4.300);g.fill();
 g.save();tilePath(g,sh,4.300);g.clip();if(o.img)contain(g,o.img,48,56,54*k,54*k);else{const z=(sh==='q'?2.350:2.150)*k;g.translate(48,56);g.scale(z,z);g.translate(-12,-12);glyph(g,art,fill,'#000')}g.restore()}
function drawIcon(cat,o={},scale=1){
 const c=document.createElement('canvas');c.width=IW*scale;c.height=IH*scale;const g=c.getContext('2d',{willReadFrequently:true});g.scale(scale,scale);g.imageSmoothingQuality='high';
 const k=(o.size||100)/100,color=o.color||cat.color,cx=48,cy=46;
 if(cat.id==='tu'){ // freccia del giocatore, piatta sulla strada
  if(o.img&&o.mode==='solo'){contain(g,o.img,48,56,88*k,88*k);return c}
  g.translate(48,56);if(o.img){g.fillStyle='#2f1840';g.beginPath();g.arc(0,0,44,0,7);g.fill();g.fillStyle=color;g.beginPath();g.arc(0,0,38,0,7);g.fill();contain(g,o.img,0,0,52*k,52*k);return c}
  if(NEON&&!o.color){g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(0,0,43,0,7);g.fill();g.fillStyle='#15161f';g.beginPath();g.arc(0,0,39,0,7);g.fill();g.fillStyle='#fff';g.fill(new Path2D('M0 -25L19 20L0 10L-19 20z'));return c}
  const p=new Path2D('M0 -46L36 42L0 24L-36 42z');g.lineJoin='round';g.strokeStyle='#2f1840';g.lineWidth=15;g.stroke(p);g.strokeStyle='#fff3e6';g.lineWidth=7;g.stroke(p);g.fillStyle=color;g.fill(p);g.fillStyle='rgba(47,24,64,.24)';g.fill(new Path2D('M0 -46L36 42L0 24z'));return c}
 if(o.img&&o.mode==='solo'){contain(g,o.img,48,56,92*Math.min(k,1),108*Math.min(k,1));return c}
 if(NEON||TILES){drawTile(g,cat,o,k);return c}
 g.fillStyle='#2f1840';g.beginPath();g.moveTo(27,80);g.lineTo(48,111);g.lineTo(69,80);g.fill();g.beginPath();g.arc(cx,cy,45,0,7);g.fill();
 g.fillStyle='#fff3e6';g.beginPath();g.arc(cx,cy,40.5,0,7);g.fill();
 g.save();g.beginPath();g.arc(cx,cy,35.500,0,7);g.clip();g.fillStyle=color;g.fillRect(0,0,IW,IH);g.fillStyle='rgba(255,243,230,.2)';g.beginPath();g.arc(30,20,40,0,7);g.fill();
 if(o.img)contain(g,o.img,cx,cy,50*k,50*k);
 else{g.translate(cx,cy);g.scale(2.02*k,2.02*k);g.translate(-12,-12);glyph(g,cat.art,color,'#fff3e6')}
 g.restore();return c}
