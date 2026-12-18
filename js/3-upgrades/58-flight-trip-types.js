/* WHAT THIS FILE DOES: Flight choices on the Transportation page.
   1. One way, Round trip or Multi-city, at the top of the flights. One way shows only the flight there, round trip
      shows there and back, and multi-city adds an "Add a flight" button for more flights, each with its own
      from, to and date, plus the same flight list and flight number lookup as the others.
   2. Sorting for every flight list: nonstop first (the default), price low to high, or shortest, and a
      "Nonstop only" switch.
   Extra multi-city flights live in S.trip.xl. They are shown on this page only, not on Book it or in share links. */

if(typeof S.trip.ftype!=="string")S.trip.ftype="rt";
if(!Array.isArray(S.trip.xl))S.trip.xl=[];
var XFLS={};
var FSORT={by:"ns",only:0};
var FTYPES=[["ow","One way"],["rt","Round trip"],["mc","Multi-city"]];
var XMAX=4;

/* ---------- sorting a flight list ---------- */
function flOrder(list){var ix=list.map(function(o,i){return i});
  if(FSORT.only)ix=ix.filter(function(i){return!list[i].stops});
  var dep=function(i){return list[i].dep||""},pr=function(i){return list[i].price>0?list[i].price:1e9},du=function(i){return list[i].mins>0?list[i].mins:1e9};
  ix.sort(function(a,b){
    if(FSORT.by==="price")return pr(a)-pr(b)||(list[a].stops-list[b].stops)||(dep(a)<dep(b)?-1:1);
    if(FSORT.by==="dur")return du(a)-du(b)||pr(a)-pr(b);
    return(list[a].stops-list[b].stops)||(dep(a)<dep(b)?-1:dep(a)>dep(b)?1:0)});
  return ix}
function sortBar(){var b=function(v,t){return'<button type="button" class="fsb" data-fsort="'+v+'" aria-pressed="'+(FSORT.by===v)+'">'+t+'</button>'};
  return'<div class="fsort" role="group" aria-label="Sort flights">'+b("ns","Nonstop first")+b("price","Price: low to high")+b("dur","Shortest")+
    '<button type="button" class="fsb" data-fnso aria-pressed="'+!!FSORT.only+'">Nonstop only</button></div>'}
/* A whole list, sorted, with the flight you already chose marked. "pick" is the attribute its buttons use. */
function flListHTML(leg,list,l,pick){var ix=flOrder(list),
  btns=ix.map(function(i){var o=list[i],h=flOpt(leg,i,o);if(pick!=="data-flpick")h=h.replace('data-flpick="'+leg+'"',pick+'="'+leg+'"');
    var on=l&&l.no&&o.no===l.no&&o.al===l.al;return on?h.replace('class="flopt"','class="flopt on" aria-pressed="true"'):h}).join("");
  return sortBar()+(btns?'<div class="floptl">'+btns+'</div>':'<p class="fine">No nonstop flights on this route that day. Turn off Nonstop only to see flights with stops.</p>')}

/* The there and back lists: same words as before, plus sorting. */
(function(o){flStatus=function(key,l){var f=FLS[key]||{};if(!(f.st==="ok"&&f.list&&f.list.length))return o(key,l);
  var d=flDate(key),r=flRoute(key),al=l.al&&l.al!=="XX"?alName(l.al):"",what=r[0]+" to "+r[1]+" on "+fmtd(d)+(al?" with "+al:"");
  return'<div class="legst" role="status"><p class="fine" style="margin:0 0 6px">Flights '+esc(what)+'. Click one to use it. Prices are one way, per person, from Google Flights. <button class="lnkb" type="button" data-fl="'+key+'">Refresh</button></p>'+flListHTML(key,f.list,l,"data-flpick")+'</div>'}})(flStatus);

/* "Airline" in the airline menus means any airline. */
(function(o){resAir=function(path,v){return o(path,v).replace('<option value="">Airline</option>','<option value="">Any airline</option>')}})(resAir);

