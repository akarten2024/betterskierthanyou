/* WHAT THIS FILE DOES: Pip in the bottom right is now as big as on the home page (owner's request, Dec 24, 2026),
   so he must never sit on top of a button. The trip planner keeps its Back / Next bar (.stnav) stuck to the bottom
   of the screen, and on phones the "Trip total / Next" bar (#tbar) sits above the tab bar; whenever a bar like that is down where Pip stands, Pip moves up to stand just above it, and drops
   back down when it is gone. It only sets the CSS variable --pipup that css/design.css adds to Pip's bottom. */
(function(){
var raf=0,last=-1;
function upd(){raf=0;var up=0,H=innerHeight,nat=innerWidth<=760?76:20,zone=(innerWidth<=760?68:160)+nat+20;
  document.querySelectorAll(".view.on .stnav,#tbar").forEach(function(n){var r=n.getBoundingClientRect();
    if(!r.height||getComputedStyle(n).display==="none"||r.top>=H||r.bottom<H-zone)return;        /* not near the bottom of the screen */
    up=Math.max(up,Math.ceil(H-r.top-nat+8))});
  up=Math.max(0,up);if(up!==last){last=up;document.documentElement.style.setProperty("--pipup",up+"px")}}
function soon(){if(!raf)raf=requestAnimationFrame(upd)}
addEventListener("scroll",soon,{passive:true});addEventListener("resize",soon);
(function(o){go=function(){var r=o.apply(this,arguments);soon();return r}})(go);
(function(o){draw=function(){var r=o.apply(this,arguments);soon();return r}})(draw);
if(typeof setStep==="function")(function(o){setStep=function(){var r=o.apply(this,arguments);soon();return r}})(setStep);
setTimeout(upd,0);
})();
