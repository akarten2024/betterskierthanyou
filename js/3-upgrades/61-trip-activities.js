/* WHAT THIS FILE DOES: The "Trip activities" tab. Pick a mountain (your trip's mountain is picked for you) and one of
   four categories, each with its own photo: Food and drink, Snow fun and sights, Shopping, Spa and wellness. Each
   category has a few kinds (for example Restaurants, Bars and après-ski, Coffee and breakfast), and each kind lists the
   places near the mountain: first the picks from the town's Wikivoyage travel guide (with a short description), then
   other nearby places from OpenStreetMap, each with price, distance, Website and Directions buttons. Places come from
   netlify/functions/places.js (free, no key).
   Category photos are free Unsplash photos in images/act-*.jpg. Also lets Pip point to this tab and Mountain updates. */

var ACTS=[{k:"food",t:"Food and drink",d:"Popular restaurants, bars and après-ski",img:"act-food",subs:[["restaurants","Restaurants"],["bars","Bars and après-ski"],["coffee","Coffee and breakfast"]]},
  {k:"fun",t:"Snow fun and sights",d:"Tubing, snowmobiles, sleigh rides, hikes and places to see",img:"act-snow",subs:[["tubing","Snow tubing"],["snowmobile","Snowmobile tours"],["sleigh","Sleigh rides"],["snowshoe","Snowshoe and Nordic"],["hiking","Winter hikes"],["sights","Places to see"]]},
  {k:"shop",t:"Shopping",d:"Ski and board shops, boutiques and groceries",img:"act-shop",subs:[["skishops","Ski and board shops"],["shopping","Shops and boutiques"],["grocery","Groceries"]]},
  {k:"spa",t:"Spa and wellness",d:"Massages, hot springs and recovery after a ski day",img:"act-spa",subs:[["spa","Spas and massage"],["hotsprings","Hot springs"],["wellness","Yoga and wellness"]]}];
var ACTD={};
S.act=LS.get("bsty-act",null)||{cat:"food",sub:{},mt:""};if(typeof S.act!=="object"||!S.act.sub)S.act={cat:"food",sub:{},mt:""};
function actSave(){LS.set("bsty-act",S.act)}
var ACTURL="/.netlify/functions/places";
function actCat(){return ACTS.filter(function(a){return a.k===S.act.cat})[0]||ACTS[0]}
function actSub(c){var v=S.act.sub[c.k];return c.subs.some(function(x){return x[0]===v})?v:c.subs[0][0]}
function actMt(){var n=S.act.mt||(S.trip&&S.trip.picked&&S.trip.mt)||"";return n&&MT.some(function(m){return m.n===n})?mfind(n):null}
/* The mountain's location: the Mountain updates list first, then the snow-check list, then its airport. */
function actLL(M){var u=typeof UPR!=="undefined"?UPR.filter(function(r){return r[5]===M.n})[0]:null;if(u)return[u[3],u[4]];
  try{var x=mtLL57(M);if(x&&x.ll)return x.ll}catch(e){}return null}
function actLocal(){return/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)||!/^https?:$/.test(location.protocol)}

function actLoad(M,sub){var ll=actLL(M),k=sub+"|"+M.n;if(ACTD[k])return ACTD[k];/* a failed lookup is only tried again from its Try again button */ACTD[k]={st:"load"};
  var url=ACTURL+"?c="+sub+"&n="+encodeURIComponent(M.n)+"&s="+encodeURIComponent(SN[M.s]||M.s)+(ll?"&lat="+(+ll[0]).toFixed(2)+"&lon="+(+ll[1]).toFixed(2):"");
  var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},20000);
  fetch(url,{signal:ctl.signal}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok,code:r.status,j:j}})})
    .then(function(x){clearTimeout(tm);ACTD[k]=x.ok&&Array.isArray(x.j.places)?{st:"ok",list:x.j.places,guide:x.j.guide||null}:{st:"err",code:x.code,key:x.j&&x.j.error==="no key"};actPaint()})
    .catch(function(){clearTimeout(tm);ACTD[k]={st:"err",code:0};actPaint()});
  return ACTD[k]}

