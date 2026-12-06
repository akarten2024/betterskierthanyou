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
function okLeg(l){l=l||{};return{al:okAl(l.al),no:okNo(l.no),c:okAmt(l.c)}}
function rsClean(r){r=r||{};return{lodge:okAmt(r.lodge),ln:okText(r.ln,60),lu:okUrl(r.lu),to:okLeg(r.to),bk:okLeg(r.bk),fu:okUrl(r.fu)}}
function rsHas(r){return!!(r&&(r.lodge||r.ln||r.lu||r.to.no||r.to.al||r.to.c||r.bk.no||r.bk.al||r.bk.c||r.fu))}

/* ---------- where it lives: on the trip, so it is remembered ---------- */
function rsGet(create){var t=S.trip;if(create&&(!t.rs||t.rs.mt!==t.mt))t.rs={mt:t.mt,lodge:0,ln:"",lu:"",to:{al:"",no:"",c:0},bk:{al:"",no:"",c:0},fu:""};return t.rs&&t.rs.mt===t.mt?t.rs:null}
function rsAct(){var r=(S.board&&S.board.shared)?S.shareRs:rsGet(false);return r?rsClean(r):null}
function bkAmt(id){var r=rsAct();if(!r)return 0;return id==="lodge"?r.lodge:(r.to.c&&r.bk.c?r.to.c+r.bk.c:0)}
/* Called by the cost math: real amounts that replace estimates. Only for the mountain you are planning. */
function bkOver(m){if(!m||m.n!==S.trip.mt)return null;var r=rsAct();if(!r||!(r.lodge||r.to.c||r.bk.c))return null;return{lodge:r.lodge,fTo:r.to.c,fBack:r.bk.c}}

function legText(l){return l.no?(l.al&&l.al!=="XX"?alName(l.al)+" "+l.no:"Flight "+l.no):(l.al&&l.al!=="XX"?alName(l.al):"")}

