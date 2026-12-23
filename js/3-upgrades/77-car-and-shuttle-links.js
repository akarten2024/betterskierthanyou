/* WHAT THIS FILE DOES: Rental car and airport shuttle links that fit the mountain you picked.
   1. Rental cars: links for the airport you fly into, with your dates (Kayak and Expedia compare every company there),
      the rental counters at that airport on Google Maps (Enterprise, Hertz, Avis, National, Budget), and Turo cars near it.
   2. Airport shuttles: the real shuttle companies for the big ski towns (Denver to Vail and Summit County, Salt Lake to
      Park City and the Cottonwood canyons, Reno to Tahoe, Bozeman to Big Sky, Vancouver to Whistler, Calgary to Banff and
      so on), then a map of shuttle services near the mountain and a search from your airport, which work for any mountain.
   On the planner's Transportation question they open from "Find rental cars" and "Find airport shuttles" buttons in a pop-up box (the same one the flights use); the Book it page's rental car and shuttle boxes use the same buttons. */

/* shuttle companies by mountain: [name, website, what it runs] (found by web search and each site checked Dec 2026; Go Alpine, Roaring Fork Express and Falls Creek Coaches were offline then) */
var SHOP={
  EME:["Epic Mountain Express","https://www.epicmountainexpress.com/","Denver airport to Vail, Beaver Creek and Summit County"],
  SUX:["Summit Express","https://www.summitexpress.com/","Denver airport to Summit County and Vail"],
  HJ:["Home James","https://www.ridehj.com/","Denver airport to Winter Park"],
  TEX:["Telluride Express","https://tellurideexpress.com/","Montrose and Telluride airports to Telluride"],
  AEX:["Alpine Express","https://alpineexpressshuttle.com/","Gunnison airport to Crested Butte"],
  CAN:["Canyon Transportation","https://canyontransport.com/","Salt Lake airport to Park City and the Cottonwood canyons"],
  NLT:["North Lake Tahoe Express","https://northlaketahoeexpress.com/","Reno airport to North Lake Tahoe and Truckee"],
  STA:["South Tahoe Airporter","https://southtahoeairporter.com/","Reno airport to South Lake Tahoe"],
  KAR:["Karst Stage","https://www.karststage.com/","Bozeman airport to Big Sky"],
  SKY:["YVR Skylynx","https://yvrskylynx.com/","Vancouver airport to Whistler"],
  EPR:["Epic Rides","https://epicrides.ca/","Vancouver to Whistler"],
  BAN:["Banff Airporter","https://banffairporter.com/","Calgary airport to Banff and Canmore"],
  STM:["Storm Mountain Express","https://www.stormmountainexpress.com/","Hayden and Denver airports to Steamboat"],
  BSL:["Blue Sky Limo","https://blueskylimovail.com/shuttles/denver-to-aspen/","private cars from Denver airport to Aspen and Snowmass"],
  PUR:["Purgatory airport shuttle","https://www.purgatory.ski/transportation-and-shuttle-services/","Durango airport to Purgatory, booked through the resort"],
  BDS:["Black Diamond Shuttle","https://www.blackdiamondshuttle.com/","Salt Lake airport to Snowbasin, Powder Mountain and the Ogden Valley"],
  SVE:["Sun Valley Express","https://starlinecollection.com/sun-valley-express/","Boise airport to Sun Valley, once a day"],
  GTS:["Grand Targhee airport shuttle","https://www.grandtarghee.com/plan-your-trip/planning-tools/shuttle-services","Jackson Hole and Idaho Falls airports to Grand Targhee, booked through the resort"],
  TSV:["Taos Ski Valley transfers","https://taosskivalley.com/explore/getting-here-maps/","Taos airport to the resort, and ways to get there from Albuquerque"],
  TRI:["Taos Rides","https://taosrides.com/","Albuquerque and Santa Fe to Taos, Taos Ski Valley and Angel Fire"],
  EST:["Eastern Sierra Transit","https://www.estransit.com/","buses from Reno to Mammoth Lakes"],
  CET:["Cascades East Transit","https://cascadeseasttransit.com/","the Mt. Bachelor ski bus from Bend"],
  COB:["Central Oregon Breeze","https://cobreeze.com/","Portland airport to Bend"],
  MHX:["Mt. Hood Express","https://www.clackamas.us/mthoodexpress","buses from Sandy to the Mt. Hood ski areas"],
  SSS:["Seattle Ski Shuttle","https://seattleskishuttle.com/","Seattle to Crystal, Stevens Pass and Snoqualmie"],
  BWS:["Big White airport shuttle","https://www.bigwhite.com/plan-your-trip/get-big-white/airport-shuttles-transportation","Kelowna airport to Big White, booked through the resort"],
  RBK:["Ridebooker","","shared and private airport transfers"],
  RVT:["Revelstoke Transfers","https://www.revelstoketransfers.com/","Kelowna and Calgary airports to Revelstoke"],
  SST:["Sun Star Shuttle","https://www.sunstarshuttle.com/","Kamloops airport to Sun Peaks"],
  ASX:["Airport Shuttle Express","https://www.airportshuttleexpress.com/","Calgary airport to Fernie, Golden, Panorama and Revelstoke"],
  T49:["Tunnel49","https://t49.ca/","Cranbrook and Calgary airports to Fernie"],
  PAN:["Panorama airport shuttle","https://www.panoramaresort.com/airport-transfers/","Calgary airport to Panorama, booked through the resort"],
  SDG:["SunDog","https://www.sundogtours.com/transportations","Edmonton airport to Jasper, and the Jasper to Marmot Basin ski bus"],
  TRM:["Tremblant airport coach","https://www.tremblant.ca/plan/getting-here/ground-transportation-montreal-airport/luxury-coach-transportation-montreal-airport","Montreal airport to Tremblant (Orléans Express)"],
  SMG:["Smugglers' Notch transfers","https://smuggs.com/resort-info/directions","Burlington airport to the resort, booked ahead"],
  JAY:["Jay Peak airport transfer","https://jaypeakresort.com/trip-planning/getting-here","Burlington airport to Jay Peak, booked 72 hours ahead"],
  HRL:["Hokkaido Resort Liner","https://www.access-n.jp/en/","New Chitose airport to Niseko, Rusutsu and Furano"],
  RUS:["Rusutsu airport bus","https://rusutsu.com/en/access-shuttle-bus-new-chitose-airport","New Chitose airport to Rusutsu (BIGRUNS bus)"],
  NSS:["Nagano Snow Shuttle","https://naganonow.com/book-nagano-snow-shuttle/","Narita and Haneda airports to Hakuba and Shiga Kogen"],
  MYK:["Myoko Snow Transfer","https://myoko.jp/tokyo-myoko-shuttle/","Tokyo airports to Myoko"],
  ALF:["Alpine Fleet","https://alpinefleet.com/","shared and private transfers from Geneva airport"],
  MDO:["Mountain Dropoffs","https://www.mountaindropoffs.com/","shared and private transfers from Geneva airport"],
  ATB:["Altibus","https://www.altibus.com/en/arriving-by-plane/geneva-airport","Geneva and Lyon airports to the Savoie resorts"],
  A2A:["Alps2Alps","https://www.alps2alps.com/","shared and private airport transfers across the Alps"],
  A2AT:["Alps2Alps","https://www.alps2alps.com/ski-transfer-destinations/austria/","Innsbruck, Salzburg and Munich airports to Austrian resorts"],
  SBB:["Swiss trains (SBB)","https://www.sbb.ch/en","trains from Zurich and Geneva airports to the resort"],
  CEX:["Cortina Express","https://www.cortinaexpress.it/","Venice airport to Cortina"],
  ADB:["Andorra Direct Bus","https://www.andorradirectbus.es/","Barcelona airport to Andorra"],
  FLX:["FlixBus Snowy Mountains","https://www.flixbus.com.au/snowy-mountains-bus","Sydney and Canberra to Perisher and Thredbo"],
  ASC:["Alpine Spirit Coaches","https://www.alpinespiritcoaches.com.au/","Melbourne to Mt Hotham and Falls Creek"],
  MBT:["Mt Buller transfers","https://www.mtbuller.com.au/winter/resort-entry","buses from Melbourne and its airport to Mt Buller"],
  MTV:["Methven Travel","https://www.methventravel.co.nz/","Christchurch airport to Methven"],
  SNW:["Snowman Shuttles","https://www.snowmanshuttles.co.nz/","Christchurch and Methven to Mt Hutt"],
  QST:["Queenstown Snow Transport","https://www.queenstownsnowtransport.co.nz/","Queenstown to Coronet Peak and The Remarkables"]};
