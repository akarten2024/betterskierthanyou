/* WHAT THIS FILE DOES: More places you can leave from.
   1. Big cities outside the US and Canada ("Tokyo", "Sydney", "Mexico City", "London"). Each leaves from its main
      airport. When you type just the name, the big world city wins over a small namesake, so "London" is London,
      England (type "London, ON" for the one in Ontario) and "Melbourne" is Australia, not Florida.
   2. Canadian postal codes ("M5V", "T2P 1J9"). The first letters say the area, so the trip leaves from that area's
      main city (M5V is Toronto). It is a rough spot, like the first 3 digits of a US ZIP code.
   They show up in the "Where are you leaving from?" suggestions too. */

(function(){var add={LHR:[51.47,-0.45,"London Heathrow"],CDG:[49.01,2.55,"Paris Charles de Gaulle"],MUC:[48.35,11.79,"Munich"],
  FRA:[50.03,8.57,"Frankfurt"],BER:[52.36,13.50,"Berlin"],AMS:[52.31,4.76,"Amsterdam"],DUB:[53.43,-6.25,"Dublin"],MAD:[40.49,-3.57,"Madrid"],
  FCO:[41.80,12.25,"Rome Fiumicino"],VIE:[48.11,16.57,"Vienna"],CPH:[55.62,12.65,"Copenhagen"],ARN:[59.65,17.92,"Stockholm Arlanda"],
  OSL:[60.19,11.10,"Oslo"],HEL:[60.32,24.96,"Helsinki"],BRU:[50.90,4.48,"Brussels"],LIS:[38.77,-9.13,"Lisbon"],EDI:[55.95,-3.37,"Edinburgh"],
  PRG:[50.10,14.26,"Prague"],WAW:[52.17,20.97,"Warsaw"],BUD:[47.44,19.26,"Budapest"],ATH:[37.94,23.94,"Athens"],IST:[41.26,28.74,"Istanbul"],
  TLV:[32.01,34.89,"Tel Aviv"],DXB:[25.25,55.36,"Dubai"],PEK:[40.08,116.58,"Beijing"],PVG:[31.14,121.81,"Shanghai Pudong"],
  HKG:[22.31,113.91,"Hong Kong"],SIN:[1.36,103.99,"Singapore"],BKK:[13.69,100.75,"Bangkok"],TPE:[25.08,121.23,"Taipei"],
  MNL:[14.51,121.02,"Manila"],KIX:[34.43,135.24,"Osaka Kansai"],AKL:[-37.01,174.79,"Auckland"],BNE:[-27.38,153.12,"Brisbane"],
  PER:[-31.94,115.97,"Perth"],EZE:[-34.82,-58.54,"Buenos Aires"],GRU:[-23.43,-46.47,"Sao Paulo"],GIG:[-22.81,-43.25,"Rio de Janeiro"],
  BOG:[4.70,-74.15,"Bogota"],LIM:[-12.02,-77.11,"Lima"],DEL:[28.56,77.10,"Delhi"],BOM:[19.09,72.87,"Mumbai"],JNB:[-26.14,28.25,"Johannesburg"],
  CPT:[-33.97,18.60,"Cape Town"],MEX:[19.44,-99.07,"Mexico City"],GDL:[20.52,-103.31,"Guadalajara"],MTY:[25.78,-100.11,"Monterrey"],CUN:[21.04,-86.88,"Cancun"]};
  Object.keys(add).forEach(function(k){if(!AC[k])AC[k]=[add[k][0],add[k][1]];if(typeof APN!=="undefined"&&!APN[k])APN[k]=add[k][2]})})();

