/* WHAT THIS FILE DOES:
   1. Top menu order: Plan a trip, Mountain updates, Trip activities, Passes (also on the phone's bottom bar), and a
      dropdown under Trip activities that opens each kind (Food and drink, Snow fun, Shopping, Spa).
   2. Saved trips: a "Save trip" button at the top right of the trip board, and a "Saved trips" button in the header
      (left of Sign in) listing them to open or delete. Saved in the same list as the old "Save this trip" box
      (bsty-trips-v2), so signed-in people get them on every device.
   3. Passes page: under each mountain, a link straight to that mountain's lift ticket page.
   4. Snow: the mountain page shows "snow in the past 7 days" from the same reading as the home snow check and Pip's
      bubble, and the snow check links to the mountain page.
   5. Drive: an "Open this drive in Google Maps" button under the road distance. */

/* ---------- 1. menu order and Trip activities dropdown ---------- */
(function(){var nav=document.querySelector(".dnav");if(!nav)return;
  var item=function(k){var b=nav.querySelector('button[data-nav="'+k+'"]');return b?(b.parentNode.classList.contains("dd")?b.parentNode:b):null};
  var a=nav.querySelector('button[data-nav="act"]');
  if(a&&typeof ACTS!=="undefined"&&!a.parentNode.classList.contains("dd")){var w=document.createElement("div");w.className="dd";nav.insertBefore(w,a);w.appendChild(a);a.setAttribute("aria-haspopup","true");
    var m=document.createElement("div");m.className="ddm";m.setAttribute("role","menu");
    m.innerHTML=ACTS.map(function(x){return'<button type="button" role="menuitem" data-dd="act:'+esc(x.k)+'">'+esc(x.t)+'</button>'}).join("");w.appendChild(m);
    w.addEventListener("mouseleave",function(){w.classList.remove("shut")})}
  ["plan","upd","act","pass"].forEach(function(k){var x=item(k);if(x)nav.appendChild(x)});
  var bar=document.querySelector(".bbar");if(bar)["plan","upd","act","pass"].forEach(function(k){var b=bar.querySelector('[data-nav="'+k+'"]');if(b)bar.appendChild(b)})})();
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest('[data-dd^="act:"]');if(!t)return;e.stopPropagation();e.preventDefault();
  var w=t.closest(".dd");if(w){w.classList.add("shut");try{document.activeElement.blur()}catch(x){}}
  S.act.cat=t.dataset.dd.split(":")[1];if(S.trip&&S.trip.picked&&S.trip.mt&&!S.act.mt)S.act.mt=S.trip.mt;if(typeof actSave==="function")actSave();go("act")},true);

/* ---------- 2. saved trips ---------- */
function svList(){var l=tget();return Array.isArray(l)?l:[]}
function svLabel(t){var o=null;try{o=t.full?JSON.parse(t.full):dec(t.code)}catch(e){}if(!o)return"";
  return[o.arr&&o.dep?rangeLbl(o.arr,o.dep):(o.days?o.days+" ski day"+(o.days>1?"s":""):""),o.solo?"just you":((o.people||1)+(o.kids||0))+" people"].filter(Boolean).join(" · ")}
function svSave(){var s=S.trip;if(!s.picked||!s.mt)return"none";var full=JSON.stringify(s),l=svList();
  if(l.some(function(t){return t.full===full}))return"dup";
  var M=mfind(s.mt);l.unshift({name:M.n+(s.arr&&s.dep?", "+rangeLbl(s.arr,s.dep):""),code:enc(),full:full,at:Date.now()});LS.set(TK,l.slice(0,30));svPaint();return"ok"}
function svOpen(i){var t=svList()[i];if(!t)return;var o=null;try{o=t.full?JSON.parse(t.full):null}catch(e){}
  svClose();if(o){Object.assign(S.trip,o);S.trip.picked=1;S.trip.open=0;go("board");window.scrollTo(0,0);return}
  o=dec(t.code);if(o){applyTrip(o);go("plan");setStep(2)}}