var SHMT={"Vail":["EME","SUX"],"Beaver Creek":["EME","SUX"],"Breckenridge":["EME","SUX"],"Keystone":["EME","SUX"],"Copper Mountain":["EME","SUX"],
  "Arapahoe Basin":["SUX","EME"],"Winter Park":["HJ"],"Telluride":["TEX"],"Crested Butte":["AEX"],"Steamboat":["STM"],"Howelsen Hill - Steamboat Springs":["STM"],
  "Aspen Snowmass":["BSL"],"Purgatory":["PUR"],
  "Park City":["CAN"],"Deer Valley":["CAN"],"Woodward Park City":["CAN"],"Alta":["CAN"],"Snowbird":["CAN"],"Brighton":["CAN"],"Solitude":["CAN"],
  "Snowbasin":["BDS"],"Powder Mountain":["BDS"],"Nordic Valley":["BDS"],
  "Sun Valley":["SVE",["RBK","boi/sun-valley","Boise airport to Sun Valley"]],"Grand Targhee":["GTS"],
  "Taos Ski Valley":["TSV","TRI",["RBK","abq/taos-ski-valley","Albuquerque airport to Taos Ski Valley"]],"Angel Fire":["TRI"],
  "Mammoth Mountain":["EST"],"June Mountain":["EST"],
  "Palisades Tahoe":["NLT"],"Northstar":["NLT"],"Homewood":["NLT"],"Sugar Bowl":["NLT"],"Boreal":["NLT"],
  "Heavenly":["STA"],"Kirkwood":["STA"],"Sierra-at-Tahoe":["STA"],
  "Mt. Bachelor":["CET","COB"],"Mt. Hood Meadows":["MHX"],"Timberline":["MHX"],"Mt. Hood Skibowl":["MHX"],
  "Crystal Mountain (WA)":["SSS"],"Stevens Pass":["SSS"],"Summit at Snoqualmie":["SSS"],"Alpental":["SSS"],
  "Big Sky":["KAR"],"Whistler Blackcomb":["SKY","EPR"],"Banff Sunshine":["BAN"],"Mt. Norquay":["BAN"],"Lake Louise":["BAN"],"Marmot Basin":["SDG"],
  "Big White":["BWS"],"SilverStar":[["RBK","ylw/silver-star","Kelowna airport to SilverStar"]],
  "Revelstoke":["RVT",["RBK","ylw/revelstoke","Kelowna airport to Revelstoke"],"ASX"],"Sun Peaks":["SST",["RBK","yka/sunpeaks/shuttle","Kamloops airport to Sun Peaks"]],
  "Kicking Horse":["ASX",["RBK","yyc/kicking-horse","Calgary airport to Kicking Horse"]],"Fernie":["T49","ASX",["RBK","yyc/fernie","Calgary airport to Fernie"]],
  "Kimberley":[["RBK","yxc/kimberley","Cranbrook airport to Kimberley"]],"Panorama":["PAN","ASX"],
  "Mont Tremblant":["TRM"],"Smugglers' Notch":["SMG"],"Jay Peak":["JAY"],
  "Niseko United":["HRL"],"Rusutsu":["RUS","HRL"],"Furano":["HRL"],
  "Happo-One - Hakuba":["NSS"],"Hakuba Iwatake Mountain Resort":["NSS"],"Tsugaike Kogen":["NSS"],"Hakuba 47/Goryu":["NSS"],"Hakuba Cortina":["NSS"],"Shigakogen Mountain Resort":["NSS"],
  "Myoko Suginohara":["MYK"],"Lotte Arai Resort":["MYK"],
  "Brévent/Flégère (Chamonix)":["ALF","MDO","A2A"],"Les Houches/Saint-Gervais (Chamonix)":["ALF","MDO","A2A"],"Grands Montets - Argentière (Chamonix)":["ALF","MDO","A2A"],
  "Megève/Saint-Gervais":["ALF","MDO","A2A"],"Les 3 Vallées - Val Thorens/Méribel/Courchevel":["ATB","ALF","A2A"],
  "4 Vallées - Verbier/Nendaz/Veysonnaz/Thyon":["ALF","A2A","SBB"],"Crans-Montana":["ALF","A2A","SBB"],
  "Zermatt - Matterhorn (with Cervinia)":["SBB"],"St. Moritz - Corviglia":["SBB"],"Disentis":["SBB"],"Andermatt/Oberalp/Sedrun":["SBB"],"Gemsstock - Andermatt":["SBB"],
  "Schmittenhöhe - Zell am See":["A2AT"],"Kitzsteinhorn/Maiskogel - Kaprun":["A2AT"],"Saalbach Hinterglemm Leogang Fieberbrunn (Skicircus)":["A2AT"],
  "Ischgl/Samnaun - Silvretta Arena":["A2AT"],"Mayrhofen - Penken/Ahorn/Rastkogel/Eggalm":["A2AT"],"KitzSki - Kitzbühel/Kirchberg":["A2AT"],"Ski Arlberg - St. Anton/Lech/Zürs/Warth":["A2AT"],
  "Cortina d'Ampezzo":["CEX"],"Grandvalira - Pas de la Casa/Soldeu/El Tarter":["ADB"],
  "Thredbo":["FLX"],"Perisher":["FLX"],"Mount Hotham":["ASC"],"Falls Creek":["ASC"],"Mt. Buller":["MBT"],
  "Mt. Hutt":["MTV","SNW"],"Coronet Peak":["QST"],"The Remarkables":["QST"]};

