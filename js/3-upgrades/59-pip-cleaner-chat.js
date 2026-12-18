/* WHAT THIS FILE DOES: A simpler, more natural Pip chat.
   - Opening the chat shows two starters, "Help me build a trip" and "What ski pass should I get?"; anything else
     you just type (or say with the microphone, which fills the box so you can check it and press Send).
   - Pip can chat normally ("hi, how are you?") and then offers to help plan a trip.
   - Instead of planning the whole trip in the chat, Pip answers and adds a button that opens the right part of
     the site (for example "Compare season passes" or "Find flights"). The server picks it (netlify/functions/pip.js
     sends "go"). "Help me build a trip" opens the Trip planner at the first question.
   This replaces the step-by-step builder in file 56, which stays loaded but is never started. */

var PIPGO=null;
/* Where each "go" value leads, and what its button says. Numbers are Trip planner pages. */
var PIPSEC={destination:[0,"Pick your mountain"],dates:[1,"Pick your dates"],group:[2,"Choose who’s going"],departure:[3,"Set where you’re leaving from"],
  transport:[4,"Find flights and travel"],lodging:[5,"See places to stay"],pass:[6,"Choose lift tickets"],misc:[7,"Gear and lessons"],
  costs:["costs","See the cost breakdown"],book:["book","Go to Book it"],passes:["passes","Compare season passes"]};
var PIPSTART=[["build","Help me build a trip"],["q","What ski pass should I get?"]];

/* Same as file 55's askServer, and also keeps the section Pip points to. */
askServer=async function(text,facts){PIPPLAN=null;PIPGO=null;
  if(!/^https?:$/.test(location.protocol)||/(^|\.)claude\.ai$|claudeusercontent/.test(location.hostname))return"";
  try{var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},20000);
    var r=await fetch(PIPURL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({hist:HIST.slice(-8),ctx:ctx(),facts:facts||"",today:pipToday()}),signal:ctl.signal});clearTimeout(tm);
    if(!r.ok){var er="";try{er=(await r.json()).error}catch(e){}console.warn("Pip LLM unavailable:",r.status,er);return""}
    var j=await r.json();PIPPLAN=j&&j.plan&&typeof j.plan==="object"?j.plan:null;PIPGO=j&&typeof j.go==="string"?j.go:"";return(j&&j.text||"").trim()}
  catch(e){console.warn("Pip LLM failed:",e);return""}};

/* Without the server (its built-in answers), guess the section from the question's words. */
function pipGuessGo(q){q=String(q||"").toLowerCase();
  if(/\b(pass|passes|epic|ikon|indy|mountain collective)\b/.test(q))return"passes";
  if(/\b(flight|flights|fly|flying|airport|plane)\b/.test(q))return"transport";
  if(/\b(stay|hotel|condo|lodg|airbnb|cabin)/.test(q))return"lodging";
  if(/\b(rent|gear|boots|skis|lesson)/.test(q))return"misc";
  if(/\b(plan|trip|cost|budget)\b/.test(q))return"destination";return""}

function pipStartChips(){var c=$("chs");if(!c)return;
  c.innerHTML=PIPSTART.map(function(x){return x[0]==="build"?'<button type="button" class="chip pipbuild" data-pipbuild="1">'+esc(x[1])+'</button>':'<button type="button" class="chip sg" data-q="'+esc(x[1])+'">'+esc(x[1])+'</button>'}).join("")}
function pipSecBtn(key){var x=PIPSEC[key],b=$("chb");if(!x||!b)return;
  var d=document.createElement("div");d.className="pipdone pipgo";
  d.innerHTML='<button type="button" class="btn sm" data-pipsec="'+key+'">'+esc(x[1])+'</button>';b.appendChild(d);b.scrollTop=b.scrollHeight}
function pipOpenSec(key){var x=PIPSEC[key];if(!x)return;
  var c=$("chat");if(c&&window.matchMedia("(max-width:700px)").matches){c.classList.remove("on");document.body.classList.remove("chaton")}
  if(typeof x[0]==="number")return pipGoStep(x[0]);
  if(x[0]==="costs"){go("plan","plan:trip");setStep(2);return}
  if(x[0]==="book"){go("plan","plan:trip");setStep(3);return}
  if(x[0]==="passes"){go("pass");window.scrollTo(0,0)}}

/* Opening the chat: a short hello and the two starters. */
(function(o){openChat=function(){var first=!$("chb").children.length;o.apply(this,arguments);
  if(first){var m=$("chb").querySelector(".msg.p");if(m)m.textContent="Hi, I’m Pip! Ask me anything about ski trips, or just say hi.";pipStartChips()}
  var i=$("chi");if(i)i.placeholder="Ask Pip anything"}})(openChat);

/* "Help me build a trip": Pip opens the Trip planner where you left off, or at the first question. */
pipBuildStart=function(){if(busy)return;$("chs").innerHTML="";PGT.on=0;
  bubble("Help me build a trip","u");HIST.push({r:"Visitor",t:"Help me build a trip"});
  var s=S.trip,started=s.picked&&s.mt&&(S.wzMax||0)>0,t=started?"Let’s keep going on your "+s.mt+" trip. The Trip planner walks you through each step, and I’m here if you get stuck. You can also tell me your dates, group and where you’re leaving from, and I’ll fill them in.":
    "Let’s do it. The Trip planner takes about a minute: pick a mountain, your dates and who’s going, and it adds up the whole trip. Or tell me where and when you want to go, and I’ll fill it in for you.";
  bubble(t,"p");HIST.push({r:"Pip",t:t});HIST=HIST.slice(-8);
  var b=$("chb"),d=document.createElement("div");d.className="pipdone pipgo";
  d.innerHTML='<button type="button" class="btn sm" data-pipsec="'+(started?"resume":"destination")+'">'+(started?"Continue my trip":"Start planning")+'</button>';b.appendChild(d);b.scrollTop=b.scrollHeight};

/* After each answer: a button to the right part of the site, or the trip starter if Pip had nothing to point to. */
(function(orig){say=async function(text){var n0=$("chb").children.length;await orig(text);var g=PIPGO,b=$("chb");PIPGO=null;
  if(g===null)g=pipGuessGo(text);
  var filled=[].slice.call(b.children,n0).some(function(el){return el.classList&&el.classList.contains("pipdone")});
  if(g&&!filled)pipSecBtn(g);
  if(!g&&!filled&&!$("chs").children.length){var c=$("chs");c.innerHTML='<button type="button" class="chip pipbuild" data-pipbuild="1">Help me build a trip</button>'}}})(say);

document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-pipsec]");if(!b)return;e.preventDefault();
  if(b.dataset.pipsec==="resume")return pipGoStep(S.wz||0);pipOpenSec(b.dataset.pipsec)});
