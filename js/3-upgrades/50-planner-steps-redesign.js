/* WHAT THIS FILE DOES
   The current look of the three planner steps: Trip planner, Cost breakdown
   and Book it.
   - Step tabs: three large tabs at the top, each with a short line saying
     what that step is for.
   - Trip planner (step 1): uses the whole width of the page. The mountain
     sits on top, with "Open the Vail page" and "Snow report for Vail" in the
     top right. Below it are the dates, who is going, where you start, and
     driving or flying. Group size is set here (not again in step 2).
   - Dates: a large calendar. Tap your arrival day and the calendar moves on
     to the departure day right away. Two months show on computers, one on
     phones.
   - Cost breakdown (step 2): fewer choices. Lift tickets are window price or
     online ahead (plus your pass or a day pass). Lodging is always priced as
     a rental house or condo; its cost row (and the flights row) has three
     search links that open already set to your trip, above the box for what
     you already booked. Lunch, budget target, per-day totals and the typical
     range are gone. Under the total, a row of buttons shows each cost (lift
     tickets, lodging, flights or gas, gear, lessons) and jumps to its
     settings (lodging and flights jump to their rows on the right).
   - Book it (step 3): the "Where to stay and what it costs" section is
     hidden (css/design.css). The Plan a trip menu opens any of the 3 steps. */
