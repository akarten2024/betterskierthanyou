/* WHAT THIS FILE DOES: Mountain updates in the top menu, and the home page snow buttons.
   1. "Mountain updates" in the top menu has a dropdown of US regions (Rockies, West Coast, Northeast, Mid-Atlantic,
      Midwest) and International (Canada and Australia). The page's mountain list uses the same groups.
      Picking one opens the page on that region's first mountain, with the list scrolled to that region.
   2. The page opens on a mountain right away (your trip's mountain if it has a report, otherwise Vail).
   3. The home page's "How much snow fell" section was removed (Dec 2026). "See recent snowfall" now goes to
      "Most snow this week", and Pip's snow bubble opens that mountain's updates (or its mountain page). */

/* ---------- 1. the menu dropdown ---------- */
UPREG=[["Rockies",["CO","UT","MT","WY","NM"]],["West Coast",["CA","WA","OR"]],["Northeast",["VT","NH","ME","NY","MA"]],
  ["Mid-Atlantic",["PA","WV","VA","NC","MD","NJ"]],["Midwest",["MN","OH","MI","IN","MO","WI"]],["International",["BC","AB","QC","ON","VIC","NSW"]]];
(function(){var nav=document.querySelector(".dnav"),a=nav&&nav.querySelector('button[data-nav="upd"]');if(!a||a.parentNode.classList.contains("dd"))return;
  var w=document.createElement("div");w.className="dd";nav.insertBefore(w,a);w.appendChild(a);a.setAttribute("aria-haspopup","true");
  var m=document.createElement("div");m.className="ddm";m.setAttribute("role","menu");
  m.innerHTML=UPREG.map(function(g,i){return(i===0?'<span class="ddsep" role="presentation">United States</span>':g[0]==="International"?'<span class="ddsep" role="presentation">Outside the US</span>':'')+'<button type="button" role="menuitem" data-dd="upd:'+i+'">'+esc(g[0])+'</button>'}).join("");w.appendChild(m);
  w.addEventListener("mouseleave",function(){w.classList.remove("shut")})})();
function upRegFirst(g){return UPR.filter(function(r){return g[1].indexOf(r[2])>-1})[0]}
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest('[data-dd^="upd:"]');if(!t)return;e.stopPropagation();e.preventDefault();
  var w=t.closest(".dd");if(w){w.classList.add("shut");try{document.activeElement.blur()}catch(x){}}
  var g=UPREG[+t.dataset.dd.split(":")[1]],r=g&&upRegFirst(g);if(!r)return;UPD.q="";S.upd=r[0];UPD.td="all";go("upd");
  /* scroll the list to that region */
  setTimeout(function(){var hs=[].slice.call(document.querySelectorAll("#v-upd .upg")).filter(function(h){return h.textContent===g[0]})[0],l=document.querySelector("#v-upd .uplist");
    if(hs&&l)l.scrollTop=Math.max(0,hs.offsetTop-l.offsetTop-8)},60)},true);

/* ---------- 2. open on a mountain ---------- */
(function(o){go=function(v){if(v==="upd"&&!S.upd){var M=S.trip&&S.trip.picked?mfind(S.trip.mt):null,m=M&&UPR.filter(function(r){return r[5]===M.n})[0];S.upd=m?m[0]:"vail"}return o.apply(this,arguments)}})(go);

/* ---------- 3. home page snow buttons ---------- */
(function(){var s=$("snowsec");if(s)s.parentNode.removeChild(s)})();
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-snowgo]");if(!b)return;e.stopPropagation();e.preventDefault();
  var pk=b.getAttribute("data-snowpick");
  if(!pk){var h=$("hlead");if(h)h.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});return}
  var n=typeof snowMt==="function"?snowMt(pk):"",u=n?UPR.filter(function(r){return r[5]===n})[0]:null;
  if(u){S.upd=u[0];go("upd");window.scrollTo(0,0)}else if(n)openMt(n);else go("upd")},true);
