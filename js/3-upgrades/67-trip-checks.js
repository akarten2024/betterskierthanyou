/* WHAT THIS FILE DOES: Fixes found by testing 100 different trips (Dec 2026).
   1. Tidies trip details before every page draw: a leave date before the arrive date is swapped, and the trip board and
      planner say "Just you" for a group of one (no "1 people").
   2. No road trips across oceans: driving or taking a bus from North America to Japan, Europe, Australia, New Zealand or
      South America is not priced as gas. The cost row says to choose Fly instead.
   3. Date warnings at the top of the planner, cost breakdown, Book it and the trip board: dates that have already
      passed, and dates outside the usual ski season (northern mountains about late November to mid April, southern
      mountains about mid June to early October). */

/* ---------- 1. tidy trip details ---------- */
function tripTidy(){var s=S.trip;if(!s)return;
  if(s.arr&&s.dep&&s.dep<s.arr){var a=s.arr;s.arr=s.dep;s.dep=a;s.stay=clamp(Math.round((pdate(s.dep)-pdate(s.arr))/864e5)+1,1,366);s.days=Math.min(s.days||s.stay,s.stay)}
  /* a "group" of one adult and no kids is a solo trip (not while the Group question is open, so its slider doesn't jump) */
  if(!s.solo&&(+s.people||0)+(+s.kids||0)<=1&&!(S.view==="plan"&&S.step===1&&S.wz===2)){s.solo=1;s.kids=0}}
(function(o){draw=function(t){tripTidy();return o.apply(this,arguments)}})(draw);
(function(o){bkPlan=function(){tripTidy();return o.apply(this,arguments)}})(bkPlan);

/* ---------- 2. no driving across oceans ---------- */
/* Which part of the world a point is in (rough boxes; enough to tell continents apart). */
function worldPart(lat,lon){if(lat==null||lon==null)return"";
  if(lon<-30)return lat>12?"North America":"South America";
  if(lat<-10&&lon>110)return"Oceania";
  if(lon>=-30&&lon<60&&lat>34)return"Europe";
  if(lon>=60)return"Asia";return""}
/* true when you can't drive from home to this mountain */
function noRoad(from,M){if(!M)return false;var o=from&&typeof originOf==="function"?originOf(from):null;
  var home=o?worldPart(o.lat,o.lon):"North America";/* the planner only knows North American places */
  var there=M.k==="Asia"&&M.c!=="Japan"&&M.c!=="South Korea"?"Asia":M.k;
  if(M.c==="Japan")return true;/* an island: no road from anywhere the planner knows */
  return!!home&&!!there&&home!==there}
(function(o){tcalc=function(oo){var c=o(oo);try{if(oo.trav!==1&&oo.m&&noRoad(oo.from,oo.m)){var x=c.it[2];
  if(x){c.tot-=x[2]||0;x[2]=0;x[5]=1;x[3]="You can’t drive or take a bus to "+(oo.m.c||oo.m.n)+" from home. Choose Fly to price this trip."}}}catch(e){}return c}})(tcalc);
(function(o){driveInfo=function(fi,M,s){if(M&&noRoad(s.from,M))return'<p class="infob" style="margin:0 0 14px"><b>You can’t drive to '+esc(M.n)+'.</b> It is overseas from home. Choose <b>Fly</b> above to price flights.</p>';return o.apply(this,arguments)}})(driveInfo);

/* ---------- 3. date warnings ---------- */
function seasonOk(d,M){var m=+d.slice(5,7),day=+d.slice(8,10),south=M&&(M.k==="Oceania"||M.k==="South America");
  if(south)return(m>6&&m<10)||(m===6&&day>=10)||(m===10&&day<=10);
  return m===12||m<=3||(m===11&&day>=20)||(m===4&&day<=15)}
function dateWarn(){var s=S.trip;if(!s||!s.picked||!s.arr)return"";var M=mfind(s.mt),t=pipToday(),msg="";
  if(s.arr<t)msg="<b>These dates have passed.</b> Pick new dates to plan this trip again.";
  else if(M&&(!seasonOk(s.arr,M)||(s.dep&&!seasonOk(s.dep,M))))msg="<b>"+esc(M.n)+" may be closed then.</b> "+((M.k==="Oceania"||M.k==="South America")?"Ski season there usually runs from mid June to early October.":"Most mountains here are open from late November or December to about mid April.")+" Check the mountain’s season dates before you book.";
  return msg?'<p class="infob warnb" role="note">'+msg+'</p>':""}
(function(o){IN.trip=function(){var h=o.apply(this,arguments),w=dateWarn(),k='<div class="wzq">';return w&&h.indexOf(k)>-1?h.replace(k,w+k):h}})(IN.trip);
(function(o){RES.trip=function(){var h=o.apply(this,arguments),w=dateWarn();return w?w+h:h}})(RES.trip);
(function(o){RES.book=function(){var h=o.apply(this,arguments),w=dateWarn(),k='<div class="bxg">';return w&&h.indexOf(k)>-1?h.replace(k,w+k):h}})(RES.book);
(function(o){boardHTML=function(){var h=o.apply(this,arguments),w=dateWarn(),k='</header>';return w&&h.indexOf(k)>-1?h.replace(k,k+'<div style="padding:14px 18px 0">'+w+'</div>'):h}})(boardHTML);

/* ---------- 4. a city typed without its state ("Denver", "portland") ----------
   Matches the biggest city with that name, like Pip does, so flights and drives can be priced. */
var OFBUSY=0;
function cityGuess(v){if(OFBUSY||typeof pipFrom!=="function")return"";OFBUSY=1;try{var g=pipFrom(v);return g&&g!==v?g:""}catch(e){return""}finally{OFBUSY=0}}
(function(o){originOf=function(v){var r=o.apply(this,arguments);if(r||OFBUSY||!v||!/[a-z]{3}/i.test(v))return r;var g=cityGuess(String(v).trim());return g?o(g):r}})(originOf);
(function(o){setFrom=function(v,id){var g=v&&!OFBUSY?cityGuess(String(v).trim()):"";if(g){OFBUSY=1;var ok=false;try{ok=!!originOf(v)}finally{OFBUSY=0}if(!ok){v=g;var el=document.querySelector('.ac[data-ac="'+id+'"] .acq');if(el)el.value=g}}return o.call(this,v,id)}})(setFrom);