(function(){
var CAL={open:null,m:null,w:"trip"};
/* trip planner pages: key, question, short name, help line */
var PG=[["mt","Choose your ski destination","Ski Destination","Search for a mountain, or filter by region and pass."],["dates","Select your dates","Dates","Pick the day you arrive, then the day you leave."],["who","Who’s going?","Group",""],["from","Where are you leaving from?","Departure",""],["trav","How are you getting there?","Transportation",""],["lodge","Where will you stay?","Lodging",""],["pass","Ski pass","Ski Pass","Pick how you’ll buy lift tickets, or add a pass you have or plan to buy."],["misc","Gear and lessons","Misc",""]];
var WZ={adv:0,keep:0};
/* the two date boxes and the calendar under them; w is "trip" (step 1) or "book" (Book it) */
function datePair(w,l1,l2){var s=S.trip,o=CAL.w===w?CAL.open:null,ids=w==="book"?["barr","bdep"]:["tarr","tdep"];
  return '<div class="dfields"><button type="button" class="dfield'+(o==="arr"?' on':'')+'" id="'+ids[0]+'" data-calo="arr" data-calw="'+w+'" aria-expanded="'+(o==="arr")+'" aria-controls="dcal"><span>'+l1+'</span><b>'+(s.arr?fmtLong(s.arr):'Pick a day')+'</b></button><button type="button" class="dfield'+(o==="dep"?' on':'')+'" id="'+ids[1]+'" data-calo="dep" data-calw="'+w+'" aria-expanded="'+(o==="dep")+'" aria-controls="dcal"><span>'+l2+'</span><b>'+(s.dep?fmtLong(s.dep):'Pick a day')+'</b></button></div>'+(CAL.w===w?calHTML():"")}
function calRedraw(){if(CAL.w==="book")draw("book");else $("in-trip").innerHTML=IN.trip()}

/* ---------- small helpers ---------- */
function fmtLong(v){if(!v)return"";var d=pdate(v);return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}
function isoOf(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function today(){var t=new Date();t.setHours(0,0,0,0);return t}
function monthStart(d){return new Date(d.getFullYear(),d.getMonth(),1)}
/* settings that the removed choices used to change */
function norm(){var s=S.trip;if(s.ticket===2)s.ticket=1;if(s.lm)s.lm=0;if(s.lunch)s.lunch=0;if(s.bud)s.bud="";if(s.tv==="pd")s.tv="pp";if([0,1,2].indexOf(s.lodge)<0)s.lodge=1}
norm();
if(typeof CTLID==="object"){delete CTLID.food;Object.assign(CTLID,{tix:"wz:6",lodge:"wz:5",travel:"wz:4",gear:"wz:7",lesson:"wz:7"})}

/* ---------- step tabs ---------- */
var CAP=["Where, when and who","See and tune the costs","Links to book and share"];
(function(o){renderSteps=function(){o();document.querySelectorAll(".stepper").forEach(function(st){st.classList.add("stepper2");st.querySelectorAll(".stb").forEach(function(b,i){var sp=b.querySelector("span");if(sp&&!sp.querySelector("small"))sp.insertAdjacentHTML("beforeend","<small>"+CAP[i]+"</small>");var n=b.querySelector("i");if(n&&!b.classList.contains("done"))n.textContent=i+1})})}})(renderSteps);

/* ---------- calendar ---------- */
function monthHTML(m){var s=S.trip,first=new Date(m),y=first.getFullYear(),mo=first.getMonth(),days=new Date(y,mo+1,0).getDate(),pad=first.getDay(),t=today(),h='<div class="dcal-m"><p class="dcal-t">'+first.toLocaleDateString("en-US",{month:"long",year:"numeric"})+'</p><div class="dcal-g" role="grid"><span class="dcal-w">Su</span><span class="dcal-w">Mo</span><span class="dcal-w">Tu</span><span class="dcal-w">We</span><span class="dcal-w">Th</span><span class="dcal-w">Fr</span><span class="dcal-w">Sa</span>';
for(var i=0;i<pad;i++)h+='<span></span>';
for(var d=1;d<=days;d++){var dt=new Date(y,mo,d),v=isoOf(dt),past=dt<t,c="dcal-d";
  if(s.arr&&v===s.arr)c+=" st";if(s.dep&&v===s.dep&&CAL.open!=="arr")c+=" en";if(s.arr&&s.dep&&v>s.arr&&v<s.dep&&CAL.open!=="arr")c+=" in";if(+dt===+t)c+=" td";
  h+='<button type="button" class="'+c+'" data-cal="'+v+'"'+(past?' disabled':'')+' aria-label="'+dt.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})+'"'+(c.indexOf(" st")>-1||c.indexOf(" en")>-1?' aria-pressed="true"':'')+'>'+d+'</button>'}
return h+'</div></div>'}
function calHTML(){if(!CAL.open)return"";var m=CAL.m||monthStart(S.trip.arr?pdate(S.trip.arr):today()),m2=new Date(m.getFullYear(),m.getMonth()+1,1),canBack=m>monthStart(today());
return '<div class="dcal" id="dcal" role="dialog" aria-label="'+(CAL.open==="arr"?"Pick your arrival day":"Pick your departure day")+'"><div class="dcal-top"><p class="dcal-q">'+(CAL.open==="arr"?"Pick the day you arrive":"Now pick the day you leave. For a day trip, tap the same day again")+'</p><div class="dcal-nav"><button type="button" class="ibtn" data-calm="-1" aria-label="Previous month"'+(canBack?'':' disabled')+'>‹</button><button type="button" class="ibtn" data-calm="1" aria-label="Next month">›</button><button type="button" class="lnkb" data-calx="1">Done</button></div></div><div class="dcal-ms">'+monthHTML(m)+monthHTML(m2)+'</div></div>'}
function pickDay(v){var T=S.trip;T.auto=0;
  if(CAL.open==="arr"||(T.arr&&v<T.arr)){T.arr=v;if(!T.dep||T.dep<v)T.dep=addDays(v,Math.max(1,T.stay)-1);CAL.open="dep"}
  else{var prev=T.stay;T.dep=v;var df=Math.round((pdate(T.dep)-pdate(T.arr))/864e5)+1;T.stay=clamp(df,1,366);T.days=T.days>=prev?T.stay:Math.min(T.days,T.stay);CAL.open=null}
  S.book.date=T.arr;draw(CAL.w==="book"?"book":"trip");
  var f=CAL.open?document.querySelector('[data-cal="'+(T.dep||v)+'"]'):$(CAL.w==="book"?"bdep":"tdep");if(f)try{f.focus({preventScroll:true})}catch(e){}}
function calClose(){if(!CAL.open)return;CAL.open=null;var c=$("dcal");if(c)c.remove();document.querySelectorAll(".dfield.on").forEach(function(b){b.classList.remove("on");b.setAttribute("aria-expanded","false")})}

/* ---------- step 1 ---------- */
function count(k,n,min,max,label){return '<div class="cnt"><span>'+label+'</span><div class="cnt-c"><button type="button" class="ibtn" data-cnt="'+k+'|-1" aria-label="One fewer"'+(n<=min?' disabled':'')+'>−</button>'+(k==="days"?'<input class="cnt-in" type="number" inputmode="numeric" min="'+min+'" max="'+max+'" value="'+n+'" data-cntin="'+k+'" aria-label="'+label+', type a number from '+min+' to '+max+'">':'<b aria-live="polite">'+n+'</b>')+'<button type="button" class="ibtn" data-cnt="'+k+'|1" aria-label="One more"'+(n>=max?' disabled':'')+'>+</button></div></div>'}
IN.trip=function(){var s=S.trip,M=mfind(s.mt),collapsed=s.picked&&!s.open,g=grpOf(),sts=statesFor(s.cn);
if(!s.picked){S.wz=0;s.open=1}if(WZ.adv){WZ.adv=0;if(s.picked&&!s.open)S.wz=1}var pg=clamp(S.wz||0,0,PG.length-1);S.wz=pg;S.wzMax=Math.max(S.wzMax||0,pg);

var picker;
if(collapsed)picker='<div class="selm"><div><span class="lab" style="margin:0">Your mountain</span><b>'+esc(M.n)+', '+esc(SN[M.s]||M.s)+'</b>'+(typeof prPill==="function"?prPill(M):'')+'<small>'+(plab(M)?'<span class="pcb '+M.p+'">'+esc(plab(M))+'</span> · ':'')+'~'+D(M.$)+'/day'+(TT[M.n]?' · '+esc(TT[M.n]):'')+'</small></div><button class="chip" data-chg="1" type="button">Change</button></div>';
else picker=(s.picked?'<div class="selm"><div><span class="lab" style="margin:0">Selected</span><b>'+esc(M.n)+', '+esc(SN[M.s]||M.s)+'</b></div><button class="chip" data-chg="0" type="button">Keep '+esc(M.n)+'</button></div>':'')+
'<div class="selrow"><label class="f"><span>Country</span><select class="txt" id="cn" style="margin:0">'+cnts().map(function(c){return opt(c,c,c===s.cn)}).join("")+'</select></label><label class="f"><span>State, province or region</span><select class="txt" id="st" style="margin:0">'+opt("All","All",s.st==="All")+(s.st.indexOf("|")>-1?opt(s.st,s.st.split("|").map(function(k){return SN[k]||k}).join(" / "),1):"")+sts.map(function(k){return opt(k,SN[k],k===s.st)}).join("")+'</select></label></div>'+
'<input class="txt" id="mq" type="search" placeholder="Search mountains" value="'+esc(s.q)+'" aria-label="Search mountains"><div class="seg">'+(function(){var r=regsFor(s.cn);return r.length>1?["All"].concat(r):[]})().map(function(r){return '<button class="chip'+(s.reg===r?' on':'')+'" data-t="trip" data-k="reg" data-v="'+r+'">'+r+'</button>'}).join("")+'</div>'+
'<div class="seg">'+["All","Epic","Ikon","Indy Pass","Mountain Collective","Independent"].map(function(r){return '<button class="chip'+(s.pf===r?' on':'')+'" data-t="trip" data-k="pf" data-v="'+r+'">'+r+'</button>'}).join("")+'</div><div class="mlist" id="mlist">'+mlist()+'</div>';
var fi0=flightInfo(s,M),pk0=peak(s.arr,s.dep),cl=s.arr&&s.dep?crowdLbl(s.arr,s.dep):null,bad=s.arr&&s.dep&&s.dep<s.arr;
var when='<section class="t1sec t1when"><h3>When</h3>'+datePair("trip","Arrive","Depart")+
(bad?'<p class="warnb" role="alert">Your departure is before your arrival. Pick a later departure day.</p>':s.arr&&s.dep?'<p class="fine dowl"><b>'+dowRange(s.arr,s.dep)+'</b> · '+s.stay+' day'+(s.stay>1?'s':'')+' away'+(cl?' · <i class="lgi l'+cl.l+'"></i>'+cl.t+' crowds':'')+'</p>':'<p class="fine">Not sure yet? Leave these and I’ll use a quiet midweek stretch in mid-January.</p>')+
(pk0?'<p class="warnb"><b>These dates fall in '+esc(pk0.lbl)+'.</b> Tickets, lodging and flights usually cost more, and some passes are blocked.</p>':'')+autoNote()+
(s.stay>1?count("days",Math.min(s.days,s.stay),1,s.stay,"Days you want to ski")+'<p class="fine">Up to '+s.stay+', the number of days in your trip.</p>':'')+'</section>';
var who='<section class="t1sec"><h3>Who is going</h3><div class="seg" role="group" aria-label="Who is going">'+[["me","Just me"],["couple","A couple"],["family","A family"],["friends","Friends"]].map(function(x){return '<button class="chip'+(g===x[0]?' on':'')+'" data-grp="'+x[0]+'" type="button">'+x[1]+'</button>'}).join("")+'</div>'+
(g==="friends"?count("people",s.people,3,12,"People going"):'')+
(g==="family"?count("people",s.people,1,8,"Adults and teens")+count("kids",s.kids,1,6,"Kids under 13")+'<p class="lab">How many kids are 5 or under?</p><div class="seg">'+Array.apply(null,Array(s.kids+1)).map(function(_,n){return '<button class="chip'+((s.kf||0)===n?' on':'')+'" data-kf="'+n+'" type="button">'+n+'</button>'}).join("")+'</div><p class="fine">Kids 5 and under ski free at many resorts. Kids 6 to 12 are priced at about 60% of an adult.</p>':'')+
(g==="couple"?'<p class="fine">2 adults.</p>':'')+'</section>';
var fromB='<div class="f wzf"><span>Home city, ZIP code or airport</span>'+acPlace("tfrom",s.from,"e.g. Chicago, IL or 60614","Home city, ZIP code or airport")+'</div>'+(fi0?'<p class="fine">'+esc(fi0.from)+' is about '+Math.round(fi0.mi*1.2).toLocaleString()+' road miles ('+fi0.mi.toLocaleString()+' miles by air) from '+esc(M.n)+'.</p>':(s.from?'<p class="fine">I can’t place that location yet. Pick a city or airport from the list.</p>':'<p class="fine">This sets your drive or flights. You can skip it and set a distance on the next page.</p>'));
var mode=!isSet("trav")?-1:s.trav===1?1:(s.gt?2:0),c1=indiv(tcalc(tsettings(M))),trow=c1.it.filter(function(x){return rowKey(x)==="travel"})[0];
var travB='<div class="wzopts" id="ctl-travel" role="group" aria-label="How you are getting there">'+[[0,"Drive","Gas and tolls"],[1,"Fly","Flights, plus a rental car or shuttle"],[2,"Bus or train","Fares estimated by distance"]].map(function(x){return '<button type="button" class="wzopt'+(mode===x[0]?' on':'')+'" data-trv="'+x[0]+'" aria-pressed="'+(mode===x[0])+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></button>'}).join("")+'</div>'+
(mode<0?'<p class="fine">Pick one. Nothing is added to your trip cost until you do.</p>':'')+(mode>=0&&trow&&!trow[5]?'<p class="wzest">About <b>'+D(trow[2])+'</b> '+(c1.n>1?'each':'')+' for '+(mode===1?'flights'+(!isSet("rc")&&!isSet("sh")?'':isSet("rc")&&s.rc&&isSet("sh")&&s.sh?', rental car and shuttle':isSet("rc")&&s.rc?' and a rental car':isSet("sh")&&s.sh?' and the airport shuttle':''):mode===2?'bus or train fares':'gas and driving')+' on this trip.</p>':'')+
(mode===1?'<div class="wzfly"><div>'+flyAirports(M,s)+'<p class="lab flh">Choose your flight</p>'+(fi0?'<p class="fine">'+esc(fi0.from)+' to '+fi0.dest+', about '+fi0.mi.toLocaleString()+' miles by air.</p>':'')+(WZ.res=1,resRowHTML("travel",Object.assign(tsettings(M),{trav:1}))).replace('id="rt-fly"','id="wz-fly"')+(WZ.res=0,'')+flyConf()+'</div><div><p class="lab">At the mountain</p><div class="seg">'+[[1,"Rental car"],[0,"No rental car"]].map(function(x){return '<button class="chip'+(isSet("rc")&&(s.rc==null?1:s.rc)===x[0]?' on':'')+'" data-t="trip" data-k="rc" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div><div class="seg">'+[[0,"No airport shuttle"],[1,"Airport shuttle"]].map(function(x){return '<button class="chip'+(isSet("sh")&&(s.sh||0)===x[0]?' on':'')+'" data-t="trip" data-k="sh" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div><p class="fine">A rental car runs about $55 a day. A shared airport shuttle is about $80 per person round trip.</p>'+carLink(s)+'</div></div>':'')+
(mode===0?(fi0||(typeof drvGet==="function"&&drvGet(s.from,M,true))?driveInfo(fi0,M,s):rng("trip","miles",10,2500,"Distance from home, one way",10)):'')+
(mode===2?'<p class="fine">Estimated at about $12 plus 13¢ a mile each way, plus about $20 for a local shuttle to the lifts. Real fares depend on the route.</p>'+(fi0?'':rng("trip","miles",10,2500,"Distance from home, one way",10))+linkBtns([["Wanderu (buses and trains)","https://www.wanderu.com/"],["Amtrak","https://www.amtrak.com/"],["Search routes",'https://www.google.com/search?q='+encodeURIComponent("bus or train from "+(fi0?fi0.from:(s.from||"my city"))+" to "+M.n+" ski resort")]]):'');
var lrow=c1.it.filter(function(x){return rowKey(x)==="lodge"})[0];
var lodgeB=s.stay>1?'<div class="wzopts" id="ctl-lodge" role="group" aria-label="Where you will stay">'+[[1,"Rental house or condo","Airbnb, Vrbo or a condo near the lifts"],[2,"Hotel","A slopeside or in-town hotel"],[0,"No lodging needed","Staying with friends or already covered"]].map(function(x){var on=isSet("lodge")&&(s.lodge||0)===x[0];return '<button type="button" class="wzopt'+(on?' on':'')+'" data-lodg="'+x[0]+'" aria-pressed="'+on+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></button>'}).join("")+'</div>'+
  (!isSet("lodge")?'<p class="fine">Pick one. Nothing is added to your trip cost until you do.</p>':s.lodge&&c1.nights>0?'<p class="wzest">About <b>'+D(lrow?lrow[2]:0)+'</b> '+(c1.n>1?'each':'')+' for '+c1.nights+' night'+(c1.nights>1?'s':'')+' in '+(s.lodge===2?'a hotel':'a rental house or condo')+'. Book a place below, or type what you paid if you already have one.</p>'+(WZ.res=1,resRowHTML("lodge",tsettings(M))).replace('id="rt-lodge"','id="wz-lodge"')+(WZ.res=0,''):'<p class="wzest">No lodging is added to your trip cost.</p>'):'<p class="wzest">This is a day trip, so there is no overnight stay to book. Change your dates to add nights.</p>';
var passB=passPage();
var miscB='<p class="lab">Is anyone brand new to skiing?</p><div class="seg">'+[[0,"No"],[1,"Yes, add beginner extras"]].map(function(x){return '<button class="chip'+(isSet("beg")&&(s.beg?1:0)===x[0]?' on':'')+'" data-beg="'+x[0]+'" type="button">'+x[1]+'</button>'}).join("")+'</div>'+(s.beg?'<p class="fine">Adds a group lesson, rental gear, and a beginner-area lift ticket at 30% off.</p>':'')+
'<p class="lab">Gear</p>'+seg("trip","gear",[[0,"I own it"],[1,"Rent"],[2,"Buy a starter kit"]])+(isSet("gear")&&s.gear===1?seg("trip","rp",[[0,"Basic"],[1,"Standard"],[2,"Performance"]])+'<p class="fine">'+["Basic: skis or board and boots, about $35 to $50 a day.","Standard: skis or board, boots and helmet, about $45 to $65 a day.","Performance: higher-end skis or board, about $65 to $95 a day."][s.rp==null?1:s.rp]+'</p>':'')+
'<p class="lab">Lessons</p>'+seg("trip","lesson",[[0,"No lessons"],[1,"One group lesson each"]]);
var BODY=[(typeof destWrap==="function"?destWrap(picker):picker),when.replace("<h3>When</h3>",""),who.replace("<h3>Who is going</h3>",""),fromB,travB,lodgeB,passB,miscB],P=PG[pg];
var sumB=s.picked?'<div class="wzsum"><div class="wzsum-m"><b>'+esc(M.n)+', '+esc(SN[M.s]||M.s)+'</b><span>'+(s.arr&&s.dep?dowRange(s.arr,s.dep)+', '+rangeLbl(s.arr,s.dep):'Dates not set yet')+' · '+(s.solo||s.people+(s.kids||0)<=1?'just you':(s.people+(s.kids||0))+' people')+'</span><span class="wzsum-l"><button class="lnkb" data-mtn="'+esc(M.n)+'" type="button">Mountain page</button><a class="lnkb" href="'+esc(snowUrl(M))+'" target="_blank" rel="noopener noreferrer">Snow report ↗</a></span></div><div class="wzsum-t"><span>Trip so far</span><b>'+D((function(){try{var Z=splitCost(tsettings(M));return Z.on?Z.mine.tot:c1.tot}catch(e){return c1.tot}})())+'</b><span>'+(c1.n>1?'per person':'total')+'</span></div></div>':'';
var prog='<ol class="wzp" aria-label="Trip planner questions">'+PG.map(function(x,i){var ok=s.picked||i===0;return '<li><button type="button" class="'+(i===pg?'on':i<pg?'done':'')+'" data-wz="'+i+'"'+(ok&&i!==pg?'':' disabled')+(i===pg?' aria-current="step"':'')+'><i>'+(i+1)+'</i><span>'+x[2]+'</span></button></li>'}).join("")+'</ol><p class="wzn">Question '+(pg+1)+' of '+PG.length+'</p>';
var why=pg===0&&!s.picked?"Choose a mountain first.":pg===1&&bad?"Your departure is before your arrival.":"",last=pg===PG.length-1;
return prog+sumB+'<div class="wzq"><h2>'+P[1]+'</h2>'+(P[3]?'<p class="sub">'+P[3]+'</p>':'')+BODY[pg]+'</div><div class="stnav wznav">'+(pg>0?'<button class="btn ghost" data-wz="prev" type="button">Back</button>':'<span></span>')+'<span class="fine" id="nrs" role="status">'+esc(why)+'</span>'+(last?'<button class="btn" data-step="2" type="button">See the cost breakdown</button>':'<button class="btn'+(why?' dis':'')+'" data-wz="next" type="button"'+(why?' aria-disabled="true" aria-describedby="nrs"':'')+'>Next: '+PG[pg+1][2].toLowerCase()+'</button>')+'</div>'};



RES.loc=function(){return""};

/* ---------- step 2: the choices ---------- */
IN.cost=function(){norm();ensureDates();var s=S.trip,M=mfind(s.mt),fi=flightInfo(s,M),g=grpOf(),pass=(S.own||[]).map(function(e){return e.nm}).join(", ");
  var R=[[0,"Ski destination",M.n+", "+(SN[M.s]||M.s)],[1,"Dates",s.arr&&s.dep?dowRange(s.arr,s.dep)+", "+rangeLbl(s.arr,s.dep)+" · "+Math.min(s.days,s.stay)+" ski day"+(s.days>1?"s":""):"Quiet midweek in mid-January"],[2,"Group",s.solo?"Just you":g==="family"?s.people+" adults and "+s.kids+" kid"+(s.kids>1?"s":""):(s.people+s.kids)+" people"],[3,"Departure",fi?fi.from:(s.from||"Not set")],[4,"Transportation",!isSet("trav")?"Not set":s.trav===1?"Fly"+(!isSet("rc")?", rental car not set":s.rc===0?", no rental car":", rental car")+(!isSet("sh")?", shuttle not set":s.sh?", airport shuttle":""):s.gt?"Bus or train":"Drive"],[5,"Lodging",s.stay<=1?"Day trip, no lodging":!isSet("lodge")?"Not set":["No lodging needed","Rental house or condo","Hotel"][s.lodge||0]],[6,"Ski pass",pass?pass:!isSet("tix")?"Not set":(s.ticket?"Online, ahead":"Window price")],[7,"Misc",(isSet("gear")?["Own gear","Rent gear","Starter kit"][s.gear]:"Gear not set")+(isSet("lesson")?(s.lesson?", group lesson":", no lessons"):", lessons not set")+(s.beg?", beginner extras":"")]];
  return '<h2>Cost breakdown</h2><p class="sub">Everything you picked in the trip planner. Click anything to change it.</p><div class="cpick">'+R.map(function(r){return '<button type="button" class="cpk" data-wz="'+r[0]+'"><span>'+r[1]+'</span><b>'+esc(r[2])+'</b><i>Change</i></button>'}).join("")+'</div>'};

/* ---------- step 2: the total ---------- */
var JL={tix:"Lift tickets",lodge:"Lodging",gear:"Gear",lesson:"Lessons"};
(function(o){RES.trip=function(){norm();var h=o();try{
  h=h.replace(/<button class="chip[^"]*" data-tv="pd"[^>]*>[^<]*<\/button>/,"").replace(/<p class="fine rng"[\s\S]*?<\/p>/,"").replace(/Per person, per day/,"Per person").replace(/<p class="sumline">[\s\S]*?<\/p>/,"");
  var P=planState(),s=P.s,c=P.c,T=c.n,tv=(s.tv==="pt"&&T>1)?"pt":"pp",mul=tv==="pt"?T:1,cutG=(tv==="pt"&&c.fl&&!c.fl.all)?c.fl.per*T:0;
  var chips=c.it.map(function(x){var k=rowKey(x),lab=JL[k],id={tix:"wz:6",lodge:"wz:5",gear:"wz:7",lesson:"wz:7"}[k];
    if(k==="travel"){lab=x[7]?"Travel":/^Rental car|^Airport shuttle/.test(x[1])?x[1].replace("Airport shuttle","Shuttle"):s.trav?"Flights":s.gt?"Bus or train":"Gas";id="wz:4"}if(!lab)return"";
    var v=x[7]?"Not set":x[5]?"Add airport":D(x[2]*mul-(k==="travel"?cutG:0));
    return '<button type="button" class="cj" '+(id.indexOf("wz:")===0?'data-wz="'+id.slice(3)+'"':'data-jump="'+id+'"')+'><span>'+lab+'</span><b>'+v+'</b></button>'}).join("");
  var bar='<div class="cjump" role="group" aria-label="Jump to a cost">'+chips+'</div>';
  var i=h.indexOf('<div class="seg tvs"');if(i>-1){var j=h.indexOf("</div>",i)+6;h=h.slice(0,j)+bar+h.slice(j)}
  if(s.gt&&!s.trav)h=h.replace(/, driving:/g,", by bus or train:").replace(/>Driving</g,">By bus or train<");h=h.replace(/data-jump="wz:(\d)"/g,'data-wz="$1"').replace(/data-jump="ctl-fly"/g,'data-wz="4"');h=h.replace(/Slopeside hotel/g,"Hotel").replace(/Condo with a kitchen/g,"Rental housing")}catch(e){}return h}})(RES.trip);
(function(o){incText=function(){return o.apply(this,arguments).replace("slopeside hotel","hotel").replace("condo with a kitchen","rental house or condo")}})(incText);
(function(o){moveDefs=function(oo,c){return o(oo,c).filter(function(d){return d.id!=="midweek"&&d.id!=="lunch"}).map(function(d){if(d.id==="condo")d.t="Rent a house or condo instead of a hotel";return d})}})(moveDefs);

/* ---------- step 2: find lodging and flights, right in their cost rows ---------- */
function linkBtns(L){return '<div class="bkl">'+L.map(function(x){return '<a class="btn ghost sm" href="'+esc(x[1])+'" target="_blank" rel="noopener noreferrer">'+esc(x[0])+' ↗</a>'}).join("")+'</div>'}
(function(o){resRowHTML=function(k,oo){if(!WZ.res)return"";var h=o(k,oo);try{if(k==="lodge")h=h.replace(/<details[^>]*><summary class="fine">[^<]*<\/summary>/,"").replace(/<label class="f"><span>Name of the place<\/span>[\s\S]*?<\/label>/,"").replace("Link to the Airbnb or booking","Link to your reservation (optional)").replace("</label></details></div>","</label></div>");var s=S.trip,M=mfind(s.mt),c=tcalc(tsettings(M)),dt=s.arr||S.book.date,ret=s.arr&&s.dep?s.dep:addDays(dt,Math.max(1,(s.stay||s.days)-1)),loc=M.n+", "+(SN[M.s]||M.s),q=encodeURIComponent(loc),nl=nlOf(s),n=c.n;
  if(k==="lodge"){return '<div class="bklinks" id="rt-lodge"><p class="bkl-h">Find a place to stay</p>'+linkBtns([["Airbnb",lk("hotels","https://www.airbnb.com/s/"+q+"/homes?checkin="+dt+"&checkout="+ret+"&adults="+nl)],["Vrbo",lk("hotels","https://www.vrbo.com/search?destination="+q+"&startDate="+dt+"&endDate="+ret+"&adults="+nl)],["Expedia",lk("hotels","https://www.expedia.com/Hotel-Search?destination="+q+"&startDate="+dt+"&endDate="+ret+"&adults="+nl)]])+'<p class="fine">Each opens already searching '+esc(M.n)+' for your dates and '+nl+' '+(nl>1?'people':'person')+'. The estimate assumes a rental house or condo.</p>'+(s.solo?rng("trip","share",1,8,"People sharing your lodging"):'')+'</div>'+h}
  if(k==="travel"&&oo.trav===1){var f=parseAp(s.from||S.book.from),to=DA[M.n]||DS[M.s]||"";
    return h}/* Flight links to other sites removed: flights are found and picked on this site (file 58). */}catch(e){}return h}})(resRowHTML);

/* ---------- Book it: the same date boxes and calendar ---------- */
(function(o){RES.book=function(){var h=o();try{
  h=h.replace(/<label class="f"><span>Leave on<\/span><input class="txt" id="bdate"[^>]*><\/label>/,"").replace(/<p class="fine">Return date set to [^<]*<\/p>/,'<div class="bkdates"><p class="lab">Trip dates</p>'+datePair("book","Leave","Return")+'</div>')}catch(e){}return h}})(RES.book);

/* ---------- menu: Cost breakdown and Book it open their step ---------- */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest('[data-gosub="plan:cost"],[data-gosub="plan:book"],[data-dd="plan:cost"],[data-dd="plan:book"],[data-dd="plan:trip"]');if(!b)return;e.stopPropagation();e.preventDefault();
  var k=b.dataset.gosub||b.dataset.dd,w=b.closest(".dd");if(w){w.classList.add("shut");try{document.activeElement.blur()}catch(x){}}setStep(k==="plan:cost"?2:k==="plan:book"?3:1);window.scrollTo(0,0)},true);

/* ---------- bus or train: priced by distance, in place of gas ---------- */
(function(o){tcalc=function(oo){var c=o(oo);try{if(S.trip.gt&&oo.trav!==1){var n=c.n,mi=c.mi||oo.miles||150,pp=Math.round(2*(12+.13*mi))+20,g=pp*n;
  c.it.forEach(function(x){if(/^Gas/.test(x[1])){c.tot+=g-x[2];x[0]="<i class=ic-car></i>";x[1]="Bus or train";x[2]=g;x[3]="About "+Math.round(mi).toLocaleString()+" mi each way · est. "+D(pp)+" per person round trip, with a local shuttle"}})}}catch(e){}return c}})(tcalc);
(function(o){rowKey=function(x){return/^Bus or train/.test(x[1])?"travel":o(x)}})(rowKey);
(function(o){incText=function(k,c,oo,M){if(k==="travel"&&S.trip.gt&&oo.trav!==1)return"Bus or train fares estimated from distance: about $12 plus 13¢ a mile each way per person, plus about $20 for a local shuttle to the lifts.";return o.apply(this,arguments)}})(incText);

/* ---------- moving between trip planner pages ---------- */
function wzGo(n){var s=S.trip;n=clamp(n,0,PG.length-1);if(n>0&&!s.picked)return;var back=n<(S.wz||0);S.wz=n;S.wzMax=Math.max(S.wzMax||0,n);CAL.open=null;
  if(S.step!==1){WZ.keep=1;setStep(1)}else draw("trip");
  var st=$("st1"),top=$("in-trip");if(st){st.classList.toggle("back",back);st.classList.remove("enter");void st.offsetWidth;st.classList.add("enter");setTimeout(function(){st.classList.remove("enter","back")},500)}
  if(top)window.scrollTo(0,Math.max(0,top.getBoundingClientRect().top+scrollY-90));var h=document.querySelector("#in-trip .wzq h2");if(h){h.setAttribute("tabindex","-1");try{h.focus({preventScroll:true})}catch(e){}}}
/* entering the planner: a mountain picked on the home page skips the location page; coming back from the cost breakdown opens the last page */
(function(o){setStep=function(n){if(n===1&&!WZ.keep&&!(S.view==="plan"&&S.step===1)){S.wz=(S.view==="plan"&&S.step>1&&S.trip.picked)?PG.length-1:(S.trip.picked?1:0)}WZ.keep=0;o(n)}})(setStep);
if(typeof bkEdit==="function")(function(o){bkEdit=function(k){if(k!=="total"){WZ.keep=1;S.wz={mt:0,dates:1,people:2}[k]||1}return o(k)}})(bkEdit);
/* picking a mountain from the list moves on to the dates */
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#in-trip .mt"))WZ.adv=1},true);
/* the phone's bottom bar moves through the pages too */
document.addEventListener("click",function(e){if(e.target.id!=="tbn"||S.step!==1)return;e.stopPropagation();if((S.wz||0)<PG.length-1)wzGo((S.wz||0)+1);else{setStep(2);window.scrollTo(0,0)}},true);

/* ---------- clicks and keys ---------- */
document.addEventListener("click",function(e){var t=e.target,b;
  if(b=t.closest("[data-wz]")){if(b.disabled||b.getAttribute("aria-disabled")==="true")return;var v=b.dataset.wz;wzGo(v==="next"?(S.wz||0)+1:v==="prev"?(S.wz||0)-1:+v);return}
  if(b=t.closest("[data-trv]")){var m=+b.dataset.trv,T=S.trip;T.trav=m===1?1:0;T.gt=m===2?1:0;draw("trip");var nb=document.querySelector('[data-trv="'+m+'"]');if(nb)try{nb.focus({preventScroll:true})}catch(x){}return}
  if(b=t.closest("[data-calo]")){var k=b.dataset.calo;if(CAL.open===k&&CAL.w===(b.dataset.calw||"trip")){calClose();return}CAL.open=k;CAL.w=b.dataset.calw||"trip";var base=k==="dep"&&S.trip.dep?S.trip.dep:S.trip.arr;CAL.m=monthStart(base?pdate(base):today());if(CAL.m<monthStart(today()))CAL.m=monthStart(today());calRedraw();var f=document.querySelector("#dcal .dcal-d.st:not([disabled]),#dcal .dcal-d:not([disabled])");if(f)try{f.focus({preventScroll:true})}catch(x){}return}
  if(b=t.closest("[data-cal]")){pickDay(b.dataset.cal);return}
  if(b=t.closest("[data-calm]")){CAL.m=new Date(CAL.m.getFullYear(),CAL.m.getMonth()+(+b.dataset.calm),1);if(CAL.m<monthStart(today()))CAL.m=monthStart(today());calRedraw();return}
  if(t.closest("[data-calx]")){calClose();return}
  if(CAL.open&&!t.closest("#dcal")&&!t.closest(".dfield"))calClose();
  if(b=t.closest("[data-cnt]")){var p=b.dataset.cnt.split("|"),s=S.trip,k2=p[0],d=+p[1];
    if(k2==="days"){s.days=clamp(Math.min(s.days,s.stay)+d,1,s.stay)}else if(k2==="people"){var mn=grpOf()==="friends"?3:1;s.people=clamp(s.people+d,mn,12)}else{s.kids=clamp(s.kids+d,1,6);s.kf=Math.min(s.kf||0,s.kids)}
    draw("trip");var nb=document.querySelector('[data-cnt="'+b.dataset.cnt+'"]');if(nb&&!nb.disabled)try{nb.focus({preventScroll:true})}catch(x){}return}});
document.addEventListener("keydown",function(e){if(!CAL.open)return;if(e.key==="Escape"){var bk=CAL.w==="book";calClose();var f=$(bk?"barr":"tarr");if(f)f.focus();return}
  var a=document.activeElement;if(!a||!a.dataset||!a.dataset.cal)return;var mv={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!mv)return;e.preventDefault();
  var l=Array.prototype.slice.call(document.querySelectorAll("#dcal .dcal-d:not([disabled])")),i=l.indexOf(a),n=l[i+mv];if(n)n.focus()});
/* while choosing the departure day, shade the days up to the one under the pointer */
document.addEventListener("mouseover",function(e){if(CAL.open!=="dep"||!S.trip.arr)return;var b=e.target.closest&&e.target.closest("#dcal .dcal-d");if(!b)return;var v=b.dataset.cal;
  document.querySelectorAll("#dcal .dcal-d").forEach(function(x){var w=x.dataset.cal;x.classList.toggle("pv",v>S.trip.arr&&w>S.trip.arr&&w<=v)})});
/* typing the number of ski days */
document.addEventListener("change",function(e){var t=e.target;if(!t.dataset||t.dataset.cntin!=="days")return;var s=S.trip,v=parseInt(t.value,10);s.days=clamp(isNaN(v)?Math.min(s.days,s.stay):v,1,s.stay);draw("trip");var ni=document.querySelector('[data-cntin="days"]');if(ni)try{ni.focus({preventScroll:true})}catch(x){}});
document.addEventListener("keydown",function(e){var t=e.target;if(e.key==="Enter"&&t.dataset&&t.dataset.cntin==="days"){e.preventDefault();t.blur()}});
document.addEventListener("focusin",function(e){var t=e.target;if(t.dataset&&t.dataset.cntin==="days"){t.dataset.fresh="1";setTimeout(function(){try{t.select()}catch(x){}},0)}});
document.addEventListener("click",function(e){var t=e.target;if(t.dataset&&t.dataset.cntin==="days"&&t.dataset.fresh){delete t.dataset.fresh;try{t.select()}catch(x){}}});
window.wzGo=wzGo;window.PG=PG;/* shared so Find flights (58) can open the Dates or Departure question */
})();
