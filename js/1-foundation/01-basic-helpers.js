/* WHAT THIS FILE DOES: Small tools every other file uses: safe text handling, saving to the browser, the Pip mascot drawing. */
/* ===== core ===== */
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
/* Where things are saved. Guests start fresh on every new visit: their trip lives in this tab only (sessionStorage),
   so a reload keeps it but a new visit starts over. Signed-in people (63-accounts.js sets "bsty-acct") keep it on this
   device and in their account. Light/dark mode, the welcome tour and closed banners always stay on the device. */
var ACCT=(function(){try{return localStorage.getItem("bsty-acct")||""}catch(e){return""}})();
var LSDEV=/^bsty-(theme|tour|ban|acct.*)$/;
/* The trip you're working on and your departure city stay in this browser tab only (sessionStorage), even when
   signed in, so a new visit or new tab starts with a blank trip. Saved trips (bsty-trips-v2) stay in the account. */
var LSTAB=/^bsty-(session-v1|from)$/;
function lsStore(k){try{return LSTAB.test(k)?sessionStorage:ACCT||LSDEV.test(k)?localStorage:sessionStorage}catch(e){return null}}
try{["bsty-session-v1","bsty-from"].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
var LS={get:function(k,d){try{var v=lsStore(k).getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){if(window.LSOFF)return;try{lsStore(k).setItem(k,JSON.stringify(v))}catch(e){}if(typeof acctDirty==="function"&&!LSDEV.test(k))acctDirty()}};
function detectCur(){try{var l=(navigator.language||"").toLowerCase(),tz=Intl.DateTimeFormat().resolvedOptions().timeZone||"";if(/-ca$/.test(l)||/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Montreal|Regina|St_Johns|Calgary|Moncton)/.test(tz))return"CAD"}catch(e){}return"USD"}
var CUR=LS.get("bsty-cur",null)||detectCur(),FX=1.38;
function D(n){return(CUR==="CAD"?"C$":"$")+Math.round(n*(CUR==="CAD"?FX:1)).toLocaleString("en-US")}
function dist(mi){return CUR==="CAD"?Math.round(mi*1.609)+" km":Math.round(mi)+" mi"}
var clamp=function(v,a,b){return Math.min(b,Math.max(a,v))};
var S={view:"home",sub:{plan:"trip",gear:"kit"},
trip:{mt:"Vail",picked:0,from:LS.get("bsty-from",""),arr:"",dep:"",stay:3,days:3,solo:1,share:1,people:2,kids:0,trav:0,miles:150,tp:"none",ticket:1,lodge:1,gear:1,lunch:0,lesson:0,cn:"United States",st:"All",reg:"All",pf:"All",q:"",kf:0,lm:0,rp:1,beg:0,rc:1,sh:0,bud:"",tv:"pp",ap:[],chosen:{}},rb:{seasons:2,days:6},
pass:{home:"CO",plan:[],as:"All",am:"",ad:3,u30:0,more:0},
season:{logs:LS.get("bsty-season",[]),pc:LS.get("bsty-passcost",0)},size:{h:170,lv:1,foot:26.5,u:(LS.get("bsty-cur",null)||detectCur())==="CAD"?"met":"imp"}};
/* Has the visitor picked this themselves? A new trip starts with nothing picked, and anything not picked is left
   out of the cost and shows "Not set" (owner's request, Dec 24, 2026). Keys: trav, rc, sh, lodge, tix, gear,
   lesson, beg. Trips saved before this change have no list, so everything in them counts as picked. */
function isSet(k){var c=S.trip&&S.trip.chosen;return!c||!!c[k]}
function setPicked(k){var t=S.trip;if(!t.chosen)return;t.chosen[k]=1}
var PICKK={gear:"gear",lesson:"lesson",rc:"rc",sh:"sh",lodge:"lodge"};
function seg(t,k,o){var unset=t==="trip"&&PICKK[k]&&!isSet(PICKK[k]);return '<div class="seg">'+o.map(function(x){return '<button class="chip'+(!unset&&String(S[t][k])===String(x[0])?' on':'')+'" data-t="'+t+'" data-k="'+k+'" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div>'}
var OUT={miles:function(v){return dist(v)},amt:function(v){return D(v)}};
function rng(t,k,min,max,l,step){var v=S[t][k];return '<label class="f"><span>'+l+'<b id="o-'+t+k+'">'+(OUT[k]?OUT[k](v):v)+'</b></span><input type="range" data-t="'+t+'" data-k="'+k+'" min="'+min+'" max="'+max+'" step="'+(step||1)+'" value="'+v+'"></label>'}
function num(t,k,l){return '<label class="f"><span>'+l+'</span><input type="number" inputmode="numeric" min="0" data-t="'+t+'" data-k="'+k+'" value="'+S[t][k]+'"></label>'}
function pip(t){return '<div class="pipbox"><svg viewBox="0 0 160 200" aria-hidden="true"><use href="#pip"/></svg><div class="say2">'+t+'</div></div>'}
function bar(v,max,g){return '<div class="bar'+(g?' g':'')+'"><i style="width:'+Math.max(2,Math.min(100,v/max*100))+'%"></i></div>'}
function opt(v,l,sel){return '<option value="'+esc(v)+'"'+(sel?' selected':'')+'>'+esc(l)+'</option>'}
function ext(u,t){return '<a class="lnk" href="'+u+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>'}
