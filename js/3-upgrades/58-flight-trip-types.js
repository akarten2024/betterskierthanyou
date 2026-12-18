/* WHAT THIS FILE DOES: Flight choices on the Transportation page.
   1. One way, Round trip or Multi-city, at the top of the flights. One way shows only the flight there, round trip
      shows there and back, and multi-city adds an "Add a flight" button for more flights, each with its own
      from, to and date, plus the same flight list and flight number lookup as the others.
   2. Each flight has a big "Find flights" button. The flights open in a box beside that flight (a sheet from the
      bottom on phones), with an arrow pointing back at it, sorting (nonstop first, the default; price low to high;
      shortest), a "Nonstop only" switch and airline filters.
   Extra multi-city flights live in S.trip.xl. They are shown on this page only, not on Book it or in share links. */

if(typeof S.trip.ftype!=="string")S.trip.ftype="rt";
if(!Array.isArray(S.trip.xl))S.trip.xl=[];
var XFLS={};
var FSORT={by:"ns",only:0,al:""};
var FLP={leg:""};
var FTYPES=[["ow","One way"],["rt","Round trip"],["mc","Multi-city"]];
var XMAX=4;

/* ---------- sorting a flight list ---------- */
function flOrder(list){var ix=list.map(function(o,i){return i});
  if(FSORT.only)ix=ix.filter(function(i){return!list[i].stops});
  if(FSORT.al&&list.some(function(o){return o.al===FSORT.al}))ix=ix.filter(function(i){return list[i].al===FSORT.al});
  var dep=function(i){return list[i].dep||""},pr=function(i){return list[i].price>0?list[i].price:1e9},du=function(i){return list[i].mins>0?list[i].mins:1e9};
  ix.sort(function(a,b){
    if(FSORT.by==="price")return pr(a)-pr(b)||(list[a].stops-list[b].stops)||(dep(a)<dep(b)?-1:1);
    if(FSORT.by==="dur")return du(a)-du(b)||pr(a)-pr(b);
    return(list[a].stops-list[b].stops)||(dep(a)<dep(b)?-1:dep(a)>dep(b)?1:0)});
  return ix}
function sortBar(list){var b=function(v,t){return'<button type="button" class="fsb" data-fsort="'+v+'" aria-pressed="'+(FSORT.by===v)+'">'+t+'</button>'};
  var seen={},als=(list||[]).filter(function(o){if(seen[o.al])return 0;return seen[o.al]=1}).map(function(o){return[o.al,o.name||alName(o.al)||o.al]}),cur=FSORT.al&&seen[FSORT.al]?FSORT.al:"";
  var a=function(v,t){return'<button type="button" class="fsb" data-fal="'+v+'" aria-pressed="'+(cur===v)+'">'+esc(t)+'</button>'};
  return'<div class="fsort" role="group" aria-label="Sort flights">'+b("ns","Nonstop first")+b("price","Price: low to high")+b("dur","Shortest")+
    '<button type="button" class="fsb" data-fnso aria-pressed="'+!!FSORT.only+'">Nonstop only</button></div>'+
    (als.length>1?'<div class="fsort fals" role="group" aria-label="Airline">'+a("","All airlines")+als.map(function(x){return a(x[0],x[1])}).join("")+'</div>':'')}
/* A whole list, sorted, with the flight you already chose marked. "pick" is the attribute its buttons use. */
function flListHTML(leg,list,l,pick){var ix=flOrder(list),
  btns=ix.map(function(i){var o=list[i],h=flOpt(leg,i,o);if(pick!=="data-flpick")h=h.replace('data-flpick="'+leg+'"',pick+'="'+leg+'"');
    var on=l&&l.no&&o.no===l.no&&o.al===l.al;return on?h.replace('class="flopt"','class="flopt on" aria-pressed="true"'):h}).join("");
  return sortBar(list)+(btns?'<div class="floptl">'+btns+'</div>':'<p class="fine">No flights match these filters. Turn off Nonstop only or choose All airlines.</p>')}