function tripAp(M){var T=S.trip;return T&&T.dap&&T.dapm===M.n&&AC[T.dap]?T.dap:(typeof defAp57==="function"?defAp57(M):(DA[M.n]||DS[M.s]||""))}
function tripDates(){var s=S.trip,dt=s.arr||"",ret=s.dep||(dt?addDays(dt,Math.max(1,(s.stay||s.days||1)-1)):"");return[dt,ret]}
function gmap(q){return"https://www.google.com/maps/search/"+encodeURIComponent(q)}
function apLabel(ap){if(typeof APN!=="undefined"&&APN[ap])return APN[ap];var a=(typeof AIRPORTS!=="undefined"?AIRPORTS:[]).filter(function(x){return x[0]===ap})[0];return a?a[1]:ap}

/* [label, url, note] */
/* car sites want drop-off after pick-up, and some want US-style dates (01/30/2027) */
function mdy(d){var p=String(d).split("-");return p[1]+"/"+p[2]+"/"+p[0]}
/* Pickup and return times follow your flights when you've picked them (owner asked for links that go as far as
   they can toward booking, Dec 23, 2026): pick up about an hour after you land, return about two hours before your
   flight home, on the hour. With no flights picked, both stay at noon. */
function carTimes(dt,ret){var r=typeof rsGet==="function"?rsGet(false):null,h1=12,h2=12;
  if(r&&r.to&&/^\d\d:\d\d$/.test(r.to.ar||"")){var a=r.to.ar.split(":");h1=+a[0]+1+(+a[1]>0?1:0);if(r.to.nd)dt=addDays(dt,1);if(h1>23){h1-=24;dt=addDays(dt,1)}}
  if(r&&r.bk&&/^\d\d:\d\d$/.test(r.bk.tm||""))h2=Math.max(0,+r.bk.tm.split(":")[0]-2);
  if(ret<=dt)ret=addDays(dt,1);return{dt:dt,ret:ret,h1:h1,h2:h2}}
