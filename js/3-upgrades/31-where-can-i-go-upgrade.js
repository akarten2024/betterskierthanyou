/* WHAT THIS FILE DOES: Newer 'Where can I go?' with filters and saved mountains. */
/* ===== group E: Where can I go and discovery ===== */
VIEWS.push("saved");
/* Tags come from general reputation, not official terrain data. Anything not in these lists shows "Not listed". */
var BEGF=["Keystone","Breckenridge","Beaver Creek","Copper Mountain","Winter Park","Steamboat","Deer Valley","Park City","Northstar","Okemo","Mount Snow","Stratton","Sunday River","Seven Springs","Wisp","Boyne Mountain","Mt. Bachelor","Sun Valley","Heavenly","Whitefish","Brighton","Snowshoe","Mont Tremblant","Blue Mountain","Crystal Mountain (MI)","Boreal","Hunter Mountain"],
STEEPF=["Jackson Hole","Snowbird","Alta","Taos Ski Valley","Mad River Glen","Jay Peak","Revelstoke","Big Sky","Palisades Tahoe","Telluride","Crested Butte","Arapahoe Basin","Whistler Blackcomb","Kicking Horse","Fernie"],
PARKF=["Mammoth Mountain","Breckenridge","Park City","Mt. Bachelor","Northstar","Keystone","Killington","Mount Snow","Boreal","Stratton","Brighton"],
ACRES={"Whistler Blackcomb":8171,"Park City":7300,"Palisades Tahoe":6000,"Big Sky":5850,"Aspen Snowmass":5517,"Vail":5317,"Heavenly":4800,"Lake Louise":4200,"Mammoth Mountain":3500,"Keystone":3148,"Revelstoke":3121,"Winter Park":3081,"Steamboat":2965,"Breckenridge":2908,"Jackson Hole":2500,"Snowbird":2500,"Copper Mountain":2465,"Sun Valley":2400,"Beaver Creek":1832,"Killington":1509};
function inL(l,n){return l.indexOf(n)>-1}
function terr(m){var t=TT[m.n]||"";return{beg:inL(BEGF,m.n),steep:inL(STEEPF,m.n)||/steep|expert/i.test(t),park:inL(PARKF,m.n)||/park/i.test(t)}}
function hasSchool(m){return m.p==="E"||m.p==="I"}
function passOf(m){return m.p==="E"?"Epic":m.p==="I"?"Ikon":(typeof IND!=="undefined"&&IND&&(IND[m.n]||(IND.indexOf&&IND.indexOf(m.n)>-1)))?"Indy":"None"}
function badge(m){var t=terr(m);if(t.beg)return'<span class="bdg g" title="General reputation, not official trail data">Beginner friendly</span>';if(t.steep)return'<span class="bdg a" title="General reputation, not official trail data">Best for confident skiers</span>';return'<span class="bdg n" title="We don’t have trail difficulty data for this mountain">Beginner info not listed</span>'}
function sizeTxt(m){return ACRES[m.n]?"about "+ACRES[m.n].toLocaleString("en-US")+" acres":"Size not listed"}

