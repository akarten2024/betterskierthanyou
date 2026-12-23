/* WHAT THIS FILE DOES: Shows each state, province, region or country with its number of ski areas in parentheses,
   like "Colorado (30)":
   - on the maps (the planner's destination map and the Map page): the name you see when you hover or tap an area,
     which is also what screen readers read;
   - in the planner's "State, province or region" list.
   The small numbers drawn on the map itself stay as they are, since full names don't fit on small states. */
(function(o){mpath=function(cls,attr,d,ttl){var t=String(ttl||""),m=t.match(/^(.*): (\d+) mountains?$/);
  if(m)t=m[1]+" ("+m[2]+")";else if(/: none listed$/.test(t))t=t.replace(/: none listed$/," (0)");
  return o(cls,attr,d,t)}})(mpath);

/* the state list: add the count for the country that's picked */
function stCounts(){var sel=document.getElementById("st");if(!sel||sel.dataset.cnt===S.trip.cn+"|"+sel.options.length)return;
  var cn=S.trip.cn,cnt={};MT.forEach(function(m){if(cn==="All"||m.c===cn)cnt[m.s]=(cnt[m.s]||0)+1});
  [].forEach.call(sel.options,function(op){if(op.value==="All"||/\(\d+\)$/.test(op.textContent))return;
    var n=op.value.split("|").reduce(function(a,k){return a+(cnt[k]||0)},0);if(n)op.textContent+=" ("+n+")"});
  sel.dataset.cnt=cn+"|"+sel.options.length}
new MutationObserver(function(){if(document.getElementById("st"))stCounts()}).observe(document.documentElement,{childList:true,subtree:true});
