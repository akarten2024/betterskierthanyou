/* WHAT THIS FILE DOES
   Helps the animations in css/motion.css play at the right moment.
   - Planner: when you move to another step, the new step slides in from the
     side you are heading to, and on the cost breakdown the rows and bars
     arrive one after another.
   - When the trip total changes, the number counts to its new value instead
     of jumping, and each cost bar slides to its new length.
   - Gear quiz: each new question slides in (back slides the other way).
   - Snowfall: the daily bars grow up when a mountain's snow loads.
   - It also wraps the top of the cost breakdown (place, total, per person or
     per day) in a .tsum block, which the page keeps in view while you scroll.
   Nothing here changes any number or choice; it only adds and removes
   classes. With "reduce motion" turned on, the count-up is skipped. */
(function(){
var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function flash(el,cls,ms){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);clearTimeout(el["_t"+cls]);el["_t"+cls]=setTimeout(function(){el.classList.remove(cls);el.classList.remove("back")},ms||900)}

/* the top of the cost breakdown, kept in view */
if(window.RES&&RES.trip)(function(o){RES.trip=function(){var h=o();try{var i=h.indexOf('<div class="seg tvs"');if(i<0)return h;var j=h.indexOf("</div>",i);if(j<0)return h;j+=6;return '<div class="tsum">'+h.slice(0,j)+"</div>"+h.slice(j)}catch(e){return h}}})(RES.trip);

/* planner steps */
var lastStep=(window.S&&S.step)||1;
if(typeof showStep==="function")(function(o){showStep=function(){o.apply(this,arguments);try{var n=S.step;if(n!==lastStep){var back=n<lastStep;lastStep=n;
  var st=document.getElementById("st"+n);if(st){if(back)st.classList.add("back");flash(st,"enter",700)}
  document.querySelectorAll(".steps").forEach(function(s){flash(s,"enter",700)});
  if(n===2)flash(document.getElementById("res-trip"),"enter",1200)}}catch(e){}}})(showStep);

/* cost rows: number them for the one-after-another entrance; count the total; slide bars */
function parseTotal(el){if(!el)return null;var t=el.firstChild;if(!t||t.nodeType!==3)return null;var m=/^(\D*?)([\d,]+)(\s*)$/.exec(t.data);if(!m)return null;return{node:t,pre:m[1],n:+m[2].replace(/,/g,""),post:m[3]}}
function countTo(p,from){if(calm||from===p.n||!isFinite(from))return;var to=p.n,t0=performance.now(),dur=Math.min(650,260+Math.abs(to-from)*.4);
  function fmt(v){return p.pre+Math.round(v).toLocaleString("en-US")+p.post}
  p.node.data=fmt(from);
  (function step(now){var k=Math.max(0,Math.min(1,(now-t0)/dur)),e=1-Math.pow(1-k,3);if(!p.node.isConnected)return;p.node.data=fmt(from+(to-from)*e);if(k<1)requestAnimationFrame(step)})(t0)}
var rt=document.getElementById("res-trip");
if(rt&&"MutationObserver" in window){new MutationObserver(function(recs){
  var oldTotal=null,oldBars=[];
  recs.forEach(function(r){Array.prototype.forEach.call(r.removedNodes,function(n){if(n.nodeType!==1)return;
    var t=n.classList.contains("total")?n:n.querySelector&&n.querySelector(".total");if(t&&!oldTotal)oldTotal=parseTotal(t);
    Array.prototype.forEach.call(n.querySelectorAll?n.querySelectorAll(".bar i"):[],function(b){oldBars.push(parseFloat(b.style.width)||0)})})});
  var i=0;rt.querySelectorAll(".tsum,.crow").forEach(function(r){r.style.setProperty("--i",i++)});
  var bars=rt.querySelectorAll(".bar i");bars.forEach(function(b,k){b.style.setProperty("--i",k)});
  var nt=parseTotal(rt.querySelector(".total"));
  if(nt&&oldTotal&&oldTotal.pre===nt.pre)countTo(nt,oldTotal.n);
  if(!calm&&!rt.classList.contains("enter")&&oldBars.length===bars.length){bars.forEach(function(b,k){var nw=parseFloat(b.style.width)||0,ow=oldBars[k];if(!nw||Math.abs(nw-ow)<.5)return;
    b.classList.remove("m-slide");b.style.transform="scaleX("+(ow/nw)+")";void b.offsetWidth;b.classList.add("m-slide");b.style.transform=""})}
}).observe(rt,{childList:true})}

/* gear quiz */
if(typeof quiz==="function")(function(o){var last=typeof qs==="number"?qs:0;quiz=function(){var r=o.apply(this,arguments);try{var k=document.getElementById("kitbox");if(k&&qs!==last){if(qs<last)k.classList.add("back");flash(k,"enter",500)}last=qs}catch(e){}return r}})(quiz);

/* snowfall bars */
var snow=document.getElementById("snowsec");
if(snow&&"MutationObserver" in window){new MutationObserver(function(recs){
  var added=recs.some(function(r){return Array.prototype.some.call(r.addedNodes,function(n){return n.nodeType===1&&(n.classList.contains("sn-col")||(n.querySelector&&n.querySelector(".sn-col")))})});
  if(!added)return;var cols=snow.querySelectorAll(".sn-col");cols.forEach(function(c,k){c.style.setProperty("--i",k)});
  var box=cols[0]&&cols[0].parentNode&&cols[0].parentNode.parentNode;if(box)flash(box,"grow",1200)
}).observe(snow,{childList:true,subtree:true})}
})();
