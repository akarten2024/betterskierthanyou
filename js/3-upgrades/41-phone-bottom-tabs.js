/* WHAT THIS FILE DOES: The tab bar at the bottom on phones. */
/* ===== phone: bottom tabs open a menu of that section's pages ===== */
(function(){var bar=document.querySelector(".bbar");if(!bar)return;var TT={plan:"Plan a trip",pass:"Passes",gear:"Gear"};
function shut(){var e=document.getElementById("bsheet");if(e)e.remove();var s=document.getElementById("bscrim");if(s)s.remove();bar.querySelectorAll("button[aria-expanded]").forEach(function(b){b.setAttribute("aria-expanded","false")})}
function open(k,btn){shut();var items=DDM[k];if(!items)return;var cur=S.view===k?(S.sub&&S.sub[k])||"":"",sc=document.createElement("div");sc.id="bscrim";sc.className="bscrim";document.body.appendChild(sc);
var e=document.createElement("div");e.id="bsheet";e.className="bsheet";e.setAttribute("role","menu");e.setAttribute("aria-label",TT[k]);
e.innerHTML='<div class="bsh">'+esc(TT[k])+'</div>'+items.map(function(x){return'<button type="button" role="menuitem" data-bsg="'+x[1]+'"'+(x[1]===k+":"+cur?' class="on"':'')+'>'+esc(x[0])+'</button>'}).join("");
document.body.appendChild(e);btn.setAttribute("aria-expanded","true");var f=e.querySelector("button");if(f)try{f.focus({preventScroll:true})}catch(x){}}
bar.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("button[data-nav]");if(!b||!DDM[b.dataset.nav])return;ev.stopPropagation();ev.preventDefault();
if(document.getElementById("bsheet")&&b.getAttribute("aria-expanded")==="true"){shut();return}open(b.dataset.nav,b)},true);
document.addEventListener("click",function(ev){var t=ev.target;if(t.closest&&t.closest("[data-bsg]")){var code=t.closest("[data-bsg]").dataset.bsg;shut();var tgt=document.querySelector('.dnav [data-dd="'+code+'"]');if(tgt)tgt.click();return}
if(t.id==="bscrim")shut()});
document.addEventListener("keydown",function(ev){if(ev.key==="Escape")shut()})})();
