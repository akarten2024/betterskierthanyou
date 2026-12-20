/* WHAT THIS FILE DOES: Lets Pip fill in the Trip planner from the chat. When a visitor says something like
   "4 of us want to ski Vail Jan 15 to 18 from Chicago", Pip's server (netlify/functions/pip.js) sends back the
   trip details it understood. This file puts them into the planner, shows what was filled in, and adds buttons
   to review the trip, see flights and see places to stay. Pip never pays for or books anything itself. */

var PIPPLAN=null;
function pipToday(){var t=new Date();t.setHours(0,0,0,0);return iso(t)}

/* Same as the original askServer, but also sends today's date and keeps the trip details Pip sends back. */
askServer=async function(text,facts){PIPPLAN=null;
  if(!/^https?:$/.test(location.protocol)||/(^|\.)claude\.ai$|claudeusercontent/.test(location.hostname)){console.warn("Pip LLM skipped: needs the deployed site (http/https).");return""}
  try{var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},20000);
    var r=await fetch(PIPURL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({hist:HIST.slice(-8),ctx:ctx(),facts:facts||"",today:pipToday()}),signal:ctl.signal});clearTimeout(tm);
    if(!r.ok){var er="";try{er=(await r.json()).error}catch(e){}console.warn("Pip LLM unavailable:",r.status,er);return""}
    var j=await r.json();PIPPLAN=j&&j.plan&&typeof j.plan==="object"?j.plan:null;return(j&&j.text||"").trim()}
  catch(e){console.warn("Pip LLM failed:",e);return""}};

/* Finds a mountain on the site from the name Pip heard. */
function pipMt(name){var q=(name||"").toLowerCase().trim();if(!q)return null;
  var f=findMts(q);if(f.length)return f[0];
  var hit=MT.filter(function(m){var n=m.n.toLowerCase();return n.indexOf(q)>-1||q.indexOf(n)>-1})[0];if(hit)return hit;
  var w=q.replace(/\b(ski|resort|mountain|mtn|area)\b/g,"").trim();return w.length>2?MT.filter(function(m){return m.n.toLowerCase().indexOf(w)>-1})[0]||null:null}

/* Turns "Chicago" or "ORD" into the same kind of label the planner's own box uses. */
function pipFrom(v){v=(v||"").trim();if(!v)return"";try{if(originOf(v))return v}catch(e){}
  try{var lo=v.toLowerCase().replace(/,.*$/,"").trim(),P=pidx().filter(function(x){return x.city.toLowerCase()===lo}).sort(function(a,b){return b.n-a.n});if(P.length)return P[0].label}catch(e){}
  return v}

