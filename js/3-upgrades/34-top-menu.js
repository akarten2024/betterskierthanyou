/* WHAT THIS FILE DOES: The top menu bar and its dropdowns. */
/* ===== top nav: bigger text and dropdown menus ===== */
var DDM={plan:[["Trip planner","plan:trip"],["Cost breakdown","plan:cost"],["Book it","plan:book"]],
pass:[["Help me find a pass","pass:quiz"],["My passes and season","pass:my"]],
gear:[["Build my kit","gear:kit"],["Rent vs. buy","gear:rb"],["Sizing help","gear:size"]]};
(function(){var nav=document.querySelector(".dnav");if(!nav)return;
Array.prototype.slice.call(nav.querySelectorAll("button[data-nav]")).forEach(function(b){var k=b.dataset.nav,items=DDM[k];if(!items)return;
var w=document.createElement("div");w.className="dd";nav.insertBefore(w,b);w.appendChild(b);b.setAttribute("aria-haspopup","true");
var m=document.createElement("div");m.className="ddm";m.setAttribute("role","menu");
m.innerHTML=items.map(function(x){return '<button type="button" role="menuitem" data-dd="'+x[1]+'">'+esc(x[0])+'</button>'}).join("");w.appendChild(m);
w.addEventListener("mouseleave",function(){w.classList.remove("shut")})});
nav.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-dd]");if(!t)return;e.stopPropagation();
var p=t.dataset.dd.split(":"),v=p[0],s=p[1],w=t.closest(".dd");if(w){w.classList.add("shut");try{document.activeElement.blur()}catch(x){}}
if(v==="pass"){go("pass");setTimeout(function(){var el=null;
if(s==="quiz"){var q=$("qopen");if(q){q.click();setTimeout(function(){var f=$("in-pass");if(f)f.scrollIntoView({behavior:"smooth",block:"start"})},60);return}el=$("in-pass")}
else if(s==="my")el=$("mypass");
else el=$("res-pass")&&!$("res-pass").hidden?$("res-pass"):$("in-pass");
if(el)el.scrollIntoView({behavior:"smooth",block:"start"});else window.scrollTo({top:0,behavior:"smooth"})},80);return}
go(v,v+":"+s);window.scrollTo({top:0})},true)})();
(function(o){go=function(v,sub){o(v,sub);try{var home=v==="home";document.querySelectorAll(".dnav .dd>button[data-nav]").forEach(function(b){b.classList.toggle("on",!home&&b.dataset.nav===v)})}catch(e){}}})(go);
try{document.querySelectorAll(".dnav .dd>button[data-nav]").forEach(function(b){b.classList.toggle("on",!document.body.classList.contains("ishome")&&b.dataset.nav===S.view)})}catch(e){}
/* a saved session or old link may point at a page that no longer exists: send it somewhere that does */
(function(o){go=function(v,sub){if(["where","days"].indexOf(S.sub.plan)>-1)S.sub.plan="trip";if(sub&&/^plan:(where|days)$/.test(sub))sub="plan:trip";if(v==="saved")v="home";o(v,sub)}})(go);
try{if(["where","days"].indexOf(S.sub.plan)>-1)S.sub.plan="trip";if(S.view==="saved")go("home");else if(S.view==="plan")go("plan")}catch(e){}