/* ---------- saved mountains (carry across the site) ---------- */
var SVK="bsty-saved";
function savedList(){var l=LS.get(SVK,[]);return Array.isArray(l)?l.filter(function(n){return MT.some(function(m){return m.n===n})}):[]}
function isSaved(n){return savedList().indexOf(n)>-1}
function heart(n,sm){var on=isSaved(n);return'<button class="hrt'+(on?' on':'')+'" type="button" data-save="'+esc(n)+'" aria-pressed="'+on+'" aria-label="'+(on?'Remove '+esc(n)+' from saved':'Save '+esc(n))+'" title="'+(on?'Saved':'Save')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.4 5 6.6 5c2 0 3.6 1.1 5.4 3.2C13.8 6.1 15.4 5 17.4 5c3.2 0 5.1 3 3.9 6.3-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg></button>'}
function updSaved(){var n=savedList().length,b=$("savedn");if(b){b.textContent=n?String(n):"";b.hidden=!n}var sb=$("savedbtn");if(sb)sb.setAttribute("aria-label","Saved mountains ("+n+")");
document.querySelectorAll("[data-save]").forEach(function(h){var on=isSaved(h.dataset.save);h.classList.toggle("on",on);h.setAttribute("aria-pressed",on);h.setAttribute("aria-label",(on?"Remove ":"Save ")+h.dataset.save+(on?" from saved":""));h.title=on?"Saved":"Save"})}
function toggleSave(n){var l=savedList(),i=l.indexOf(n);if(i>-1)l.splice(i,1);else l.push(n);LS.set(SVK,l);updSaved();if(S.view==="saved")$("savedbox").innerHTML=savedHTML();else if(S.view==="plan"&&S.sub.plan==="where"&&S.where.sv==="1")$("res-where").innerHTML=RES.where()}

/* ---------- the three small numbers + result row ---------- */
function wcalc(m,t,s){var fi=flightInfo({from:t.from,trav:t.trav},m);if(!fi)return null;var road=Math.round(fi.mi*1.2);var o=tsettings(m);o.days=s.days;o.stay=Math.max(s.days,s.days>1?s.days:1);o.people=s.people;o.solo=0;o.kids=0;o.lodge=s.lodge;o.gear=s.gear;o.lesson=0;o.arr="";o.dep="";o.trav=t.trav;return{m:m,road:road,fly:fi.mi,c:tcalc(o)}}
function nums3(x){var c=x.c,R={};c.it.forEach(function(r){R[rowKey(r)]=r[2]});return'<div class="w3" role="group" aria-label="Cost breakdown for the whole group"><span><i>Lift ticket (1 day)</i><b>'+D(x.m.$)+'</b></span><span><i>'+(S.trip.trav?'Flights and car':'Gas and parking')+'</i><b>'+D(R.travel||0)+'</b></span><span><i>Lodging</i><b>'+(R.lodge?D(R.lodge):'None')+'</b></span></div>'}
function wrow(x,t){var m=x.m;return'<div class="row wr"><span><i class="ic-mountain"></i></span><div><b><button class="lnkb" data-mtn="'+esc(m.n)+'">'+esc(m.n)+'</button></b> '+heart(m.n)+'<span class="tag'+(m.p!=="-"?' g '+m.p:'')+'">'+esc(plab(m))+'</span> '+badge(m)+'<small>'+esc(SN[m.s]||m.s)+' · '+(t.trav?'about '+x.fly.toLocaleString()+' mi by air':dist(x.road)+' drive')+' · '+sizeTxt(m)+' · '+D(x.c.tot/x.c.n)+' each</small>'+nums3(x)+'</div><div style="flex:none;text-align:right"><b>'+D(x.c.tot)+'</b><br><button class="btn sm" data-plan="'+esc(m.n)+'">Plan it</button></div></div>'}

/* ---------- filters, sort, list or map ---------- */
Object.assign(S.where,{pass:"All",terr:"All",ss:"0",sv:"0",sort:"best",view:"list",pin:""});
S.wq={open:0,lvl:"",who:"",bud:"",done:0};
var IN_where_old=IN.where;
IN.where=function(){var h=IN_where_old(),s=S.where;
var f='<div class="wf"><p class="lab">Pass</p>'+seg("where","pass",[["All","Any"],["Epic","Epic"],["Ikon","Ikon"],["Indy","Indy"],["None","No pass"]])+'<p class="lab">Terrain</p>'+seg("where","terr",[["All","Any"],["beg","Beginner friendly"],["steep","Steeper"],["park","Terrain park"]])+'<p class="lab">More</p>'+seg("where","ss",[["0","Any"],["1","Has a ski school"]])+seg("where","sv",[["0","All mountains"],["1","Saved only ("+savedList().length+")"]])+'<p class="fine">Terrain and ski school tags use general reputation and pass membership, not official trail data. Mountains without a tag show “Not listed” and are left out when you filter by it.</p></div>';
var q='<div class="wqc"><b>Not sure where to start?</b><p class="fine" style="margin:2px 0 8px">Answer 3 quick questions and I’ll suggest three mountains.</p><button class="btn sm" type="button" data-wq="open">Take the quiz</button></div>';
return q+h+f};
function wfilter(l){var s=S.where,sv=savedList();return l.filter(function(x){var m=x.m,t=terr(m);
if(s.pass!=="All"&&passOf(m)!==s.pass)return false;
if(s.terr!=="All"&&!t[s.terr])return false;
if(String(s.ss)==="1"&&!hasSchool(m))return false;
if(String(s.sv)==="1"&&sv.indexOf(m.n)<0)return false;return true})}
function sizeIdx(m){return ACRES[m.n]?ACRES[m.n]:m.$*6}
function wsort(l){var s=S.where,t=S.trip,k=s.sort,rd=function(x){return t.trav?x.fly:x.road},mxr=1,mxs=1,i;
l.forEach(function(x){mxr=Math.max(mxr,rd(x));mxs=Math.max(mxs,sizeIdx(x.m))});
if(k==="cost")return l.sort(function(a,b){return a.c.tot-b.c.tot||rd(a)-rd(b)});
if(k==="near")return l.sort(function(a,b){return rd(a)-rd(b)||a.c.tot-b.c.tot});
if(k==="big")return l.sort(function(a,b){return(ACRES[b.m.n]?1:0)-(ACRES[a.m.n]?1:0)||sizeIdx(b.m)-sizeIdx(a.m)||a.c.tot-b.c.tot});
var sc=function(x){return .4*(sizeIdx(x.m)/mxs)+.3*(1-rd(x)/mxr)+.3*(1-Math.min(1,x.c.tot/Math.max(1,s.amt)))};
return l.sort(function(a,b){return sc(b)-sc(a)})}
function wpins(list){var by={},h="",base="";Object.keys(MAPD.r).forEach(function(k){base+=mpath("","",MAPD.r[k],SN[k]||k)});
list.forEach(function(x){var st=x.m.s,c=MAPD.c[st];if(!c)return;var k=by[st]=(by[st]||0);by[st]++;var a=k*2.4,r=k?7+5*Math.sqrt(k):0;r=Math.min(r,38);var px=c[0]+Math.cos(a)*r,py=c[1]+Math.sin(a)*r;h+='<circle class="wpin'+(S.where.pin===x.m.n?' on':'')+(isSaved(x.m.n)?' sv':'')+'" cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="5.5" tabindex="0" role="button" data-pin="'+esc(x.m.n)+'" aria-label="'+esc(x.m.n+", "+(SN[st]||st)+", "+D(x.c.tot)+" total")+'"><title>'+esc(x.m.n)+'</title></circle>'});
return'<svg class="wmap" viewBox="0 0 '+MAPD.w+' '+MAPD.h+'" role="group" aria-label="Map of matching mountains, pinned by state or province">'+base+h+'</svg>'}
RES.where=function(){var s=S.where,t=S.trip,ap=parseAp(t.from);
if(S.wq.open)return quizHTML();
if(!ap||!AC[ap])return'<h2>Add your home city first</h2><p class="sub">Type your city, ZIP code or nearest airport on the left. Then I’ll show mountains within driving distance, or ones you can fly to.</p>'+pip("I can’t tell what’s realistic without knowing where you start.");
var assume=t.trav?'Assumes flying from '+apName(ap)+' ('+ap+'). Flight prices are estimated from distance, and rental car costs are included.':'Assumes driving up to '+dist(s.mi)+' from '+((originOf(t.from)||{}).name||apName(ap))+'. Costs include gas.';
var all=MT.filter(function(m){return(s.cn==="All"||m.c===s.cn)&&(s.reg==="All"||RG[m.r]===s.reg)}).map(function(m){var x=wcalc(m,t,s);if(!x)return null;if(!t.trav&&x.road>s.mi)return null;return x}).filter(Boolean);
var inb=all.filter(function(x){return x.c.tot<=s.amt}),fit=wsort(wfilter(inb)),show=fit.slice(0,s.more),hid=inb.length-fit.length;
var h='<div class="lab">'+(fit.length?(fit.length+' match'+(fit.length>1?'es':'')+' for '+D(s.amt)):'No matches for '+D(s.amt))+'</div><p class="fine" style="margin:0 0 10px">'+assume+' Costs are for '+s.people+' '+(s.people===1?'person':'people')+' for '+s.days+' day'+(s.days>1?'s':'')+'.</p>';
h+='<div class="wbar"><div class="seg" role="group" aria-label="Sort results"><span class="lab" style="margin:0 6px 0 0">Sort</span>'+[["best","Best match"],["cost","Lowest cost"],["near",t.trav?"Shortest flight":"Shortest drive"],["big","Biggest mountain"],["top","Top rated"]].map(function(x){return'<button class="chip'+(s.sort===x[0]?' on':'')+'" data-wsort="'+x[0]+'" aria-pressed="'+(s.sort===x[0])+'">'+x[1]+'</button>'}).join("")+'</div><div class="seg" role="group" aria-label="Show results as"><button class="chip'+(s.view==="list"?' on':'')+'" data-wview="list" aria-pressed="'+(s.view==="list")+'">List</button><button class="chip'+(s.view==="map"?' on':'')+'" data-wview="map" aria-pressed="'+(s.view==="map")+'">Map</button></div></div>';
h+='<p class="fine" style="margin:4px 0 12px">'+({best:"Best match balances mountain size, distance and how much of your budget it uses.",cost:"Cheapest total trip first.",near:"Closest first.",big:"Biggest first. Size is listed for only about 20 large mountains, so the rest follow by ticket price."})[s.sort]+(hid>0?' '+hid+' hidden by your filters.':'')+'</p>';
if(!fit.length){var why=inb.length?"Your filters hide every mountain in range. Loosen a filter on the left.":(t.trav?"Try a bigger budget, fewer days, or switch to driving.":"Try a bigger budget, a longer drive range, or fewer days.");return h+pip(why)+'<p class="fine">Mountains outside North America aren’t included here because flights and drives are only estimated for the US and Canada.</p>'}
if(s.view==="map"){var cur=fit.filter(function(x){return x.m.n===s.pin})[0];h+='<div class="wmapw">'+wpins(fit)+'</div><p class="fine">Pins sit in the right state or province, not at the exact mountain, and mountains in the same state fan out around it. Green pins are ones you saved.</p><div id="wm-card" aria-live="polite">'+(cur?wrow(cur,t):'<p class="fine">Tap a pin to see that mountain.</p>')+'</div>';return h+pip("Switch back to List to see every result with its three costs.")}
h+=show.map(function(x){return wrow(x,t)}).join("");
if(fit.length>show.length)h+='<p style="text-align:center;margin:14px 0 0"><button class="chip" data-wmore="1">Show more ('+(fit.length-show.length)+' more)</button></p>';
return h+pip("Tap Plan it to see the full breakdown and my savings moves.")};

/* ---------- quiz ---------- */
var WQ={lvl:[["0","This is my first time"],["1","A few days a year"],["2","10 or more days a year"],["3","As much as I can, I like steep terrain"]],who:[["me","Just me"],["couple","A couple"],["family","A family with kids"],["friends","A group of friends"]],bud:[[600,"Up to $600"],[1000,"Up to $1,000"],[2000,"Up to $2,000"],[3500,"$3,500 or more"]]};
function quizStep(){var q=S.wq;return q.lvl===""?0:q.who===""?1:q.bud===""?2:3}
function quizRecs(){var q=S.wq,t=S.trip,s={days:q.lvl==="0"?2:3,people:{me:1,couple:2,family:2,friends:4}[q.who],lodge:1,gear:+q.lvl<2?1:0},bud=+q.bud,hasHome=!!(parseAp(t.from)&&AC[parseAp(t.from)]),trv=hasHome?t.trav:0,out=[];
MT.forEach(function(m){var o=tsettings(m);o.days=s.days;o.stay=s.days;o.people=s.people;o.kids=q.who==="family"?2:0;o.solo=0;o.lodge=1;o.gear=s.gear;o.lesson=q.lvl==="0"?1:0;o.arr="";o.dep="";o.trav=trv;if(!hasHome){o.from="";o.miles=250;o.trav=0}var fi=hasHome?flightInfo({from:t.from,trav:trv},m):null;if(hasHome&&!fi)return;if(hasHome&&!trv&&Math.round(fi.mi*1.2)>(S.where.mi||300))return;if(m.c!=="United States"&&m.c!=="Canada")return;
var c=tcalc(o),tt=terr(m),sc=0,why=[];if(c.tot>bud)return;
if(q.lvl==="0"){if(tt.beg){sc+=4;why.push("beginner friendly")}if(hasSchool(m)){sc+=2;why.push("ski school")}if(tt.steep)sc-=4}
else if(q.lvl==="1"){if(tt.beg){sc+=2;why.push("beginner friendly")}if(tt.steep)sc-=1}
else if(q.lvl==="2"){if(m.p!=="-"){sc+=2;why.push("on the "+plab(m)+" Pass")}}
else{if(tt.steep){sc+=4;why.push("steeper terrain")}}
if(q.who==="family"){if(tt.beg)sc+=1;if(hasSchool(m))sc+=1}
if(q.who==="friends"&&tt.park){sc+=1;why.push("terrain parks")}
sc+=1.5*(sizeIdx(m)/8171)+1.2*(c.tot/bud)+(m.p!=="-"?.3:0);out.push({m:m,c:c,sc:sc,why:why})});
out.sort(function(a,b){return b.sc-a.sc});var pick=[],bs={};out.forEach(function(x){if(pick.length<3&&(bs[x.m.s]||0)<2){pick.push(x);bs[x.m.s]=(bs[x.m.s]||0)+1}});out.forEach(function(x){if(pick.length<3&&pick.indexOf(x)<0)pick.push(x)});
var stretch=null;if(+q.lvl<2&&!pick.some(function(x){return terr(x.m).beg})){var best=null;MT.forEach(function(m){if(!terr(m).beg||m.c!=="United States"&&m.c!=="Canada")return;var o=tsettings(m);o.days=s.days;o.stay=s.days;o.people=s.people;o.kids=q.who==="family"?2:0;o.solo=0;o.lodge=1;o.gear=s.gear;o.lesson=q.lvl==="0"?1:0;o.arr="";o.dep="";o.trav=trv;if(!hasHome){o.from="";o.miles=250;o.trav=0}if(hasHome){var fi=flightInfo({from:t.from,trav:trv},m);if(!fi||(!trv&&Math.round(fi.mi*1.2)>(S.where.mi||300)))return}var c=tcalc(o);if(c.tot>bud&&c.tot<=bud*1.5&&(!best||c.tot<best.c.tot))best={m:m,c:c}});stretch=best}
return{pick:pick,hasHome:hasHome,n:out.length,stretch:stretch}}
function quizHTML(){var q=S.wq,st=quizStep(),h='<div class="wqz"><h2>Find my mountains</h2><p class="sub">3 quick questions. No account needed.</p>';
function opts(k,title,o){return'<p class="lab">'+title+'</p><div class="seg" role="group" aria-label="'+title+'">'+o.map(function(x){return'<button class="chip'+(String(q[k])===String(x[0])?' on':'')+'" data-wq="'+k+':'+x[0]+'" aria-pressed="'+(String(q[k])===String(x[0]))+'">'+x[1]+'</button>'}).join("")+'</div>'}
h+=opts("lvl","1. How much do you ski?",WQ.lvl);if(st>=1)h+=opts("who","2. Who’s coming?",WQ.who);if(st>=2)h+=opts("bud","3. What’s your budget for the whole trip?",WQ.bud);
var r=null;if(st===3){r=quizRecs();h+='<h3 style="margin-top:18px">Your three mountains</h3>';
if(!r.pick.length)h+='<p class="fine">Nothing fits that budget in range. Try a higher budget'+(r.hasHome?', a longer drive range or flying':'')+'.</p>';
else h+=r.pick.map(function(x,i){return'<div class="row wr"><span class="rk">'+(i+1)+'</span><div><b><button class="lnkb" data-mtn="'+esc(x.m.n)+'">'+esc(x.m.n)+'</button></b> '+heart(x.m.n)+'<span class="tag'+(x.m.p!=="-"?' g '+x.m.p:'')+'">'+esc(plab(x.m))+'</span> '+badge(x.m)+'<small>'+esc(SN[x.m.s]||x.m.s)+(x.why.length?' · '+esc(x.why.join(", ")):'')+' · about '+D(x.c.tot/x.c.n)+' each</small>'+nums3(x)+'</div><div style="flex:none;text-align:right"><b>'+D(x.c.tot)+'</b><br><button class="btn sm" data-plan="'+esc(x.m.n)+'">Plan it</button></div></div>'}).join("")+'<p class="fine">'+(r.hasHome?'Costs use your home city and the trip settings on the left.':'Add your home city on the left for exact drive or flight costs. Until then I assume a drive of about 250 miles.')+' A '+(q.lvl==="0"?'2-day':'3-day')+' trip with budget lodging'+(+q.lvl<2?' and rental gear':'')+(q.lvl==="0"?' and one group lesson':'')+'.</p>';}
if(st===3&&r&&r.stretch)h+='<p class="fine"><b>A little over budget:</b> '+esc(r.stretch.m.n)+' is known as beginner friendly and would run about '+D(r.stretch.c.tot)+' for the group. <button class="lnkb" data-mtn="'+esc(r.stretch.m.n)+'" type="button">See it</button></p>';
return h+'<div class="brow" style="margin-top:14px"><button class="btn ghost" data-wq="restart">Start over</button><button class="btn ghost" data-wq="close">Back to all results</button></div></div>'}

/* ---------- saved view ---------- */
function savedHTML(){var l=savedList(),t=S.trip,s=S.where,h='<div class="card"><nav class="crumb" aria-label="Breadcrumb"><ol><li><button class="lnkb" data-nav="home" type="button">Home</button></li><li aria-current="page">Saved mountains</li></ol></nav><h1>Saved mountains</h1>';
if(!l.length)return h+'<p>You haven’t saved any mountains yet. Tap the heart next to a mountain anywhere on the site and it will show up here.</p><div class="brow"><button class="btn" data-gosub="plan:where" type="button">Find mountains</button></div></div>';
h+='<p class="sub">Saved on this device. Costs use your Where can I go settings ('+s.people+' '+(s.people===1?'person':'people')+', '+s.days+' day'+(s.days>1?'s':'')+').</p>';
l.forEach(function(n){var m=mfind(n),x=wcalc(m,t,s);if(x)h+=wrow(x,t);else h+='<div class="row wr"><span><i class="ic-mountain"></i></span><div><b><button class="lnkb" data-mtn="'+esc(m.n)+'">'+esc(m.n)+'</button></b> '+heart(m.n)+'<span class="tag'+(m.p!=="-"?' g '+m.p:'')+'">'+esc(plab(m))+'</span> '+badge(m)+'<small>'+esc(SN[m.s]||m.s)+' · day ticket about '+D(m.$)+' · add your home city in Where can I go for trip costs</small></div><div style="flex:none"><button class="btn sm" data-plan="'+esc(m.n)+'">Plan it</button></div></div>'});
return h+'</div>'}

/* ---------- similar and cheaper nearby (mountain page) ---------- */
function simHTML(M){var sim=MT.filter(function(x){return x.n!==M.n&&x.c===M.c&&x.p===M.p&&Math.abs(x.$-M.$)<=Math.max(30,M.$*.3)}).sort(function(a,b){return(b.s===M.s)-(a.s===M.s)||(b.r===M.r)-(a.r===M.r)||Math.abs(a.$-M.$)-Math.abs(b.$-M.$)}).slice(0,4),
chp=MT.filter(function(x){return x.n!==M.n&&x.c===M.c&&(x.s===M.s||x.r===M.r)&&x.$<=M.$*.9}).sort(function(a,b){return(b.s===M.s)-(a.s===M.s)||(b.$-a.$)}).slice(0,4);
function card(m,sv){return'<div class="pm2"><div class="pmt"><b><button class="lnkb" data-mtn="'+esc(m.n)+'">'+esc(m.n)+'</button></b>'+heart(m.n)+'</div><small>'+esc(SN[m.s]||m.s)+plj(m)+'</small><span class="pmp">'+D(m.$)+' <em>day ticket</em></span>'+(sv?'<span class="pms">Save about '+D(M.$-m.$)+' a ticket</span>':'')+'</div>'}
return(sim.length?'<p class="lab" style="margin-top:24px">Similar mountains</p><p class="fine" style="margin:0 0 8px">Same country and pass, with a ticket price within about 30% of '+esc(M.n)+'.</p><div class="pgrid2">'+sim.map(function(m){return card(m)}).join("")+'</div>':'')+
(chp.length?'<p class="lab" style="margin-top:24px">Cheaper nearby</p><p class="fine" style="margin:0 0 8px">In '+esc(SN[M.s]||M.s)+' or the same region, with a lower day ticket. Nearby means the same state or region. We don’t have exact distances.</p><div class="pgrid2">'+chp.map(function(m){return card(m,1)}).join("")+'</div>':'<p class="fine" style="margin-top:24px">No cheaper mountains listed nearby. '+esc(M.n)+' is already one of the lower-priced in its area.</p>')}
(function(o){mtnHTML=function(){var h=o(),M=mfind(S.mtn),i=h.lastIndexOf('<p class="lab" style="margin-top:24px">Similar mountains</p>');if(i>-1)h=h.slice(0,i);
h=h.replace('<div><span class="pcb ','<div class="mhr">'+heart(M.n)+'<span class="pcb ');return h+simHTML(M)}})(mtnHTML);

/* ---------- handlers ---------- */
document.addEventListener("click",function(e){var t=e.target,b;
if(b=t.closest("[data-save]")){e.preventDefault();e.stopPropagation();toggleSave(b.dataset.save);return}
if(t.closest("#savedbtn")){go("saved");return}
if(b=t.closest("[data-wsort]")){S.where.sort=b.dataset.wsort;$("res-where").innerHTML=RES.where();return}
if(b=t.closest("[data-wview]")){S.where.view=b.dataset.wview;$("res-where").innerHTML=RES.where();return}
if(b=t.closest("[data-pin]")){S.where.pin=b.dataset.pin;var p=S.wcache&&0;$("res-where").innerHTML=RES.where();var c=$("wm-card");if(c)c.scrollIntoView({block:"nearest",behavior:"smooth"});return}
if(b=t.closest("[data-wq]")){var a=b.dataset.wq,q=S.wq;if(a==="open"){q.open=1}else if(a==="close"){q.open=0}else if(a==="restart"){q.lvl="";q.who="";q.bud=""}else{var p2=a.split(":");q[p2[0]]=p2[1];if(p2[0]==="lvl"){q.who="";q.bud=""}if(p2[0]==="who")q.bud=""}$("res-where").innerHTML=RES.where();var z=$("res-where");if(z&&a==="open")z.scrollIntoView({block:"start",behavior:"smooth"});return}},true);
document.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("[data-pin]")){e.preventDefault();e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
(function(o){go=function(v,sub){o(v,sub);if(v==="saved")$("savedbox").innerHTML=savedHTML();updSaved()}})(go);
(function(o){draw=function(t){o(t);if(t==="where"||t==="mtn")updSaved()}})(draw);
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-t=where]");if(b&&(b.dataset.k==="pass"||b.dataset.k==="terr"||b.dataset.k==="ss"||b.dataset.k==="sv")){S.where.more=10}});
updSaved();