function ampm(h){return(h%12||12)+"00"+(h<12?"AM":"PM")}
function hh(h){return(h<10?"0":"")+h+":00"}
function carLinks(M,ap,dt,ret){ap=ap||tripAp(M);var d=dt&&ret,an=apLabel(ap),L=[],T=d?carTimes(dt,ret):null;if(T){dt=T.dt;ret=T.ret}
  if(ap){L.push(["Kayak cars at "+ap,lk("cars","https://www.kayak.com/cars/"+ap+(d?"/"+dt+"-"+T.h1+"h/"+ret+"-"+T.h2+"h":"")),"Compares every company at the airport"]);
    L.push(["Expedia cars at "+ap,lk("cars","https://www.expedia.com/carsearch?locn="+ap+"&loc2="+ap+(d?"&date1="+mdy(dt)+"&date2="+mdy(ret)+"&time1="+ampm(T.h1)+"&time2="+ampm(T.h2):"")),""]);
    L.push(["Rental counters at "+ap+" (map)",gmap("car rental "+an+" airport "+ap),"Enterprise, Hertz, Avis, National, Budget and others"]);
    L.push(["Turo near "+ap,lk("cars","https://turo.com/us/en/search?location="+encodeURIComponent(an+" airport")+(d?"&startDate="+encodeURIComponent(mdy(dt))+"&startTime="+encodeURIComponent(hh(T.h1))+"&endDate="+encodeURIComponent(mdy(ret))+"&endTime="+encodeURIComponent(hh(T.h2)):"")),"Cars from local owners"])}
  else L.push(["Car rentals near "+M.n+" (map)",gmap("car rental near "+M.n+", "+(SN[M.s]||M.s)),""]);
  return L}
