/* WHAT THIS FILE DOES: Mountain updates, easier to use.
   1. It opens on a mountain right away (your trip's mountain if it has a report, otherwise Vail), so you see what the
      page can do.
   2. Dropdowns at the top: Region, then Mountain, plus "Only show open lifts and trails". They replace the long list
      on the left.
   3. Each section (snow forecast, trail map, best runs, lifts, trails) folds open and closed. Your choice is kept while
      you move between mountains. */

UPD.reg=UPD.reg||"";UPD.fold=UPD.fold||{"Snow forecast":1,"Trail map":1,"Best runs":1};
function upRegOf(id){var r=upR(id);if(!r)return"";var g=UPREG.filter(function(g){return g[1].indexOf(r[2])>-1})[0];return g?g[0]:""}
function upBarHTML(){var reg=UPD.reg||upRegOf(S.upd)||UPREG[0][0],g=UPREG.filter(function(x){return x[0]===reg})[0]||UPREG[0],L=UPD.list||{};
  var rs=UPR.filter(function(r){return g[1].indexOf(r[2])>-1}).sort(function(a,b){return a[1].localeCompare(b[1])});
  var opt=function(r){var x=L[r[0]],sub=x&&upFresh(x.ld)<=2&&x.lt?" ("+x.lo+" of "+x.lt+" lifts open)":"";return'<option value="'+r[0]+'"'+(r[0]===S.upd?' selected':'')+'>'+esc(r[1])+esc(sub)+'</option>'};
  return'<div class="updd"><label class="f"><span>Region</span><select class="txt" id="upreg">'+UPREG.map(function(x){return'<option'+(x[0]===g[0]?' selected':'')+'>'+esc(x[0])+'</option>'}).join("")+'</select></label>'+
    '<label class="f"><span>Mountain</span><select class="txt" id="upmt">'+(rs.some(function(r){return r[0]===S.upd})?'':'<option value="" selected>Choose a mountain</option>')+rs.map(opt).join("")+'</select></label>'+
    '<label class="upopen"><input type="checkbox" id="upopen"'+(UPD.liftOpen&&UPD.trailOpen?' checked':'')+'> Only show open lifts and trails</label></div>'}
/* open on a mountain */
(function(o){go=function(v){if(v==="upd"&&!S.upd){var M=S.trip&&S.trip.picked?mfind(S.trip.mt):null,m=M&&UPR.filter(function(r){return r[5]===M.n})[0];S.upd=m?m[0]:"vail"}return o.apply(this,arguments)}})(go);
/* the dropdown bar above the mountain */
(function(o){updHTML=function(){var h=o.apply(this,arguments);return h.replace('<div class="upcols">','<div id="upbarbox">'+upBarHTML()+'</div><div class="upcols upnolist">')}})(updHTML);
/* fold each section */
function upFold(box){if(!box)return;box.querySelectorAll(".upcard").forEach(function(c){if(c.dataset.fold)return;var h=c.querySelector("h3");if(!h)return;var t=h.textContent.trim();c.dataset.fold=t;
  var d=document.createElement("details");d.className="upfold";if(UPD.fold[t])d.open=true;var s=document.createElement("summary");s.innerHTML='<h3>'+esc(t)+'</h3>';d.appendChild(s);
  var body=document.createElement("div");body.className="upfb";h.parentNode.removeChild(h);while(c.firstChild)body.appendChild(c.firstChild);d.appendChild(body);c.appendChild(d);
  /* a header row left with only its link or toggle stays at the top of the body */
  d.addEventListener("toggle",function(){UPD.fold[t]=d.open?1:0})})}
(function(o){upPaint=function(){o.apply(this,arguments);var b=$("updbox");if(!b||S.view!=="upd")return;var bar=$("upbarbox");if(bar&&!bar.contains(document.activeElement))bar.innerHTML=upBarHTML();upFold(b)}})(upPaint);
document.addEventListener("change",function(e){var t=e.target;if(!t||!t.closest||!t.closest("#v-upd"))return;
  if(t.id==="upreg"){UPD.reg=t.value;var g=UPREG.filter(function(x){return x[0]===t.value})[0],first=g&&UPR.filter(function(r){return g[1].indexOf(r[2])>-1}).sort(function(a,b){return a[1].localeCompare(b[1])})[0];if(first)S.upd=first[0];t.blur();upPaint();return}
  if(t.id==="upmt"&&t.value){S.upd=t.value;UPD.reg=upRegOf(t.value);UPD.td="all";t.blur();upPaint();return}
  if(t.id==="upopen"){UPD.liftOpen=UPD.trailOpen=t.checked?1:0;upPaint()}});