function svDel(i){var l=svList();l.splice(i,1);LS.set(TK,l);svPaint()}
function svBtnHTML(){var n=svList().length;return'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span class="accttx">Saved trips</span>'+(n?'<span class="svn">'+n+'</span>':'')}
function svPopHTML(){var l=svList();
  return'<h2 class="accth">Saved trips</h2>'+(l.length?'<ul class="svl">'+l.map(function(t,i){return'<li><button type="button" class="svo" data-sv="open" data-i="'+i+'"><b>'+esc(t.name||"Trip")+'</b><small>'+esc(svLabel(t))+'</small></button><button type="button" class="ibtn svx" data-sv="del" data-i="'+i+'" aria-label="Delete '+esc(t.name||"trip")+'">✕</button></li>'}).join("")+'</ul>':
    '<p class="fine">No saved trips yet. Plan a trip, then tap <b>Save trip</b> at the top of the trip board.</p>')+
    (ACCT?'':'<p class="fine">Saved for this visit only. <button type="button" class="lnkb" data-sv="signin">Sign in</button> to keep them on every device.</p>')}
function svPaint(){var b=$("svbtn");if(b){b.innerHTML=svBtnHTML();b.setAttribute("aria-label","Saved trips ("+svList().length+")")}var p=$("svpop");if(p&&!p.hidden)p.innerHTML=svPopHTML()}
function svClose(){var p=$("svpop"),b=$("svbtn");if(!p||p.hidden)return;p.hidden=true;if(b)b.setAttribute("aria-expanded","false")}
(function(){var r=document.querySelector(".top .right"),ab=$("acctbtn");if(!r)return;
  var b=document.createElement("button");b.type="button";b.className="ibtn acctbtn svbtn";b.id="svbtn";b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls","svpop");
  r.insertBefore(b,ab||r.firstChild);
  var p=document.createElement("div");p.id="svpop";p.className="acctpop";p.setAttribute("role","dialog");p.setAttribute("aria-label","Saved trips");p.hidden=true;r.appendChild(p);svPaint()})();
document.addEventListener("click",function(e){var t=e.target;if(!t.closest)return;
  if(t.closest("#svbtn")){var p=$("svpop");if(p.hidden){if(typeof acctClose==="function")acctClose();p.hidden=false;$("svbtn").setAttribute("aria-expanded","true");p.innerHTML=svPopHTML();var f=p.querySelector("button");if(f)f.focus()}else svClose();return}
  var a=t.closest("[data-sv]");if(a){var k=a.dataset.sv,i=+a.dataset.i;if(k==="open")svOpen(i);else if(k==="del")svDel(i);else if(k==="signin"){svClose();if(typeof acctOpen==="function")acctOpen()}return}
  var sb=t.closest("[data-svsave]");if(sb){var r=svSave();sb.textContent=r==="ok"?"Saved ✓":r==="dup"?"Saved ✓":"Pick a mountain first";sb.classList.toggle("on",r!=="none");return}
  if(t.closest("#acctbtn"))svClose();
  if(!t.closest("#svpop"))svClose()});
document.addEventListener("keydown",function(e){if(e.key==="Escape")svClose()});
/* the Save trip button on the trip board */
(function(o){boardHTML=function(){var h=o.apply(this,arguments),k='<span class="lab">Trip board</span>';if(h.indexOf(k)<0)return h;
  var saved=svList().some(function(t){return t.full===JSON.stringify(S.trip)});
  return h.replace(k,'<div class="bdtop">'+k+'<button type="button" class="bdsave" data-bdtopshare="1">Share</button><button type="button" class="bdsave'+(saved?' on':'')+'" data-svsave="1">'+(saved?'Saved ✓':'Save trip')+'</button></div>')}})(boardHTML);

/* the Share button next to Save trip (owner's request, Dec 24, 2026): the phone's or computer's own share menu with
   the trip link; where the browser has none, it copies the link and the button says so for a moment */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-bdtopshare]");if(!b)return;e.preventDefault();
  var url=shareLink(),M0=mfind(S.trip.mt),ttl="Ski trip to "+(M0?M0.n:"the mountains"),txt="Here’s our ski trip plan"+(M0?" for "+M0.n:"")+". Open it to see what it costs:";
  if(navigator.share){navigator.share({title:ttl,text:txt,url:url}).catch(function(){});return}
  function said(t){b.textContent=t;clearTimeout(b._t);b._t=setTimeout(function(){b.textContent="Share"},2200)}
  try{navigator.clipboard.writeText(url).then(function(){said("Link copied ✓")},function(){said("Couldn’t copy")})}catch(x){said("Couldn’t copy")}});

