/* WHAT THIS FILE DOES
   The map beside "Choose your ski destination" (the first trip planner
   question).
   - The Country list has an "All countries" choice. With it, the map shows
     the world: hover a country to see its name and how many mountains it
     has, click it to zoom in to that country.
   - With a country picked, the map shows its states, provinces or regions,
     shaded by how many mountains each has. Clicking one narrows the list to
     that area (it does not pick a mountain for you).
   - The mountain list follows the same choice, so "All countries" lists
     every mountain. */
(function(){
/* the list: same as before, but "All" countries lists everything */
mlist=function(){var s=S.trip,q=(s.q||"").toLowerCase(),all=s.cn==="All",l=MT.filter(function(m){return(all||m.c===s.cn)&&(s.st==="All"||s.st.split("|").indexOf(m.s)>-1)&&(s.reg==="All"||RG[m.r]===s.reg)&&(s.pf==="All"||plabF(m)===s.pf)&&(!q||(m.n+" "+(SN[m.s]||"")+" "+m.c).toLowerCase().indexOf(q)>-1)});
  var si=-1;l.forEach(function(m,i){if(m.n===s.mt&&s.picked)si=i});return l.length?l.slice(0,si>=90?l.length:90).map(function(m){return '<button class="mt'+(m.n===s.mt&&s.picked?' on':'')+'" data-m="'+esc(m.n)+'"><span>'+esc(m.n)+'<small>'+(all&&m.c!=="United States"?esc(m.c)+' · ':'')+m.s+' · '+RG[m.r]+plj(m)+'</small>'+(pnote(m).s?'<small class="pn">'+esc(pnote(m).s)+'</small>':'')+'</span><b>~'+D(m.$)+'</b></button>'}).join("")+(l.length>90&&si<90?'<p class="fine">Showing 90 of '+l.length+'. Search or pick a country to narrow it down.</p>':''):'<p class="fine">No mountains match. Try clearing a filter.</p>'};

/* the map: the site's world and country maps, without the Map page's own controls */
function destMap(){var s=S.trip,all=s.cn==="All",save=S.map,h="";
  S.map=all?{lv:"world",cont:"",cty:""}:{lv:"cty",cont:contOf(s.cn),cty:s.cn};
  try{h=RES.map(false)}catch(e){h=""}S.map=save;
  var i=h.indexOf('<svg class="nam"');if(i<0)return"";h=h.slice(i);if(all)h=h.replace(/<div class="legend"[\s\S]*?<\/div>/,'<div class="legend"><span><i style="background:#0F57B0"></i>Has ski areas</span><span><i style="background:var(--line)"></i>None listed</span></div>');
  if(all)h=h.replace(/<div class="seg" style="margin:12px 0 0">[\s\S]*<\/div>$/,"");
  return '<div class="wzmap-h"><b>'+(all?'World':esc(s.cn))+'</b>'+(all?'':'<button class="lnkb" type="button" data-wmap="All">All countries</button>')+'</div><p class="wzmap-tip" aria-live="polite">'+(all?'Hover a country to see how many mountains it has. Click to zoom in.':(s.st!=="All"?'Showing '+esc(s.st.split("|").map(function(k){return SN[k]||k}).join(" / "))+'. <button class="lnkb" type="button" data-wmap="st">Show all of '+esc(s.cn)+'</button>':'Click a '+(s.cn==="United States"?'state':'region')+' to list its mountains.'))+'</p>'+h}
window.destWrap=function(picker){if(picker.indexOf('id="mlist"')<0)return picker;
  var s=S.trip;picker=picker.replace('<select class="txt" id="cn" style="margin:0">','<select class="txt" id="cn" style="margin:0"><option value="All"'+(s.cn==="All"?' selected':'')+'>All countries</option>');
  return '<div class="wzdest"><div class="wzdest-l">'+picker+'</div><aside class="wzmap" id="wz-map" aria-label="Map of ski areas">'+destMap()+'</aside></div>'};

function setCn(v){var T=S.trip;T.cn=v;T.st="All";T.reg="All";T.q="";draw("trip")}
/* country list: "All" keeps your current mountain instead of resetting it */
document.addEventListener("change",function(e){var t=e.target;if(t.id==="cn"&&t.value==="All"&&t.closest("#in-trip")){e.stopPropagation();setCn("All")}},true);
/* clicks on the map */
document.addEventListener("click",function(e){var t=e.target,b;if(!t.closest||!t.closest("#wz-map"))return;
  if(b=t.closest("[data-wmap]")){e.stopPropagation();if(b.dataset.wmap==="All")setCn("All");else{S.trip.st="All";draw("trip")}return}
  if(b=t.closest("[data-ct]")){e.stopPropagation();setCn(b.dataset.ct);return}
  if(b=t.closest(".mp.has[data-st],.chip[data-st]")){e.stopPropagation();var T=S.trip;T.st=b.dataset.st;T.reg="All";T.q="";draw("trip");return}},true);
/* hover: name and count above the map */
var tipDef=null;
document.addEventListener("mouseover",function(e){var p=e.target.closest&&e.target.closest("#wz-map path.mp"),tip=document.querySelector("#wz-map .wzmap-tip");if(!tip)return;
  if(tipDef===null||!tip.dataset.hov)tipDef=tip.innerHTML;
  if(p){var ti=p.querySelector("title");if(ti){tip.dataset.hov="1";tip.textContent=ti.textContent}}else if(tip.dataset.hov){delete tip.dataset.hov;tip.innerHTML=tipDef}});
})();
