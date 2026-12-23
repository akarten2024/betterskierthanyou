/* WHAT THIS FILE DOES: Every time you move to another page, it opens at the very top of the screen, on phones and
   computers (owner's request, Dec 22, 2026). A "page" here is a different section (Plan a trip, Updates, Activities,
   Passes, a mountain's page, an info page), a different planner step (Trip planner, Cost breakdown, Book it) or a
   different trip planner question (Next / Back). Redrawing the same page (ticking a box, filtering a list, picking a
   mountain in Mountain updates on a computer) keeps your place.
   It runs just after the page is drawn, so it wins over the older "scroll to the planner box" code in 50, and
   before the few buttons that deliberately jump to a spot further down (they wait 60 ms or more). */
(function(){
function key(){return[S.view,S.view==="plan"?S.step:"",S.view==="plan"&&S.step===1?(S.wz||0):"",S.view==="info"?S.info:"",S.view==="mtn"?S.mtn:""].join("|")}
var last=null,ready=false;
function check(){var k=key();if(k===last)return;last=k;if(!ready)return;
  setTimeout(function(){try{window.scrollTo({top:0,left:0,behavior:"instant"})}catch(e){window.scrollTo(0,0)}},0)}
(function(o){go=function(){var r=o.apply(this,arguments);check();return r}})(go);
(function(o){draw=function(){var r=o.apply(this,arguments);check();return r}})(draw);
/* not on the first load: a refresh puts you back where you were (69) */
window.addEventListener("load",function(){last=key();ready=true});
})();
