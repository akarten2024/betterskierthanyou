/* WHAT THIS FILE DOES: Passes you own. */
/* ===== my passes ===== */
S.own=LS.get("bsty-own",[]);S.oform={k:"epic",n:3,m:"Vail"};
var OWNT=[["epic","Epic Pass",1245],["epicl","Epic Local Pass",959],["ikon","Ikon Premium Pass",1529],["ikonb","Ikon Base Pass",1099],["mc","Mountain Collective",759],["indy","Indy+ Pass",469],["epicday","Epic Day Pass",65,1],["ikons","Ikon Session Pass",120,1],["local","Local season pass",0]];
function oinfo(k){return OWNT.filter(function(x){return x[0]===k})[0]}
function ocov(e,m,d){var P=PRODS.filter(function(p){return p.id===e.k})[0];if(P)return P.cov(m,d);if(e.k==="epicday")return m.p==="E"?Math.min(d,e.n):0;if(e.k==="ikons")return m.p==="I"?Math.min(d,e.n):0;if(e.k==="local")return m.n===e.m?d:0;return 0}
function ownCov(m,d){var best=null;S.own.forEach(function(e){var c=Math.min(d,ocov(e,m,d));if(c>0&&(!best||c>best.cd))best={cd:c,e:e,paid:e.paid}});if(!best)return null;best.half=S.own.some(function(e){return e.k==="mc"&&ocov(e,m,d)>0});return best}
function passSignal(m){if(!S.own.length)return"";var f=S.own[0].nm,fam=m.p==="E"?"Epic":m.p==="I"?"Ikon":"";return fam?fam+" resort. Your "+f+" doesn’t cover it. Needs "+(m.p==="E"?"an Epic Day Pass":"an Ikon Session Pass")+" or tickets.":"Independent resort. Not on your "+f+". Check its own pass or tickets."}
function addOwn(){var f=S.oform,t=oinfo(f.k),e={k:f.k,h:1};if(t[3]){e.n=clamp(+f.n||1,1,7);e.nm=t[1]+" ("+e.n+" days)"}else if(f.k==="local"){e.m=f.m;e.nm=f.m+" season pass"}else e.nm=t[1];
e.paid=f.k==="local"?Math.round(mfind(f.m).$*(mfind(f.m).$>120?8:6.5)/10)*10:t[3]?t[2]*e.n:t[2];S.own.push(e);LS.set("bsty-own",S.own)}
function ownHTML(){var ids=["epic","epicl","ikon","ikonb","mc","indy"],has=function(k){return S.own.some(function(e){return e.k===k})};
return '<h2>Do you have a pass?</h2><p class="sub">Tap the passes you already have. The trip planner will use them. Ikon has a Premium and a Base pass. Epic has the Epic Pass and the cheaper Epic Local Pass. Saved on this device.</p><div class="seg">'+ids.map(function(k){var t=oinfo(k);return '<button class="chip'+(has(k)?' on':'')+'" data-own="'+k+'" aria-pressed="'+(has(k)?'true':'false')+'">'+esc(t[1])+'</button>'}).join("")+'</div><p class="fine" style="margin-top:10px">'+(S.own.length?'You have '+S.own.length+' pass'+(S.own.length>1?'es':'')+' selected.':'No pass selected. That’s fine, the box below can help you pick one.')+'</p>'}
function renderOwn(){var e=$("mypass");if(e)e.innerHTML=ownHTML()}