/* ---------- extra multi-city flights ---------- */
function xClean(x){x=x||{};return{f:okText(x.f,60),t:okText(x.t,60),d:/^\d{4}-\d{2}-\d{2}$/.test(x.d||"")?x.d:"",al:okAl(x.al),no:okNo(x.no),tm:okTm(x.tm),ar:okTm(x.ar),nd:x.nd?1:0}}
function xStatus(i,x){var leg="x"+i,f=XFLS[leg]||{},ro=legRoute(leg),al=x.al&&x.al!=="XX"?alName(x.al):"";
  var btn=function(t){return' <button class="lnkb" type="button" data-xfl="'+i+'">'+t+'</button>'};
  if(!ro[0]||!ro[1])return'<p class="fine legst">Type where this flight leaves from and lands, a city or an airport, to see flights.</p>';
  if(!x.d)return'<p class="fine legst">Pick this flight’s date to see flights.</p>';
  var what=ro[0]+" to "+ro[1]+" on "+fmtd(x.d)+(al?" with "+al:"");
  if(f.st==="load")return'<p class="fine legst" role="status">Finding flights, '+esc(what)+'…</p>';
  if(f.st==="ok"&&f.list.length)return'<div class="legst" role="status"><p class="fine" style="margin:0 0 6px">Flights '+esc(what)+'. Click one to use it. Prices are one way, per person, from Google Flights.'+btn("Refresh")+'</p>'+flListHTML(leg,f.list,x,"data-xpick")+'</div>';
  if(f.st==="ok")return'<p class="fine legst" role="status">No flights found '+esc(what)+'. Try another airline or any airline.'+btn("Search again")+'</p>';
  if(f.st==="err")return'<p class="fine legst" role="status">'+esc(f.msg)+btn("Try again")+'</p>';
  return'<p class="fine legst">'+btn("Show flights "+esc(ro[0])+" to "+esc(ro[1])+(al?" with "+esc(al):""))+'</p>'}
function xLeg(i,x){var p=function(k){return i+"."+k};
  return'<div class="leg xleg" id="xleg'+i+'"><div class="xlh"><b>Flight '+(i+3)+'</b><button type="button" class="lnkb" data-xrm="'+i+'">Remove</button></div>'+
    '<div class="xlr"><label class="f"><span>From</span><input class="txt" type="text" maxlength="60" data-x="'+p("f")+'" value="'+esc(x.f)+'" placeholder="City or airport"></label>'+
    '<label class="f"><span>To</span><input class="txt" type="text" maxlength="60" data-x="'+p("t")+'" value="'+esc(x.t)+'" placeholder="City or airport"></label>'+
    '<label class="f"><span>Date</span><input class="txt" type="date" data-x="'+p("d")+'" value="'+esc(x.d)+'"></label></div>'+
    flnBox("x"+i,x)+'<div class="legrow one">'+resAir(p("al"),x.al).replace('data-res="','data-x="')+'</div>'+xStatus(i,x)+
    '<div class="legtms"><label class="f"><span>Takes off</span><input class="txt" type="time" data-x="'+p("tm")+'" value="'+esc(x.tm)+'"></label><label class="f"><span>Lands'+(x.nd?' (next day)':'')+'</span><input class="txt" type="time" data-x="'+p("ar")+'" value="'+esc(x.ar)+'"></label></div></div>'}

function xFind(i){var leg="x"+i,x=S.trip.xl[i];if(!x)return;var ro=legRoute(leg);if(!x.d||!ro[0]||!ro[1])return;
  var al=x.al&&x.al!=="XX"?x.al:"",key=[ro[0],ro[1],x.d,al].join("|");XFLS[leg]={st:"load",msg:"",key:key,list:[]};draw("trip");
  var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},25000);
  fetch("/.netlify/functions/flight?from="+encodeURIComponent(ro[0])+"&to="+encodeURIComponent(ro[1])+"&d="+x.d+(al?"&al="+al:""),{signal:ctl.signal})
    .then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok,code:r.status,j:j}})})
    .then(function(r){clearTimeout(tm);if((XFLS[leg]||{}).key!==key)return;
      if(r.ok&&r.j&&Array.isArray(r.j.options))XFLS[leg]={st:"ok",msg:"",key:key,list:r.j.options};
      else XFLS[leg]={st:"err",key:key,list:[],msg:r.code===429?"Too many searches. Wait a minute and try again.":r.code===400?"I can only search dates within the next 11 months. Type your flight details instead.":/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)?"Flight search only works on the live site. Type your flight details instead.":"Couldn’t get flights right now. Type your flight details instead."};
      draw("trip")})
    .catch(function(){clearTimeout(tm);if((XFLS[leg]||{}).key!==key)return;XFLS[leg]={st:"err",key:key,list:[],msg:"Couldn’t reach the flight service. Type your flight details instead."};draw("trip")})}

