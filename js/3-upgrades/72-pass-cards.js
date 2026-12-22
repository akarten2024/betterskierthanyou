/* WHAT THIS FILE DOES: "Do you have a pass?" on the Passes page as four tall pass cards: Epic, Ikon, Mountain
   Collective and Indy. Tap a card to say you have that pass; under each card are its kinds (Epic Pass or Epic Local,
   Ikon Premium or Ikon Base) to tap instead, and a link to the pass's own website. The card art is our own (one of the
   site's ski photos with the pass name), not the pass companies' logos. The choices are the same ones as before
   (S.own, saved on this device), so the trip planner uses them the same way. */

var PCFAM=[{k:"E",t:"Epic",img:"bg-carve",site:"https://www.epicpass.com/",opts:["epic","epicl","epicday"],cov:function(m){return m.p==="E"}},
  {k:"I",t:"Ikon",img:"bg-lift",site:"https://www.ikonpass.com/",opts:["ikon","ikonb","ikons"],cov:function(m){return m.p==="I"}},
  {k:"MC",t:"Mountain Collective",img:"bg-ridge",site:"https://www.mountaincollective.com/",opts:["mc"],cov:function(m){return typeof MCS!=="undefined"&&!!MCS[m.n]}},
  {k:"IN",t:"Indy",img:"bg-jump",site:"https://www.indyskipass.com/",opts:["indy"],cov:function(m){return typeof IND!=="undefined"&&!!IND[m.n]}}];
var PCNOTE={epic:"Unlimited at Epic mountains",epicl:"Cheaper, with holiday blackout dates",ikon:"Unlimited at most Ikon mountains",ikonb:"Cheaper, with blackout dates and day limits",mc:"2 days at each mountain, then half-off tickets",indy:"Indy+: 2 days at each mountain, no blackout dates",epicday:"Multi-day: pick 1 to 7 days, use them at any Epic mountain",ikons:"Multi-day: 2, 3 or 4 days at select Ikon mountains"};
/* What each pass company's own website said when checked (PSALE_CHECKED). A family in PSALE shows "Off sale" instead of
   prices: their sites show no price once sales close, so we don't guess one. The note hides itself on PSALE_UNTIL, when
   next season's passes usually go on sale; check the sites again then and update the prices. */
var PSALE_CHECKED="December 22, 2026",PSALE_UNTIL="2027-03-01";
var PSALE={E:"Epic passes are off sale for 2026/27, including the Epic Day Pass (epicpass.com).",I:"Ikon passes are no longer for sale for 2026/27, including the Ikon Session Pass (ikonpass.com).",MC:"Mountain Collective is no longer on sale for 2026/27 (mountaincollective.com)."};
function psOff(k){return!!PSALE[k]&&new Date().toISOString().slice(0,10)<PSALE_UNTIL}
/* other kinds shown for information only (not something to tap), with the exact price from the pass's own site */
var PCX={IN:[["Indy Base Pass","2 days at each mountain, with blackout dates","$419"],["Learn to Turn Pass","Multi-day: 3 days of beginner lessons, rentals and lift access at 50+ mountains","$189"],["Destination Upgrade","Multi-day: 3 more days at 15 destination resorts, for Indy pass holders","Price depends on your Indy pass"]]};
function pcHas(k){return S.own.some(function(e){return e.k===k})}
function pcCard(f){var n=MT.filter(f.cov).length,on=f.opts.some(pcHas),off=psOff(f.k),low=Math.min.apply(null,f.opts.filter(function(k){return!oinfo(k)[3]}).map(function(k){return oinfo(k)[2]}));
  return'<article class="pcard pc-'+f.k+(on?' on':'')+'">'+
    '<button type="button" class="pcface" data-own="'+f.opts[0]+'" aria-pressed="'+(on?'true':'false')+'" style="background-image:url(images/'+f.img+'.jpg)" aria-label="'+esc(f.t)+(on?', you have this pass':', tap if you have this pass')+'">'+
      '<span class="pcchk" aria-hidden="true">'+(on?'✓ ':'')+(on?'You have it':'Tap if you have it')+'</span>'+
      '<span class="pcname">'+esc(f.t)+'</span><span class="pcmeta">Season pass · '+n+' mountains on this site<br>'+(off?'Off sale for 2026/27':(f.k==="IN"?'On sale to the waitlist · from ':'From ')+D(f.k==="IN"?Math.min(low,419):low))+'</span></button>'+
    '<ul class="pcopts">'+f.opts.map(function(k){var t=oinfo(k),h=pcHas(k);return'<li><button type="button" class="pcopt'+(h?' on':'')+'" data-own="'+k+'" aria-pressed="'+(h?'true':'false')+'"><span><b>'+esc(t[1])+'</b><small>'+esc(PCNOTE[k]||"")+'</small></span><em'+(off&&!h?' class="pcoff"':'')+'>'+(h?'✓':off?'Off sale':D(t[2]))+'</em></button></li>'}).join("")+(PCX[f.k]||[]).map(function(x){return'<li class="pcx"><span><b>'+esc(x[0])+'</b><small>'+esc(x[1])+'</small></span><em'+(/^\$/.test(x[2])?'':' class="pcoff"')+'>'+esc(x[2])+'</em></li>'}).join("")+'</ul>'+(off?'<p class="pcnote">'+esc(PSALE[f.k])+'</p>':'')+
    '<a class="lnkb pcsite" href="'+f.site+'" target="_blank" rel="noopener noreferrer">'+esc(f.t)+' website ↗</a></article>'}
