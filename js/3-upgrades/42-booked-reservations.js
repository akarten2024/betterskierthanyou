/* WHAT THIS FILE DOES: Lets you mark lodging and flights as already booked. A typed-in amount replaces the estimate in your total, and the flight number and reservation links show on the trip board you share. */
/* ===== booked reservations: amounts, flight number, links, share link, trip board card ===== */

/* ---------- reading what was booked ---------- */
/* Your own booking details live in this browser (see bkLoad in file 30). A shared trip board brings its own copy, held in S.shareBk. */
function bkPeek(){var a=LS.get(BKK,{});return a[bkKey()]||null}
function bkAct(){return(S.board&&S.board.shared&&S.shareBk)||bkPeek()}

/* Everything typed in by a person, or read from a shared link, is cleaned before use. */
function okAmt(v){v=+v;return v>0&&v<=1000000?Math.round(v*100)/100:0}
function okText(t,n){return String(t==null?"":t).replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,n)}
function okUrl(u){u=okText(u,300);if(!u)return"";if(!/^[a-z][a-z0-9+.-]*:/i.test(u)&&/^[^\s\/]+\.[^\s\/]+/.test(u))u="https://"+u;try{var x=new URL(u);return x.protocol==="https:"||x.protocol==="http:"?x.href.slice(0,300):""}catch(e){return""}}
function bkAmt(id){var b=bkAct();return b&&b.chk&&b.chk[id]&&b.amt?okAmt(b.amt[id]):0}
function bkRef(id){var b=bkAct(),r=(b&&b.ref&&b.ref[id])||{};return{u:okUrl(r.u),n:okText(r.n,60),num:okText(r.num,60)}}
/* Called by the cost math: amounts that replace estimates. Only for the mountain you are planning. */
function bkOver(m){if(!m||m.n!==S.trip.mt)return null;var o={},l=bkAmt("lodge"),f=bkAmt("flt");if(l)o.lodge=l;if(f)o.flt=f;return l||f?o:null}

