/* WHAT THIS FILE DOES: Remembers your trip choices (mountain, dates, lodging and flight details, the pass you were picking) in this browser, so a reload, a closed tab or coming back later does not wipe them. */
/* ===== remember my choices ===== */
var SESK="bsty-session-v1",SST=null;
function sessSave(){try{var t={};Object.keys(S.trip).forEach(function(k){if(typeof S.trip[k]!=="function")t[k]=S.trip[k]});
LS.set(SESK,{v:1,ts:Date.now(),trip:t,step:S.step,sub:S.sub,view:S.view,cpk:S.cpk||"",cpn:S.cpn||0,cph:S.cph||0,cpc:S.cpc||0,lodBud:S.lodBud||"",bdv:S.bdv||"",bf:(S.book&&S.book.from)||"",bd:(S.book&&S.book.date)||""})}catch(e){}}
function sessLater(){clearTimeout(SST);SST=setTimeout(sessSave,400)}
/* Puts the saved choices back. Returns the page to reopen ("plan", "pass" or "gear") if you left less than 12 hours ago, otherwise "". */
function sessLoad(){var o=LS.get(SESK,null);if(!o||o.v!==1||!o.trip||typeof o.trip!=="object"||!mfind(o.trip.mt))return"";
var d=S.trip,t=o.trip;
Object.keys(t).forEach(function(k){if(k==="rs"){if(t.rs&&typeof t.rs==="object")d.rs=Object.assign(rsClean(t.rs),{mt:okText(t.rs.mt,80)});return}
if(!(k in d))return;var a=d[k],b=t[k];if(typeof a!==typeof b||Array.isArray(a)!==Array.isArray(b))return;d[k]=b});
S.step=clamp(+o.step||1,1,3);
if(o.sub&&typeof o.sub==="object")Object.keys(S.sub).forEach(function(k){if(typeof o.sub[k]==="string")S.sub[k]=o.sub[k]});
S.cpk=(o.cpk==="epicday"||o.cpk==="ikons")?o.cpk:"";S.cpn=clamp(+o.cpn||0,0,7);S.cph=clamp(+o.cph||0,0,12);S.cpc=okAmt(o.cpc);
if(o.lodBud===""||+o.lodBud>=0)S.lodBud=o.lodBud;if(o.bdv==="pp"||o.bdv==="grp")S.bdv=o.bdv;
if(S.book){if(typeof o.bf==="string"&&o.bf)S.book.from=o.bf.slice(0,60);if(/^\d{4}-\d{2}-\d{2}$/.test(o.bd||""))S.book.date=o.bd}
return(Date.now()-(+o.ts||0)<432e5&&/^(plan|pass|gear)$/.test(o.view||""))?o.view:""}
["input","change","click"].forEach(function(ev){document.addEventListener(ev,sessLater,true)});
window.addEventListener("pagehide",sessSave);
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")sessSave()});
