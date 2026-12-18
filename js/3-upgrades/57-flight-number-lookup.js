/* WHAT THIS FILE DOES: Two things for flights.
   1. Whole-city airports. "Chicago" or a Chicago ZIP code means every Chicago airport (O'Hare and Midway), and the
      mountain means every airport near it, so flight lists show flights from all of them. Picking a flight there
      switches "Flying from" and "Flying into" to the airports that flight actually uses.
   2. "Already booked? Flight number." Type something like "UA 1234" and press Find my flight: the site looks up
      that flight on your date (through netlify/functions/flight.js) and fills in the airline, times and airports. */

var FLN={to:"",bk:""};
/* "UA 1234", "ua1234", "1234" (uses the airline you picked). Returns [airline code, number] or null. */
function flnParse(v,al){v=String(v||"").toUpperCase().replace(/[^A-Z0-9]/g,"");var m=v.match(/^([A-Z0-9]{2})(\d{1,4})$/);
  if(m&&alName(m[1]))return[m[1],m[2].replace(/^0+/,"")];if(/^\d{1,4}$/.test(v)&&al&&al!=="XX")return[al,v.replace(/^0+/,"")];return null}

/* The flight number box for one flight: "to", "bk", or "x0", "x1"… (extra multi-city flights, file 58). */
function flnBox(key,l){var cur=l.al&&l.al!=="XX"&&l.no?l.al+" "+l.no:(l.no||"");
  return '<div class="flnum"><label class="f"><span>Already booked? Flight number</span><input class="txt" type="text" maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck="false" data-flno="'+key+'" placeholder="e.g. UA 1234" value="'+esc(cur)+'"></label><button type="button" class="btn ghost sm" data-flnum="'+key+'">Find my flight</button></div>'+
    (FLN[key]?'<p class="fine flnmsg" role="status">'+esc(FLN[key])+'</p>':'')}
(function(o){resLeg=function(key,title,l){return o(key,title,l).replace('<div class="legrow one">',flnBox(key,l)+'<div class="legrow one">')}})(resLeg);
/* Each flight, wherever it lives: the there and back flights in S.trip.rs, extra ones in S.trip.xl. */
function legKey(v){return v==="bk"?"bk":/^x\d$/.test(v||"")?v:"to"}
function legX(leg){var m=/^x(\d)$/.exec(leg);return m&&S.trip.xl?S.trip.xl[+m[1]]||null:null}
function legObj(leg){return legX(leg)||rsGet(true)[leg]}
function legDate(leg){var x=legX(leg);return x?(/^\d{4}-\d{2}-\d{2}$/.test(x.d||"")?x.d:""):flDate(leg)}
function legRoute(leg){var x=legX(leg);return x?[apsOf(x.f).join("/"),apsOf(x.t).join("/")]:flRoute(leg)}
function legLists(leg){return legX(leg)?XFLS:FLS}

/* ---------- which airports a search covers ---------- */
if(typeof S.trip.fwide!=="string")S.trip.fwide="";if(typeof S.trip.fnar!=="string")S.trip.fnar="";if(typeof S.trip.dapAuto!=="number")S.trip.dapAuto=0;
/* Copies of helpers that file 53 keeps private: the suggested airport, where the mountain is, an airport's name. */
var DA57=Object.assign({},DA);
function defAp57(M){return DA57[M.n]||DS[M.s]||""}
function mtLL57(M){var x=(typeof SNOWAREAS!=="undefined"?SNOWAREAS:[]).filter(function(a){return a[0]===M.n})[0];if(x)return{ll:[x[2],x[3]]};var d=defAp57(M);return AC[d]?{ll:AC[d]}:null}
function apName57(c){var a=apList().filter(function(y){return y.code===c})[0];return a?a.name:(typeof APN!=="undefined"&&APN[c]?APN[c]:c)}
function apNear(lat,lon){return nearAps(lat,lon,3).filter(function(x,i){return i===0||x.d<=45}).map(function(x){return x.a.code})}
/* Every airport for what was typed in "Leaving from": a city label, a city name, a ZIP code or one airport. */
function apsOf(v){v=String(v||"").trim();if(!v)return[];
  var m=v.match(/\(([A-Za-z]{3}(?:\s+or\s+[A-Za-z]{3})*)\)\s*$/);if(m)return m[1].toUpperCase().split(/\s+or\s+/i).filter(function(c){return AC[c]});
  var z=v.match(/^(?:zip\s*)?(\d{5})(?:-\d{4})?$/i);if(z){var zz=PLC.z[z[1].slice(0,3)];return zz?apNear(zz[0],zz[1]):[]}
  var lo=v.toLowerCase().replace(/\s+/g," "),P=pidx(),p=P.filter(function(x){return x.key===lo||x.label.toLowerCase()===lo})[0]||P.filter(function(x){return x.city.toLowerCase()===lo.replace(/,.*$/,"").trim()}).sort(function(a,b){return b.n-a.n})[0];
  if(p)return apNear(p.lat,p.lon);var a=parseAp(v);return a?[a]:[]}
