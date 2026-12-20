/* WHAT THIS FILE DOES: Pip answers questions about snow and things to do, and takes you to the right page already
   filtered.
   1. Before asking the Pip server, the page looks up live facts for the question and sends them along, so Pip can
      answer in the chat: the snow that fell in the past 7 days at the mountain (Open-Meteo, like the snow check), and
      a few real places near the mountain for food, drinks, fun, shops or spas (netlify/functions/places.js).
   2. Pip's button then opens Mountain updates on that mountain, or Trip activities on that mountain with the right
      kind picked (for example Spa and wellness > Hot springs at Steamboat).
   The mountain asked about does not change your trip. */

var PIPABOUT="",PIPKIND="";
var PIPKW=[["hotsprings",/hot ?springs?|thermal pool/],["spa",/\bspas?\b|massage|sauna/],["wellness",/yoga|wellness|stretch/],
  ["bars",/\bbars?\b|apr[eè]s|brewer|beer|cocktail|\bdrinks?\b|\bpubs?\b/],["coffee",/coffee|caf[eé]|breakfast|bakery/],
  ["restaurants",/restaurant|dinner|lunch|\beat\b|eating|food|places to eat/],["tubing",/tubing|sled/],["snowmobile",/snowmobil/],
  ["sleigh",/sleigh|dog ?sled/],["snowshoe",/snowshoe|nordic|cross[- ]country/],["hiking",/\bhik(e|es|ing)\b/],
  ["skishops",/ski shop|board shop|rental shop|\btune\b|rent (skis|a board|gear)/],["grocery",/grocer|supermarket|liquor/],
  ["shopping",/shopping|\bshops?\b|boutique/],["sights",/sights|museum|things to (do|see)|activit/]];
var PIPSNOW=/\bsnow(fall|ed|ing)?\b|conditions|powder|\blifts?\b|\btrails?\b|\bopen\b|weather|forecast|\bbase\b/;
function pipKindOf(q){var s=String(q||"").toLowerCase();for(var i=0;i<PIPKW.length;i++)if(PIPKW[i][1].test(s))return PIPKW[i][0];return""}
function pipCatOf(kind){var c=ACTS.filter(function(a){return a.subs.some(function(x){return x[0]===kind})})[0];return c?c.k:""}
/* The mountain named in a question (longest name wins, so "Big Sky" beats "Sky"), else the trip's mountain. */
function pipMtIn(q){var s=" "+String(q||"").toLowerCase().replace(/[^a-z0-9' ]+/g," ")+" ",best=null;
  MT.forEach(function(m){var n=m.n.toLowerCase().replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim();if(n.length>=4&&s.indexOf(" "+n+" ")>-1&&(!best||n.length>best.n.length))best=m});
  if(!best&&typeof UPR!=="undefined")UPR.forEach(function(r){var n=r[1].toLowerCase();if(s.indexOf(" "+n+" ")>-1&&mfind(r[5]))best=mfind(r[5])});
  if(best)return best;var t=S.trip;return t&&t.picked&&t.mt?mfind(t.mt):null}
function pipMtByName(n){if(!n)return null;var l=String(n).toLowerCase();return MT.filter(function(m){return m.n.toLowerCase()===l})[0]||pipMtIn(n)}
function pipWait(p,ms){return Promise.race([p,new Promise(function(r){setTimeout(function(){r(null)},ms)})])}

/* Live facts for the question, as text for Pip. Also remembers the mountain and kind for Pip's button. */
async function pipLiveFacts(q){var M=pipMtIn(q),kind=pipKindOf(q),s=String(q||"").toLowerCase(),out=[];PIPABOUT=M?M.n:"";PIPKIND=kind;if(!M)return"";
  try{if(PIPSNOW.test(s)&&typeof snowPt==="function"&&typeof sn9fetch==="function"){var a=snowPt(M);
    if(a){var d=await pipWait(sn9fetch(a),6000);if(d&&d.v){var t=d.v.reduce(function(x,y){return x+y},0);out.push("Live: about "+sn9in(t)+" inches of snow fell at "+M.n+" in the past 7 days (Open-Meteo weather model, an estimate). Mountain updates on this site shows lifts and trails open and the forecast.")}}}}catch(e){}
  try{if(kind&&typeof ACTURL!=="undefined"&&!actLocal()){var ll=actLL(M),url=ACTURL+"?c="+kind+"&n="+encodeURIComponent(M.n)+"&s="+encodeURIComponent(SN[M.s]||M.s)+(ll?"&lat="+(+ll[0]).toFixed(2)+"&lon="+(+ll[1]).toFixed(2):"");
    var j=await pipWait(fetch(url).then(function(r){return r.ok?r.json():null}).catch(function(){return null}),7000);
    if(j&&Array.isArray(j.places)&&j.places.length){ACTD[kind+"|"+M.n]={st:"ok",list:j.places,guide:j.guide||null};
      out.push("Real places near "+M.n+" for "+kind+" (from the site's Trip activities list; mention a few by name): "+j.places.slice(0,5).map(function(p){return p.n+(p.type?", "+p.type:"")+(p.desc?" ("+String(p.desc).slice(0,90)+")":"")+(p.mi!=null?", "+p.mi+" mi away":"")}).join("; "))}}}catch(e){}
  return out.join("\n")}

/* Same as file 59's askServer, plus the live facts, and keeps the mountain and kind Pip points to. */
askServer=async function(text,facts){PIPPLAN=null;PIPGO=null;
  if(!/^https?:$/.test(location.protocol)||/(^|\.)claude\.ai$|claudeusercontent/.test(location.hostname)){try{await pipLiveFacts(text)}catch(e){}return""}
  var live="";try{live=await pipLiveFacts(text)}catch(e){}
  try{var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},20000);
    var r=await fetch(PIPURL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({hist:HIST.slice(-8),ctx:ctx(),facts:[facts,live].filter(Boolean).join("\n"),today:pipToday()}),signal:ctl.signal});clearTimeout(tm);
    if(!r.ok){var er="";try{er=(await r.json()).error}catch(e){}console.warn("Pip LLM unavailable:",r.status,er);return""}
    var j=await r.json();PIPPLAN=j&&j.plan&&typeof j.plan==="object"?j.plan:null;PIPGO=j&&typeof j.go==="string"?j.go:"";
    if(j&&j.about){var m=pipMtByName(j.about);if(m)PIPABOUT=m.n}if(j&&j.kind)PIPKIND=j.kind;
    return(j&&j.text||"").trim()}
  catch(e){console.warn("Pip LLM failed:",e);return""}};

/* Pip's button: open the page on the mountain asked about, with the kind picked. */
(function(o){pipOpenSec=function(key){if(key!=="activities"&&key!=="updates")return o(key);
  var c=$("chat");if(c&&window.matchMedia("(max-width:700px)").matches){c.classList.remove("on");document.body.classList.remove("chaton")}
  var M=PIPABOUT?mfind(PIPABOUT):null;if(!M&&S.trip&&S.trip.picked)M=mfind(S.trip.mt);
  if(key==="activities"){if(M)S.act.mt=M.n;var cat=pipCatOf(PIPKIND);if(cat){S.act.cat=cat;S.act.sub[cat]=PIPKIND}if(typeof actSave==="function")actSave();go("act");window.scrollTo(0,0);return}
  var u=M&&typeof UPR!=="undefined"?UPR.filter(function(r){return r[5]===M.n})[0]:null;if(u)S.upd=u[0];go("upd");window.scrollTo(0,0)}})(pipOpenSec);