ownHTML=function(){var n=S.own.length;
  return'<h2>Do you have a pass?</h2><p class="sub">Tap the pass you have, or one of its kinds under the card. The trip planner will use it. Saved on this device.</p>'+
    '<div class="pcards">'+PCFAM.map(pcCard).join("")+'</div>'+(PCFAM.some(function(f){return psOff(f.k)})?'<p class="fine pcsale">Prices and sale dates checked on each pass’s own website on '+PSALE_CHECKED+'. When a pass is off sale its website shows no price, so we don’t show one. Already have one? Tap it so the trip planner uses it.</p>':'')+
    '<p class="fine" style="margin-top:12px">'+(n?'You have '+n+' pass'+(n>1?'es':'')+' selected: '+esc(S.own.map(function(e){return e.nm}).join(", "))+'.':'No pass selected. That’s fine, the section below can help you pick one.')+'</p>'};
/* tapping a card face when you already have one of its kinds clears that family */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".pcface");if(!b)return;var f=PCFAM.filter(function(x){return x.opts[0]===b.dataset.own})[0];
  if(f&&f.opts.some(pcHas)){e.stopPropagation();e.preventDefault();S.own=S.own.filter(function(o){return f.opts.indexOf(o.k)<0});LS.set("bsty-own",S.own);renderOwn()}},true);
try{renderOwn()}catch(e){}
/* picking one kind (Ikon Base) replaces the other kind of the same pass (Ikon Premium) */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".pcopt");if(!b)return;var k=b.dataset.own,f=PCFAM.filter(function(x){return x.opts.indexOf(k)>-1})[0];
  if(f&&!pcHas(k))S.own=S.own.filter(function(o){return f.opts.indexOf(o.k)<0||o.k===k})},true);

/* The pass quiz still compares every pass, but says plainly when the pass it picks can't be bought right now. */
function psFam(n){return/^Epic/.test(n)?"E":/^Ikon/.test(n)?"I":/^Mountain Collective/.test(n)?"MC":/^Indy/.test(n)?"IN":""}
(function(o){qresult=function(){var h=o.apply(this,arguments);if(typeof h!=="string")return h;
  var names=(h.match(/<div class="pk"><div><b>([^<]*)<\/b>/g)||[]).map(function(x){return x.replace(/<[^>]*>/g,"")}),
    off=names.filter(function(n){return psOff(psFam(n))});
  if(!off.length)return h;
  return h+'<p class="pcnote pqoff"><b>Off sale right now:</b> '+esc(off.join(", "))+(off.length>1?' are':' is')+' no longer for sale for 2026/27 (checked on the pass’s own website on '+PSALE_CHECKED+'). This plan is still useful for next season. For this season, day tickets bought online ahead are usually the cheapest option.</p>'}})(qresult);
