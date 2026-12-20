/* WHAT THIS FILE DOES: Refreshing the page keeps you where you were (the same tab, sub-page, step, mountain page,
   Mountain updates or Trip activities choice). It is kept for this browser tab only (sessionStorage), so a new
   visitor, or anyone opening the site in a new tab, starts on the home page. 99-start-the-app.js calls pageBack(). */
var PGK="bsty-page",PGWAS=null;
/* read it now, before the start-up go("home") overwrites it */
try{PGWAS=JSON.parse(sessionStorage.getItem(PGK)||"null")}catch(e){}
function pageSave(){try{sessionStorage.setItem(PGK,JSON.stringify({v:S.view,sub:S.sub,step:S.step,mtn:S.mtn||"",upd:S.upd||"",info:S.info||"",cat:S.act&&S.act.cat||"",amt:S.act&&S.act.mt||"",y:Math.round(window.scrollY||0)}))}catch(e){}}
(function(o){go=function(){var r=o.apply(this,arguments);pageSave();return r}})(go);
(function(o){setStep=function(){var r=o.apply(this,arguments);pageSave();return r}})(setStep);
window.addEventListener("pagehide",pageSave);
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")pageSave()});
/* Reopen the saved page after a refresh. Returns true when it did. */
function pageBack(){var o=PGWAS;PGWAS=null;if(!o||!o.v||o.v==="home")return false;
  try{if(o.sub&&typeof o.sub==="object")Object.keys(S.sub).forEach(function(k){if(typeof o.sub[k]==="string")S.sub[k]=o.sub[k]});
    if(o.v==="mtn"){if(!mfind(o.mtn))return false;S.mtn=o.mtn}
    if(o.upd)S.upd=o.upd;if(o.info)S.info=o.info;if(S.act){if(o.cat)S.act.cat=o.cat;if(o.amt)S.act.mt=o.amt}
    go(o.v);if(o.v==="plan"&&S.trip.picked&&o.step>1)setStep(clamp(+o.step||1,1,3));
    setTimeout(function(){window.scrollTo(0,o.y||0)},60);return true}catch(e){return false}}