/* "Airline" in the airline menus means any airline. */
(function(o){resAir=function(path,v){return o(path,v).replace('<option value="">Airline</option>','<option value="">Any airline</option>')}})(resAir);

/* ---------- extra multi-city flights ---------- */
function xClean(x){x=x||{};return{f:okText(x.f,60),t:okText(x.t,60),d:/^\d{4}-\d{2}-\d{2}$/.test(x.d||"")?x.d:"",al:okAl(x.al),no:okNo(x.no),tm:okTm(x.tm),ar:okTm(x.ar),nd:x.nd?1:0}}
/* ---------- one flight's box: airline + Find flights, what was found, flight number, times ---------- */
function rtTxt(v){return String(v||"").replace(/\//g," or ")}
function flReady(leg){var ro=legRoute(leg);return!!(ro[0]&&ro[1]&&legDate(leg))}
function flStat(leg){var L=legLists(leg)[leg]||{},ro=legRoute(leg),d=legDate(leg),l=legObj(leg)||{},x=legX(leg),
  al=l.al&&l.al!=="XX"?alName(l.al):"",p=function(t){return'<p class="fine legst" role="status">'+t+'</p>'};
  if(!ro[0]||!ro[1])return p(x?"Type where this flight leaves from and lands, a city or an airport, to find flights.":"Add your home city in the trip planner to find flights.");
  if(!d)return p(x?"Pick this flight’s date to find flights.":"Pick your trip dates to find flights.");
  var what=esc(rtTxt(ro[0]))+" to "+esc(rtTxt(ro[1]))+" on "+esc(fmtd(d))+(al?" with "+esc(al):"");
  if(L.st==="load")return p("Finding flights from "+what+"…");
  if(L.st==="ok"&&L.list&&L.list.length){var n=L.list.length+" flight"+(L.list.length>1?"s":""),see=" <button class=\"lnkb\" type=\"button\" data-flopen=\""+leg+"\">See all "+n+"</button>";
    return p(l.no&&l.tm?"You picked "+esc((alName(l.al)||l.al)+" "+l.no)+", leaving "+esc(fmt12(l.tm))+"."+see:n+" found. "+see.trim())}
  if(L.st==="ok")return p("No flights found from "+what+". Try any airline, or type your flight number.");
  if(L.st==="err")return p(esc(L.msg));
  return p("Searches every airport: "+what+".")}
flStatus=function(key){return flStat(key)};
function legHTML(leg,title,l,i){var x=i!=null,pre=x?i+".":leg+".",at=x?'data-x="':'data-res="';
  var h='<div class="leg'+(x?' xleg':'')+'" id="leg-'+leg+'"><div class="xlh"><b>'+title+'</b>'+(x?'<button type="button" class="lnkb" data-xrm="'+i+'">Remove</button>':'')+'</div>';
  if(x)h+='<div class="xlr"><label class="f"><span>From</span><input class="txt" type="text" maxlength="60" data-x="'+pre+'f" value="'+esc(l.f)+'" placeholder="City or airport"></label>'+
    '<label class="f"><span>To</span><input class="txt" type="text" maxlength="60" data-x="'+pre+'t" value="'+esc(l.t)+'" placeholder="City or airport"></label>'+
    '<label class="f"><span>Date</span><input class="txt" type="date" data-x="'+pre+'d" value="'+esc(l.d)+'"></label></div>';
  var air=resAir(pre+"al",l.al);if(x)air=air.replace('data-res="','data-x="');
  h+='<div class="flfrow">'+air+'<button type="button" class="btn flgo" data-flgo="'+leg+'"'+(flReady(leg)?'':' disabled')+'>Find flights</button></div>'+flStat(leg)+flnBox(leg,l);
  return h+'<div class="legtms"><label class="f"><span>Takes off</span><input class="txt" type="time" '+at+pre+'tm" value="'+esc(l.tm)+'"></label><label class="f"><span>Lands'+(l.nd?' (next day)':'')+'</span><input class="txt" type="time" '+at+pre+'ar" value="'+esc(l.ar)+'"></label></div></div>'}
function xLeg(i,x){return legHTML("x"+i,"Flight "+(i+3),x,i)}

function xFind(i){var leg="x"+i,x=S.trip.xl[i];if(!x)return;var ro=legRoute(leg);if(!x.d||!ro[0]||!ro[1])return;
  var al=x.al&&x.al!=="XX"?x.al:"",key=[ro[0],ro[1],x.d,al].join("|");XFLS[leg]={st:"load",msg:"",key:key,list:[]};draw("trip");
  var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},25000);
  fetch("/.netlify/functions/flight?from="+encodeURIComponent(ro[0])+"&to="+encodeURIComponent(ro[1])+"&d="+x.d+(al?"&al="+al:""),{signal:ctl.signal})
    .then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok,code:r.status,j:j}})})
    .then(function(r){clearTimeout(tm);if((XFLS[leg]||{}).key!==key)return;
      if(r.ok&&r.j&&Array.isArray(r.j.options))XFLS[leg]={st:"ok",msg:"",key:key,list:r.j.options};
      else XFLS[leg]={st:"err",key:key,list:[],msg:r.code===429?"Too many searches. Wait a minute and try again.":r.code===400?"I can only search dates within the next 11 months. Type your flight details instead.":/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)?"Flight search only works on the live site. Type your flight details instead.":"Couldn’t get flights right now. Type your flight details instead."};
      draw("trip");flPopRefresh()})
    .catch(function(){clearTimeout(tm);if((XFLS[leg]||{}).key!==key)return;XFLS[leg]={st:"err",key:key,list:[],msg:"Couldn’t reach the flight service. Type your flight details instead."};draw("trip");flPopRefresh()})}