/* one operator: a key in SHOP, or [key, Ridebooker route, what it runs] */
function shOp(k){if(Array.isArray(k)){var o=SHOP[k[0]];return[o[0]+" ("+k[2].split(" to ")[0].replace(/ airport$/,"")+")","https://www.ridebooker.com/transfers/"+k[1],k[2]+", "+o[2]]}var o=SHOP[k];return o?[o[0],o[1],o[2]]:null}
function shOps(M){return(SHMT[M.n]||[]).map(shOp).filter(Boolean)}
function shutLinks(M,ap){ap=ap||tripAp(M);var loc=M.n+", "+(SN[M.s]||M.s),L=shOps(M);
  L.push(["Shuttles near "+M.n+" (map)",gmap("airport shuttle near "+loc),""]);
  L.push([(ap?ap:"Airport")+" to "+M.n+" shuttles",lk("cars","https://www.google.com/search?q="+encodeURIComponent((ap?apLabel(ap)+" airport ":"airport ")+"to "+loc+" shuttle")),""]);
  return L}

/* planner, Transportation question: "Find rental cars" and "Find airport shuttles" buttons under the At the mountain
   choices. They show once there is an airport you fly into, and open the choices in the same pop-up box as the flights. */
(function(o){carLink=window.carLink=function(s){var M=mfind(s.mt),h="";if(!M)return o.apply(this,arguments);var ap=tripAp(M),b=[];
  if(s.rc!==0)b.push('<button type="button" class="btn ghost sm gtgo" data-gtpop="car">Find rental cars</button>');
  if(s.sh)b.push('<button type="button" class="btn ghost sm gtgo" data-gtpop="sh">Find airport shuttles</button>');
  if(b.length)h=ap?'<div class="gtbtns">'+b.join("")+'</div><p class="fine">At '+esc(ap+" · "+apLabel(ap))+'. Change it under Flying into.</p>':'<p class="fine">Pick the airport you fly into to find '+(s.rc!==0&&s.sh?'rental cars and shuttles':s.rc!==0?'rental cars':'shuttles')+'.</p>';
  return h+o.apply(this,arguments)}})(window.carLink);

/* the pop-up: one row per place to look, each opens that site in a new tab */
var GTP={k:""};
function gtRow(x){return'<a class="flopt gtopt" href="'+esc(x[1])+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x[0])+'</b><span>'+esc(x[2]||(/google\.com\/maps/.test(x[1])?"Opens Google Maps":"Opens a search"))+'</span><em aria-hidden="true">↗</em></a>'}
/* places to stay near the mountain, with the trip's dates and number of people */
function lodgeLinks(M){var s=S.trip,dd=tripDates(),dt=dd[0],ret=dd[1],d=dt&&ret,nl=typeof nlOf==="function"?nlOf(s):1,loc=M.n+", "+(SN[M.s]||M.s),q=encodeURIComponent(loc);
  return[["Airbnb",lk("hotels","https://www.airbnb.com/s/"+q+"/homes"+(d?"?checkin="+dt+"&checkout="+ret+"&adults="+nl:"")),"Houses, condos and cabins"],
    ["Vrbo",lk("hotels","https://www.vrbo.com/search?destination="+q+(d?"&startDate="+dt+"&endDate="+ret+"&adults="+nl:"")),"Vacation homes, good for groups"],
    ["Booking.com",lk("hotels","https://www.booking.com/searchresults.html?ss="+q+(d?"&checkin="+dt+"&checkout="+ret+"&group_adults="+nl:"")),"Hotels, condos and lodges"],
    ["Expedia",lk("hotels","https://www.expedia.com/Hotel-Search?destination="+q+(d?"&startDate="+dt+"&endDate="+ret+"&adults="+nl:"")),"Hotels and resort stays"],
    ["Places to stay near "+M.n+" (map)",gmap("lodging near "+loc),"Opens Google Maps"]]}
