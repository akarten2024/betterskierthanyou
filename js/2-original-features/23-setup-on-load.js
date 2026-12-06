/* WHAT THIS FILE DOES: Page setup: saved theme, fade-in animations, scroll effects. */
/* ===== init ===== */
(function(){var h=LS.get("bsty-theme",null);if(h)document.documentElement.setAttribute("data-theme",h);$("cur").textContent=CUR;if(LS.get("bsty-ban",0))$("ban").style.display="none";
S.pass.plan=[{n:"Vail",d:4},{n:"Breckenridge",d:3}].filter(function(x){return MT.some(function(m){return m.n===x.n})});

(function(){if(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)return;
var sel=".fc,.tile,.sech,.ctaband .wrap,.card,.stat,.pcd";
var io=window.IntersectionObserver?new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{threshold:.08,rootMargin:"0px 0px -40px 0px"}):null;
if(!io)return;
function mark(){document.querySelectorAll(sel).forEach(function(e){if(e.dataset.rv)return;e.dataset.rv=1;e.classList.add("rv");io.observe(e)})}
mark();new MutationObserver(mark).observe(document.body,{childList:true,subtree:true});
var p=document.querySelector(".hpipbig"),r1=document.querySelector(".rg1"),r2=document.querySelector(".rg2"),tk=0;
function par(){tk=0;var y=Math.min(window.scrollY,700);if(p)p.style.transform="translateY("+(y*-.12)+"px)";if(r1)r1.style.transform="translateY("+(y*.1)+"px)";if(r2)r2.style.transform="translateY("+(y*.2)+"px)"}
window.addEventListener("scroll",function(){if(!tk){tk=1;requestAnimationFrame(par)}},{passive:true})})();

})();
