/* WHAT THIS FILE DOES: Adds a "Check live fares" box to the Flights card on the Book it page. It asks netlify/functions/fares.js, which combines Google Flights (SerpApi) and Amadeus prices. */
/* The cost math is not changed: live fares are shown for comparison next to the estimate. */
var LF={key:"",st:"idle",j:null,msg:""};
function lfArgs(){var s=S.trip,M=mfind(s.mt),n=s.solo?1:s.people+s.kids,dt=s.arr||S.book.date,ret=s.arr&&s.dep?s.dep:addDays(dt,Math.max(1,(s.stay||s.days)-1)),to=DA[M.n]||DS[M.s]||"",f=parseAp(s.from||S.book.from);return{f:f,to:to,d:dt,r:ret,n:n,M:M}}
function lfPanel(){var a=lfArgs(),key=[a.f,a.to,a.d,a.r].join("|");if(LF.key!==key&&LF.st!=="load"){LF={key:key,st:"idle",j:null,msg:""}}
var h='<div id="lfare" class="lfare">';
if(LF.st==="load")h+='<p class="fine" style="margin:0">Checking live fares…</p>';
else if(LF.st==="ok"&&LF.j){var j=LF.j,note=a.n>1?" ("+a.n+" travelers: about "+D(j.low*a.n)+" total)":"";
h+='<p class="lab" style="margin:0 0 6px">Live fares, round trip, per person</p>'+(j.offers.length?'<ul class="lfl">'+j.offers.slice(0,5).map(function(o){return'<li><b>'+D(o.price)+'</b> <span>'+esc(o.airline||"Airline not listed")+' · '+(o.stops?o.stops+" stop"+(o.stops>1?"s":""):"nonstop")+' · '+esc(o.source)+'</span></li>'}).join("")+'</ul><p class="fine" style="margin:6px 0 0">Lowest found: '+D(j.low)+' per person'+note+'. Checked from '+j.sources.filter(function(x){return x.ok}).map(function(x){return esc(x.name)}).join(" and ")+'. Fares change often, so confirm when you book.</p>':'<p class="fine" style="margin:0">No fares came back for those dates. Try the search links below.</p>')+'<button class="chip" data-lfare="1" style="margin-top:6px">Check again</button>'}
else{if(LF.msg)h+='<p class="fine" style="margin:0 0 6px">'+esc(LF.msg)+'</p>';h+='<button class="chip" data-lfare="1"'+(a.f&&a.to?"":" disabled")+'>Check live fares</button>'+(a.f&&a.to?'':' <span class="fine">Pick your home airport first.</span>')}
return h+'</div>'}
function lfPaint(){var el=$("lfare");if(el)el.outerHTML=lfPanel()}
function lfRun(){var a=lfArgs();if(!a.f||!a.to||LF.st==="load")return;var key=[a.f,a.to,a.d,a.r].join("|");LF={key:key,st:"load",j:null,msg:""};lfPaint();
var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},25000);
fetch("/.netlify/functions/fares?from="+a.f+"&to="+a.to+"&d="+a.d+"&r="+a.r,{signal:ctl.signal}).then(function(x){return x.json().catch(function(){return{}}).then(function(j){return{ok:x.ok,code:x.status,j:j}})}).then(function(x){clearTimeout(tm);if(LF.key!==key)return;
if(x.ok&&x.j&&x.j.offers){LF.st="ok";LF.j=x.j}else{LF.st="idle";LF.msg=x.code===503?"Live fares aren’t switched on for this site yet. The links below still open a live search.":x.code===429?"Too many lookups. Wait a minute and try again.":x.code===404||x.code===501?"Live fares only work on the live site, not on a local copy.":x.code===400?"Those dates are outside what fare search covers. Try dates within the next 11 months.":"Couldn’t get live fares right now. The links below still open a live search."}
lfPaint()}).catch(function(){clearTimeout(tm);if(LF.key!==key)return;LF.st="idle";LF.msg="Couldn’t reach the fare service. The links below still open a live search.";lfPaint()})}
(function(o){RES.book=function(){var h=o();if(S.trip.trav!==1)return h;var m='<div class="bki" data-id="flt">',i=h.indexOf(m);if(i<0)return h;var r=/<div class="bki"|<h3/g;r.lastIndex=i+m.length;var x=r.exec(h);if(!x)return h;return h.slice(0,x.index)+lfPanel()+h.slice(x.index)}})(RES.book);
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-lfare]");if(b){lfRun()}});
