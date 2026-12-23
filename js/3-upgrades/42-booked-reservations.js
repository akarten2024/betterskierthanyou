/* WHAT THIS FILE DOES: In the cost breakdown you can type what you paid for lodging (one total, split by people) and enter your flight there and back (airline, flight number, cost). Those real amounts replace the estimates, and the trip board you share shows them. */
/* ===== reservations: lodging total, flight there, flight back ===== */

var AIRLINES=[["AS","Alaska"],["G4","Allegiant"],["AA","American"],["XP","Avelo"],["MX","Breeze"],["DL","Delta"],["F9","Frontier"],["HA","Hawaiian"],["B6","JetBlue"],["WN","Southwest"],["NK","Spirit"],["SY","Sun Country"],["UA","United"],["AC","Air Canada"],["WS","WestJet"],["F8","Flair"],["PD","Porter"],["EI","Aer Lingus"],["AF","Air France"],["OS","Austrian"],["BA","British Airways"],["U2","easyJet"],["AY","Finnair"],["IB","Iberia"],["AZ","ITA Airways"],["KL","KLM"],["LH","Lufthansa"],["DY","Norwegian"],["FR","Ryanair"],["SK","SAS"],["LX","Swiss"],["VS","Virgin Atlantic"],["JL","Japan Airlines"],["NH","ANA"],["QF","Qantas"],["NZ","Air New Zealand"],["LA","LATAM"],["XX","Other airline"]];
function alName(c){var a=AIRLINES.filter(function(x){return x[0]===c})[0];return a?a[1]:""}

/* ---------- cleaning: everything typed in, or read from a shared link, passes through these ---------- */
function okAmt(v){v=+v;return v>0&&v<=1000000?Math.round(v*100)/100:0}
function okText(t,n){return String(t==null?"":t).replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,n)}
function okNo(v){return String(v==null?"":v).replace(/\D/g,"").slice(0,4)}
function okAl(v){v=String(v||"");return alName(v)?v:""}
function okUrl(u){u=okText(u,300);if(!u)return"";if(!/^[a-z][a-z0-9+.-]*:/i.test(u)&&/^[^\s\/]+\.[^\s\/]+/.test(u))u="https://"+u;try{var x=new URL(u);return x.protocol==="https:"||x.protocol==="http:"?x.href.slice(0,300):""}catch(e){return""}}
function okTm(v){v=String(v||"");return/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?v:""}
function fmt12(t){if(!t)return"";var h=+t.slice(0,2),m=t.slice(3);return(h%12||12)+":"+m+" "+(h<12?"AM":"PM")}
function okLeg(l){l=l||{};return{al:okAl(l.al),no:okNo(l.no),tm:okTm(l.tm),ar:okTm(l.ar),nd:l.nd?1:0}}
function rsClean(r){r=r||{};return{lodge:okAmt(r.lodge),ln:okText(r.ln,60),lu:okUrl(r.lu),to:okLeg(r.to),bk:okLeg(r.bk),fc:okAmt(r.fc),fe:(r.fe===0||r.fe===false||r.fe==="0")?0:1,fu:okUrl(r.fu),cu:okUrl(r.cu)}}
function rsHas(r){return!!(r&&(r.lodge||r.ln||r.lu||r.to.no||r.to.al||r.to.tm||r.to.ar||r.bk.no||r.bk.al||r.bk.tm||r.bk.ar||r.fc||r.fu||r.cu))}

/* ---------- where it lives: on the trip, so it is remembered ---------- */
function rsGet(create){var t=S.trip;if(create&&(!t.rs||t.rs.mt!==t.mt))t.rs={mt:t.mt,lodge:0,ln:"",lu:"",to:{al:"",no:"",tm:"",ar:"",nd:0},bk:{al:"",no:"",tm:"",ar:"",nd:0},fc:0,fe:1,fu:"",cu:""};return t.rs&&t.rs.mt===t.mt?t.rs:null}
function rsAct(){var r=(S.board&&S.board.shared)?S.shareRs:rsGet(false);return r?rsClean(r):null}
function bkAmt(id){var r=rsAct();if(!r)return 0;return id==="lodge"?r.lodge:r.fc}
/* Called by the cost math: real amounts that replace estimates. Only for the mountain you are planning. */
function bkOver(m){if(!m||m.n!==S.trip.mt)return null;var r=rsAct();if(!r||!(r.lodge||r.fc))return null;return{lodge:r.lodge,fPer:r.fc,fAll:r.fe!==0}}
function bkFlAll(){return false}