/* ---------- 3. lift ticket links on the Passes page ---------- */
/* Goes straight to the mountain's own ticket page: DuckDuckGo's "first result" jump, searching the resort's own site. */
function tixUrl(M){var dom="";try{if(RU[M.n])dom=new URL(RU[M.n]).hostname.replace(/^www\./,"")}catch(e){}
  return"https://duckduckgo.com/?q="+encodeURIComponent("!ducky "+(dom?"site:"+dom+" lift tickets":M.n+" "+(SN[M.s]||M.s)+" lift tickets"))}
(function(o){qsel=function(i,cur){var h=o.apply(this,arguments),M=cur&&MT.some(function(m){return m.n===cur})?mfind(cur):null;
  return'<div class="pqm">'+h+(M?'<a class="lnkb pqtix" href="'+esc(tixUrl(M))+'" target="_blank" rel="noopener noreferrer">Lift tickets at '+esc(M.n)+' ↗</a>':'')+'</div>'}})(qsel);

/* ---------- 4. snow: one reading everywhere ---------- */
function snowMt(name){if(MT.some(function(m){return m.n===name}))return name;var lo=name.toLowerCase(),c=MT.filter(function(m){return m.n.toLowerCase().indexOf(lo)===0}).sort(function(a,b){return a.n.length-b.n.length})[0];return c?c.n:""}
(function(o){sn9html=function(){var h=o.apply(this,arguments);try{if(SN9.st==="ok"){var n=snowMt(SN9.sel);if(n)h+='<p class="fine" style="margin:10px 0 0"><button type="button" class="lnkb" data-mtn="'+esc(n)+'">See '+esc(n)+'’s mountain page</button></p>'}}catch(e){}return h}})(sn9html);
/* the point used for a mountain's snow: the snow check's list, else the Mountain updates list */
function snowPt(M){var a=SNOWAREAS.filter(function(x){return snowMt(x[0])===M.n})[0];if(a)return a;
  var u=(typeof UPR!=="undefined"?UPR:[]).filter(function(r){return r[1]===M.n||r[5]===M.n})[0];return u?[M.n,M.s,u[3],u[4]]:null}
(function(o){mtnHTML=function(){var h=o.apply(this,arguments),M=mfind(S.mtn),a=M&&snowPt(M);if(!a)return h;
  var card='<section class="card" id="m7s" aria-labelledby="m7h"><h2 id="m7h" style="margin:0 0 6px">Snow in the past 7 days</h2><p id="m7b" class="fine" role="status">Checking…</p></section>';
  var i=h.indexOf('<section class="card" id="mfc"');if(i<0)i=h.indexOf('<section class="card" id="mbest"');h=i<0?h+card:h.slice(0,i)+card+h.slice(i);
  setTimeout(function(){sn9fetch(a).then(function(d){var b=$("m7b");if(!b||S.mtn!==M.n)return;var t=d.v.reduce(function(p,q){return p+q},0);
    b.className="";b.innerHTML='<b class="m7n">'+sn9in(t)+' in</b> fell at '+esc(M.n)+' in the 7 days before today. The same reading as the home page snow check. Check the resort’s own report for base depth.'}).catch(function(){var x=$("m7s");if(x)x.hidden=true})},0);
  return h}})(mtnHTML);

/* ---------- 5. Google Maps button for the drive ---------- */
(function(o){driveInfo=function(fi,M,s){var h=o.apply(this,arguments);if(!s||!s.from||!M)return h;
  var u="https://www.google.com/maps/dir/?api=1&origin="+encodeURIComponent(s.from)+"&destination="+encodeURIComponent(M.n+", "+(SN[M.s]||M.s)+(M.c&&M.c!=="United States"?", "+M.c:""))+"&travelmode=driving";
  return h+'<p style="margin:0 0 14px"><a class="btn ghost sm" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Open this drive in Google Maps ↗</a></p>'}})(driveInfo);

/* Hover labels, since these header buttons show only an icon on most laptop screens */
(function(o){acctPaint=function(){o.apply(this,arguments);var b=$("acctbtn");if(b)b.title=ACCT?"Your account":"Sign in";var s=$("svbtn");if(s)s.title="Saved trips"}})(acctPaint);
acctPaint();