/* ---------- the flights block ---------- */
function ftypeBar(){var t=S.trip.ftype;return'<div class="ftype" role="group" aria-label="Kind of trip">'+FTYPES.map(function(x){return'<button type="button" class="fsb" data-ftype="'+x[0]+'" aria-pressed="'+(t===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>'}
(function(o){resLeg=function(key,title,l){if(key==="bk"&&S.trip.ftype==="ow")return"";return o(key,title,l)}})(resLeg);
(function(o){resRowHTML=function(k,oo){var h=o(k,oo);if(k!=="travel"||!h||h.indexOf('data-res="to.al"')<0)return h;var t=S.trip.ftype;
  h=h.replace('<p class="fine" style="margin:0 0 6px">Choose an airline to see flights for your route, then click the one you want.</p>',ftypeBar()+'<p class="fine" style="margin:0 0 6px">Show the flights on your route with any airline, or choose one, then click the flight you want. Already booked? Type the flight number.</p>');
  var cost='<label class="f"><span>What your flights cost you, both ways';
  if(t==="ow")h=h.replace(cost,'<label class="f"><span>What your flight costs you');
  if(t==="mc"){var xs=S.trip.xl.map(function(x,i){return xLeg(i,x)}).join("");
    var add=S.trip.xl.length<XMAX?'<button type="button" class="btn ghost sm xadd" data-xadd>Add a flight</button>':'<p class="fine">You can add up to '+XMAX+' more flights.</p>';
    h=h.replace(cost,xs+add+'<label class="f"><span>What all your flights cost you')}
  return h}})(resRowHTML);

/* ---------- clicks and typing ---------- */
function xSave(){if(typeof sessSave==="function")sessSave()}
function flJump(sel){setTimeout(function(){var el=document.querySelector(sel);if(el){var g=el.closest(".leg")||el;g.scrollIntoView({behavior:"smooth",block:"start"});try{el.focus({preventScroll:true})}catch(e){}}},60)}
document.addEventListener("click",function(e){var t=e.target,b;if(!t.closest)return;
  if(b=t.closest("[data-ftype]")){e.preventDefault();S.trip.ftype=b.dataset.ftype;if(S.trip.ftype==="mc"&&!S.trip.xl.length)S.trip.xl.push(xClean({d:S.trip.dep}));xSave();draw("trip");flJump('[data-ftype="'+S.trip.ftype+'"]');return}
  if(b=t.closest("[data-fsort]")){e.preventDefault();FSORT.by=b.dataset.fsort;draw("trip");flJump('[data-fsort="'+FSORT.by+'"]');return}
  if(b=t.closest("[data-fnso]")){e.preventDefault();FSORT.only=FSORT.only?0:1;draw("trip");flJump("[data-fnso]");return}
  if(b=t.closest("[data-xadd]")){e.preventDefault();var L=S.trip.xl,prev=L[L.length-1];if(L.length>=XMAX)return;L.push(xClean({f:prev?prev.t:"",d:prev&&prev.d?prev.d:S.trip.dep}));xSave();draw("trip");flJump('[data-x="'+(L.length-1)+'.f"]');return}
  if(b=t.closest("[data-xrm]")){e.preventDefault();var i=+b.dataset.xrm;S.trip.xl.splice(i,1);XFLS={};Object.keys(FLN).forEach(function(k){if(/^x/.test(k))delete FLN[k]});xSave();draw("trip");return}
  if(b=t.closest("[data-xfl]")){e.preventDefault();xFind(+b.dataset.xfl);return}
  if(b=t.closest("[data-xpick]")){e.preventDefault();var leg=b.dataset.xpick,x=legX(leg),o=((XFLS[leg]||{}).list||[])[+b.dataset.i];if(!x||!o)return;
    x.al=okAl(o.al)||"XX";x.no=okNo(o.no);x.tm=okTm(o.dep);x.ar=okTm(o.arr);x.nd=o.nextDay?1:0;if(o.fa&&apsOf(x.f).length>1)x.f=o.fa;if(o.ta&&apsOf(x.t).length>1)x.t=o.ta;xSave();draw("trip");return}},false);
/* Picking the flight there or back: stay on this page until every flight is chosen, then go to Book it. */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-flpick]");if(!b)return;
  var leg=b.dataset.flpick==="bk"?"bk":"to",o=(FLS[leg].list||[])[+b.dataset.i],r=rsGet(true),t=S.trip.ftype;if(!o||!r)return;
  if(t==="ow"&&leg==="to"||t==="rt"&&leg==="bk"&&r.to.no)return;
  e.preventDefault();e.stopImmediatePropagation();
  var l=r[leg];l.al=okAl(o.al)||"XX";l.no=okNo(o.no);l.tm=okTm(o.dep);l.ar=okTm(o.arr);l.nd=o.nextDay?1:0;xSave();draw("trip");
  flJump(leg==="to"&&t!=="ow"?'[data-flno="bk"]':t==="mc"&&S.trip.xl.length?'[data-x="0.f"]':'[data-flno="'+leg+'"]')},true);
document.addEventListener("change",function(e){var t=e.target,k=t&&t.dataset&&t.dataset.x;if(!k)return;var m=/^(\d)\.(f|t|d|al|tm|ar)$/.exec(k),x=m&&S.trip.xl[+m[1]];if(!x)return;
  var v={};v[m[2]]=t.value;var c=xClean(Object.assign({},x,v));x[m[2]]=c[m[2]];
  if(/^(f|t|d|al)$/.test(m[2]))delete XFLS["x"+m[1]];xSave();draw("trip")});
