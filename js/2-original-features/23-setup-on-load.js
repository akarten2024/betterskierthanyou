/* WHAT THIS FILE DOES: Page setup: saved theme, currency button, starter pass plan. */
/* ===== init ===== */
(function(){var h=LS.get("bsty-theme",null);if(h)document.documentElement.setAttribute("data-theme",h);$("cur").textContent=CUR;if(LS.get("bsty-ban",0))$("ban").style.display="none";
S.pass.plan=[{n:"Vail",d:4},{n:"Breckenridge",d:3}].filter(function(x){return MT.some(function(m){return m.n===x.n})});

})();
