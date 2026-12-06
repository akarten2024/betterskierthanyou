/* WHAT THIS FILE DOES: Light and dark theme switch. */
/* ===== theme ===== */
function effTheme(){var a=document.documentElement.getAttribute("data-theme");if(a)return a;try{return matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){return"light"}}
function setTheme(t){document.documentElement.setAttribute("data-theme",t);LS.set("bsty-theme",t)}