/* Your home airports: the whole city, even after a picked flight narrowed "Leaving from" to one airport. */
function orgSet(){var s=S.trip,v=s.from||S.book.from||"";if(s.fnar&&v===s.fnar&&s.fwide)v=s.fwide;return apsOf(v)}
/* Airports near the mountain: the suggested one plus others within about 130 miles (at most 3), unless you chose one. */
function dstSet(){var s=S.trip,M=mfind(s.mt);if(!M)return[];if(s.dap&&s.dapm===s.mt&&!s.dapAuto&&AC[s.dap])return[s.dap];
  var d=defAp57(M),an=mtLL57(M),out=d?[d]:[];if(an)apList().map(function(a){return{c:a.code,d:gcmi(an.ll,a.ll)}}).filter(function(x){return x.d<=130}).sort(function(x,y){return x.d-y.d}).forEach(function(x){if(out.length<3&&out.indexOf(x.c)<0)out.push(x.c)});return out}
flRoute=function(leg){var o=orgSet().join("/"),d=dstSet().join("/");return leg==="to"?[o,d]:[d,o]};
function apLabel(c){return apName57(c)+" ("+c+")"}
/* A flight was chosen: make "Leaving from" and "Flying into" the airports it really uses. */
function flUseAps(o){var s=S.trip,M=mfind(s.mt),ch=0;if(!o)return;
  var os=orgSet();if(o.fa&&AC[o.fa]&&os.length>1&&os.indexOf(o.fa)>-1&&s.from!==apLabel(o.fa)){if(!(s.fnar&&s.from===s.fnar))s.fwide=s.from;s.fnar=apLabel(o.fa);s.from=s.fnar;S.book.from=s.fnar;LS.set("bsty-from",s.fnar);ch=1}
  var an=M&&mtLL57(M);if(o.ta&&AC[o.ta]&&an&&gcmi(an.ll,AC[o.ta])<=200&&dstSet().length>1&&!(s.dap===o.ta&&s.dapm===s.mt)){s.dap=o.ta;s.dapm=s.mt;s.dapAuto=1;ch=1}
  return ch}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest('[data-flpick="to"]');if(!b)return;flUseAps((FLS.to.list||[])[+b.dataset.i])},true);
