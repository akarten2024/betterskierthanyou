/* WHAT THIS FILE DOES
   The last two pages of planning, kept simple:
   - Book it: one page of boxes, one for each thing you book (where you
     stay, your flight, rental car, airport shuttle or bus or train, your
     ski pass). Each box shows what you picked in the trip planner, what it
     costs, and the buttons to book it. "Change" takes you back to that
     question in the trip planner. The total sits at the bottom, then a
     button to the trip board.
   - Trip board: the finished summary to keep and share. Dates, mountain,
     group, where you stay (with its link), flights (with the link), pass,
     cost per person, a packing list and day-by-day plan you can open,
     and a link to send to friends. */
(function(){
var BTN=function(L){return '<div class="bxl">'+L.map(function(x,i){return '<a class="btn sm'+(i?' ghost':'')+'" href="'+esc(x[1])+'" target="_blank" rel="noopener noreferrer">'+esc(x[0])+' ↗</a>'}).join("")+'</div>'};
var MY=function(u,t){return [[t,u]]};
function legLine(l,d){if(!l||!(l.al||l.no||l.tm))return"";var a=[(l.al&&l.al!=="XX"?alName(l.al):"")+(l.no?" "+l.no:""),fmtd(d)+(l.tm?", "+fmt12(l.tm)+(l.ar?" to "+fmt12(l.ar)+(l.nd?" (next day)":""):""):"")].filter(function(x){return x.trim()});return a.join(" · ")}
function who(s){return s.solo||s.people+s.kids<=1?"Just you":(s.people+s.kids)+" people"+(s.kids?" ("+s.kids+" kid"+(s.kids>1?"s":"")+")":"")}
function passTxt(s){var own=(S.own||[]).map(function(e){return e.nm}).filter(Boolean);return own.length?own.join(", "):(s.ticket?"Lift tickets, bought online ahead":"Lift tickets at the window")}

/* Everything both pages need, in one place */
function parts(){var P=bkPlan(),s=P.s,M=P.M,c=P.c,ip=indiv(tcalc(tsettings(M))),r=rsAct()||{to:{},bk:{}},row={},it={};
  ip.it.forEach(function(x){row[rowKey(x)]=x});P.items.forEach(function(i){it[i.id]=i});
  var X=[],nights=c.nights,q=encodeURIComponent(P.loc),stay=fmtd(P.dt)+" to "+fmtd(P.ret);
  if(it.lodge)X.push({k:"lodge",wz:5,t:"Where you’re staying",sel:(r.lu||r.lodge?"Booked: ":"")+"Rental house or condo, "+nights+" night"+(nights>1?"s":""),sub:"Check in "+fmtd(P.dt)+", check out "+fmtd(P.ret)+" · "+P.nl+" "+(P.nl>1?"people":"person"),cost:it.lodge.mine,costT:it.lodge.pn>1?it.lodge.tot:0,url:r.lu,links:r.lu?MY(r.lu,"Open your reservation"):[["Airbnb",lk("hotels","https://www.airbnb.com/s/"+q+"/homes?checkin="+P.dt+"&checkout="+P.ret+"&adults="+P.nl)],["Vrbo",lk("hotels","https://www.vrbo.com/search?destination="+q+"&startDate="+P.dt+"&endDate="+P.ret+"&adults="+P.nl)],["Expedia",lk("hotels","https://www.expedia.com/Hotel-Search?destination="+q+"&startDate="+P.dt+"&endDate="+P.ret+"&adults="+P.nl)]]});
  if(s.trav===1){var f=it.flt,l1=legLine(r.to,P.dt),l2=legLine(r.bk,P.ret);
    X.push({k:"flt",wz:4,t:"Flight",sel:P.f&&P.to?P.f+" to "+P.to+", round trip":"Add your home airport",sub:(function(){var fb=typeof flightBooking==="function"?flightBooking():null,L=[];if(fb&&fb.cn)L.push("Confirmation: "+esc(fb.cn));if(l1)L.push("There: "+esc(l1));if(l2)L.push("Back: "+esc(l2));return L.length?L.join("<br>"):"Out "+fmtd(P.dt)+", home "+fmtd(P.ret)+". No flight picked yet."})(),subHTML:1,cost:r.fc||(f?f.mine:0),url:r.fu,links:(function(){var al=(r.to&&r.to.al)||(r.bk&&r.bk.al),fb=typeof flightBooking==="function"?flightBooking():null,mu=typeof manageUrl==="function"?manageUrl(al):"",L=r.fu?MY(r.fu,"Open your flight booking"):[];if(fb&&mu)L.push(["Manage on "+alName(al),mu]);return L.length?L:(f?f.links:[])})()});
    if(it.car)X.push({k:"car",wz:4,t:"Rental car",sel:(r.cu?"Booked: ":"")+"Pick up at "+(P.to||"the airport"),sub:stay+" · all-wheel drive or snow tires recommended",cost:it.car.mine,costT:it.car.pn>1?it.car.tot:0,url:r.cu,links:r.cu?MY(r.cu,"Open your rental car booking"):it.car.links.slice(0,3)});
    if(it.shuttle)X.push({k:"shuttle",wz:4,t:"Airport shuttle",sel:(P.to||"Airport")+" to "+M.n,sub:"Round trip, shared shuttle",cost:it.shuttle.mine,links:it.shuttle.links})}
  else if(s.gt){var fi=flightInfo({from:s.from,trav:0},M);X.push({k:"bus",wz:4,t:"Bus or train",sel:(fi?fi.from:"Your city")+" to "+M.n,sub:"Out "+fmtd(P.dt)+", home "+fmtd(P.ret)+" · fares are an estimate",cost:row.travel?row.travel[2]:0,links:[["Wanderu",'https://www.wanderu.com/'],["Amtrak","https://www.amtrak.com/"],["Search routes",'https://www.google.com/search?q='+encodeURIComponent("bus or train from "+(fi?fi.from:(s.from||"my city"))+" to "+M.n+" ski resort")]]})}
  else{X.push({k:"drive",wz:4,t:"Drive",sel:(s.from?s.from+" to ":"To ")+M.n,sub:"Gas and tolls are paid as you go. Nothing to book.",cost:row.travel?row.travel[2]:0,links:[["Get directions","https://www.google.com/maps/dir/?api=1"+(s.from?"&origin="+encodeURIComponent(s.from):"")+"&destination="+q]]})}
  if(it.tix)X.push({k:"tix",wz:6,t:"Ski pass",sel:passTxt(s),sub:esc(plabF(M))+" · "+Math.min(s.days,s.stay)+" ski day"+(s.days>1?"s":""),subHTML:1,cost:row.tix?row.tix[2]:it.tix.mine,links:it.tix.links.slice(0,3)});
  var Q=splitCost(tsettings(M));if(Q.on)ip={it:Q.mine.it,tot:Q.mine.tot};
  /* in a group, lodging, the rental car and gas (when driving) are shared: the Whole group total is exactly those rows */
  var gn=0,NN=Math.max(1,c.n);if(Q.on)X.forEach(function(x){if(x.k==="drive"&&!s.gt)x.costT=(x.cost||0)*NN;if(x.k==="lodge"||x.k==="car"||(x.k==="drive"&&!s.gt))gn+=x.costT||(x.cost||0)*NN});
  if(typeof window.partsNS==="function")X=window.partsNS(X,s,M);
  return{P:P,s:s,M:M,c:c,ip:ip,X:X,grp:Q.on,gnt:Q.on?gn:Q.grp.tot}}

function costCell(x){return '<b>'+D(x.cost||0)+'</b><small>'+(x.costT?'each · '+D(x.costT)+' total':'each')+'</small>'}

/* ---------- Book it ---------- */
RES.book=function(){if(!S.trip.picked)return bookEmpty();ensureDates();bkLoad();var Z=parts(),P=Z.P,s=Z.s,M=Z.M,c=Z.c;S.bkp=P;
  var h='<h2>Book your trip</h2><p class="sub">'+esc(M.n)+', '+esc(SN[M.s]||M.s)+' · '+esc(rangeLbl(P.dt,P.ret))+' · '+esc(who(s))+'. Book each piece below. To change anything, click Change and it opens that question in the trip planner.</p><div class="bxg">';
  h+=Z.X.map(function(x){return '<section class="bx" data-k="'+x.k+'"><div class="bxh"><h3>'+esc(x.t)+'</h3><button class="lnkb" type="button" data-wz="'+x.wz+'">Change</button></div><p class="bxs">'+esc(x.sel)+'</p><p class="fine">'+(x.subHTML?x.sub:esc(x.sub))+'</p><div class="bxc">'+costCell(x)+'</div>'+(x.links&&x.links.length?BTN(x.links):'')+'</section>'}).join("");
  h+='</div><section class="bxt"><div><h3>Total cost</h3><p class="fine">'+(Z.grp?'Per person is what you pay: your flight, lift tickets'+(s.gear?', gear':'')+' and extras, plus your share of the '+(s.trav===1?'lodging and the rental car':s.gt?'lodging':'lodging and gas')+'. Whole group is the full cost of what you share: '+(s.trav===1?'lodging and the rental car':s.gt?'lodging':'lodging and gas')+'.':'Everything in your trip'+(s.gear||s.lesson?', including '+(s.gear&&s.lesson?'gear and lessons':s.gear?'gear':'lessons'):'')+'.')+'</p></div><div class="bxtn"><div><span>Per person</span><b>'+D(Z.ip.tot)+'</b></div>'+(Z.grp?'<div><span>Whole group</span><b>'+D(Z.gnt)+'</b><small class="gnote">'+(s.trav===1?'Lodging and rental car':s.gt?'Lodging':'Lodging and gas')+'</small></div>':'')+'</div></section>';
  h+='<div class="stnav"><button class="btn ghost" type="button" data-step="2">Back to costs</button><button class="btn" type="button" data-bd="1">Next: see my trip board</button></div>';
  return h};

/* ---------- Trip board ---------- */
boardHTML=function(){var st=S.step;if(!S.trip.picked)return'<div class="card"><h1>Trip board</h1><p>Plan a trip first, then your summary shows up here.</p><div class="brow"><button class="btn" data-gosub="plan:trip" type="button">Plan a trip</button></div></div>';
  S.step=Math.max(S.step,2);ensureDates();S.step=st;bkLoad();var Z=parts(),P=Z.P,s=Z.s,M=Z.M,c=Z.c,sh=S.board.shared,link=shareLink();S.bkp=P;
  var h='<div class="bd bd2">';
  if(sh)h+='<div class="bdb" role="status"><b>Someone shared this trip with you.</b> <button class="btn sm" type="button" data-bd="mine">Plan my own version</button></div>';
  /* laid out like a comparison chart: a navy title band, then rows of trip
     pieces against two columns, Per person and Whole group */
  var gk={lodge:1,car:1,drive:!s.gt},N=Math.max(1,c.n),G=Z.grp,GV=G&&(sh||S.bdv==="grp"),SH=s.trav===1?'lodging and the rental car':s.gt?'lodging':'lodging and gas';
  /* a group trip: your own board opens on Individual (just your costs) with a switch to Group; a board someone shared
     with you always shows Group, with the whole group's shared costs first and then each person's cost */
  var XI='<svg class="bdi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  var lnk=function(x){return x.links&&x.links.length?'<a href="'+esc(x.links[0][1])+'" target="_blank" rel="noopener noreferrer">'+esc(x.url||/^(Manage|Open) /.test(x.links[0][0])?x.links[0][0]:({shuttle:"Find a shuttle",tix:"Buy lift tickets",bus:"Find fares",drive:"Get directions",flt:"Search on "+x.links[0][0]})[x.k]||"Book on "+x.links[0][0])+' ↗</a>':""};
  var info=function(th,txt){return '<tr class="bdinfo"><th scope="row"><b>'+th+'</b></th><td colspan="'+(GV?2:1)+'">'+txt+'</td></tr>'};
  var T='<div class="bdgw"><header class="bdband"><span class="lab">Trip board</span><h1>'+esc(M.n)+', '+esc(SN[M.s]||M.s)+'</h1><p>'+esc(dowRange(P.dt,P.ret))+', '+esc(rangeLbl(P.dt,P.ret))+' · '+esc(who(s))+'</p></header>';
  if(G&&!sh)T+='<div class="bdvw"><div class="seg bdv" role="group" aria-label="Show costs for"><button class="chip'+(GV?'':' on')+'" type="button" data-bdv="pp" aria-pressed="'+!GV+'">Individual</button><button class="chip'+(GV?' on':'')+'" type="button" data-bdv="grp" aria-pressed="'+GV+'">Group</button></div><p class="fine">'+(GV?'The whole group’s shared costs ('+SH+'), then what each person pays.':'What you pay, with your share of the '+SH+'.')+'</p></div>';
  T+='<table class="bdgrid'+(GV?'':' solo')+'"><thead><tr><th scope="col" class="bdq">What’s in your trip?</th>'+(GV?'<th scope="col"><span>Whole group</span><b>'+D(Z.gnt)+'</b><small class="bdhs">shared costs</small></th>':'')+'<th scope="col"><span>'+(GV?'Per person':G?'Your cost':'Trip total')+'</span><b>'+D(Z.ip.tot)+'</b></th></tr></thead><tbody>';
  T+=info("Dates",esc(fmtd(P.dt))+" to "+esc(fmtd(P.ret))+'<small>'+(s.stay||s.days)+((s.stay||s.days)===1?" day, ":" days, ")+Math.min(s.days,s.stay)+" ski day"+(Math.min(s.days,s.stay)>1?"s":"")+'</small>');
  T+=info("Group",esc(who(s))+(s.from?'<small>From '+esc(s.from)+'</small>':''));
  Z.X.forEach(function(x){var g=G&&gk[x.k],tot=g?(x.costT||x.cost||0):0,me=g?tot/N:(x.cost||0),a=lnk(x);
    T+='<tr><th scope="row"><b>'+esc(({lodge:"Lodging",flt:"Flight",tix:"Ski pass"})[x.k]||x.t)+'</b><span class="bdsel">'+esc(x.sel)+'</span>'+(x.sub?'<small>'+(x.subHTML?x.sub:esc(x.sub))+'</small>':'')+(a?'<span class="bdl">'+a+'</span>':'')+'</th>';
    if(GV)T+=g?'<td><b>'+D(tot)+'</b><small>split '+N+' ways</small></td>':'<td class="bdno">'+XI+'<small>each pays their own</small></td>';
    T+='<td><b>'+D(me)+'</b>'+(g?'<small>'+(GV?'each':'your share of '+D(tot))+'</small>':'')+'</td>';
    T+='</tr>'});
  var shown=Z.X.reduce(function(a,x){return a+(G&&gk[x.k]?(x.costT||(x.cost||0)*N)/N:(x.cost||0))},0),rest=Z.ip.tot-shown;
  if(rest>=1)T+='<tr><th scope="row"><b>'+(s.gear&&s.lesson?'Gear and lessons':s.lesson&&!(s.gear===0&&s.trav===1)?'Lessons':s.lesson?'Gear and lessons':'Gear')+'</b><small>Paid as you go at the mountain'+(G?', each person':'')+'</small>'+xtraParts(Z.ip,s)+'</th>'+(GV?'<td class="bdno">'+XI+'<small>each pays their own</small></td>':'')+'<td><b>'+D(rest)+'</b></td></tr>';
  T+='</tbody><tfoot><tr><th scope="row"><b>Total</b><small>'+(GV?'Whole group: the shared '+SH+' for all '+N+'. Per person: everything one person pays, including their share.':G?'Everything you pay, including your share of the '+SH:'Everything on your trip')+'</small></th>'+(GV?'<td><b>'+D(Z.gnt)+'</b></td>':'')+'<td><b>'+D(Z.ip.tot)+'</b></td></tr></tfoot></table></div>';
  h+=T;
  var pk=packHTML(P);
  h+='<details class="bdx"><summary>Packing list <span class="cnt" id="pk-cnt"></span></summary>'+pk.html+'</details>';
  h+='<details class="bdx"><summary>Day by day</summary><ol class="itin">'+itin(M,null,tsettings(M)).map(function(l){return'<li>'+esc(l)+'</li>'}).join("")+'</ol></details>';
  h+='<section class="bdshare"><h2 class="bh2">'+(sh?'Share this trip':'Send it to your friends')+'</h2><p class="fine">'+(Z.grp?'The link opens this board on the group view: the whole group’s shared costs first, then what each person pays.':'The link opens this board: where you’re staying, travel, lift tickets and the cost.')+'</p><div class="qrbox noqr"><div style="flex:1;min-width:220px"><div class="brow"><button class="btn" type="button" data-bd="copylink">Copy link</button><button class="btn ghost" type="button" data-bd="print">Print</button><button class="btn ghost" type="button" data-bd="share">Share</button></div><p class="fine" id="bdmsg" aria-live="polite"></p><label class="f"><span>Link</span><input class="txt" readonly value="'+esc(link)+'" onfocus="this.select()" aria-label="Trip board link"></label></div></div></section>';
  if(!sh)h+='<div class="stnav"><button class="btn ghost" data-gosub="plan:book" type="button">Back to Book it</button></div>';
  return h+'</div>'};
/* the group message (groupMsg in 30) reads the whole group's shared total from here */
window.bdParts=parts;
})();

/* What's in "Gear and lessons" on the trip board, with each amount, so the total isn't a mystery
   ("Gear rental $165 · Group lessons $175"). Per person, from the same trip estimate. */
function xtraParts(ip,s){var L=[],g=function(re){var x=(ip&&ip.it||[]).filter(function(i){return re.test(i[1])})[0];return x?Math.round(x[2]):0};
  var gr=g(/^Gear$/),le=g(/lessons/i);
  if(gr)L.push([(s.gear===0?(s.trav===1?"Ski bag fees (flying with your own skis)":"Gear"):s.gear===2?"Buying gear":"Gear rental"),gr]);
  if(le)L.push(["Group lessons",le]);
  if(!L.length)return"";
  return'<ul class="xbrk">'+L.map(function(x){return'<li><span>'+esc(x[0])+'</span><span>'+D(x[1])+'</span></li>'}).join("")+'</ul>'}
