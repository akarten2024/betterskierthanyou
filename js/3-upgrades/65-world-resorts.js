/* WHAT THIS FILE DOES: Makes trips to mountains outside the US price and show properly.
   1. Adds an arrival airport for every region that had none (Japan, the Alps, Andes, Australia, New Zealand, Korea,
      smaller Canadian provinces and a few US states), so flights get an estimate instead of "Add your airport".
   2. Long flights (over 2,500 miles, so overseas) use a long-haul fare: about $200 plus 20¢ a mile, round trip.
   3. Lodging abroad uses a country price level instead of the lift ticket price (tickets in Japan and Europe are cheap
      but beds are not).
   4. The Map tab opens on the country of the mountain you picked (Japan for Niseko), not the world view. */

(function(){
  var add={CTS:[42.78,141.69,"New Chitose (Sapporo)"],NRT:[35.77,140.39,"Tokyo Narita"],HND:[35.55,139.78,"Tokyo Haneda"],
    SZG:[47.79,13.00,"Salzburg"],INN:[47.26,11.34,"Innsbruck"],GVA:[46.24,6.11,"Geneva"],ZRH:[47.46,8.55,"Zurich"],
    VCE:[45.51,12.35,"Venice"],VRN:[45.40,10.89,"Verona"],MXP:[45.63,8.72,"Milan Malpensa"],TRN:[45.20,7.65,"Turin"],
    BCN:[41.30,2.08,"Barcelona"],CHC:[-43.49,172.53,"Christchurch"],ZQN:[-45.02,168.74,"Queenstown"],SYD:[-33.95,151.18,"Sydney"],
    MEL:[-37.67,144.84,"Melbourne"],SCL:[-33.39,-70.79,"Santiago"],ICN:[37.46,126.44,"Seoul Incheon"],
    YDF:[49.21,-57.39,"Deer Lake"],YFC:[45.87,-66.53,"Fredericton"],YHZ:[44.88,-63.51,"Halifax"],YXY:[60.71,-135.07,"Whitehorse"],
    YWG:[49.91,-97.24,"Winnipeg"],YXE:[52.17,-106.70,"Saskatoon"],YZF:[62.46,-114.44,"Yellowknife"],
    CLE:[41.41,-81.85,"Cleveland"],TYS:[35.81,-83.99,"Knoxville"],BDL:[41.94,-72.68,"Hartford (Bradley)"],DSM:[41.53,-93.66,"Des Moines"],
    FAR:[46.92,-96.82,"Fargo"],FSD:[43.58,-96.74,"Sioux Falls"],PVD:[41.72,-71.43,"Providence"]};
  Object.keys(add).forEach(function(k){if(!AC[k])AC[k]=[add[k][0],add[k][1]];if(typeof APN!=="undefined"&&!APN[k])APN[k]=add[k][2]});
  var reg={Hokkaido:"CTS",Nagano:"NRT",Niigata:"NRT",Iwate:"HND",Yamagata:"HND","Salzburger Land":"SZG",Tirol:"INN",Wallis:"GVA",Uri:"ZRH",
    "Graubünden":"ZRH",Tarentaise:"GVA","Haute-Savoie":"GVA",Chamonix:"GVA","Trentino-South Tyrol":"VRN","South Tyrol":"VRN",Trentino:"VRN",
    Lombardy:"MXP","Aosta Valley":"TRN",Veneto:"VCE",Andorra:"BCN",Canterbury:"CHC",Otago:"ZQN","New South Wales":"SYD",Victoria:"MEL",
    Santiago:"SCL",Gangwon:"ICN",NL:"YDF",NB:"YFC",NS:"YHZ",YT:"YXY",MB:"YWG",SK:"YXE",NT:"YZF",
    WV:"PIT",MD:"PIT",VA:"IAD",OH:"CLE",IN:"IND",MO:"STL",NJ:"EWR",TN:"TYS",CT:"BDL",IA:"DSM",ND:"FAR",SD:"FSD",RI:"PVD"};
  Object.keys(reg).forEach(function(k){if(!DS[k]||!AC[DS[k]])DS[k]=reg[k]});
})();

/* Lodging price level by country (1 = a typical US ski town). */
var CLODGE={Japan:1.25,Switzerland:1.6,France:1.35,Austria:1.25,Italy:1.1,Andorra:.95,Chile:1.15,Australia:1.35,"New Zealand":1.1,"South Korea":.95};

(function(o){tcalc=function(oo){var c=o(oo);try{var M=oo.m;if(!M)return c;
  /* long-haul flights */
  if(oo.trav===1&&c.fi&&c.mi>2500){var pk=peak(oo.arr,oo.dep),f2=(200+.2*c.mi)*(pk?Math.min(pk.f,1.25):1),row=c.it[2];
    if(row&&!row[6]&&!c.bkF){var dlt=c.n*(f2-c.fare);row[2]+=dlt;c.tot+=dlt;row[3]=String(row[3]).replace(D(c.fare),D(f2));c.fare=f2}}
  /* lodging abroad */
  var lc=CLODGE[M.c];if(lc&&c.nights&&!c.bkL){var lr=c.it[1];if(lr&&/Lodging/.test(lr[1])){var nl=lr[2]*lc/c.L,dl=nl-lr[2];lr[2]=nl;c.tot+=dl}}
  }catch(e){}return c}})(tcalc);

/* The Map tab follows the picked mountain's country (once per mountain, so you can still look around). */
var MAPAUTO="";
(function(o){RES.map=function(compact){var T=S.trip;if(!compact&&S.view==="plan"&&S.sub.plan==="map"&&T.picked&&T.mt&&T.mt!==MAPAUTO){MAPAUTO=T.mt;var M=mfind(T.mt);if(M&&M.c)S.map={lv:"cty",cont:contOf(M.c),cty:M.c}}return o.apply(this,arguments)}})(RES.map);
