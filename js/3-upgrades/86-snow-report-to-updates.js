/* WHAT THIS FILE DOES: Snow report links go to the mountain's own page in Mountain updates, not another site
   (owner's request, Dec 23, 2026). It catches a click on any snow report link (the trip summary, mountain pages,
   Book it) and, when that mountain is one of the ones Mountain updates covers, opens it there instead. Mountains
   Mountain updates doesn't cover keep the outside snow report link. */
(function(){
var MAP=null;
function upFor(M){if(!M||typeof UPR==="undefined")return null;var r=UPR.filter(function(x){return x[5]===M.n})[0];return r?r[0]:null}
window.snowUp=upFor;
function byUrl(h){if(!MAP){MAP={};(typeof MT!=="undefined"?MT:[]).forEach(function(m){try{MAP[snowUrl(m)]=m}catch(e){}})}return MAP[h]||null}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
  var M=byUrl(a.getAttribute("href"));if(!M)return;var k=upFor(M);if(!k)return;
  e.preventDefault();e.stopPropagation();try{var d=document.getElementById("flpop");if(d&&d.open)d.close()}catch(x){}
  S.upd=k;if(typeof UPD==="object")UPD.td="all";go("upd");window.scrollTo(0,0)},true);
/* the links Mountain updates now handles stay on this site, so they lose the "opens another site" arrow and new tab */
function tidy(){document.querySelectorAll("a[href][target=_blank]").forEach(function(a){var M=byUrl(a.getAttribute("href"));if(!M||!upFor(M))return;
  a.removeAttribute("target");a.removeAttribute("rel");a.innerHTML=a.innerHTML.replace(/\s*↗\s*$/,"").replace(/ on OnTheSnow$/,"");
  var s=a.querySelector(".sr-only");if(s&&/new tab/i.test(s.textContent))s.remove()})}
(function(o){draw=function(){var r=o.apply(this,arguments);try{tidy()}catch(e){}return r}})(draw);
(function(o){go=function(){var r=o.apply(this,arguments);try{tidy()}catch(e){}return r}})(go);
})();
