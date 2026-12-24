/* WHAT THIS FILE DOES
   Fixes from the "Website Bugs" list:
   - Flying: choose which airport you fly into. The closest airport to the
     mountain is suggested, and you can switch to another one nearby.
   - Rental car: paste the link to your rental car reservation.
   - Flights: type your confirmation number. Your whole flight booking
     (both flights, times, confirmation number, cost) is shown together,
     with a link to the airline's "manage my trip" page. The confirmation
     number stays on this device and is never put in a shared link.
   - Ski pass question: three choices, Window price, Online ahead, or a
     season or day pass. Picking the pass choice opens the list of passes
     (Epic, Ikon and others).
   - Season passes (Ikon Pass, Epic Pass and others): type what it cost
     you, and it is counted as your own cost, like the Epic Day Pass.
   - Whole group view of the cost breakdown leaves out lift tickets, with a
     note. Per person shows the full ticket cost.
   - Snow report links go straight to the mountain's page on OnTheSnow. */
(function(){
/* new trip fields need a starting value, or the saved-choices loader skips them */
["dap","dapm","fcn"].forEach(function(k){if(typeof S.trip[k]!=="string")S.trip[k]=""});if(typeof S.trip.spass!=="number")S.trip.spass=0;

/* ---------- snow report: straight to OnTheSnow ---------- */
/* DuckDuckGo's "!ducky" jumps to the first result, which for site:onthesnow.com
   is the resort's own snow report page (tested on Vail, 49 Degrees North and
   Lake Louise). */
window.snowUrl=function(M){if(!M)return"https://www.onthesnow.com/";return"https://duckduckgo.com/?q="+encodeURIComponent("!ducky site:onthesnow.com "+M.n+" "+(SN[M.s]||M.s)+" ski report")};

/* ---------- which airport you fly into ---------- */
var DA0=Object.assign({},DA);
function defAp(M){return DA0[M.n]||DS[M.s]||""}
function applyDap(){Object.keys(DA).forEach(function(k){if(!(k in DA0))delete DA[k]});Object.keys(DA0).forEach(function(k){DA[k]=DA0[k]});
  var T=S.trip;if(T&&T.dap&&T.dapm===T.mt&&AC[T.dap])DA[T.mt]=T.dap}
(function(o){flightInfo=function(a,M){applyDap();return o(a,M)}})(flightInfo);
(function(o){bkPlan=function(){applyDap();return o()}})(bkPlan);
(function(o){draw=function(t){applyDap();return o(t)}})(draw);
function apName(c){var a=apList().filter(function(y){return y.code===c})[0];return a?a.name:(typeof APN!=="undefined"&&APN[c]?APN[c]:c)}
function mtLL(M){var x=(typeof SNOWAREAS!=="undefined"?SNOWAREAS:[]).filter(function(a){return a[0]===M.n})[0];if(x)return{ll:[x[2],x[3]],exact:1};var d=defAp(M);return AC[d]?{ll:AC[d],exact:0}:null}
window.flyAirports=function(M,s){var d=defAp(M),cur=(s.dap&&s.dapm===s.mt&&AC[s.dap])?s.dap:d,org=originOf(s.from),an=mtLL(M);
  var all=Object.keys(AC).filter(function(c){return AC[c]&&AC[c][0]!=null}).map(function(c){return{a:{code:c,name:apName(c),ll:AC[c]},d:an?gcmi(an.ll,AC[c]):0}}).sort(function(x,y){return x.d-y.d});
  var L=an?all.filter(function(x,i){return i<3||x.d<=180}).slice(0,8):[];
  [d,cur].forEach(function(c){if(c&&AC[c]&&!L.some(function(x){return x.a.code===c})){var x=all.filter(function(y){return y.a.code===c})[0];if(x)L.unshift(x)}});
  L.sort(function(x,y){return x.d-y.d});
  var opts=L.map(function(x){var c=x.a.code;return '<option value="'+c+'"'+(c===cur?' selected':'')+'>'+c+' · '+esc(x.a.name)+(c===d?' (suggested)':'')+(an&&an.exact&&x.d?' · about '+Math.round(x.d)+' mi from '+esc(M.n):'')+'</option>'}).join("");
  return '<div class="flyap"><div class="flyap-r"><span>Flying from</span><b>'+(org&&org.ap?esc(org.ap)+' · '+esc(org.name):'Not set')+'</b><button class="lnkb" type="button" data-wz="3">Change</button></div>'+
   (opts?'<label class="f flyap-to"><span>Flying into</span><select class="txt" id="wz-dap" aria-label="Airport you fly into">'+opts+'</select></label>':'')+'</div>'};
document.addEventListener("change",function(e){var t=e.target;if(t.id!=="wz-dap")return;var T=S.trip,M=mfind(T.mt);if(t.value===defAp(M)){T.dap="";T.dapm=""}else{T.dap=t.value;T.dapm=T.mt}if(typeof sessSave==="function")sessSave();draw("trip")});

/* ---------- rental car link ---------- */
window.carLink=function(s){if(s.rc===0)return"";var r=rsGet(false)||{};return '<label class="f" style="margin-top:10px"><span>Booked a rental car? Paste the reservation link</span><input class="txt" type="url" inputmode="url" data-res="cu" placeholder="https://…" value="'+esc(r.cu||"")+'" aria-label="Rental car reservation link"></label>'};

/* ---------- flight confirmation number and the whole booking ---------- */
function okConf(v){return String(v||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,12)}
function legTxt(l,d){if(!l||!(l.al||l.no||l.tm))return"";return[(l.al&&l.al!=="XX"?alName(l.al):"")+(l.no?" "+l.no:""),fmtd(d)+(l.tm?", "+fmt12(l.tm)+(l.ar?" to "+fmt12(l.ar)+(l.nd?" (next day)":""):""):"")].filter(function(x){return x.trim()}).join(" · ")}
window.manageUrl=function(al){var n=al&&al!=="XX"?alName(al):"";return n?"https://duckduckgo.com/?q="+encodeURIComponent("!ducky "+n+" airlines manage my trip"):""};
window.flightBooking=function(){var T=S.trip,r=rsAct()||{to:{},bk:{}},P;try{P=bkPlan()}catch(e){return null}
  var l1=legTxt(r.to,P.dt),l2=legTxt(r.bk,P.ret),cn=(S.board&&S.board.shared)?"":okConf(T.fcn),al=(r.to&&r.to.al)||(r.bk&&r.bk.al)||"";
  if(!l1&&!l2&&!cn&&!r.fc&&!r.fu)return null;
  return{l1:l1,l2:l2,cn:cn,fc:r.fc||0,fu:r.fu||"",al:al,mu:manageUrl(al)}};
window.flyConf=function(){var b=flightBooking(),cn=okConf(S.trip.fcn);
  var h='<label class="f" style="margin-top:12px"><span>Confirmation number (optional)</span><input class="txt" id="wz-fcn" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="For example ABC123" value="'+esc(cn)+'"></label><p class="fine">Kept on this device only. It is never added to a link you share.</p>';
  if(b)h+='<div class="flbk" aria-live="polite"><b>Your flight booking</b>'+(b.cn?'<p><span>Confirmation</span>'+esc(b.cn)+'</p>':'')+(b.l1?'<p><span>There</span>'+esc(b.l1)+'</p>':'')+(b.l2?'<p><span>Back</span>'+esc(b.l2)+'</p>':'')+(b.fc?'<p><span>You paid</span>'+D(b.fc)+'</p>':'')+'<div class="bxl">'+(b.fu?'<a class="btn sm" href="'+esc(b.fu)+'" target="_blank" rel="noopener noreferrer">Open your booking ↗</a>':'')+(b.mu?'<a class="btn sm ghost" href="'+esc(b.mu)+'" target="_blank" rel="noopener noreferrer">Manage on '+esc(alName(b.al))+' ↗</a>':'')+'</div>'+(b.cn&&!b.mu?'<p class="fine">Pick your airline above to get a link to its manage-my-trip page.</p>':'')+'</div>';
  return h};
document.addEventListener("input",function(e){var t=e.target;if(t.id!=="wz-fcn")return;var v=okConf(t.value);if(t.value!==v){var p=t.selectionStart;t.value=v;try{t.setSelectionRange(p,p)}catch(x){}}S.trip.fcn=v;if(typeof sessSave==="function")sessSave();if(typeof rsSched==="function")rsSched(900)});

/* ---------- ski pass question ---------- */
var DAYK={epicday:1,ikons:1};
window.passPage=function(){var s=S.trip,mode=(s.spass||S.own.length||S.cpk)?2:!isSet("tix")?-1:(s.ticket===1?1:0);
  var h='<div class="wzopts" id="ctl-tix" role="group" aria-label="How you will pay for lift access">'+[[0,"Window price","Buy at the mountain on the day"],[1,"Online, ahead","Usually about 20% cheaper"],[2,"Season or day pass","Epic, Ikon, Indy and more"]].map(function(x){return '<button type="button" class="wzopt'+(mode===x[0]?' on':'')+'" data-tkt="'+x[0]+'" aria-pressed="'+(mode===x[0])+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></button>'}).join("")+'</div>';
  if(mode<0)return h+'<p class="fine">Pick one. Nothing is added to your trip cost until you do.</p>';
  if(mode<2)return h+'<p class="fine">'+(mode===1?'Buying online a few days ahead is usually about 20% cheaper than the ticket window. Prices change by date, so buy early.':'The ticket window price is the highest. Switch to Online, ahead to save, or pick a pass if you have one.')+'</p>';
  return h+'<div class="wzpass">'+ownBoxHTML()+'<p class="lab" style="margin-top:16px">For any days your pass doesn’t cover</p>'+seg("trip","ticket",[[0,"Window price"],[1,"Online, ahead"]])+'</div>'};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-tkt]");if(!b)return;var v=+b.dataset.tkt,T=S.trip;
  if(v===2){T.spass=1}else{if(S.own.length&&!confirm("Remove your pass"+(S.own.length>1?"es":"")+" and pay "+(v?"online":"window")+" ticket prices instead?"))return;T.spass=0;T.ticket=v;S.own=[];S.cpk="";cpSave()}
  if(typeof sessSave==="function")sessSave();draw("trip")});

/* ---------- type what a season pass cost you ---------- */
(function(o){ownBoxHTML=function(){var h=o();return h.replace(/(<div class="ownr">[\s\S]*?)(<button class="lnkb" type="button" data-orm="(\d+)">)/g,function(all,a,btn,i){var e=S.own[+i];if(!e||DAYK[e.k])return all;
  a=a.replace("Already paid, not counted in the trip total",e.ucost>0?D(e.ucost)+' is your cost, counted for you only':'Type what it cost you to count it in your trip, or leave it blank if it’s already paid');
  return a+'<label class="ownh"><span>What it cost you ('+curSym()+')</span><input class="txt opc" type="number" min="0" step="1" inputmode="decimal" data-spc="'+i+'" aria-label="What '+esc(e.nm)+' cost you" placeholder="'+Math.round(fromUSD(e.paid||0))+'" value="'+(e.ucost>0?Math.round(fromUSD(e.ucost)):'')+'"></label>'+btn})}})(ownBoxHTML);
document.addEventListener("input",function(e){var t=e.target;if(!t.dataset||t.dataset.spc===undefined)return;var en=S.own[+t.dataset.spc];if(!en)return;en.ucost=t.value===""?0:okAmt(toUSD(+t.value));cpSave();if(typeof sessSave==="function")sessSave();rsSched(900)});
/* count it: the price you typed is your own cost, like a day pass */
/* With a season pass, your lift ticket cost is just yours: what you typed for the
   pass, plus tickets for any days it doesn't cover. Friends' tickets are not
   averaged into your share (day passes already work this way). */
(function(o){tcalc=function(oo){var c=o(oo);try{var M=oo.m,td=Math.max(oo.stay||oo.days,1),d=Math.min(oo.days,td),oc=ownCov(M,d);
  if(oc&&oc.e&&!DAYK[oc.e.k]){var x=c.it.filter(function(r){return rowKey(r)==="tix"})[0];if(x){
    var u=+oc.e.ucost||0,tp=M.$*[1,.8,.62][oo.ticket]*(peak(oo.arr,oo.dep)?1.2:1)*(oo.beg?.7:1),mine=u+Math.max(0,d-oc.cd)*tp*(oc.half?.5:1);
    c.tot+=mine-x[2];x[2]=mine;c.fixT=(c.fixT||0)+mine;
    x[3]=String(x[3]||"").replace(/pass cost [^·]*already paid/,u>0?"your pass "+D(u)+", counted for you only":"pass already paid").replace(/ · covers \d+ of \d+ adults/,"")+(oc.cd<d?" · your tickets for the other days are included":"")+((oo.solo?1:oo.people)>1&&!oo.solo?" · everyone else pays for their own tickets":"")}}}catch(e){}return c}})(tcalc);

/* ---------- group costs vs. your own costs ----------
   For a group trip the costs are split in two, with nothing counted twice:
   - Whole group: only what the group shares, lodging and the rental car (or
     gas, when you drive), at the full price for everyone.
   - Per person: what you pay: your flight (exactly what you typed), airport
     shuttle, lift tickets or pass, gear, lessons and extras, plus your
     share of the lodging and rental car (their total divided by the group).
   A solo trip keeps everything in one total. */
function rk(x){return rowKey(x)}
window.splitCost=function(o){var G=tcalc(o),I=indiv(tcalc(o)),n=Math.max(1,G.n),on=n>1&&!o.solo,fly=o.trav===1,gas=!fly&&!S.trip.gt;
  var gr=G.it.filter(function(x){return rk(x)==="lodge"})[0],gt=G.it.filter(function(x){return rk(x)==="travel"})[0];
  var car=fly&&o.rc!==0&&gt&&!gt[5]?55*G.td*G.cars:0,shut=fly&&o.sh&&gt&&!gt[5]?80*n:0;
  var grp=[];if(gr)grp.push(["<i class=ic-bed></i>","Lodging",gr[2],"For the whole group, "+G.nights+" night"+(G.nights===1?"":"s"),"","",gr[6]]);
  if(car)grp.push(["<i class=ic-car></i>","Rental car",car,"About $55 a day per car · "+G.cars+" car"+(G.cars>1?"s":"")+" for "+G.td+" day"+(G.td>1?"s":"")]);
  if(gas&&gt)grp.push(gt.slice());
  var mine=[];I.it.forEach(function(x){var k=rk(x);
    if(k==="lodge"){var y=x.slice();y[1]="Lodging";y[3]="Your share: "+D(x[2]*n)+" split "+n+" ways";mine.push(y);return}
    if(k==="travel"&&gas){var g=x.slice();g[3]="Your share: "+D(x[2]*n)+" split "+n+" ways";mine.push(g);return}
    if(k==="travel"&&fly){var v=x[2]-car/n-shut/n,nt=String(x[3]||"").replace(/,? plus rental car( estimate)?/,"").replace(/,? plus airport shuttle( estimate)?/,"").replace(/ per person round trip/," round trip");
      mine.push([x[0],"Flights",Math.max(0,v),nt,x[4],x[5],x[6]]);if(car)mine.push(["<i class=ic-car></i>","Rental car",car/n,"Your share: "+D(car)+" split "+n+" ways"]);if(shut)mine.push(["<i class=ic-car></i>","Airport shuttle",80,"Shared shuttle, round trip"]);return}
    mine.push(x)});
  var sum=function(a){return a.reduce(function(t,x){return t+(x[5]?0:x[2]||0)},0)};
  return{on:on,n:n,grp:{it:grp,tot:sum(grp)},mine:{it:mine,tot:sum(mine)},all:I}};
(function(o){rowKey=function(x){return/^Rental car|^Airport shuttle/.test(x[1])?"travel":o(x)}})(rowKey);

var GX=0;
/* The page multiplies per-person numbers by the group size for the Whole group
   view, so group rows are handed over divided by the group size. */
(function(o){planState=function(){var P=o();if(!P||!P.c||!P.o)return P;var Z=splitCost(P.o);if(!Z.on)return P;var c=Object.assign({},P.c);
  if(GX){c.it=Z.grp.it.map(function(x){var y=x.slice();y[2]=(x[2]||0)/Z.n;return y});c.tot=Z.grp.tot/Z.n}else{c.it=Z.mine.it;c.tot=Z.mine.tot}
  c.fixT=0;c.fixF=0;c.fl=null;c.px=0;return Object.assign({},P,{c:c,after:Math.min(P.after,c.tot)})}})(planState);
(function(o){RES.trip=function(){var s=S.trip,grp=!s.solo&&(s.people+s.kids)>1,g=grp&&s.tv==="pt",h;GX=g?1:0;try{h=o()}finally{GX=0}if(!grp)return h;
  h=h.replace(/<div class="tsplit">[\s\S]*?<\/b><\/div><\/div>/,"");
  if(g)h=h.replace("Whole group · includes parking, tips and extras","Whole group · lodging and rental car");
  var note=g?'Only what the group shares is counted here: lodging and the rental car. Flights, lift tickets and gear are under Per person.':'What you pay: your own flight, ski pass and gear, plus your share of the lodging and rental car.';
  var i=h.indexOf('<div class="seg tvs"');if(i>-1){var j=h.indexOf("</div>",i)+6;h=h.slice(0,j)+'<p class="gnote2">'+note+'</p>'+h.slice(j)}
  return h}})(RES.trip);
/* phone bottom bar */
(function(o){updTbar=function(){o();try{var s=S.trip;if(!s.picked||s.solo)return;var Z=splitCost(tsettings(mfind(s.mt)));if(Z.on&&$("tbv"))$("tbv").textContent=D(Z.mine.tot)}catch(e){}}})(updTbar);
})();