function gtPopHTML(k){if(k==="lodge")return lodgePopHTML();if(k==="tix")return tixPopHTML();var M=mfind(S.trip.mt),ap=tripAp(M),dd=tripDates(),car=k==="car",
  L=car?carLinks(M,ap,dd[0],dd[1]):shutLinks(M,ap),ops=car?[]:shOps(M),dt=dd[0]&&dd[1]?fmtd(dd[0])+" to "+fmtd(dd[1]):"";
  var h='<div class="flph"><div><h2 id="flpt">'+(car?'Rental cars at '+esc(ap):'Airport shuttles to '+esc(M.n))+'</h2><p class="fine">'+
    (car?esc(apLabel(ap))+(dt?' · '+esc(dt):'')+'. Ask for all-wheel drive or snow tires.':'From '+esc(apLabel(ap))+(ops.length?'':'. We don’t know a shuttle company for this mountain, so these search for one.'))+
    '</p></div><button type="button" class="flpx" data-gtclose aria-label="Close">&times;</button></div><div class="flpb"><div class="floptl">';
  /* shuttle companies' sites can't be opened with a trip filled in, so show what you'll type into them */
  if(!car){var r=typeof rsGet==="function"?rsGet(false):null,nl=typeof nlOf==="function"?nlOf(S.trip):1,bits=[];
    if(r&&r.to&&r.to.ar)bits.push("You land "+(dd[0]?fmtd(r.to.nd?addDays(dd[0],1):dd[0])+" at ":"at ")+fmt12(r.to.ar));
    if(r&&r.bk&&r.bk.tm)bits.push("your flight home leaves "+(dd[1]?fmtd(dd[1])+" at ":"at ")+fmt12(r.bk.tm));
    bits.push(nl+" "+(nl>1?"people":"person"));
    h+='<p class="fine" style="margin:0 0 10px;color:var(--ink)"><b>Have this ready:</b> '+esc(bits.join(", "))+'.</p>'}
  if(!car&&ops.length){h+=L.slice(0,ops.length).map(gtRow).join("")+'</div><p class="lab" style="margin:14px 0 6px">Or search</p><div class="floptl">';L=L.slice(ops.length)}
  return h+L.map(gtRow).join("")+'</div><p class="fine" style="margin-top:12px">These open other sites in a new tab. Prices and times are on their sites.</p></div><div class="flpf"><button type="button" class="btn ghost" data-gtclose>Close</button></div>'}
function lodgePopHTML(){var M=mfind(S.trip.mt),dd=tripDates(),nl=typeof nlOf==="function"?nlOf(S.trip):1,dt=dd[0]&&dd[1]?fmtd(dd[0])+" to "+fmtd(dd[1]):"";
  return'<div class="flph"><div><h2 id="flpt">Places to stay near '+esc(M.n)+'</h2><p class="fine">'+(dt?esc(dt)+' · ':'')+nl+' '+(nl>1?'people':'person')+'. Each opens already searching for these.</p></div><button type="button" class="flpx" data-gtclose aria-label="Close">&times;</button></div>'+
    '<div class="flpb"><div class="floptl">'+lodgeLinks(M).map(gtRow).join("")+'</div><p class="fine" style="margin-top:12px">These open other sites in a new tab. Prices are on their sites. Condos with a kitchen usually beat resort hotels for groups.</p></div><div class="flpf"><button type="button" class="btn ghost" data-gtclose>Close</button></div>'}
