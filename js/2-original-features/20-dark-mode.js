/* WHAT THIS FILE DOES: The site now has one light blue look (the dark mode switch was removed in Dec 2026).
   These stay so older code that asks for the theme keeps working: it is always "light". */
/* ===== theme ===== */
function effTheme(){var a=document.documentElement.getAttribute("data-theme");if(a)return a;try{return matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){return"light"}}
function setTheme(){document.documentElement.setAttribute("data-theme","light")}
