/* WHAT THIS FILE DOES: "Let me Build a Ski Trip for You" in Pip's chat. Pip walks through the Trip planner
   one question at a time, in the same order as the planner: mountain, dates, group, departure, transportation
   (and flight), lodging, ski pass, then gear and lessons. Each question has tap-to-answer options, accepts a
   typed or spoken answer, and has a "Go to section" link that opens that part of the planner.
   Also adds a microphone button so you can talk to Pip instead of typing (where the browser supports it). */

var PGT={on:0,i:0};
var PSEC=["Ski Destination","Dates","Group","Departure","Transportation","Lodging","Ski Pass","Misc"];

/* ---------- reading typed or spoken answers ---------- */
var PMON=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
var PNUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12};
function pNum(w){w=String(w||"").toLowerCase();return PNUM[w]||parseInt(w,10)||0}
/* "Jan 15 to 18", "January 15-18", "Feb 3 to Feb 6", "next weekend". Returns [arrive, depart] or null. */
function pDates(t){t=t.toLowerCase();var td=new Date();td.setHours(0,0,0,0);
  if(/\b(this|next) weekend\b/.test(t)){var a=new Date(td);do{a.setDate(a.getDate()+1)}while(a.getDay()!==6);if(/next weekend/.test(t)&&(a-td)/864e5<3)a.setDate(a.getDate()+7);return[iso(a),addDays(iso(a),1)]}
  var re=/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s*(\d{1,2})(?:st|nd|rd|th)?(?:\s*(?:-|–|to|through|thru|until|till)\s*(?:(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s*)?(\d{1,2})(?:st|nd|rd|th)?)?/,m=re.exec(t);
  if(!m)return null;var mo=PMON.indexOf(m[1].slice(0,3)),d1=+m[2],mo2=m[3]?PMON.indexOf(m[3].slice(0,3)):mo,d2=m[4]?+m[4]:0;
  var y=td.getFullYear(),A=new Date(y,mo,d1);if(A<td)A=new Date(y+1,mo,d1);var B=d2?new Date(A.getFullYear()+(mo2<mo?1:0),mo2,d2):null;
  if(isNaN(A))return null;if(B&&B<A)B=null;return[iso(A),B?iso(B):""]}
/* "just me", "me and my wife", "4 of us", "2 adults and 3 kids". */
function pGroup(t){t=t.toLowerCase();var W="(\\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)";
  var kids=pNum((t.match(new RegExp(W+"\\s+(kids?|children|child|boys?|girls?)"))||[])[1]);
  if(/\b(just me|only me|myself|solo|by myself|alone)\b/.test(t))return{g:"me"};
  var ad=pNum((t.match(new RegExp(W+"\\s+(adults?|grown ?ups?|parents?)"))||[])[1]);
  var all=pNum((t.match(new RegExp(W+"\\s+(of us|people|skiers|total|in total|in our group)"))||[])[1]);
  if(!all){var fr=pNum((t.match(new RegExp(W+"\\s+(friends|buddies|guys|others)"))||[])[1]);if(fr)all=/\b(me|i|myself)\b/.test(t)?fr+1:fr}
  if(kids){return{g:"family",a:ad||(all?Math.max(1,all-kids):2),k:kids}}
  if(/\b(wife|husband|girlfriend|boyfriend|partner|fianc[eé]e?|couple|two of us|2 of us)\b/.test(t)&&!all)return{g:"couple"};
  var n=all||ad;if(n===1)return{g:"me"};if(n===2)return{g:"couple"};if(n>2)return{g:"friends",a:n};
  if(/\bfamily\b/.test(t))return{g:"family",a:2,k:2};if(/\bfriends\b/.test(t))return{g:"friends",a:4};return null}
function pHas(t,re){return re.test(t.toLowerCase())}

/* ---------- the steps ---------- */
function pS(){return S.trip}
function pMt(){var M=mfind(S.trip.mt);return M?M.n:"the mountain"}
/* option button: [label, attributes]. Planner buttons reuse the planner's own attributes, so tapping one works
   exactly like tapping it in the planner. */
function pOpt(l,attrs){return[l,attrs]}
var PSTEPS=[
 {k:"mt",sec:0,q:function(){return"Which mountain do you want to ski? Type or say its name."},
  opts:function(){var cur=S.trip.picked?pMt():"",L=["Vail","Breckenridge","Park City","Mammoth Mountain","Killington"].filter(function(n){return n!==cur&&mfind(n)}).slice(0,4);
    return(cur?[pOpt("Keep "+cur,'data-pipv="keep"')]:[]).concat(L.map(function(n){return pOpt(n,'data-pipmt="'+esc(n)+'"')}))},
  text:function(t){var M=pipMt(t);if(!M)return"I couldn’t find that mountain on the site. Try another name, or tap Go to Ski Destination to browse.";pipApply({mountain:M.n});return true},
  said:function(){return"Got it: "+pMt()+"."}},
 {k:"dates",sec:1,q:function(){return"What dates do you want to go? Type or say them, like “Jan 15 to 18”."},
  opts:function(){return[pOpt("Next weekend",'class="chip" data-quick="weekend"'),pOpt("Cheapest midweek",'data-qdates="1"'),pOpt("Pick on the calendar",'data-pipgo="1"')]},
  text:function(t){var d=pDates(t);if(!d)return"I didn’t catch the dates. Try something like “Feb 6 to 9”, or pick them on the calendar.";
    if(pipApply({arrive:d[0],depart:d[1]}).length)return true;return"Those dates look like they’ve passed. Try dates from today on."},
  said:function(){var s=pS();return s.arr&&s.dep?"Got it: "+rangeLbl(s.arr,s.dep)+", "+s.stay+" day"+(s.stay>1?"s":"")+".":"Got it."}},
 {k:"who",sec:2,q:function(){return"Who’s going with you?"},
  opts:function(){return[pOpt("Just me",'data-grp="me"'),pOpt("A couple",'data-grp="couple"'),pOpt("A family",'data-grp="family"'),pOpt("Friends",'data-grp="friends"')]},
  text:function(t){var g=pGroup(t);if(!g)return"How many people are going? For example “4 friends” or “2 adults and 2 kids”.";
    setGrp(g.g);var s=pS();if(g.a&&g.g!=="me"&&g.g!=="couple")s.people=clamp(g.a,1,12);if(g.k)s.kids=clamp(g.k,1,6);draw("trip");return true},
  said:function(){return"Got it: "+(typeof whoTxt==="function"?whoTxt():"your group")+"."}},
 {k:"from",sec:3,q:function(){return"Where are you leaving from? Type or say a city, ZIP code or airport."},
  opts:function(){var f=S.trip.from||S.book.from||"";return f?[pOpt("From "+f.replace(/\s*\(.*$/,""),'data-pipv="keep"')]:[]},
  text:function(t){var f=pipFrom(t.replace(/^(from|leaving from|we'?re leaving from|i'?m leaving from)\s+/i,""));if(!f)return"Which city or airport?";setFrom(f,"tfrom");return true},
  said:function(){var f=S.trip.from||"";return f?"Got it: leaving from "+f.replace(/\s*\(.*$/,"")+".":"Got it."}},
 {k:"trav",sec:4,q:function(){return"How are you getting to "+pMt()+"?"},
  opts:function(){return[pOpt("Fly",'data-trv="1"'),pOpt("Drive",'data-trv="0"'),pOpt("Bus or train",'data-trv="2"')]},
  text:function(t){var v=pHas(t,/\b(fly|flying|flight|plane)\b/)?"fly":pHas(t,/\b(drive|driving|car|road)\b/)?"drive":pHas(t,/\b(bus|train|shuttle)\b/)?"bus":"";if(!v)return"Will you fly, drive, or take a bus or train?";pipApply({travel:v});return true},
  said:function(){var s=pS();return"Got it: "+(s.trav===1?"flying":s.gt?"bus or train":"driving")+"."}},
 {k:"fly",sec:4,skip:function(){return pS().trav!==1},q:function(){return"Pick your flight in the Transportation section, where I show live flights for your dates. Do you want a rental car at the mountain?"},
  opts:function(){return[pOpt("Rental car",'class="chip" data-t="trip" data-k="rc" data-v="1"'),pOpt("No rental car",'class="chip" data-t="trip" data-k="rc" data-v="0"'),pOpt("Pick my flight now",'data-pipgo="4"')]},
  text:function(t){if(pHas(t,/\b(no|nope|don'?t|without)\b/)){S.trip.rc=0;setPicked("rc")}else if(pHas(t,/\b(yes|yeah|sure|rental|car)\b/)){S.trip.rc=1;setPicked("rc")}else return"Do you want a rental car? Yes or no.";draw("trip");return true},
  said:function(){return S.trip.rc===0?"Got it: no rental car.":"Got it: rental car."}},
 {k:"lodge",sec:5,skip:function(){return pS().stay<=1},q:function(){return"Where will you stay? I can show places near "+pMt()+" for your dates."},
  opts:function(){return[pOpt("Show places to stay",'data-pipv="map"'),pOpt("I already booked",'data-pipgo="5"'),pOpt("Decide later",'data-pipv="next"')]},
  text:function(t){if(pHas(t,/\b(show|map|find|look|places|yes)\b/)){if(typeof s22Open==="function")s22Open(null);return true}return true},
  said:function(){return"Got it."}},
 {k:"pass",sec:6,q:function(){return"How will you pay for lift tickets?"},
  opts:function(){return[pOpt("Online, ahead",'data-tkt="1"'),pOpt("Window price",'data-tkt="0"'),pOpt("I have a season pass",'data-tkt="2"')]},
  text:function(t){var v=pHas(t,/\b(pass|epic|ikon|indy|season)\b/)?2:pHas(t,/\b(online|ahead|advance)\b/)?1:pHas(t,/\b(window|day of|at the mountain)\b/)?0:-1;if(v<0)return"Online ahead, window price, or a season pass?";
    var b=document.createElement("button");b.setAttribute("data-tkt",v);b.hidden=true;document.body.appendChild(b);b.click();b.remove();return true},
  said:function(){var s=pS();return s.spass?"Got it: you have a season pass. Add which one in the Ski Pass section.":"Got it: "+(s.ticket===1?"buying online, ahead":"window price")+"."}},
 {k:"gear",sec:7,q:function(){return"Do you need ski or snowboard gear?"},
  opts:function(){return[pOpt("I own it",'class="chip" data-t="trip" data-k="gear" data-v="0"'),pOpt("Rent",'class="chip" data-t="trip" data-k="gear" data-v="1"'),pOpt("Buy a starter kit",'class="chip" data-t="trip" data-k="gear" data-v="2"')]},
  text:function(t){var v=pHas(t,/\b(own|have|my own|got)\b/)?0:pHas(t,/\b(rent|renting)\b/)?1:pHas(t,/\b(buy|starter|kit)\b/)?2:-1;if(v<0)return"Do you own gear, want to rent, or buy a starter kit?";S.trip.gear=v;setPicked("gear");draw("trip");return true},
  said:function(){return"Got it: "+["you own your gear","renting gear","buying a starter kit"][S.trip.gear||0]+"."}},
 {k:"lesson",sec:7,q:function(){return"Do you want a group lesson?"},
  opts:function(){return[pOpt("No lessons",'class="chip" data-t="trip" data-k="lesson" data-v="0"'),pOpt("One group lesson each",'class="chip" data-t="trip" data-k="lesson" data-v="1"')]},
  text:function(t){if(pHas(t,/\b(no|nope|skip|don'?t)\b/))S.trip.lesson=0;else if(pHas(t,/\b(yes|yeah|sure|lesson)\b/))S.trip.lesson=1;else return"A group lesson, yes or no?";draw("trip");return true},
  said:function(){return S.trip.lesson?"Got it: one group lesson each.":"Got it: no lessons."}}
];

/* ---------- chat output ---------- */
function pAsk(i){var b=$("chb");while(i<PSTEPS.length&&PSTEPS[i].skip&&PSTEPS[i].skip())i++;PGT.i=i;
  if(i>=PSTEPS.length)return pFinish();var st=PSTEPS[i],q=st.q();
  bubble(q,"p");HIST.push({r:"Pip",t:q});HIST=HIST.slice(-8);
  var d=document.createElement("div");d.className="pipq";d.setAttribute("data-pstep",i);
  d.innerHTML='<div class="pipbtns">'+st.opts().map(function(o){var a=o[1].indexOf('class="')>-1?o[1].replace('class="','class="pipo '):'class="chip pipo" '+o[1];return'<button type="button" '+a+'>'+esc(o[0])+'</button>'}).join("")+'</div>'+
    '<div class="pipfoot"><button type="button" class="lnkb" data-pipgo="'+st.sec+'">Go to '+esc(PSEC[st.sec])+' section</button><button type="button" class="lnkb" data-pipv="stop">Stop building</button></div>';
  b.appendChild(d);b.scrollTop=b.scrollHeight}
function pFinish(){PGT.on=0;var s=S.trip,M=mfind(s.mt),c=null;try{c=tcalc(tsettings(M))}catch(e){}
  var q="Your trip to "+pMt()+" is built"+(c&&c.n?": about "+D(c.tot/c.n)+" per person":"")+". Review it, or go book it.";
  bubble(q,"p");HIST.push({r:"Pip",t:q});var b=$("chb"),d=document.createElement("div");d.className="pipq";
  d.innerHTML='<div class="pipbtns"><button type="button" class="btn sm" data-pipact="review">Review my trip</button><button type="button" class="btn ghost sm" data-pipv="costs">See the cost breakdown</button><button type="button" class="btn ghost sm" data-pipact="book">Book it</button></div>';
  b.appendChild(d);b.scrollTop=b.scrollHeight;try{if(typeof sessSave==="function")sessSave()}catch(e){}}
function pEcho(btn){var l=(btn&&btn.textContent||"").trim();if(l){bubble(l,"u");HIST.push({r:"Visitor",t:l})}}
function pDone(msg){var st=PSTEPS[PGT.i];document.querySelectorAll('.pipq[data-pstep]').forEach(function(x){x.querySelectorAll(".pipbtns button").forEach(function(b){b.disabled=true})});
  var t=msg||st.said();bubble(t,"p");HIST.push({r:"Pip",t:t});try{if(typeof sessSave==="function")sessSave()}catch(e){}pAsk(PGT.i+1)}

/* Start, from the "Let me Build a Ski Trip for You" button. */
pipBuildStart=function(){if(busy)return;$("chs").innerHTML="";PGT.on=1;bubble("Build me a ski trip","u");HIST.push({r:"Visitor",t:"Build me a ski trip"});
  bubble("Let’s build it together, one question at a time. Tap an answer or type or say it.","p");pAsk(0);try{$("chi").focus()}catch(e){}};

/* Typed or spoken answers go to the current question while building. */
(function(orig){say=async function(text){if(!PGT.on)return orig(text);text=(text||"").trim();if(!text||busy)return;
  bubble(text,"u");$("chi").value="";HIST.push({r:"Visitor",t:text});
  if(/^(stop|cancel|quit|exit)\b/i.test(text)){PGT.on=0;bubble("Okay, stopped. Your answers so far are saved in the Trip planner.","p");return}
  if(/^(skip|next|later|not sure)\b/i.test(text)){pDone("Okay, skipping that.");return}
  var r;try{r=PSTEPS[PGT.i].text(text)}catch(e){r="Sorry, I didn’t catch that."}
  if(r===true)pDone();else{bubble(r,"p");HIST.push({r:"Pip",t:r})}}})(say);

document.addEventListener("click",function(e){var t=e.target;if(!t.closest)return;
  var go=t.closest("[data-pipgo]");if(go&&go.closest("#chat")){e.preventDefault();pipGoStep(+go.dataset.pipgo);return}
  var v=t.closest("[data-pipv]");if(v&&v.closest("#chat")){var a=v.dataset.pipv;
    if(a==="stop"){PGT.on=0;bubble("Okay, stopped. Your answers so far are saved in the Trip planner.","p");return}
    if(a==="costs"){setStep(2);return}
    pEcho(v);if(a==="map"){if(typeof s22Open==="function")s22Open(v);pDone("Here are places to stay. Pick one in the map window, then come back here.");return}
    pDone(a==="next"?"Okay, you can decide later.":null);return}
  var m=t.closest("[data-pipmt]");if(m&&m.closest("#chat")){pEcho(m);pipApply({mountain:m.dataset.pipmt});pDone();return}
  /* a planner option inside Pip's chat: let the planner's own click handler run first, then move on */
  var o=t.closest(".pipq .pipo");if(o&&!o.disabled&&!o.hasAttribute("data-pipgo")&&!o.hasAttribute("data-pipv")&&!o.hasAttribute("data-pipmt")){pEcho(o);setTimeout(function(){if(PGT.on)pDone()},60)}});

/* ---------- talk to Pip (microphone) ---------- */
(function(){var SR=window.SpeechRecognition||window.webkitSpeechRecognition,f=$("chf");if(!SR||!f)return;
  var mb=document.createElement("button");mb.type="button";mb.className="ibtn pipmic";mb.setAttribute("aria-label","Talk to Pip");mb.setAttribute("aria-pressed","false");
  mb.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12h-2z"/></svg>';
  f.insertBefore(mb,f.querySelector('button[type="submit"]'));
  var rec=null,on=false,heard="";
  function stop(){on=false;mb.classList.remove("on");mb.setAttribute("aria-pressed","false");mb.setAttribute("aria-label","Talk to Pip");$("chi").placeholder="Ask Pip anything"}
  mb.addEventListener("click",function(){if(on){try{rec.stop()}catch(e){}return}
    rec=new SR();rec.lang=navigator.language||"en-US";rec.interimResults=true;rec.maxAlternatives=1;heard="";
    rec.onresult=function(ev){var s="";for(var i=0;i<ev.results.length;i++)s+=ev.results[i][0].transcript;heard=s;$("chi").value=s};
    rec.onerror=function(ev){stop();if(ev.error==="not-allowed"||ev.error==="service-not-allowed")bubble("I can’t hear you yet. Allow the microphone for this site in your browser settings, then tap the microphone again.","p")};
    rec.onend=function(){var said=heard.trim(),i=$("chi");stop();if(said&&i){i.value=said;i.focus();try{i.setSelectionRange(said.length,said.length)}catch(e){}}};
    try{rec.start();on=true;mb.classList.add("on");mb.setAttribute("aria-pressed","true");mb.setAttribute("aria-label","Stop listening");$("chi").placeholder="Listening…"}catch(e){stop()}});
})();

/* When Pip's AI fills in a trip from free chat but misses the dates or group size, read them from the
   visitor's own message with the same readers the step-by-step builder uses. */
(function(orig){pipApply=function(p){if(p){var last=(HIST.filter(function(h){return h.r==="Visitor"}).slice(-1)[0]||{}).t||"";
  if(!p.arrive){var d=pDates(last);if(d){p.arrive=d[0];p.depart=d[1]}}
  if(!p.adults){var g=pGroup(last);if(g){if(g.g==="me")p.adults=1;else if(g.g==="couple")p.adults=2;else{p.adults=g.a||2;p.kids=g.k||0}}}}
  /* "Japan" in their words but no mountain picked: filter to that country */
  if(p&&!p.mountain&&!p.country){var cs={};MT.forEach(function(m){cs[m.c]=1});Object.keys(cs).some(function(c){if(new RegExp("\\b"+c+"\\b","i").test(last)){p.country=c;return true}})}
  return orig(p)}})(pipApply);