/* ---------- share link ---------- */
function bkShareStr(){var r=rsAct();if(!rsHas(r))return"";var o={l:[r.lodge,r.ln,r.lu],t:[r.to.al,r.to.no,r.to.c],b:[r.bk.al,r.bk.no,r.bk.c],f:r.fu};return"&k=BK2-"+b64e(o)}
function bkShareLoad(raw){S.shareRs=null;var m=String(raw).match(/[#?&]k=BK2-([A-Za-z0-9+\/=]+)/);if(!m)return;var o;try{o=b64d(m[1])}catch(e){return}
if(!o||typeof o!=="object")return;var a=function(x,n){return Array.isArray(x)?x:[]},l=a(o.l),t=a(o.t),b=a(o.b);
var r=rsClean({lodge:l[0],ln:l[1],lu:l[2],to:{al:t[0],no:t[1],c:t[2]},bk:{al:b[0],no:b[1],c:b[2]},fu:o.f});if(rsHas(r))S.shareRs=r}

/* ---------- the entry boxes inside the cost breakdown ---------- */
function resAir(path,v){return'<select class="txt" data-res="'+path+'" aria-label="Airline"><option value="">Airline</option>'+AIRLINES.map(function(a){return'<option value="'+a[0]+'"'+(a[0]===v?' selected':'')+'>'+esc(a[1])+'</option>'}).join("")+'</select>'}
function resLeg(key,title,l){return'<div class="leg"><b>'+title+'</b><div class="legrow">'+resAir(key+".al",l.al)+'<input class="txt" type="text" inputmode="numeric" maxlength="4" placeholder="Flight no." aria-label="'+esc(title)+' flight number" data-res="'+key+'.no" value="'+esc(l.no)+'"><input class="txt" type="number" min="0" step="1" inputmode="decimal" placeholder="Cost each" aria-label="'+esc(title)+' cost per person" data-res="'+key+'.c" value="'+(l.c?Math.round(fromUSD(l.c)):"")+'"></div></div>'}
function resRowHTML(k,o){var rs=rsGet(false),r=rsClean(rs),s=S.trip,N=Math.max(1,nlOf(s));
if(k==="lodge"){var open=r.ln||r.lu;return'<div class="resb"><label class="f"><span>Already booked? Type the total you paid for the whole stay ('+curSym()+')</span><input class="txt" type="number" min="0" step="1" inputmode="decimal" data-res="lodge" placeholder="Empty keeps the estimate" value="'+(r.lodge?Math.round(fromUSD(r.lodge)):"")+'"></label>'+(r.lodge?'<p class="fine" style="margin:0 0 6px"><b>'+D(r.lodge/N)+' each</b> for '+N+' '+(N>1?(s.solo?'people sharing':'people'):'person')+'.</p>':'')+'<details'+(open?' open':'')+'><summary class="fine">Add the place name or a link (optional)</summary><label class="f"><span>Name of the place</span><input class="txt" type="text" maxlength="60" data-res="ln" value="'+esc(r.ln)+'" placeholder="e.g. Cozy cabin near the lifts"></label><label class="f"><span>Link to the Airbnb or booking</span><input class="txt" type="text" maxlength="300" data-res="lu" value="'+esc(r.lu)+'" placeholder="https://..."></label></details></div>'}
if(k==="travel"&&o.trav===1){var both=r.to.c&&r.bk.c;return'<div class="resb"><p class="fine" style="margin:0 0 6px">Already booked? Add each flight. Costs are per person.</p>'+resLeg("to","Flight there",r.to)+resLeg("bk","Flight back",r.bk)+(both?'<p class="fine" style="margin:6px 0 0"><b>'+D(r.to.c+r.bk.c)+' per person</b> for both flights.</p>':(r.to.c||r.bk.c?'<p class="fine" style="margin:6px 0 0">The flight with no cost is still estimated.</p>':''))+'<details'+(r.fu?' open':'')+'><summary class="fine">Add a link to your booking (optional)</summary><label class="f"><span>Link to your flight booking</span><input class="txt" type="text" maxlength="300" data-res="fu" value="'+esc(r.fu)+'" placeholder="https://..."></label></details></div>'}
return""}

/* typing saves right away; the page refreshes a moment later so the totals update without stealing your cursor */
function rsSet(path,val){var r=rsGet(true),p=path.split("."),v=String(val);
if(path==="lodge"){r.lodge=v===""?0:okAmt(toUSD(+v));return}
if(path==="ln"){r.ln=v.slice(0,60);return}if(path==="lu"){r.lu=v.slice(0,300);return}if(path==="fu"){r.fu=v.slice(0,300);return}
var l=r[p[0]];if(!l)return;if(p[1]==="al")l.al=okAl(v);else if(p[1]==="no")l.no=okNo(v);else if(p[1]==="c")l.c=v===""?0:okAmt(toUSD(+v))}
var RST=null;
function rsRedraw(){var a=document.activeElement,d=a&&a.dataset?a.dataset:{},key=d.res?'[data-res="'+d.res+'"]':d.dpc?"[data-dpc]":d.oc!==undefined?'[data-oc="'+d.oc+'"]':"",pos=null;try{if(key&&a.selectionStart!=null)pos=a.selectionStart}catch(e){}
draw("trip");if(key){var n=document.querySelector(key);if(n){try{n.focus();if(pos!=null&&n.setSelectionRange)n.setSelectionRange(pos,pos)}catch(e){}}}}
function rsSched(ms){clearTimeout(RST);RST=setTimeout(rsRedraw,ms)}
document.addEventListener("input",function(e){var t=e.target;if(!t.dataset||!t.dataset.res||t.tagName==="SELECT")return;rsSet(t.dataset.res,t.value);if(typeof sessSave==="function")sessSave();rsSched(900)});
document.addEventListener("change",function(e){var t=e.target;if(!t.dataset||!t.dataset.res)return;rsSet(t.dataset.res,t.value);if(typeof sessSave==="function")sessSave();rsSched(t.tagName==="SELECT"?0:150)});

/* ---------- Book it page: lodging and flights get their amounts from the cost breakdown ---------- */
(function(o){bkItemHTML=function(it){var h=o(it);if(it.id!=="lodge"&&it.id!=="flt")return h;var r=rsAct(),a=bkAmt(it.id==="lodge"?"lodge":"flt"),has=it.id==="lodge"?!!(r&&r.lodge):!!(r&&(r.to.c||r.bk.c));
var note='<span class="fine bkres">'+(has?(it.id==="lodge"?'Total entered: '+D(r.lodge)+'. ':'Flight costs entered. '):'Type what you paid in the cost breakdown. ')+'<button class="lnkb" type="button" data-step="2">Open cost breakdown</button></span>';
return h.replace(/<label class="bkamt">[\s\S]*?<\/label>/,note)}})(bkItemHTML);

/* ---------- trip board: a card showing the reservations ---------- */
function linkBtn(u,t){var host="";try{host=new URL(u).hostname.replace(/^www\./,"")}catch(e){}return'<a class="btn sm" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer nofollow">'+esc(t)+(host?' ('+esc(host)+')':'')+' ↗</a>'}
function resvCard(){var r=rsAct();if(!rsHas(r))return"";var P=S.bkp;if(!P)return"";var h="",N=Math.max(1,nlOf(S.trip)),fly=S.trip.trav===1;
if(r.lodge||r.ln||r.lu){h+='<div class="rsv"><span class="lab">Where you are staying</span><b class="rsvt">'+esc(r.ln||"Lodging")+'</b><dl class="qf"><div><dt>Check in</dt><dd>'+esc(fmtd(P.dt))+'</dd></div><div><dt>Check out</dt><dd>'+esc(fmtd(P.ret))+'</dd></div>'+(r.lodge?'<div><dt>Total for the stay</dt><dd>'+D(r.lodge)+'</dd></div>'+(N>1?'<div><dt>Split '+N+' ways</dt><dd>'+D(r.lodge/N)+' each</dd></div>':''):'')+'</dl>'+(r.lu?'<div>'+linkBtn(r.lu,"Open the reservation")+'</div>':'')+'</div>'}
if(fly&&(r.to.no||r.to.al||r.to.c||r.bk.no||r.bk.al||r.bk.c||r.fu)){var leg=function(t,l,d){return'<div><dt>'+t+'</dt><dd>'+(legText(l)?esc(legText(l)):'<span class="nl">Not entered</span>')+(d?' <small class="fine">'+esc(fmtd(d))+'</small>':'')+(l.c?'<br><small class="fine">'+D(l.c)+' per person</small>':'')+'</dd></div>'};
h+='<div class="rsv"><span class="lab">Flights</span><b class="rsvt">'+(P.f&&P.to?esc(P.f)+' to '+esc(P.to):'Your flights')+'</b><dl class="qf">'+leg("Flight there",r.to,P.dt)+leg("Flight back",r.bk,P.ret)+(r.to.c&&r.bk.c?'<div><dt>Both flights</dt><dd>'+D(r.to.c+r.bk.c)+' per person</dd></div>':'')+'</dl>'+(r.fu?'<div>'+linkBtn(r.fu,"Open the booking")+'</div>':'')+'</div>'}
return h?'<section class="card rsvcard"><h2 class="bh2">Your reservations</h2><div class="rsvgrid">'+h+'</div><p class="fine" style="margin:10px 0 0">Amounts you entered replace the estimates in the totals on this page.</p></section>':""}
(function(o){boardHTML=function(){var h=o();if(!S.trip.picked)return h;var card="";try{card=resvCard()}catch(e){}if(!card)return h;
h=h.replace(", and nothing else.",", plus the booking amounts, flight numbers and links you added. Anyone with the link can see them.");
var a='<div class="bgrid"><section class="card"><h2 class="bh2">How much to put away</h2>',k=h.indexOf(a);return k>-1?h.slice(0,k)+card+h.slice(k):h}})(boardHTML);

/* ---------- copied text summary ---------- */
(function(o){planText=function(){var t=o(),r=rsAct();if(!rsHas(r))return t;var l=[];
if(r.lodge||r.ln||r.lu)l.push("Lodging: "+(r.ln||"booked")+(r.lodge?", "+D(r.lodge)+" total":"")+(r.lu?"\n  "+r.lu:""));
if(S.trip.trav===1&&(r.to.no||r.to.c||r.bk.no||r.bk.c||r.fu)){l.push("Flight there: "+(legText(r.to)||"not entered")+(r.to.c?", "+D(r.to.c)+" per person":""));l.push("Flight back: "+(legText(r.bk)||"not entered")+(r.bk.c?", "+D(r.bk.c)+" per person":""));if(r.fu)l.push("  "+r.fu)}
return l.length?t+"\n\nRESERVATIONS\n"+l.join("\n"):t}})(planText);
