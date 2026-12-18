/* WHAT THIS FILE DOES
   Small clean-ups after the site was simplified:
   - The Gear pages were removed, so anything that still points at them
     (old saved pages, old links) goes to the home page instead, and the
     "Learn more in the Gear section" line on mountain pages is dropped.
   - Prices always show in US dollars (the currency switch was removed).
   - The planner's three steps are called Trip planner, Cost breakdown and
     Book it.
   - For groups, the cost breakdown total shows how it splits: shared costs
     (lodging and gas, divided by the group) and your own costs (tickets,
     gear, food, flights). */
(function(){
/* always US dollars */
try{CUR="USD";LS.set("bsty-cur","USD")}catch(e){}

/* no Gear pages */
(function(o){go=function(v,sub){if(v==="gear"||(sub&&sub.indexOf("gear:")===0)){v="home";sub=null}o(v,sub)}})(go);
if(typeof mtnHTML==="function")(function(o){mtnHTML=function(){return o().replace(/<p class="fine">Learn more in the <button[^>]*data-nav="gear"[\s\S]*?<\/p>/,"")}})(mtnHTML);

/* step names */
if(typeof renderSteps==="function")(function(o){renderSteps=function(){o();document.querySelectorAll('.stb[data-step="1"] span').forEach(function(s){s.textContent="Trip planner"})}})(renderSteps);

/* groups: how the trip splits */
(function(o){RES.trip=function(){var h=o();try{var P=planState(),c=P.c,T=c.n;if(T<2||S.trip.solo)return h;
  var sh=0,own=0,lb=[],trav=S.trip.trav;c.it.forEach(function(x){var k=rowKey(x),v=x[2]||0;if(k==="lodge"||(k==="travel"&&!trav)){sh+=v;lb.push(k==="lodge"?"lodging":"gas")}else own+=v});
  if(!sh)return h;
  var sp='<div class="tsplit"><p class="tsplit-h">Your share, '+T+' people</p><div class="tsplit-r"><span>Shared costs<small>'+lb.join(" and ")+', split '+T+' ways</small></span><b>'+D(sh)+'</b></div><div class="tsplit-r"><span>Your own costs<small>tickets, '+(S.trip.gear?'gear, ':'')+'food'+(trav?', flights':'')+' and extras</small></span><b>'+D(own)+'</b></div></div>';
  var i=h.indexOf('<div class="seg tvs"');if(i<0)return h;var j=h.indexOf("</div>",i);if(j<0)return h;j+=6;return h.slice(0,j)+sp+h.slice(j)}catch(e){return h}}})(RES.trip);
})();