function gtPopOpen(k,btn){if(typeof flPopEl!=="function")return;var d=flPopEl();if(d.open)flPopClose(1);FLP.leg="";GTP.k=k;GTP.btn=btn;d.innerHTML=gtPopHTML(k);
  if(!d.open){if(d.showModal)d.showModal();else d.setAttribute("open","")}flPopPlace();document.documentElement.classList.add("flpopon");try{d.querySelector(".flpx").focus()}catch(e){}}
document.addEventListener("click",function(e){var t=e.target,b;if(!t.closest)return;
  if(b=t.closest("[data-gtpop]")){e.preventDefault();gtPopOpen(b.dataset.gtpop,b);return}
  if(t.closest("[data-gtclose]")){e.preventDefault();var d=document.getElementById("flpop");if(d&&d.open)d.close();return}});
/* after closing, put the keyboard back on the button that opened it */
document.addEventListener("close",function(e){if(!e.target||e.target.id!=="flpop"||!GTP.k)return;var k=GTP.k;GTP.k="";
  var b=document.querySelector('[data-gtpop="'+k+'"]');if(b)try{b.focus()}catch(x){}},true);

/* Book it page: the same links, with the trip's airport and dates */
(function(o){bkPlan=function(){var P=o.apply(this,arguments);try{P.items.forEach(function(it){
  if(it.id==="car")it.links=carLinks(P.M,P.to,P.dt,P.ret).map(function(x){return[x[0],x[1]]});
  if(it.id==="shuttle"){var ops=shOps(P.M);it.links=shutLinks(P.M,P.to).map(function(x){return[x[0],x[1]]});
    if(ops.length)it.note=ops.map(function(o){return o[0]+": "+o[2]}).join(". ")+". Book ahead for peak weekends."}})}catch(e){}return P}})(bkPlan);

/* Book it page: the rental car and airport shuttle boxes get the same Find buttons and pop-up, in place of their link
   buttons. A rental car you already booked keeps its "Open your rental car booking" link. */
(function(o){RES.book=function(){var h=o.apply(this,arguments);if(typeof h!=="string")return h;
  var sw=function(k,pop,label){var re=new RegExp('(<section class="bx" data-k="'+k+'">[\\s\\S]*?)<div class="bxl">([\\s\\S]*?)</div>(</section>)');
    return h.replace(re,function(all,a,inner,c){if(/Open your/.test(inner))return all;return a+'<div class="bxl"><button type="button" class="btn sm gtgo" data-gtpop="'+pop+'">'+label+'</button></div>'+c})};
  h=sw("car","car","Find rental cars");h=sw("shuttle","sh","Find airport shuttles");return h}})(RES.book);

/* Trip board (yours and one shared with you): the rental car and airport shuttle rows get the same Find buttons in place
   of their single link. A rental car you already booked keeps its "Open your rental car booking" link. */
(function(o){boardHTML=function(){var h=o.apply(this,arguments);if(typeof h!=="string")return h;
  var sw=function(lab,pop,label){var re=new RegExp('(<th scope="row"><b>'+lab+'</b>[\\s\\S]*?)<span class="bdl">(<a [^>]*>[\\s\\S]*?</a>)</span>');
    return h.replace(re,function(all,a,link){if(/Open your/.test(link))return all;return a+'<span class="bdl"><button type="button" class="lnkb gtgo" data-gtpop="'+pop+'">'+label+'</button></span>'})};
  h=sw("Rental car","car","Find rental cars");h=sw("Airport shuttle","sh","Find airport shuttles");return h}})(boardHTML);

/* Lodging: the same kind of button. On the planner's Where you're staying question it replaces the "Or search on"
   link buttons (the map button stays); on Book it and the trip board it replaces the lodging links, unless you already
   booked (then "Open your reservation" stays). */
(function(o){resRowHTML=function(k,oo){var h=o.apply(this,arguments);if(k!=="lodge"||typeof h!=="string")return h;
  return h.replace(/<p class="fine s22or">Or search on:<\/p><div class="bkl">[\s\S]*?<\/div>/,'<div class="gtbtns"><button type="button" class="btn ghost sm gtgo" data-gtpop="lodge">Find places to stay</button></div>').replace('<p class="fine">Each opens already searching ','<p class="fine">Airbnb, Vrbo, Booking.com and Expedia open already searching ')}})(resRowHTML);
