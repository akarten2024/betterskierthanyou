/* WHAT THIS FILE DOES: While a trip board is on screen, the address bar shows that trip's own link (the short
   skitripkit.com/#s=… link once the server has made it, otherwise the long #b=… one). So copying the address, or
   using the phone's or browser's Share button, sends the trip instead of just the home page. Leaving the board puts
   the plain address back. Uses replaceState, so the Back button isn't filled with extra entries. */
var BADDR="";
/* refreshing your own board: the address still has the link this tab put there, so drop it and let the normal
   refresh (69-stay-on-page.js) reopen your own board, not a "shared with you" copy */
try{var BADDRWAS=sessionStorage.getItem("bsty-baddr")||"";if(BADDRWAS&&location.hash===BADDRWAS)history.replaceState(null,"",location.pathname+location.search)}catch(e){}
function baddrHash(){try{var l=shareLink(),i=l.indexOf("#");return i<0?"":l.slice(i)}catch(e){return""}}
function baddrSet(){try{if(S.view!=="board"||!S.trip.picked)return;var h=baddrHash();if(!h)return;
  var cur=location.hash||"";
  /* a short link someone opened stays until this trip's own short link is ready */
  if(/^#s=/.test(cur)&&cur!==BADDR&&!/^#s=/.test(h))return;
  if(cur===h){BADDR=h;try{sessionStorage.setItem("bsty-baddr",h)}catch(e){}return}
  history.replaceState(history.state,"",location.pathname+location.search+h);BADDR=h;try{sessionStorage.setItem("bsty-baddr",h)}catch(e){}}catch(e){}}
function baddrClear(){try{var cur=location.hash||"";if(!cur||!/^#(s|b|t)=/.test(cur))return;
  /* only take away a link this file put there, or one opened from a link once you've left its board */
  history.replaceState(history.state,"",location.pathname+location.search);BADDR="";try{sessionStorage.removeItem("bsty-baddr")}catch(e){}}catch(e){}}
(function(o){boardHTML=function(){var h=o.apply(this,arguments);setTimeout(baddrSet,0);return h}})(boardHTML);
var BADDRREADY=0;
(function(o){go=function(v){var r=o.apply(this,arguments);if(v==="board")setTimeout(baddrSet,0);else if(BADDRREADY)baddrClear();return r}})(go);
if(typeof shortRefresh==="function")(function(o){shortRefresh=function(){var r=o.apply(this,arguments);baddrSet();return r}})(shortRefresh);
/* the start-up go("home") in 99-start-the-app.js must not wipe a link someone just opened */
window.addEventListener("load",function(){BADDRREADY=1});
