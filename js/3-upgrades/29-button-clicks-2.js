/* WHAT THIS FILE DOES: Reacts to clicks (second batch): group size, kids, and similar. */
/* ===== group B handlers ===== */
document.addEventListener("click",function(e){var t=e.target,b;
if(b=t.closest("[data-grp]")){setGrp(b.dataset.grp);draw("trip");return}
if(b=t.closest("[data-kids]")){var s=S.trip;s.kids=+b.dataset.kids;s.kf=Math.min(s.kf||0,s.kids);S.where.people=Math.min(8,s.people+s.kids);draw("trip");return}
if(b=t.closest("[data-kf]")){S.trip.kf=+b.dataset.kf;draw("trip");return}
if(b=t.closest("[data-quick]")){quick(b.dataset.quick);draw("trip");return}});
/* blocked Next: say why, don't move */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-step]");if(!b)return;var n=+b.dataset.step;if(n>1&&S.view==="plan"&&S.step===1){var w=nextReason();if(w){e.stopPropagation();e.preventDefault();var r=$("nrs");if(r){r.textContent=w;r.classList.add("flash");setTimeout(function(){r.classList.remove("flash")},1200)}if(!S.trip.picked){S.trip.open=1;var M=mfind(S.trip.mt);draw("trip");var l=$("mlist");if(l)l.scrollIntoView({behavior:"smooth",block:"center"})}}}},true);
/* progress line */
(function(o){renderSteps=function(){o();var T=["Step 1 of 3, about 1 minute","Step 2 of 3, about 2 minutes","Step 3 of 3, pick your links"];["steps-a","steps-b"].forEach(function(id){var e=$(id);if(!e)return;var p=e.querySelector(".prog");if(!p){p=document.createElement("p");p.className="prog";p.setAttribute("aria-live","polite");e.insertBefore(p,e.firstChild)}p.textContent=T[Math.max(0,Math.min(2,S.step-1))]})}})(renderSteps);
