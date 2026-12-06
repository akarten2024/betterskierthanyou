/* WHAT THIS FILE DOES: Choose a pass inside the cost breakdown, including Epic/Ikon day passes. */
/* ===== pass picker in the cost breakdown, with Epic and Ikon day passes ===== */
var EPD={1:170,2:315,3:445,4:560},IKD={2:369,3:499,4:599};
OWNT.forEach(function(x){if(x[0]==="epicday"){x[1]="Epic Day Pass";x[2]=170}if(x[0]==="ikons"){x[1]="Ikon Session Pass";x[2]=369}});
function dayPrice(k,n){if(k==="epicday")return EPD[n]||EPD[4]+(n-4)*105;return IKD[n]||IKD[4]}
function dayRange(k){return k==="epicday"?[1,2,3,4]:[2,3,4]}
function addOwn(){var f=S.oform,t=oinfo(f.k),e={k:f.k,h:1};
if(t[3]){var r=dayRange(f.k);e.n=clamp(+f.n||r[0],r[0],f.k==="epicday"?7:4);e.nm=t[1]+" ("+e.n+" days)";e.paid=dayPrice(f.k,e.n)}
else if(f.k==="local"){e.m=f.m;e.nm=f.m+" season pass";e.paid=Math.round(mfind(f.m).$*(mfind(f.m).$>120?8:6.5)/10)*10}
else{e.nm=t[1];e.paid=t[2]}
S.own.push(e);LS.set("bsty-own",S.own)}
function cpAdults(){var s=S.trip;return s.solo?1:s.people}
function cpSave(){LS.set("bsty-own",S.own)}
function ownBoxHTML(){var s=S.trip,M=mfind(s.mt),a=cpAdults(),k=S.cpk||"",d=Math.min(s.days,s.stay||s.days),h='<p class="lab" id="ctl-pass">Your pass</p>';
if(S.own.length){h+=S.own.map(function(e,i){var day=e.k==="epicday"||e.k==="ikons";
return'<div class="ownr"><div><b>'+esc(e.nm)+'</b><small>'+(day?D(e.paid)+' each, counted in your tickets':'Already paid, not counted in the trip total')+'</small></div>'+(day?'<label class="ownh"><span>Cost each ('+curSym()+')</span><input class="txt opc" type="number" min="0" step="1" inputmode="decimal" data-oc="'+i+'" aria-label="Cost of '+esc(e.nm)+' per person" value="'+Math.round(fromUSD(e.paid||0))+'"></label>':'')+(a>1?'<label class="ownh"><span>People using it</span><select class="txt opn" data-oi="'+i+'" aria-label="People using '+esc(e.nm)+'">'+Array.apply(null,Array(a)).map(function(_,j){return'<option value="'+(j+1)+'"'+((e.h||1)===j+1?' selected':'')+'>'+(j+1)+'</option>'}).join("")+'</select></label>':'')+'<button class="lnkb" type="button" data-orm="'+i+'">Remove</button></div>'}).join("")}
h+='<label class="f" style="margin-top:6px"><span>'+(S.own.length?'Add another pass':'Choose a pass or day pass')+'</span><select class="txt" id="ownadd"><option value="">'+(S.own.length?'Add another…':'No pass, pay ticket prices')+'</option><optgroup label="Season passes"><option value="epic">Epic Pass</option><option value="epicl">Epic Local Pass</option><option value="ikon">Ikon Premium Pass</option><option value="ikonb">Ikon Base Pass</option><option value="mc">Mountain Collective</option><option value="indy">Indy+ Pass</option><option value="local">Season pass at '+esc(M.n)+'</option></optgroup><optgroup label="Day passes"><option value="epicday"'+(k==="epicday"?' selected':'')+'>Epic Day Pass (1 to 4 days)</option><option value="ikons"'+(k==="ikons"?' selected':'')+'>Ikon Session Pass (2 to 4 days)</option></optgroup></select></label>';
if(k==="epicday"||k==="ikons"){var r=dayRange(k),n=clamp(S.cpn||Math.min(Math.max(d,r[0]),4),r[0],4),ph=clamp(S.cph||a,1,a),pc=S.cpc>0?S.cpc:dayPrice(k,n),fam=k==="epicday"?"E":"I",nm=k==="epicday"?"Epic Day Pass":"Ikon Session Pass";
h+='<div class="dpbox" role="group" aria-label="'+nm+' options"><b>'+nm+'</b><p class="fine" style="margin:2px 0 8px">Pick how many days. You use the days at any '+(fam==="E"?"Epic":"Ikon")+' resort you choose, and the price is per person.</p><span class="lab">Days on the pass</span><div class="seg">'+r.map(function(x){return'<button class="chip'+(x===n?' on':'')+'" type="button" data-dpn="'+x+'" aria-pressed="'+(x===n)+'">'+x+' day'+(x>1?'s':'')+'</button>'}).join("")+'</div>'+(a>1?'<span class="lab">People buying it</span><div class="seg">'+Array.apply(null,Array(a)).map(function(_,j){return'<button class="chip'+(j+1===ph?' on':'')+'" type="button" data-dph="'+(j+1)+'" aria-pressed="'+(j+1===ph)+'">'+(j+1)+'</button>'}).join("")+'</div>':'')+'<p class="fine" style="margin:0 0 8px"><b>'+n+'-day pass: '+(S.cpc>0?'':'about ')+D(pc)+' each'+(ph>1?', '+D(pc*ph)+' for '+ph:'')+'.</b> '+(M.p!==fam?esc(M.n)+' is not a '+(fam==="E"?"Epic":"Ikon")+' resort, so this pass would not cover it. ':'')+(n<d?'You ski '+d+' days, so the other '+(d-n)+' day'+(d-n>1?'s':'')+' would be at ticket prices. ':'')+(n>d?'You ski '+d+' day'+(d>1?'s':'')+', so a shorter pass may cost less. ':'')+'Prices are typical 2026-27 rates and change by date, so check the official site.</p><label class="f"><span>What it costs you per person ('+curSym()+', optional)</span><input class="txt" type="number" min="0" step="1" inputmode="decimal" data-dpc="1" placeholder="'+Math.round(fromUSD(dayPrice(k,n)))+'" value="'+(S.cpc>0?Math.round(fromUSD(S.cpc)):'')+'"></label><div class="bkl" style="margin:0"><button class="btn sm" type="button" data-dpadd="1">Add to my trip</button> <button class="btn ghost sm" type="button" data-dpcancel="1">Cancel</button></div></div>'}
return h}
document.addEventListener("change",function(e){var t=e.target;
if(t.id==="ownadd"){var v=t.value;if(!v)return;if(v==="epicday"||v==="ikons"){S.cpk=v;S.cpn=0;S.cph=0;S.cpc=0;draw("trip");return}
var o=oinfo(v),a=cpAdults();S.oform.k=v;S.oform.m=S.trip.mt;addOwn();S.cpk="";draw("trip");return}
if(t.classList&&t.classList.contains("opn")){var en=S.own[+t.dataset.oi];if(en){en.h=clamp(+t.value||1,1,8);cpSave();draw("trip")}}});
document.addEventListener("click",function(e){var t=e.target,b;
if(b=t.closest&&t.closest("[data-dpn]")){S.cpn=+b.dataset.dpn;draw("trip");return}
if(b=t.closest&&t.closest("[data-dph]")){S.cph=+b.dataset.dph;draw("trip");return}
if(t.closest&&t.closest("[data-dpcancel]")){S.cpk="";S.cpc=0;draw("trip");return}
if(t.closest&&t.closest("[data-dpadd]")){var k=S.cpk,r=dayRange(k),d=Math.min(S.trip.days,S.trip.stay||S.trip.days),n=clamp(S.cpn||Math.min(Math.max(d,r[0]),4),r[0],4),a=cpAdults();S.oform.k=k;S.oform.n=n;addOwn();S.own[S.own.length-1].h=clamp(S.cph||a,1,a);if(S.cpc>0)S.own[S.own.length-1].paid=S.cpc;cpSave();S.cpk="";S.cpn=0;S.cph=0;S.cpc=0;draw("trip");return}
if(b=t.closest&&t.closest("[data-orm]")){S.own.splice(+b.dataset.orm,1);cpSave();draw("trip");return}});
/* typing the cost of a day pass (before adding it, or on one you already added) */
document.addEventListener("input",function(e){var t=e.target,d=t.dataset||{};
if(d.dpc){S.cpc=t.value===""?0:okAmt(toUSD(+t.value));if(typeof sessSave==="function")sessSave();rsSched(900);return}
if(d.oc!==undefined){var en=S.own[+d.oc];if(en){en.paid=t.value===""?0:Math.max(0,Math.min(100000,toUSD(+t.value)||0));cpSave();if(typeof sessSave==="function")sessSave();rsSched(900)}}});