function legText(l){return l.al&&l.al!=="XX"?alName(l.al):""}

/* ---------- share link ---------- */
function shareUrl(u){try{var x=new URL(u);if(/(^|\.)airbnb\.[a-z.]+$/.test(x.hostname)&&/^\/rooms\/\d+/.test(x.pathname))return x.origin+x.pathname}catch(e){}return u}
function bkShareStr(){var r=rsAct();if(!rsHas(r))return"";var o={l:[r.lodge,r.ln,shareUrl(r.lu)],t:[r.to.al,r.to.no,r.to.tm,r.to.ar,r.to.nd],b:[r.bk.al,r.bk.no,r.bk.tm,r.bk.ar,r.bk.nd],c:r.fc,e:r.fe,f:r.fu,u:r.cu};return"&k=BK2-"+b64e(o)}
function bkShareLoad(raw){S.shareRs=null;var m=String(raw).match(/[#?&]k=BK2-([A-Za-z0-9+\/=]+)/);if(!m)return;var o;try{o=b64d(m[1])}catch(e){return}
if(!o||typeof o!=="object")return;var a=function(x,n){return Array.isArray(x)?x:[]},l=a(o.l),t=a(o.t),b=a(o.b);
var r=rsClean({lodge:l[0],ln:l[1],lu:l[2],to:{al:t[0],no:t[1],tm:t[2],ar:t[3],nd:t[4]},bk:{al:b[0],no:b[1],tm:b[2],ar:b[3],nd:b[4]},fc:o.c,fe:o.e,fu:o.f,cu:o.u});if(rsHas(r))S.shareRs=r}

/* ---------- the entry boxes inside the cost breakdown ---------- */
function resAir(path,v){return'<select class="txt" data-res="'+path+'" aria-label="Airline"><option value="">Airline</option>'+AIRLINES.map(function(a){return'<option value="'+a[0]+'"'+(a[0]===v?' selected':'')+'>'+esc(a[1])+'</option>'}).join("")+'</select>'}
function resLeg(key,title,l){return'<div class="leg"><b>'+title+'</b><div class="legrow one">'+resAir(key+".al",l.al)+'</div>'+flStatus(key,l)+'<div class="legtms"><label class="f"><span>Takes off</span><input class="txt" type="time" data-res="'+key+'.tm" value="'+esc(l.tm)+'"></label><label class="f"><span>Lands'+(l.nd?' (next day)':'')+'</span><input class="txt" type="time" data-res="'+key+'.ar" value="'+esc(l.ar)+'"></label></div></div>'}
function resRowHTML(k,o){var rs=rsGet(false),r=rsClean(rs),s=S.trip,N=Math.max(1,nlOf(s));
if(k==="lodge"){var open=r.ln||r.lu;return'<div class="resb"><label class="f"><span>Already booked? Type the total you paid for the whole stay ('+curSym()+')</span><input class="txt" type="number" min="0" step="1" inputmode="decimal" data-res="lodge" placeholder="Empty keeps the estimate" value="'+(r.lodge?Math.round(fromUSD(r.lodge)):"")+'"></label>'+(r.lodge?'<p class="fine" style="margin:0 0 6px"><b>'+D(r.lodge/N)+' each</b> for '+N+' '+(N>1?(s.solo?'people sharing':'people'):'person')+'.</p>':'')+'<details'+(open?' open':'')+'><summary class="fine">Add the place name or a link (optional)</summary><label class="f"><span>Name of the place</span><input class="txt" type="text" maxlength="60" data-res="ln" value="'+esc(r.ln)+'" placeholder="e.g. Cozy cabin near the lifts"></label><label class="f"><span>Link to the Airbnb or booking</span><input class="txt" type="text" maxlength="300" data-res="lu" value="'+esc(r.lu)+'" placeholder="https://..."></label></details></div>'}
if(k==="travel"&&o.trav===1){return'<div class="resb"><p class="fine" style="margin:0 0 6px">Choose an airline to see flights for your route, then click the one you want.</p>'+resLeg("to","Flight there",r.to)+resLeg("bk","Flight back",r.bk)+'<label class="f"><span>What your flights cost you, both ways ('+curSym()+')</span><input class="txt" type="number" min="0" step="1" inputmode="decimal" data-res="fc" placeholder="Empty keeps the estimate" value="'+(r.fc?Math.round(fromUSD(r.fc)):"")+'"></label>'+(N>1&&r.fc?'<p class="fine" style="margin:0 0 6px">Only your own flights are counted: <b>'+D(r.fc)+'</b>. Everyone else adds $0, and can enter their own on their own copy.</p>':'')+'<details'+(r.fu?' open':'')+'><summary class="fine">Add a link to your booking (optional)</summary><label class="f"><span>Link to your flight booking</span><input class="txt" type="text" maxlength="300" data-res="fu" value="'+esc(r.fu)+'" placeholder="https://..."></label></details></div>'}
return""}

/* typing saves right away; the page refreshes a moment later so the totals update without stealing your cursor */
function rsSet(path,val){var r=rsGet(true),p=path.split("."),v=String(val);
if(path==="lodge"){r.lodge=v===""?0:okAmt(toUSD(+v));return}
if(path==="fc"){r.fc=v===""?0:okAmt(toUSD(+v));return}
if(path==="fe"){r.fe=v==="1"?1:0;return}
if(path==="ln"){r.ln=v.slice(0,60);return}if(path==="lu"){r.lu=v.slice(0,300);return}if(path==="fu"){r.fu=v.slice(0,300);return}if(path==="cu"){r.cu=v.slice(0,300);return}
var l=r[p[0]];if(!l)return;if(p[1]==="al")l.al=okAl(v);else if(p[1]==="no")l.no=okNo(v);else if(p[1]==="tm")l.tm=okTm(v);else if(p[1]==="ar")l.ar=okTm(v)}
var RST=null;
function rsRedraw(){var a=document.activeElement,d=a&&a.dataset?a.dataset:{},key=d.res?'[data-res="'+d.res+'"]':d.dpc?"[data-dpc]":d.oc!==undefined?'[data-oc="'+d.oc+'"]':"",pos=null;try{if(key&&a.selectionStart!=null)pos=a.selectionStart}catch(e){}
draw("trip");flAuto();if(key){var n=document.querySelector(key);if(n){try{n.focus();if(pos!=null&&n.setSelectionRange)n.setSelectionRange(pos,pos)}catch(e){}}}}
function rsSched(ms){clearTimeout(RST);RST=setTimeout(rsRedraw,ms)}
document.addEventListener("input",function(e){var t=e.target;if(!t.dataset||!t.dataset.res||t.tagName==="SELECT")return;rsSet(t.dataset.res,t.value);if(typeof sessSave==="function")sessSave();rsSched(900)});
document.addEventListener("change",function(e){var t=e.target;if(!t.dataset||!t.dataset.res)return;rsSet(t.dataset.res,t.type==="checkbox"?(t.checked?"1":"0"):t.value);if(typeof sessSave==="function")sessSave();rsSched(t.tagName==="SELECT"?0:150)});

/* ---------- Book it page: lodging and flights get their amounts from the cost breakdown ---------- */
(function(o){bkItemHTML=function(it){var h=o(it);if(it.id!=="lodge"&&it.id!=="flt")return h;var r=rsAct(),a=bkAmt(it.id==="lodge"?"lodge":"flt"),has=it.id==="lodge"?!!(r&&r.lodge):!!(r&&r.fc);
var note='<span class="fine bkres">'+(has?(it.id==="lodge"?'Total entered: '+D(r.lodge)+'. ':'Total entered: '+D(r.fc)+'. '):'Type what you paid in the cost breakdown. ')+'<button class="lnkb" type="button" data-step="2">Open cost breakdown</button></span>';
return h.replace(/<label class="bkamt">[\s\S]*?<\/label>/,note)}})(bkItemHTML);

/* ---------- trip board: a card showing the reservations ---------- */
function rsLink(k){var r=typeof rsAct==="function"?rsAct():null;return r&&r[k]?r[k]:""}
function linkBtn(u,t){var host="";try{host=new URL(u).hostname.replace(/^www\./,"")}catch(e){}return'<a class="btn sm" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer nofollow">'+esc(t)+(host?' ('+esc(host)+')':'')+' ↗</a>'}
function resvCard(){var r=rsAct();if(!rsHas(r))return"";var P=S.bkp;if(!P)return"";var h="",N=Math.max(1,nlOf(S.trip)),fly=S.trip.trav===1;
if(r.lodge||r.ln||r.lu){h+='<div class="rsv"><span class="lab">Where you are staying</span><b class="rsvt">'+(r.lu?'<a class="rsvl" href="'+esc(r.lu)+'" target="_blank" rel="noopener noreferrer nofollow">'+esc(r.ln||"Lodging")+' ↗</a>':esc(r.ln||"Lodging"))+'</b><dl class="qf"><div><dt>Check in</dt><dd>'+esc(fmtd(P.dt))+'</dd></div><div><dt>Check out</dt><dd>'+esc(fmtd(P.ret))+'</dd></div>'+(r.lodge?'<div><dt>Total for the stay</dt><dd>'+D(r.lodge)+'</dd></div>'+(N>1?'<div><dt>Split '+N+' ways</dt><dd>'+D(r.lodge/N)+' each</dd></div>':''):'')+'</dl>'+(r.lu?'<div>'+linkBtn(r.lu,"Open the reservation")+'</div>':'')+'</div>'}
if(fly&&(r.to.no||r.to.al||r.to.tm||r.to.ar||r.bk.no||r.bk.al||r.bk.tm||r.bk.ar||r.fc||r.fu)){var leg=function(t,l,d){return'<div><dt>'+t+'</dt><dd>'+(legText(l)?esc(legText(l)):'<span class="nl">Not entered</span>')+(d?' <small class="fine">'+esc(fmtd(d))+'</small>':'')+(l.tm?'<br><b>Takes off '+esc(fmt12(l.tm))+'</b>':'')+(l.ar?'<br><b>Lands '+esc(fmt12(l.ar))+(l.nd?' (next day)':'')+'</b>':'')+'</dd></div>'};
h+='<div class="rsv"><span class="lab">Flights</span><b class="rsvt">'+(P.f&&P.to?esc(P.f)+' to '+esc(P.to):'Your flights')+'</b><dl class="qf">'+leg("Flight there",r.to,P.dt)+leg("Flight back",r.bk,P.ret)+(r.fc?'<div><dt>Flights, yours</dt><dd>'+D(r.fc)+'</dd></div>':'')+'</dl>'+(r.fu?'<div>'+linkBtn(r.fu,"Open the booking")+'</div>':'')+'</div>'}
return h?'<section class="card rsvcard"><h2 class="bh2">Your reservations</h2><div class="rsvgrid">'+h+'</div><p class="fine" style="margin:10px 0 0">Amounts you entered replace the estimates in the totals on this page.</p></section>':""}
/* someone opens a shared link and makes their own copy: keep the group's lodging total, leave flights and passes for them to enter */
function rsAdopt(r0){var t=S.trip,cur=rsGet(false),lodge=r0?r0.lodge:0;if(cur){if(!cur.lodge&&lodge){cur.lodge=lodge;cur.ln=r0.ln;cur.lu=r0.lu}}else{t.rs={mt:t.mt,lodge:lodge,ln:r0?r0.ln:"",lu:r0?r0.lu:"",to:{al:"",no:"",tm:"",ar:"",nd:0},bk:{al:"",no:"",tm:"",ar:"",nd:0},fc:0,fe:1,fu:""}}S.shareRs=null;try{if(location.hash&&history.replaceState)history.replaceState(null,"",location.pathname+location.search.replace(/[?&]fresh=1/,""))}catch(e){}if(typeof sessSave==="function")sessSave();try{draw("trip")}catch(e){}}
function ownCard(){var s=S.trip,sh=S.board&&S.board.shared;if(!sh&&(S.bdv!=="grp"||s.solo||(s.people||0)+(s.kids||0)<2))return"";return'<section class="card ownbd"><h2 class="bh2">'+(sh?'Change my flights and pass':'Add your own pass and flights')+'</h2><p class="fine" style="margin:0 0 10px">'+(sh?'Everyone has their own pass and their own flights. Open the cost breakdown, enter your pass price and your flights and cost, and you get your own itinerary and your own total. The group lodging total comes with you.':'People you send this to can add their own pass and flights here. Each person’s pass and flights only count for them, so nothing they add changes your numbers.')+'</p>'+(sh?'<button class="btn" type="button" data-bd="mine">Change my flights and pass</button>':'')+'</section>'}
(function(o){boardHTML=function(){var h=o();if(!S.trip.picked)return h;var card="",own="";try{card=resvCard()}catch(e){}try{own=ownCard()}catch(e){}if(!card&&!own)return h;
if(card)h=h.replace(", and nothing else.",", plus the booking amounts, flights and links you added. Anyone with the link can see them.");
var a='<div class="bgrid"><section class="card"><h2 class="bh2">How much to put away</h2>',k=h.indexOf(a);return k>-1?h.slice(0,k)+card+own+h.slice(k):h}})(boardHTML);

/* ---------- copied text summary ---------- */
(function(o){planText=function(){var t=o(),r=rsAct();if(!rsHas(r))return t;var l=[];
if(r.lodge||r.ln||r.lu)l.push("Lodging: "+(r.ln||"booked")+(r.lodge?", "+D(r.lodge)+" total":"")+(r.lu?"\n  "+r.lu:""));
if(S.trip.trav===1&&(r.to.no||r.to.al||r.to.tm||r.to.ar||r.bk.no||r.bk.al||r.bk.tm||r.bk.ar||r.fc||r.fu)){l.push("Flight there: "+(legText(r.to)||"not entered")+(r.to.tm?", takes off "+fmt12(r.to.tm):"")+(r.to.ar?", lands "+fmt12(r.to.ar)+(r.to.nd?" (next day)":""):""));l.push("Flight back: "+(legText(r.bk)||"not entered")+(r.bk.tm?", takes off "+fmt12(r.bk.tm):"")+(r.bk.ar?", lands "+fmt12(r.bk.ar)+(r.bk.nd?" (next day)":""):""));if(r.fc)l.push("Flights: "+D(r.fc)+" (yours only)");if(r.fu)l.push("  "+r.fu)}
return l.length?t+"\n\nRESERVATIONS\n"+l.join("\n"):t}})(planText);

/* ---------- pick a flight: choose the route and airline, see the flights, click one (asks netlify/functions/flight.js, which reads Google Flights) ---------- */
var FLS={to:{st:"",msg:"",key:"",list:[]},bk:{st:"",msg:"",key:"",list:[]}};
function flDate(leg){var s=S.trip,d=leg==="to"?s.arr:s.dep;return/^\d{4}-\d{2}-\d{2}$/.test(d||"")?d:""}
function flRoute(leg){var rt=typeof lfArgs==="function"?lfArgs():{};return leg==="to"?[rt.f||"",rt.to||""]:[rt.to||"",rt.f||""]}
function flDur(m){return m?Math.floor(m/60)+"h "+(m%60)+"m":""}
function flOpt(leg,i,o){return'<button type="button" class="flopt" data-flpick="'+leg+'" data-i="'+i+'"><b>'+esc(fmt12(o.dep))+' → '+esc(fmt12(o.arr))+(o.nextDay?' <small>+1 day</small>':'')+'</b><span>'+esc(o.name||alName(o.al)||o.al)+' · '+(o.stops?o.stops+' stop'+(o.stops>1?'s':'')+(o.via.length?' via '+esc(o.via.join(", ")):''):'nonstop')+(o.mins?' · '+flDur(o.mins):'')+'</span>'+(o.price?'<em>'+D(o.price)+'</em>':'')+'</button>'}
function flStatus(key,l){var d=flDate(key),f=FLS[key]||{},r=flRoute(key),btn=function(t){return' <button class="lnkb" type="button" data-fl="'+key+'">'+t+'</button>'};
if(!r[0]||!r[1])return'<p class="fine legst">Add your home airport in the trip planner to see flights.</p>';
if(!d)return'<p class="fine legst">Pick your trip dates to see flights.</p>';
var al=l.al&&l.al!=="XX"?alName(l.al):"",what=r[0]+" to "+r[1]+" on "+fmtd(d)+(al?" with "+al:"");
if(f.st==="load")return'<p class="fine legst" role="status">Finding flights, '+esc(what)+'…</p>';
if(f.st==="ok"&&f.list.length)return'<div class="legst" role="status"><p class="fine" style="margin:0 0 6px">Flights '+esc(what)+'. Click one to use it. Prices are one way, per person, from Google Flights.'+btn("Refresh")+'</p><div class="floptl">'+f.list.map(function(o,i){return flOpt(key,i,o)}).join("")+'</div></div>';
if(f.st==="ok")return'<p class="fine legst" role="status">No flights found '+esc(what)+'. Try another airline or no airline.'+btn("Search again")+'</p>';
if(f.st==="err")return'<p class="fine legst" role="status">'+esc(f.msg)+btn("Try again")+'</p>';
return'<p class="fine legst">'+btn("Show flights "+esc(r[0])+" to "+esc(r[1])+(al?" with "+esc(al):""))+'</p>'}
function flPaint(leg){var i=document.querySelector('[data-res="'+leg+'.al"]'),st=i&&i.closest(".leg")?i.closest(".leg").querySelector(".legst"):null,r=rsGet(false);if(st&&r)st.outerHTML=flStatus(leg,r[leg])}
function flFind(leg){var r=rsGet(true),l=r[leg],d=flDate(leg),ro=flRoute(leg);if(!d||!ro[0]||!ro[1])return;var al=l.al&&l.al!=="XX"?l.al:"",key=[ro[0],ro[1],d,al].join("|");
FLS[leg]={st:"load",msg:"",key:key,list:[]};flPaint(leg);
var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},25000);
fetch("/.netlify/functions/flight?from="+ro[0]+"&to="+ro[1]+"&d="+d+(al?"&al="+al:""),{signal:ctl.signal}).then(function(x){return x.json().catch(function(){return{}}).then(function(j){return{ok:x.ok,code:x.status,j:j}})}).then(function(x){clearTimeout(tm);if(FLS[leg].key!==key)return;
if(x.ok&&x.j&&Array.isArray(x.j.options)){FLS[leg].st="ok";FLS[leg].list=x.j.options}
else{FLS[leg].st="err";FLS[leg].msg=x.code===503?"Flight search can’t find the SerpApi key on the server. "+(x.j&&x.j.seen&&x.j.seen.length?"Variables it can see: "+x.j.seen.join(", ")+". It needs one named SERPAPI_KEY.":"It sees no variables with that name. Check the name and scopes in Netlify, then deploy again."):x.code===400?"I can only search dates within the next 11 months. Type your flight details instead.":x.code===429?"Too many searches. Wait a minute and try again.":x.code===404||x.code===501?(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)||location.protocol==="file:"?"Flight search only works on the live site, not on a local copy. Type your flight details instead.":"Flight search isn’t switched on for this site yet. Type your flight details below instead."):"Couldn’t get flights right now. Type your flight details instead."}
flPaint(leg)}).catch(function(){clearTimeout(tm);if(FLS[leg].key!==key)return;FLS[leg].st="err";FLS[leg].msg="Couldn’t reach the flight service. Type your flight details instead.";flPaint(leg)})}
function flAuto(){}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-fl]");if(b){e.preventDefault();flFind(b.dataset.fl==="bk"?"bk":"to");return}
b=e.target.closest&&e.target.closest("[data-flpick]");if(!b)return;e.preventDefault();var leg=b.dataset.flpick==="bk"?"bk":"to",o=(FLS[leg].list||[])[+b.dataset.i],r=rsGet(true);if(!o||!r)return;
var l=r[leg];l.al=okAl(o.al)||"XX";l.no=okNo(o.no);l.tm=okTm(o.dep);l.ar=okTm(o.arr);l.nd=o.nextDay?1:0;
if(typeof sessSave==="function")sessSave();draw("trip");
/* picking your last flight moves on to the next planner question (Lodging), not straight to Book it, so no
   question is skipped (owner's request, Dec 22, 2026). Outside the planner questions it stays where you are. */
