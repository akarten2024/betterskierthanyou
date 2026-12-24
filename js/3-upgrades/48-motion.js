/* WHAT THIS FILE DOES
   Wraps the top of the cost breakdown (place, total, per person or per day) in a .tsum block, which the page keeps
   in view while you scroll. It used to also run the page effects (steps sliding in, cost rows arriving one by one,
   the total counting up, bars sliding, quiz questions sliding, snow bars growing); those were removed on Dec 24,
   2026 at the owner's request, so the only animations left on the site are Pip's. */
(function(){
/* the top of the cost breakdown, kept in view */
if(window.RES&&RES.trip)(function(o){RES.trip=function(){var h=o();try{var i=h.indexOf('<div class="seg tvs"');if(i<0)return h;var j=h.indexOf("</div>",i);if(j<0)return h;j+=6;return '<div class="tsum">'+h.slice(0,j)+"</div>"+h.slice(j)}catch(e){return h}}})(RES.trip);
})();