/* ---------- the flights block ---------- */
function ftypeBar(){var t=S.trip.ftype;return'<div class="ftype" role="group" aria-label="Kind of trip">'+FTYPES.map(function(x){return'<button type="button" class="fsb" data-ftype="'+x[0]+'" aria-pressed="'+(t===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>'}
resLeg=function(key,title,l){if(key==="bk"&&S.trip.ftype==="ow")return"";return legHTML(key,title,l)};
(function(o){resRowHTML=function(k,oo){var h=o(k,oo);if(k!=="travel"||!h||h.indexOf('data-res="to.al"')<0)return h;var t=S.trip.ftype;
  h=h.replace('<p class="fine" style="margin:0 0 6px">Choose an airline to see flights for your route, then click the one you want.</p>',ftypeBar()+'<p class="fine" style="margin:0 0 6px">Tap Find flights to see flights from every airport near you, with any airline or the one you choose. Already booked? Type the flight number.</p>');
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
  if(b=t.closest("[data-fsort]")){e.preventDefault();FSORT.by=b.dataset.fsort;flPopRefresh();return}
  if(b=t.closest("[data-fnso]")){e.preventDefault();FSORT.only=FSORT.only?0:1;flPopRefresh();return}
  if(b=t.closest("[data-fal]")){e.preventDefault();FSORT.al=b.dataset.fal;flPopRefresh();return}
  if(b=t.closest("[data-flgo]")){e.preventDefault();var g=legKey(b.dataset.flgo);if(!flReady(g))return;if(legX(g))xFind(+g.slice(1));else flFind(g);flPopOpen(g);return}
  if(b=t.closest("[data-flopen]")){e.preventDefault();flPopOpen(legKey(b.dataset.flopen));return}
  if(b=t.closest("[data-flpclose]")){e.preventDefault();flPopClose();return}
  if(b=t.closest("[data-xadd]")){e.preventDefault();var L=S.trip.xl,prev=L[L.length-1];if(L.length>=XMAX)return;L.push(xClean({f:prev?prev.t:"",d:prev&&prev.d?prev.d:S.trip.dep}));xSave();draw("trip");flJump('[data-x="'+(L.length-1)+'.f"]');return}
  if(b=t.closest("[data-xrm]")){e.preventDefault();var i=+b.dataset.xrm;S.trip.xl.splice(i,1);XFLS={};Object.keys(FLN).forEach(function(k){if(/^x/.test(k))delete FLN[k]});xSave();draw("trip");return}
  if(b=t.closest("[data-xpick]")){e.preventDefault();var leg=b.dataset.xpick,x=legX(leg),o=((XFLS[leg]||{}).list||[])[+b.dataset.i];if(!x||!o)return;
    x.al=okAl(o.al)||"XX";x.no=okNo(o.no);x.tm=okTm(o.dep);x.ar=okTm(o.arr);x.nd=o.nextDay?1:0;if(o.fa&&apsOf(x.f).length>1)x.f=o.fa;if(o.ta&&apsOf(x.t).length>1)x.t=o.ta;xSave();flPopClose(1);draw("trip");var nx=legX("x"+(+leg.slice(1)+1))?"#leg-x"+(+leg.slice(1)+1)+" .flgo":"#leg-"+leg+" [data-flno]";flJump(nx);return}},false);
/* Picking the flight there or back: stay on this page until every flight is chosen, then go to Book it. */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-flpick]");if(!b)return;
  var leg=b.dataset.flpick==="bk"?"bk":"to",o=(FLS[leg].list||[])[+b.dataset.i],r=rsGet(true),t=S.trip.ftype;if(!o||!r)return;
  if(t==="ow"&&leg==="to"||t==="rt"&&leg==="bk"&&r.to.no){flPopClose(1);return}
  e.preventDefault();e.stopImmediatePropagation();
  var l=r[leg];l.al=okAl(o.al)||"XX";l.no=okNo(o.no);l.tm=okTm(o.dep);l.ar=okTm(o.arr);l.nd=o.nextDay?1:0;xSave();flPopClose(1);draw("trip");
  flJump(leg==="to"&&t!=="ow"?"#leg-bk .flgo":t==="mc"&&S.trip.xl.length?"#leg-x0 .flgo":'[data-flno="'+leg+'"]')},true);
/* The last flight picked: close the box before the page moves on to Book it. */
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#flpop [data-flpick]"))flPopClose(1)});
document.addEventListener("change",function(e){var t=e.target,k=t&&t.dataset&&t.dataset.x;if(!k)return;var m=/^(\d)\.(f|t|d|al|tm|ar)$/.exec(k),x=m&&S.trip.xl[+m[1]];if(!x)return;
  var v={};v[m[2]]=t.value;var c=xClean(Object.assign({},x,v));x[m[2]]=c[m[2]];
  if(/^(f|t|d|al)$/.test(m[2]))delete XFLS["x"+m[1]];xSave();draw("trip")});

/* ---------- the flights box ---------- */
function flPopEl(){var d=document.getElementById("flpop");if(d)return d;
  d=document.createElement("dialog");d.id="flpop";d.setAttribute("aria-labelledby","flpt");
  d.addEventListener("click",function(e){if(e.target===d)flPopClose()});
  d.addEventListener("close",function(){var g=FLP.leg;FLP.leg="";if(g&&!FLP.quiet){var a=document.querySelector("#leg-"+g+" .flgo");if(a)a.focus()}FLP.quiet=0});
  document.body.appendChild(d);return d}
function flPopHTML(leg){var L=legLists(leg)[leg]||{},ro=legRoute(leg),d=legDate(leg),l=legObj(leg)||{},al=l.al&&l.al!=="XX"?alName(l.al):"",x=legX(leg),
  ttl=leg==="to"?"Flight there":leg==="bk"?"Flight back":"Flight "+(+leg.slice(1)+3);
  var h='<div class="flph"><div><h2 id="flpt">'+ttl+': '+esc(rtTxt(ro[0]))+' to '+esc(rtTxt(ro[1]))+'</h2><p class="fine">'+esc(d?fmtd(d):"")+(al?" · "+esc(al)+" only":" · any airline")+'. Prices are one way, per person, from Google Flights.</p></div><button type="button" class="btn ghost sm" data-flpclose>Close</button></div><div class="flpb">';
  if(L.st==="load")h+='<p class="fine flpload" role="status">Finding flights…</p>';
  else if(L.st==="err")h+='<p class="fine" role="status">'+esc(L.msg)+'</p><button type="button" class="btn sm" data-flgo="'+leg+'">Try again</button>';
  else if(L.st==="ok"&&L.list.length)h+=flListHTML(leg,L.list,l,x?"data-xpick":"data-flpick");
  else if(L.st==="ok")h+='<p class="fine" role="status">No flights found. Try any airline, check the airports and date, or type your flight number.</p>';
  return h+'</div>'}
function flPopOpen(leg){FLP.leg=leg;var d=flPopEl();d.innerHTML=flPopHTML(leg);if(!d.open){if(d.showModal)d.showModal();else d.setAttribute("open","")}flPopPlace();try{d.querySelector("[data-flpclose]").focus()}catch(e){}}
function flPopRefresh(){var d=document.getElementById("flpop");if(!d||!d.open||!FLP.leg)return;var b=d.querySelector(".flpb"),y=b?b.scrollTop:0,f=document.activeElement&&d.contains(document.activeElement)?document.activeElement.outerHTML:"";
  d.innerHTML=flPopHTML(FLP.leg);flPopPlace();b=d.querySelector(".flpb");if(b)b.scrollTop=y;
  if(f){var m=f.match(/data-(fsort|fal|flpclose|fnso)(?:="([^"]*)")?/);if(m){var el=d.querySelector("[data-"+m[1]+(m[2]!=null?'="'+m[2]+'"':"")+"]");if(el)el.focus()}}}
function flPopClose(quiet){var d=document.getElementById("flpop");if(d&&d.open){FLP.quiet=quiet?1:0;d.close()}}
/* Beside the flight on wide screens (arrow pointing at its Find flights button), below it if there's no room,
   and a sheet from the bottom on phones. */
function flPopPlace(){var d=document.getElementById("flpop");if(!d||!d.open)return;var leg=FLP.leg,box=document.getElementById("leg-"+leg),a=box&&box.querySelector(".flgo"),W=innerWidth,H=innerHeight;
  d.style.cssText="";if(W<=760||!box){d.dataset.side="sheet";return}
  var br=box.getBoundingClientRect(),ar=(a||box).getBoundingClientRect(),room=W-br.right-36,w,left,top,side;
  if(room>=360){w=Math.min(460,room);left=br.right+20;side="r"}else{w=Math.min(520,W-32);left=Math.max(16,Math.min(ar.left,W-w-16));side="b"}
  d.dataset.side=side;d.style.width=w+"px";d.style.left=left+"px";
  if(side==="r"){var mh=Math.min(H-96,640);d.style.maxHeight=mh+"px";var hh=d.offsetHeight;top=Math.max(80,Math.min(ar.top+ar.height/2-48,H-hh-16));d.style.top=top+"px";d.style.setProperty("--ay",Math.max(18,Math.min(ar.top+ar.height/2-top,hh-18))+"px")}
  else{top=Math.max(80,Math.min(ar.bottom+14,H-260));d.style.top=top+"px";d.style.maxHeight=(H-top-16)+"px";d.style.setProperty("--ax",Math.max(18,Math.min(ar.left+ar.width/2-left,w-18))+"px");if(ar.bottom+14>top+4)d.dataset.side="bn"}}
addEventListener("resize",flPopPlace);addEventListener("scroll",flPopPlace,{passive:true});
/* Search results arriving for the there or back flight refresh the box too. */
(function(o){flPaint=function(leg){o(leg);flPopRefresh()}})(flPaint);
