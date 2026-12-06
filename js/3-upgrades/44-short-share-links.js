/* WHAT THIS FILE DOES: Makes the link you send to friends very short (like site.com/#s=Ab3xK9pQ) and makes it open straight on the finished trip board. The trip is saved on the site's server (netlify/functions/share.js) and the short code finds it again. If the server part isn't switched on, the page quietly keeps using the long link, so nothing breaks. */
var SHORT={},SHORTBAD={},SHORTBUSY={};
function shortParts(){var k=typeof bkShareStr==="function"?bkShareStr():"";return{b:enc(),k:k.replace(/^&k=/,"")}}
var longShareLink=shareLink;
shareLink=function(){var p=shortParts(),key=p.b+"|"+p.k,id=SHORT[key];if(id)return SITE+"#s="+id;shortEnsure(p,key);return longShareLink()};
function shortEnsure(p,key){if(SHORTBAD[key]||SHORTBUSY[key]||typeof fetch!=="function")return;SHORTBUSY[key]=1;
fetch("/.netlify/functions/share",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({b:p.b,k:p.k})}).then(function(r){return r.ok?r.json():Promise.reject(r.status)}).then(function(j){delete SHORTBUSY[key];if(j&&/^[A-Za-z0-9_-]{6,16}$/.test(j.id||"")){SHORT[key]=j.id;shortRefresh()}else SHORTBAD[key]=1}).catch(function(){delete SHORTBUSY[key];SHORTBAD[key]=1})}
/* swap the long link for the short one on screen, without redrawing the page */
function shortRefresh(){try{var link=shareLink();if(link.indexOf("#s=")<0)return;
document.querySelectorAll(".qrfig").forEach(function(f){var sv=f.querySelector("svg"),sz=sv&&+sv.getAttribute("width")||224;f.innerHTML=QR.svg(link,sz)});
document.querySelectorAll('input[aria-label="Trip board link"]').forEach(function(i){i.value=link});
var tb=document.getElementById("tripbox");if(tb&&typeof renderBox==="function")renderBox()}catch(e){}}
/* opening a short link */
function openingShow(html){var d=document.getElementById("opening");if(!d){d=document.createElement("div");d.id="opening";d.setAttribute("role","status");document.body.appendChild(d)}d.innerHTML=html||'<div class="openbox"><b>Opening the trip…</b></div>'}
function openingHide(){var d=document.getElementById("opening");if(d)d.remove()}
(function(o){loadLink=function(){var m=(location.hash||"").match(/[#&?]s=([A-Za-z0-9_-]{6,16})/);if(!m)return o();
openingShow();
fetch("/.netlify/functions/share?id="+m[1]).then(function(r){return r.ok?r.json():Promise.reject(r.status)}).then(function(j){if(!j||typeof j.b!=="string")throw 0;
var raw="#b="+j.b+(j.k?"&k="+j.k:"");try{bkShareLoad(raw)}catch(e){}var d=dec(j.b);if(!d)throw 0;openBoard(d);openingHide()}).catch(function(){
openingShow('<div class="openbox"><b>This trip link couldn’t be opened.</b><p>It may be mistyped, or the trip may no longer be saved. Ask whoever sent it to send the link again.</p><button class="btn" type="button" onclick="openingHide()">Plan my own trip</button></div>')})}})(loadLink);
