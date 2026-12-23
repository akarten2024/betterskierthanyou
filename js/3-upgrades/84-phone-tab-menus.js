/* WHAT THIS FILE DOES: On phones, tapping a tab in the bottom bar (Plan a trip, Updates, Activities, Passes) goes
   straight to that page, with no pop-up menu (owner's choice, Dec 22, 2026). It stops the older phone menu in 41.
   The computer menu's dropdowns at the top are unchanged. */
(function(){var bar=document.querySelector(".bbar");if(!bar)return;
bar.querySelectorAll("button[data-nav]").forEach(function(b){b.removeAttribute("aria-haspopup");b.removeAttribute("aria-expanded")});
window.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest(".bbar button[data-nav]");if(!b)return;
  ev.stopPropagation();ev.preventDefault();
  ["bsheet","bscrim"].forEach(function(id){var e=document.getElementById(id);if(e)e.remove()});
  var k=b.dataset.nav;if(k==="act"&&S.act)S.act.cat="";go(k);window.scrollTo({top:0})},true);
})();