if(S.view==="plan"&&S.step===1&&typeof window.wzGo==="function")window.wzGo((S.wz||0)+1)});
/* changing the airline clears the old list so you never click a stale flight */
document.addEventListener("change",function(e){var t=e.target,m=t.dataset&&t.dataset.res&&t.dataset.res.match(/^(to|bk)\.al$/);if(m)FLS[m[1]]={st:"",msg:"",key:"",list:[]}},true);

/* ---------- trip board: Individual / Group toggle ---------- */
/* c is the group-level cost result. With "Count everyone" off, flights show $0 in the group view. */
function bdView(grp){return grp&&S.bdv!=="pp"?"grp":"pp"}
function bdCut(c){var f=c.fl;return f&&!f.all?f.n*f.per:0}
/* a day pass that covers fewer days than you ski: show the pass price and the extra ticket days as two lines */
function tixSplit(x,c,bv){return"";var px=bv==="pp"?c.px/Math.max(1,c.n):c.px,tot=bdVal(x,c,bv);if(!(px>0)||tot-px<1)return"";var why=[];if(c.pxd>0)why.push(c.pxd+" more ski day"+(c.pxd>1?"s":"")+" not covered by the pass");if(c.pxh>0)why.push(c.pxh+" adult"+(c.pxh>1?"s":"")+" without a pass");if(c.pxk>0)why.push(c.pxk+" kid"+(c.pxk>1?"s":""));return'<tr><td>'+esc(x[1])+' (pass price)'+(c.pxh>0?'<br><small class="fine">your price for those with a pass, shared across all '+c.n+' people</small>':'')+'</td><td>'+D(px)+' <span class="bdbk">entered</span></td></tr><tr><td>Extra lift tickets'+(why.length?'<br><small class="fine">'+esc(why.join(", "))+'</small>':'')+'</td><td>'+D(tot-px)+'</td></tr>'}
function bdVal(x,c,bv){var k=rowKey(x),f=k==="tix"?(c.fixT||0):k==="travel"?(c.fixF||0):0;return bv==="pp"?(x[2]-f)/Math.max(1,c.n)+f:x[2]-(k==="travel"?bdCut(c):0)}
function bdTot(c,bv,eachTot){return bv==="pp"?eachTot:c.tot-bdCut(c)}
function bdToggle(grp,bv){return grp?'<div class="seg bdv" role="group" aria-label="Show costs as"><button class="chip'+(bv==="pp"?' on':'')+'" type="button" data-bdv="pp" aria-pressed="'+(bv==="pp")+'">Individual</button><button class="chip'+(bv==="grp"?' on':'')+'" type="button" data-bdv="grp" aria-pressed="'+(bv==="grp")+'">Group</button></div>':""}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-bdv]");if(!b)return;S.bdv=b.dataset.bdv==="pp"?"pp":"grp";if(typeof sessSave==="function")sessSave();var bx=$("boardbox");if(bx&&S.view==="board"){bx.innerHTML=boardHTML();fillPrint()}});