(function(o){RES.book=function(){var h=o.apply(this,arguments);if(typeof h!=="string")return h;
  return h.replace(/(<section class="bx" data-k="lodge">[\s\S]*?)<div class="bxl">([\s\S]*?)<\/div>(<\/section>)/,function(all,a,inner,c){if(/Open your/.test(inner))return all;return a+'<div class="bxl"><button type="button" class="btn sm gtgo" data-gtpop="lodge">Find places to stay</button></div>'+c})}})(RES.book);
(function(o){boardHTML=function(){var h=o.apply(this,arguments);if(typeof h!=="string")return h;
  return h.replace(/(<th scope="row"><b>Lodging<\/b>[\s\S]*?)<span class="bdl">(<a [^>]*>[\s\S]*?<\/a>)<\/span>/,function(all,a,link){if(/Open your/.test(link))return all;return a+'<span class="bdl"><button type="button" class="lnkb gtgo" data-gtpop="lodge">Find places to stay</button></span>'})}})(boardHTML);

/* Ski pass: "Find lift tickets" opens the mountain's own ticket page and each season pass that covers it, with its
   price and how many days it gives here. Same pop-up, on the Ski pass question, Book it and the trip board. */
var PURL={epic:"https://www.epicpass.com/",epicl:"https://www.epicpass.com/",ikon:"https://www.ikonpass.com/",ikonb:"https://www.ikonpass.com/",mc:"https://www.mountaincollective.com/",indy:"https://www.indyskipass.com/"};
function tixLinks(M){var L=[["Lift tickets at "+M.n,lk("passes",turl(M)),"The mountain’s own site. Buying online a few days ahead is usually cheaper than the window."]];
  PRODS.forEach(function(p){var d=p.cov(M,99);if(!(d>0)||!PURL[p.id])return;L.push([p.n,lk("passes",PURL[p.id]),"About "+D(p.p)+" for the season · "+(d>=99?"unlimited days":d+" day"+(d>1?"s":""))+" here"])});
  return L}
function tixPopHTML(){var M=mfind(S.trip.mt),L=tixLinks(M);
  return'<div class="flph"><div><h2 id="flpt">Lift tickets for '+esc(M.n)+'</h2><p class="fine">Day tickets from the mountain'+(L.length>1?', or a season pass that covers it':'')+'.</p></div><button type="button" class="flpx" data-gtclose aria-label="Close">&times;</button></div>'+
    '<div class="flpb"><div class="floptl">'+gtRow(L[0])+'</div>'+(L.length>1?'<p class="lab" style="margin:14px 0 6px">Season passes that cover '+esc(M.n)+'</p><div class="floptl">'+L.slice(1).map(gtRow).join("")+'</div>':'')+
    '<p class="fine" style="margin-top:12px">These open other sites in a new tab. Pass prices go up as the season goes on, so check the pass site before you buy.</p></div><div class="flpf"><button type="button" class="btn ghost" data-gtclose>Close</button></div>'}
(function(o){passPage=window.passPage=function(){var h=o.apply(this,arguments);if(typeof h!=="string")return h;
  return h+'<div class="gtbtns"><button type="button" class="btn ghost sm gtgo" data-gtpop="tix">Find lift tickets</button></div>'}})(window.passPage);
(function(o){RES.book=function(){var h=o.apply(this,arguments);if(typeof h!=="string")return h;
  return h.replace(/(<section class="bx" data-k="tix">[\s\S]*?)<div class="bxl">[\s\S]*?<\/div>(<\/section>)/,'$1<div class="bxl"><button type="button" class="btn sm gtgo" data-gtpop="tix">Find lift tickets</button></div>$2')}})(RES.book);
(function(o){boardHTML=function(){var h=o.apply(this,arguments);if(typeof h!=="string")return h;
  return h.replace(/(<th scope="row"><b>Ski pass<\/b>[\s\S]*?)<span class="bdl"><a [^>]*>[\s\S]*?<\/a><\/span>/,'$1<span class="bdl"><button type="button" class="lnkb gtgo" data-gtpop="tix">Find lift tickets</button></span>')}})(boardHTML);