/* city, country, airport (the city is placed at its airport, close enough for flight distances) */
var WHC=[["London","United Kingdom","LHR"],["Edinburgh","United Kingdom","EDI"],["Dublin","Ireland","DUB"],["Paris","France","CDG"],
  ["Munich","Germany","MUC"],["Frankfurt","Germany","FRA"],["Berlin","Germany","BER"],["Amsterdam","Netherlands","AMS"],["Brussels","Belgium","BRU"],
  ["Zurich","Switzerland","ZRH"],["Geneva","Switzerland","GVA"],["Vienna","Austria","VIE"],["Milan","Italy","MXP"],["Rome","Italy","FCO"],
  ["Madrid","Spain","MAD"],["Barcelona","Spain","BCN"],["Lisbon","Portugal","LIS"],["Copenhagen","Denmark","CPH"],["Stockholm","Sweden","ARN"],
  ["Oslo","Norway","OSL"],["Helsinki","Finland","HEL"],["Prague","Czech Republic","PRG"],["Warsaw","Poland","WAW"],["Budapest","Hungary","BUD"],
  ["Athens","Greece","ATH"],["Istanbul","Turkey","IST"],["Tel Aviv","Israel","TLV"],["Dubai","United Arab Emirates","DXB"],
  ["Tokyo","Japan","HND"],["Osaka","Japan","KIX"],["Sapporo","Japan","CTS"],["Seoul","South Korea","ICN"],["Beijing","China","PEK"],
  ["Shanghai","China","PVG"],["Hong Kong","China","HKG"],["Taipei","Taiwan","TPE"],["Singapore","Singapore","SIN"],["Bangkok","Thailand","BKK"],
  ["Manila","Philippines","MNL"],["Delhi","India","DEL"],["New Delhi","India","DEL"],["Mumbai","India","BOM"],
  ["Sydney","Australia","SYD"],["Melbourne","Australia","MEL"],["Brisbane","Australia","BNE"],["Perth","Australia","PER"],
  ["Auckland","New Zealand","AKL"],["Christchurch","New Zealand","CHC"],["Queenstown","New Zealand","ZQN"],
  ["Mexico City","Mexico","MEX"],["Guadalajara","Mexico","GDL"],["Monterrey","Mexico","MTY"],["Cancun","Mexico","CUN"],
  ["Santiago","Chile","SCL"],["Buenos Aires","Argentina","EZE"],["Sao Paulo","Brazil","GRU"],["Rio de Janeiro","Brazil","GIG"],
  ["Bogota","Colombia","BOG"],["Lima","Peru","LIM"],["Johannesburg","South Africa","JNB"],["Cape Town","South Africa","CPT"]];
function whcPlain(s){return String(s||"").normalize("NFKD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/\s+/g," ").trim()}
function whcFind(v){var t=whcPlain(v),c=t.indexOf(",")>-1?t.split(",").map(function(x){return x.trim()}):[t];
  return WHC.filter(function(w){var n=whcPlain(w[0]),k=whcPlain(w[1]);return AC[w[2]]&&(c.length===1?n===c[0]:n===c[0]&&(c[1]===k||c[1]==="uk"&&k==="united kingdom"))})[0]||null}
function whcOrigin(w){var a=AC[w[2]];return{lat:a[0],lon:a[1],ap:w[2],name:w[0]+", "+w[1]}}

/* Canadian postal code: first letter (and for a few, the digit) picks the area's main city */
var CAPC={A:["St. John's","NL"],B:["Halifax","NS"],C:["Charlottetown","PE"],E:["Moncton","NB"],G:["Quebec City","QC"],H:["Montreal","QC"],
  J:["Montreal","QC"],K:["Ottawa","ON"],L:["Hamilton","ON"],M:["Toronto","ON"],N:["London","ON"],P:["Sudbury","ON"],R:["Winnipeg","MB"],
  S:["Saskatoon","SK"],T:["Calgary","AB"],V:["Vancouver","BC"],X:["Yellowknife","NT"],Y:["Whitehorse","YT"]};
function capcOrigin(v){var m=String(v||"").trim().toUpperCase().match(/^([ABCEGHJ-NPRSTVXY])(\d)([A-Z])(?:\s*\d[A-Z]\d)?$/);if(!m)return null;
  var c=CAPC[m[1]];if(m[1]==="T"&&/[56]/.test(m[2]))c=["Edmonton","AB"];if(m[1]==="S"&&m[2]==="4")c=["Regina","SK"];if(m[1]==="V"&&/[89]/.test(m[2]))c=["Victoria","BC"];if(m[1]==="V"&&m[2]==="1")c=["Kelowna","BC"];
  var p=pidx().filter(function(x){return x.city===c[0]&&x.st===c[1]})[0];if(p)return{lat:p.lat,lon:p.lon,ap:p.ap,name:"Postal code "+m[1]+m[2]+m[3]+" ("+c[0]+" area)"};
  if(m[1]==="X"&&AC.YZF)return{lat:AC.YZF[0],lon:AC.YZF[1],ap:"YZF",name:"Postal code "+m[1]+m[2]+m[3]+" (Yellowknife area)"};return null}

(function(o){originOf=function(v){var pc=capcOrigin(v);if(pc)return pc;
  /* a bare name ("London") is the world city; "London, ON" still goes to Ontario */
  var w=whcFind(v);if(w)return whcOrigin(w);return o.apply(this,arguments)}})(originOf);

(function(o){placeMatches=function(q){var out=o.apply(this,arguments),l=whcPlain(q);if(l.length<2)return out;
  var pc=capcOrigin(q);if(pc)return[{label:String(q).trim().toUpperCase(),ap:pc.ap,apd:0}].concat(out);
  var ws=WHC.filter(function(w){return AC[w[2]]&&whcPlain(w[0]).indexOf(l)===0}).slice(0,4).map(function(w){return{label:w[0]+", "+w[1],ap:w[2],apd:0}});
  return ws.concat(out).slice(0,12)}})(placeMatches);
