/* WHAT THIS FILE DOES: The first-visit tour led by Pip. */
/* ===== Pip tour ===== */
var TS=[["Hi, I’m Pip","I help you ski for less. Here are four steps to get started."],["Plan a trip","Pick a mountain and I’ll add up the full cost, including parking, tips and food. “Where can I go?” finds mountains that fit your budget."],["Find the right pass","Add where you’ll ski. I compare day tickets, Epic, Ikon and local passes, and even two-pass combos."],["Gear and me","Build a gear kit, size your gear, and ask me anything by tapping Ask Pip. The moon button switches light and dark."]],ti=0;
function tourShow(){$("th").textContent=TS[ti][0];$("tp").textContent=TS[ti][1];$("td").innerHTML=TS.map(function(x,i){return '<i class="'+(i===ti?'on':'')+'"></i>'}).join("");$("tn").textContent=ti===TS.length-1?"Let’s go!":"Next"}
function startTour(){ti=0;tourShow();$("tour").classList.add("on");$("tn").focus()}
function tourNext(){if(ti>=TS.length-1){endTour();return}ti++;tourShow()}
function endTour(){$("tour").classList.remove("on");LS.set("bsty-tour",1)}
document.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("mp")){e.preventDefault();e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));return}if(e.key==="Escape"){$("tour").classList.remove("on");$("chat").classList.remove("on")}});

/* kit quiz: shopping link for every item */
Object.keys(NAMES).forEach(function(k){var q={boots:"ski boots",skis:"skis",helmet:"ski helmet",goggles:"ski goggles",jacket:"ski jacket",pants:"ski pants",base:"ski base layer",gloves:"ski gloves",socks:"ski socks"}[k];LINK[k]=(LINK[k]||[]).concat([["https://www.rei.com/search?q="+encodeURIComponent(q),"Shop at REI"],["https://www.google.com/search?q="+encodeURIComponent(q+" site:evo.com"),"Shop at evo"]])});