/* ---------- the share link carries the reservation details ---------- */
function bkShareStr(){var b=bkAct();if(!b||!b.chk)return"";var o={},r;
if(b.chk.lodge){r=bkRef("lodge");o.l={a:bkAmt("lodge"),u:r.u,n:r.n}}
if(b.chk.flt){r=bkRef("flt");o.f={a:bkAmt("flt"),u:r.u,n:r.num}}
return o.l||o.f?"&k=BK1-"+b64e(o):""}
function bkShareLoad(raw){S.shareBk=null;var m=String(raw).match(/[#?&]k=BK1-([A-Za-z0-9+\/=]+)/);if(!m)return;var o;try{o=b64d(m[1])}catch(e){return}
if(!o||typeof o!=="object")return;var b={chk:{},amt:{},ref:{}};
if(o.l&&typeof o.l==="object"){b.chk.lodge=1;b.amt.lodge=okAmt(o.l.a);b.ref.lodge={u:okUrl(o.l.u),n:okText(o.l.n,60)}}
if(o.f&&typeof o.f==="object"){b.chk.flt=1;b.amt.flt=okAmt(o.f.a);b.ref.flt={u:okUrl(o.f.u),num:okText(o.f.n,60)}}
if(b.chk.lodge||b.chk.flt)S.shareBk=b}

/* ---------- Book it page: reservation fields under lodging and flights ---------- */
function bkField(rid,key,label,val,max,ph){return'<label class="f"><span>'+label+'</span><input class="txt" type="text" maxlength="'+max+'" data-bkref="'+key+'" data-rid="'+rid+'" value="'+esc(val||"")+'" placeholder="'+esc(ph)+'" autocomplete="off"></label>'}
(function(o){bkItemHTML=function(it){var h=o(it);if(it.id!=="lodge"&&it.id!=="flt")return h;var r=((S.bk&&S.bk.ref)||{})[it.id]||{};
if(it.id==="flt")h=h.replace("Your cost (","Flight cost per person (");
var f='<div class="bkref" data-rid="'+it.id+'">'+(it.id==="lodge"?bkField("lodge","n","Name of the place (optional)",r.n,60,"e.g. Cozy cabin near the lifts")+bkField("lodge","u","Link to your Airbnb or booking (optional)",r.u,300,"https://..."):bkField("flt","num","Flight number(s) (optional)",r.num,60,"e.g. UA 482 out, UA 1180 back")+bkField("flt","u","Link to your booking or confirmation (optional)",r.u,300,"https://..."))+'<p class="fine">Leave the amount empty to keep the estimate. Details here show on your trip board, and anyone you send the trip board link to can see them.</p></div>';
var k=h.lastIndexOf("</div>");return k>0?h.slice(0,k)+f+h.slice(k):h}})(bkItemHTML);

/* typing in the reservation fields saves right away */
document.addEventListener("input",function(e){var t=e.target,d=t.dataset||{};if(!d.bkref||!S.bk)return;var r=S.bk.ref=S.bk.ref||{};r[d.rid]=r[d.rid]||{};r[d.rid][d.bkref]=t.value.slice(0,300);bkSave()});
/* a new amount or tick on lodging or flights changes the total, so refresh the numbers on the page without redrawing it */
function bkLive(){if(!S.bkp)return;try{var P=bkPlan();S.bkp=P;var c=P.c,ip=indiv(tcalc(tsettings(P.M))),grp=c.n>1&&!P.s.solo,cell=document.querySelector("#bksum .bkcell:nth-child(4)");
if(cell){var b=cell.querySelector("b"),sm=cell.querySelector("small");if(b)b.textContent="About "+D(c.tot);if(sm)sm.textContent=grp?"about "+D(ip.tot)+" each":"before extras you choose"}
bkNums(P);fillPrint()}catch(e){}}
function bkIsKey(t){var d=t.dataset||{};return d.bk&&(d.id==="lodge"||d.id==="flt")}
document.addEventListener("input",function(e){if(bkIsKey(e.target)&&e.target.dataset.bk==="amt")bkLive()});
document.addEventListener("change",function(e){if(bkIsKey(e.target))bkLive()});

/* ---------- cost breakdown page: a nudge to enter what you paid ---------- */
(function(o){RES.trip=function(){var h=o(),n=(bkAct()||{chk:{}}).chk,hint='<p class="fine bkhint">Already booked your lodging or flights? <button class="lnkb" data-gosub="plan:book" type="button">Enter what you paid</button> and your total uses the real amount instead of the estimate.</p>';
if(n.lodge&&n.flt)return h;var k=h.indexOf('<div class="stnav">');return k>0?h.slice(0,k)+hint+h.slice(k):h+hint}})(RES.trip);

/* ---------- trip board: a card showing the actual reservations ---------- */
function linkBtn(u,t){var host="";try{host=new URL(u).hostname.replace(/^www\./,"")}catch(e){}return'<a class="btn sm" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer nofollow">'+esc(t)+(host?' ('+esc(host)+')':'')+' ↗</a>'}
function resvCard(){var b=bkAct();if(!b||!b.chk||(!b.chk.lodge&&!b.chk.flt))return"";var P=S.bkp;if(!P)return"";var h='',c=P.c;
if(b.chk.lodge){var r=bkRef("lodge"),a=bkAmt("lodge"),li=P.items.filter(function(i){return i.id==="lodge"})[0],pn=li?Math.max(1,li.pn):1;
h+='<div class="rsv"><span class="lab">Where you are staying</span><b class="rsvt">'+esc(r.n||"Lodging booked")+'</b><dl class="qf"><div><dt>Check in</dt><dd>'+esc(fmtd(P.dt))+'</dd></div><div><dt>Check out</dt><dd>'+esc(fmtd(P.ret))+'</dd></div>'+(a?'<div><dt>Total paid</dt><dd>'+D(a)+'</dd></div>'+(pn>1?'<div><dt>Split '+pn+' ways</dt><dd>'+D(a/pn)+' each</dd></div>':''):'<div><dt>Amount</dt><dd>Booked, not entered yet</dd></div>')+'</dl>'+(r.u?'<div>'+linkBtn(r.u,"Open the reservation")+'</div>':'')+'</div>'}
if(b.chk.flt){var q=bkRef("flt"),f=bkAmt("flt");
h+='<div class="rsv"><span class="lab">Flights</span><b class="rsvt">'+esc(q.num||"Flights booked")+'</b><dl class="qf">'+(P.f&&P.to?'<div><dt>Route</dt><dd>'+esc(P.f)+' to '+esc(P.to)+'</dd></div>':'')+'<div><dt>Fly out</dt><dd>'+esc(fmtd(P.dt))+'</dd></div><div><dt>Fly home</dt><dd>'+esc(fmtd(P.ret))+'</dd></div>'+(f?'<div><dt>Cost per person</dt><dd>'+D(f)+'</dd></div>':'<div><dt>Amount</dt><dd>Booked, not entered yet</dd></div>')+'</dl>'+(q.u?'<div>'+linkBtn(q.u,"Open the booking")+'</div>':'')+'</div>'}
return'<section class="card rsvcard"><h2 class="bh2">Your reservations</h2><div class="rsvgrid">'+h+'</div><p class="fine" style="margin:10px 0 0">Booked amounts replace the estimates in the totals on this page.</p></section>'}
(function(o){boardHTML=function(){var h=o();if(!S.trip.picked)return h;var card="";try{card=resvCard()}catch(e){}if(!card)return h;
h=h.replace(", and nothing else.",", plus the booking amounts, flight number and links you added. Anyone with the link can see them.");
var a='<div class="bgrid"><section class="card"><h2 class="bh2">How much to put away</h2>',k=h.indexOf(a);return k>-1?h.slice(0,k)+card+h.slice(k):h}})(boardHTML);

/* ---------- copied text summary ---------- */
(function(o){planText=function(){var t=o(),b=bkAct();if(!b||!b.chk||(!b.chk.lodge&&!b.chk.flt))return t;var l=[],r,a;
if(b.chk.lodge){r=bkRef("lodge");a=bkAmt("lodge");l.push("Lodging: "+(r.n||"booked")+(a?", "+D(a)+" total":"")+(r.u?"\n  "+r.u:""))}
if(b.chk.flt){r=bkRef("flt");a=bkAmt("flt");l.push("Flights: "+(r.num||"booked")+(a?", "+D(a)+" per person":"")+(r.u?"\n  "+r.u:""))}
return t+"\n\nRESERVATIONS\n"+l.join("\n")}})(planText);