/* "Flying from" shows every airport searched, with a way back to the whole city; "Flying into" can be any nearby airport. */
(function(o){flyAirports=function(M,s){var h=o(M,s),os=orgSet(),ds=dstSet();
  if(os.length>1&&!(s.fnar&&s.from===s.fnar))h=h.replace(/(<div class="flyap-r"><span>Flying from<\/span><b>)[^<]*/,"$1"+esc(os.join(" or "))+" · "+esc(s.from.replace(/\s*\(.*$/,"")));
  if(s.fnar&&s.from===s.fnar&&s.fwide)h=h.replace('<button class="lnkb" type="button" data-wz="3">Change</button>','<button class="lnkb" type="button" data-flwide>Use every '+esc(s.fwide.replace(/,.*$|\s*\(.*$/,""))+' airport</button> <button class="lnkb" type="button" data-wz="3">Change</button>');
  var any=!(s.dap&&s.dapm===s.mt);if(any)h=h.replace(/ selected>/g,">");
  return h.replace('<select class="txt" id="wz-dap" aria-label="Airport you fly into">','<select class="txt" id="wz-dap" aria-label="Airport you fly into"><option value="*"'+(any?' selected':'')+'>Any nearby airport ('+esc(ds.join(", "))+')</option>')}})(flyAirports);
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-flwide]");if(!b)return;e.preventDefault();var s=S.trip;setFrom(s.fwide,"tfrom");s.fnar="";s.fwide="";if(typeof sessSave==="function")sessSave()});
document.addEventListener("change",function(e){var t=e.target;if(t.id!=="wz-dap")return;e.stopImmediatePropagation();var T=S.trip;
  if(t.value==="*"){T.dap="";T.dapm="";T.dapAuto=0}else{T.dap=t.value;T.dapm=T.mt;T.dapAuto=0}if(typeof sessSave==="function")sessSave();draw("trip")},true);

/* ---------- Find my flight ---------- */
function flnFind(leg){var l=legObj(leg);if(!l)return;var inp=document.querySelector('[data-flno="'+leg+'"]'),v=inp?inp.value:"",p=flnParse(v,l.al),d=legDate(leg),ro=legRoute(leg);
  var say=function(t){FLN[leg]=t;draw("trip")};
  if(!p)return say(/^\d+$/.test(String(v).trim())?"Pick the airline above, or type it with the number, like UA 1234.":"Type the airline and number, like UA 1234.");
  if(!d)return say(legX(leg)?"Pick this flight’s date first.":"Pick your trip dates first, so I know which day to check.");
  var btn=document.querySelector('[data-flnum="'+leg+'"]');if(btn){btn.disabled=true;btn.textContent="Looking…"}
  var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},25000);
  fetch("/.netlify/functions/flight?from="+encodeURIComponent(ro[0])+"&to="+encodeURIComponent(ro[1])+"&d="+d+"&al="+p[0]+"&no="+p[1],{signal:ctl.signal})
    .then(function(x){return x.json().catch(function(){return{}}).then(function(j){return{ok:x.ok,code:x.status,j:j}})})
    .then(function(x){clearTimeout(tm);var name=(alName(p[0])||p[0])+" "+p[1],an=alName(p[0])||p[0];
      if(x.ok&&x.j&&Array.isArray(x.j.options)&&x.j.options.length){var os=ro[0].split("/"),L=x.j.options,f=L.filter(function(o){return os.indexOf(o.fa)>-1})[0]||L[0];
        l.al=okAl(p[0])||"XX";l.no=okNo(p[1]);l.tm=okTm(f.dep);l.ar=okTm(f.arr);l.nd=f.nextDay?1:0;
        if(leg==="to")flUseAps(f);var xx=legX(leg);if(xx){if(f.fa)xx.f=f.fa;if(f.ta)xx.t=f.ta}
        if(typeof sessSave==="function")sessSave();
        return say("Found "+name+": "+(f.fa||"")+" "+fmt12(f.dep)+" → "+(f.ta||"")+" "+fmt12(f.arr)+(f.nextDay?" (next day)":"")+(f.stops?", "+f.stops+" stop"+(f.stops>1?"s":""):"")+". Times are filled in below.")}
      if(x.ok){l.al=okAl(p[0])||l.al;l.no=okNo(p[1]);if(typeof sessSave==="function")sessSave();
        var near=x.j&&Array.isArray(x.j.near)?x.j.near:[];
        if(near.length){legLists(leg)[leg]={st:"ok",msg:"",key:[ro[0],ro[1],d,p[0]].join("|"),list:near};
          return say("I couldn’t find "+name+" on "+fmtd(d)+". Here are "+an+"’s flights from "+ro[0].replace(/\//g," or ")+" that day: tap yours, or type the times below.")}
        return say("I couldn’t find "+name+" on "+fmtd(d)+". Check the number and date, or type the times below. I saved the flight number.")}
      say(x.code===429?"Too many searches. Wait a minute and try again.":/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)?"Flight lookup only works on the live site. Type the times below instead.":"Couldn’t look up flights right now. Type the times below instead.")})
    .catch(function(){clearTimeout(tm);say("Couldn’t reach the flight service. Type the times below instead.")})}

document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-flnum]");if(!b)return;e.preventDefault();flnFind(legKey(b.dataset.flnum))});
document.addEventListener("keydown",function(e){var t=e.target;if(e.key==="Enter"&&t&&t.dataset&&t.dataset.flno){e.preventDefault();flnFind(legKey(t.dataset.flno))}});