/* ---------- the page ---------- */
function actHTML(){var M=actMt(),c=actCat();
  var h='<div class="actwrap"><div class="acthead"><div><h1>Trip activities</h1><p class="fine">The most popular places to eat, play, shop and relax'+(M?' around '+esc(M.n):' near your mountain')+'. Travel-guide picks first, then other places nearby.</p></div>'+
    '<label class="f actmt"><span>Mountain</span><select class="txt" id="actmt">'+(M?'':'<option value="" selected>Choose a mountain</option>')+actMtOptions(M)+'</select></label></div>';
  h+='<div class="acttiles" role="tablist" aria-label="Kinds of activities">'+ACTS.map(function(a){var on=a.k===c.k;
    return'<button type="button" class="acttile'+(on?' on':'')+'" role="tab" aria-selected="'+on+'" aria-controls="actpanel" id="acttab-'+a.k+'" data-actcat="'+a.k+'" style="background-image:url(images/'+a.img+'-sm.jpg)"><span class="acttt">'+esc(a.t)+'</span><span class="acttd">'+esc(a.d)+'</span></button>'}).join("")+'</div>';
  h+='<section class="actpanel" id="actpanel" role="tabpanel" aria-labelledby="acttab-'+c.k+'"><div class="acthero" style="background-image:url(images/'+c.img+'.jpg)"><div><h2>'+esc(c.t)+(M?' <span>near '+esc(M.n)+'</span>':'')+'</h2><p>'+esc(c.d)+'</p></div></div>';
  var sub=actSub(c);
  h+='<div class="fsort actsubs" role="group" aria-label="'+esc(c.t)+'">'+c.subs.map(function(x){return'<button type="button" class="fsb" data-actsub="'+x[0]+'" aria-pressed="'+(x[0]===sub)+'">'+esc(x[1])+'</button>'}).join("")+'</div>';
  h+='<div id="actlist" aria-live="polite">'+actListHTML(M,c,sub)+'</div></section>';
  return h+'<p class="fine actsrc">Places from <a href="https://www.wikivoyage.org/" target="_blank" rel="noopener">Wikivoyage</a> (CC BY-SA) and <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors. Category photos from Unsplash. Hours and prices change, so check with each place before you go.</p></div>'}
function actMtOptions(M){var by={};MT.forEach(function(m){(by[m.s]=by[m.s]||[]).push(m)});
  return Object.keys(by).sort(function(a,b){return(SN[a]||a).localeCompare(SN[b]||b)}).map(function(s){return'<optgroup label="'+esc(SN[s]||s)+'">'+by[s].slice().sort(function(a,b){return a.n.localeCompare(b.n)}).map(function(m){return'<option'+(M&&m.n===M.n?' selected':'')+'>'+esc(m.n)+'</option>'}).join("")+'</optgroup>'}).join("")}
function actListHTML(M,c,sub){if(!M)return'<p class="actmsg">Choose a mountain above to see places near it.</p>';
  var L=actLoad(M,sub),name=(c.subs.filter(function(x){return x[0]===sub})[0]||["",""])[1].toLowerCase();
  if(L.st==="load")return'<ul class="actgrid" aria-busy="true">'+[0,1,2,3,4,5].map(function(){return'<li class="acard sk"><div class="aimg"></div><div class="abody"><i></i><i></i><i></i></div></li>'}).join("")+'</ul><p class="actsr" role="status">Finding '+esc(name)+' near '+esc(M.n)+'…</p>';
  if(L.st==="err")return'<p class="actmsg" role="status">'+(actLocal()?"Places only load on the live site.":"Couldn’t load places right now.")+(actLocal()?'':' <button type="button" class="lnkb" data-actretry>Try again</button>')+'</p>';
  if(!L.list.length)return'<p class="actmsg" role="status">No '+esc(name)+' found near '+esc(M.n)+'. Try another kind above.</p>';
  return'<ul class="actgrid">'+L.list.map(actCard).join("")+'</ul>'+(L.guide?'<p class="fine actguide">Read more in the <a href="'+esc(L.guide.url)+'" target="_blank" rel="noopener">'+esc(L.guide.title)+' travel guide on Wikivoyage</a>.</p>':'')}
function actCard(p){var meta=[];if(p.type)meta.push(esc(p.type));if(p.price)meta.push(esc(p.price));if(p.mi!=null)meta.push(p.mi+' mi away');
  /* Wikimedia photos show only with their credit (author and license) */
  var img=p.img&&p.cr&&/^https:\/\/(commons|upload)\.wikimedia\.org\//.test(p.img);
  return'<li class="acard'+(p.g?' guide':'')+'">'+(img?'<div class="aimg"><img src="'+esc(p.img)+'" alt="" loading="lazy" decoding="async" width="640" height="400" onerror="this.parentNode.remove()">'+(p.cr?'<small class="acr">Photo: <a href="'+esc(p.cr.u)+'" target="_blank" rel="noopener">'+esc(p.cr.a)+'</a>, '+esc(p.cr.l)+'</small>':'')+'</div>':'')+
    '<div class="abody">'+(p.g?'<span class="apick">In the travel guide</span>':'')+'<h3>'+esc(p.n)+'</h3><p class="ameta">'+meta.join('<span aria-hidden="true"> · </span>')+'</p>'+(p.desc?'<p class="adesc">'+esc(p.desc)+'</p>':'')+(p.addr?'<p class="fine">'+esc(p.addr)+'</p>':'')+
    '<div class="abtns">'+(p.web?'<a class="btn ghost sm" href="'+esc(p.web)+'" target="_blank" rel="noopener noreferrer">Website</a>':'')+(p.map?'<a class="btn ghost sm" href="'+esc(p.map)+'" target="_blank" rel="noopener noreferrer">Directions</a>':'')+'</div></div></li>'}