/* Puts Pip's trip details into the planner. Returns a short list of what changed. */
function pipApply(p){if(!p)return[];var s=S.trip,done=[],t0=pipToday();
  var M=pipMt(p.mountain);if(M){s.mt=M.n;s.picked=1;s.open=0;s.cn=M.c;s.st="All";s.reg="All";s.pf="All";s.q="";done.push(M.n)}
  /* a country without a mountain ("somewhere in Japan"): filter the mountain list to it, like choosing it in the planner */
  else if(p.country){var cs={},lc=String(p.country).toLowerCase().trim(),al={usa:"United States","us":"United States","united states of america":"United States",america:"United States",korea:"South Korea",switzerland:"Switzerland"};MT.forEach(function(m){cs[m.c.toLowerCase()]=m.c});
    var C=cs[lc]||al[lc];if(C){s.cn=C;s.st="All";s.reg="All";s.pf="All";s.q="";if(s.picked&&mfind(s.mt).c!==C){s.picked=0;s.open=1}done.push(C)}}
  if(p.arrive&&p.arrive>=t0){s.auto=0;s.arr=p.arrive;s.dep=p.depart&&p.depart>=p.arrive?p.depart:addDays(p.arrive,Math.max(1,s.stay||1)-1);
    s.stay=clamp(Math.round((pdate(s.dep)-pdate(s.arr))/864e5)+1,1,366);s.days=s.stay;S.book.date=s.arr;done.push(rangeLbl(s.arr,s.dep))}
  var a=+p.adults||0,k=+p.kids||0;if(a>0){if(a+k===1){s.solo=1;s.kids=0}else{s.solo=0;s.people=clamp(a,1,20);s.kids=clamp(k,0,20)}done.push(a+k===1?"just you":(a+k)+" people")}
  if(p.from){var f=pipFrom(p.from);if(f){setFrom(f,"tfrom");done.push("from "+f.replace(/\s*\(.*$/,""))}}
  if(p.travel==="fly"){s.trav=1;s.gt=0;done.push("flying")}else if(p.travel==="drive"){s.trav=0;s.gt=0;done.push("driving")}else if(p.travel==="bus"){s.trav=0;s.gt=1;done.push("bus or train")}
  if(done.length){try{draw("trip")}catch(e){}try{if(typeof sessSave==="function")sessSave()}catch(e){}}
  return done}

/* Opens one step of the planner (0 = destination, 4 = transportation, 5 = lodging). */
function pipGoStep(n){var c=$("chat");if(c&&window.matchMedia("(max-width:700px)").matches){c.classList.remove("on");document.body.classList.remove("chaton")}
  S.step=1;go("plan","plan:trip");S.trip.open=1;S.wz=n;draw("trip");try{$("in-trip").scrollIntoView({behavior:"smooth",block:"start"})}catch(e){}}

function pipActions(done){var b=$("chb");if(!b||!done.length)return;var s=S.trip,
  d=document.createElement("div");d.className="pipdone";
  var btns=[["review","Review my trip"]];if(s.trav===1)btns.push(["fly","See flights"]);if(s.arr&&s.stay>1)btns.push(["stay","Places to stay"]);btns.push(["book","Book it"]);
  d.innerHTML='<p class="fine">Filled in: '+esc(done.join(" · "))+'</p><div class="pipbtns">'+btns.map(function(x){return'<button type="button" class="btn ghost sm" data-pipact="'+x[0]+'">'+esc(x[1])+'</button>'}).join("")+'</div>';
  b.appendChild(d);b.scrollTop=b.scrollHeight}

(function(orig){say=async function(text){await orig(text);var p=PIPPLAN;PIPPLAN=null;if(p){try{pipActions(pipApply(p))}catch(e){console.warn("Pip trip fill failed:",e)}}}})(say);

document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-pipact]");if(!b)return;var a=b.dataset.pipact;
  if(a==="review")pipGoStep(0);else if(a==="fly")pipGoStep(4);else if(a==="stay"){if(typeof s22Open==="function")s22Open(b);else pipGoStep(5)}else if(a==="book")setStep(3)});

/* "Let me Build a Ski Trip for You": the first option in Pip's chat. Starts the trip-building questions. */
var PIPBUILD="Let me Build a Ski Trip for You";
function pipBuildChip(){var c=$("chs");if(!c||c.querySelector("[data-pipbuild]"))return;
  var b=document.createElement("button");b.type="button";b.className="chip pipbuild";b.setAttribute("data-pipbuild","1");b.textContent=PIPBUILD;c.insertBefore(b,c.firstChild)}
(function(orig){openChat=function(){orig.apply(this,arguments);pipBuildChip()}})(openChat);
function pipBuildStart(){if(busy)return;$("chs").innerHTML="";bubble("Build me a ski trip","u");HIST.push({r:"Visitor",t:"Build me a ski trip"});
  var q="Which mountain do you want to ski? You can also tell me your dates, how many people are going and where you're leaving from, all in one message.";
  bubble(q,"p");HIST.push({r:"Pip",t:q});HIST=HIST.slice(-8);try{$("chi").focus()}catch(e){}}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-pipbuild]");if(b){e.preventDefault();pipBuildStart()}});