/* ---------- drawing and clicks ---------- */
function actPaint(full){if(S.view!=="act")return;var box=$("actbox");if(!box)return;var l=$("actlist");
  if(!full&&l){var M=actMt(),c=actCat();l.innerHTML=actListHTML(M,c,actSub(c));return}
  var y=window.scrollY;box.innerHTML=actHTML();window.scrollTo(0,y)}
(function(){var main=$("main")||document.querySelector("main");if(main&&!$("v-act")){var v=document.createElement("div");v.className="view";v.id="v-act";v.innerHTML='<div id="actbox"></div>';main.appendChild(v)}
  VIEWS.push("act");
  var nav=document.querySelector(".dnav");if(nav&&!nav.querySelector('[data-nav="act"]')){var b=document.createElement("button");b.setAttribute("data-nav","act");b.textContent="Trip activities";nav.appendChild(b)}
  var bar=document.querySelector(".bbar");if(bar&&!bar.querySelector('[data-nav="act"]')){var c=document.createElement("button");c.setAttribute("data-nav","act");
    c.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M7 2v8a2 2 0 0 0 2 2v10M9 2v6M5 2v6a2 2 0 0 0 2 2M17 22V2c-2 1-3 4-3 8h3"/></svg>Activities';bar.appendChild(c)}})();
(function(o){go=function(v,sub){o(v,sub);if(v==="act"){actPaint(1);window.scrollTo(0,0)}}})(go);
document.addEventListener("click",function(e){var t=e.target,b;if(!t.closest||!t.closest("#v-act"))return;
  if(b=t.closest("[data-actcat]")){S.act.cat=b.dataset.actcat;actSave();actPaint(1);var p=$("actpanel");if(p&&p.getBoundingClientRect().top>innerHeight*.6)p.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"});return}
  if(b=t.closest("[data-actsub]")){var c=actCat();S.act.sub[c.k]=b.dataset.actsub;actSave();[].forEach.call(document.querySelectorAll("[data-actsub]"),function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});actPaint();return}
  if(t.closest("[data-actretry]")){var M=actMt(),c2=actCat();if(M)delete ACTD[actSub(c2)+"|"+M.n];actPaint();return}});
document.addEventListener("keydown",function(e){var b=e.target.closest&&e.target.closest("[data-actcat]");if(!b||!/^Arrow(Left|Right)$/.test(e.key))return;
  var i=ACTS.findIndex(function(a){return a.k===b.dataset.actcat}),n=ACTS[(i+(e.key==="ArrowRight"?1:ACTS.length-1))%ACTS.length];S.act.cat=n.k;actPaint(1);var x=$("acttab-"+n.k);if(x)x.focus();e.preventDefault()});
document.addEventListener("change",function(e){if(e.target&&e.target.id==="actmt"){S.act.mt=e.target.value;actSave();actPaint(1)}});

/* ---------- Pip can point to Trip activities and Mountain updates ---------- */
if(typeof PIPSEC!=="undefined"){PIPSEC.activities=["activities","See trip activities"];PIPSEC.updates=["updates","See mountain updates"]}
if(typeof pipOpenSec==="function")(function(o){pipOpenSec=function(key){if(key!=="activities"&&key!=="updates")return o(key);
  var c=$("chat");if(c&&window.matchMedia("(max-width:700px)").matches){c.classList.remove("on");document.body.classList.remove("chaton")}
  if(key==="activities"){if(S.trip&&S.trip.picked&&S.trip.mt)S.act.mt=S.trip.mt;go("act")}else go("upd")}})(pipOpenSec);
if(typeof pipGuessGo==="function")(function(o){pipGuessGo=function(q){var s=String(q||"").toLowerCase();
  if(/\b(restaurants?|bars?|eat|dinner|food|apres|après|spas?|massage|tubing|snowmobil|sleigh|shopping|things to do|activities)\b/.test(s))return"activities";
  if(/\b(lifts? open|trails? open|snow report|conditions|how much snow|trail map)\b/.test(s))return"updates";return o(q)}})(pipGuessGo);
