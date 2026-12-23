/* WHAT THIS FILE DOES: 'Not sure which pass to get?' quiz. */
/* ===== pass finder ===== */
var PRODS=[
{id:"epic",s:"Epic",n:"Epic Pass",p:1245,fam:"E",cov:function(m,d){return m.p==="E"?(m.cap?Math.min(d,m.cap):CAP7[m.n]?Math.min(d,7):d):0}},
{id:"epicl",s:"Epic Local",n:"Epic Local Pass",p:959,fam:"E",cov:function(m,d){return m.p!=="E"?0:m.n==="Telluride"?0:m.cap?Math.min(d,m.el||0):(PREM[m.n]||CAP7[m.n]?Math.min(d,10):d)}},
{id:"ikon",s:"Ikon Premium",n:"Ikon Premium Pass",p:1529,fam:"I",cov:function(m,d){return m.p==="I"?(IKUL[m.n]?d:m.n==="Devil's Head"?Math.min(d,2):Math.min(d,7)):0}},
{id:"ikonb",s:"Ikon Base",n:"Ikon Base Pass",p:1099,fam:"I",cov:function(m,d){var c=pbase(m);return c?Math.min(d,c):0}},
{id:"mc",s:"Mountain Collective",n:"Mountain Collective",p:759,mc:1,cov:function(m,d){return MCS[m.n]?Math.min(d,2):0}},
{id:"indy",s:"Indy+",n:"Indy+ Pass",p:469,cov:function(m,d){return IND[m.n]?Math.min(d,2):0}}];
function pp(p){return(S.pass.u30&&p.fam==="E")?Math.round(p.p*.8):p.p}
function plan(){return S.pass.plan.map(function(x){return{m:mfind(x.n),d:x.d}}).filter(function(x){return x.d>0})}
function near(){var h=S.pass.home,r=HRG[h],have=S.pass.plan.map(function(x){return x.n}),a=MT.filter(function(m){return m.s===h}),b=MT.filter(function(m){return m.s!==h&&m.c==="United States"&&m.r===r});return a.concat(b).filter(function(m){return have.indexOf(m.n)<0}).slice(0,6)}
function buy(n){if(/^Epic/.test(n))return"https://www.epicpass.com/";if(/^Ikon/.test(n))return"https://www.ikonpass.com/";if(/^Mountain Collective/.test(n))return"https://www.mountaincollective.com/";if(/^Indy/.test(n))return"https://www.indyskipass.com/";return"https://www.google.com/search?q="+encodeURIComponent(n.replace(" (est.)",""))}
S.pq={open:0,done:0,trips:[{n:"Vail",d:3}]};
function qsel(i,cur){var ak={};MT.forEach(function(m){ak[m.s]=1});var al=Object.keys(ak).sort(function(a,b){return SN[a]<SN[b]?-1:1});return acHTML("pq"+i,cur,"Search a mountain","Mountain for trip "+(i+1))}
function passAns(P){var T=P.reduce(function(a,x){return a+x.d},0);var base=P.reduce(function(a,x){return a+x.d*x.m.$},0),R=[{n:"Day tickets",t:base,c:0,note:"No pass needed"}];
function ev(o){var tot=o.p,c=0;P.forEach(function(x){var k=Math.min(x.d,o.cov(x.m,x.d));c+=k;tot+=(x.d-k)*x.m.$*(o.half&&k>0?.5:1)});if(c>0)R.push({n:o.n,t:tot,c:c,note:o.note})}
var N={epic:"Unlimited at Epic mountains, 7 days at partners",epicl:"Cheaper Epic with blackout dates",ikon:"Unlimited at core mountains, up to 7 days at others",ikonb:"Blackout dates, up to 5 days at most mountains",mc:"2 days per mountain, then half off tickets",indy:"2 days at each partner. Often sold out, so join the waitlist"};
PRODS.forEach(function(p){ev({n:p.n,p:pp(p),cov:p.cov,half:p.mc,note:N[p.id]})});
var rem=7,cost=0,c=0;P.forEach(function(x){if(x.m.p==="E"&&NAm(x.m)&&rem>0){var k=Math.min(x.d,rem);rem-=k;c+=k;cost+=k*clamp(.5*x.m.$,50,106)+(x.d-k)*x.m.$}else cost+=x.d*x.m.$});if(c>0)R.push({n:"Epic Day Pass ("+c+" days)",t:cost,c:c,note:"Pick your days in advance, about $50 to $106 a day"});
rem=4;cost=0;c=0;P.forEach(function(x){if(x.m.p==="I"&&NAm(x.m)&&rem>0){var k=Math.min(x.d,rem);rem-=k;c+=k;cost+=k*166+(x.d-k)*x.m.$}else cost+=x.d*x.m.$});if(c>=2)R.push({n:"Ikon Session Pass ("+c+" days)",t:cost,c:c,note:"2 to 4 days at select mountains, about $150 to $185 a day ($369 for 2 days, $599 for 4)"});
P.forEach(function(x){if(x.m.p==="E")return;var pr=Math.round(x.m.$*(x.m.$>120?8:6.5)/10)*10;R.push({n:x.m.n+" season pass (est.)",t:pr+base-x.d*x.m.$,c:x.d,note:"Unlimited days at one mountain. Check the resort site for the real price"})});
R.sort(function(a,b){return a.t-b.t});return{R:R,base:base,T:T}}
function passPlan(P){var base=P.reduce(function(a,x){return a+x.d*x.m.$},0),seasons=PRODS.map(function(p){return{n:p.n,p:pp(p),cov:p.cov,mc:p.mc,fam:p.fam}}),seen={};
P.forEach(function(x){var m=x.m;if(m.p==="E"||seen[m.n])return;seen[m.n]=1;seasons.push({n:m.n+" season pass (est.)",p:Math.round(m.$*(m.$>120?8:6.5)/10)*10,loc:1,cov:(function(nm){return function(mm,d){return mm.n===nm?d:0}})(m.n)})});
var subs=[[]],N=seasons.length;
for(var i=0;i<N;i++)for(var j=i;j<N;j++){if(j>i&&seasons[i].fam&&seasons[i].fam===seasons[j].fam)continue;subs.push(j===i?[seasons[i]]:[seasons[i],seasons[j]]);for(var k=j+1;k<N;k++){var A=seasons[i],B=seasons[j],C=seasons[k];if((A.fam&&(A.fam===B.fam||A.fam===C.fam))||(B.fam&&B.fam===C.fam))continue;if(j===i)continue;subs.push([A,B,C])}}
var best=null;
subs.forEach(function(set){[0,1].forEach(function(ed){[0,1].forEach(function(is){
var mc=set.some(function(p){return p.mc}),rows=set.map(function(){return[]}),left=[],cost=0;set.forEach(function(p){cost+=p.p});
P.forEach(function(x){var r=x.d;set.forEach(function(p,ix){var c=Math.min(r,p.cov(x.m,x.d));if(c>0){rows[ix].push([x.m.n,c]);r-=c}});left.push({m:x.m,r:r,tk:x.m.$*(mc&&MCS[x.m.n]?.5:1)})});
var extra=[];
function dayprod(name,fam,cap,rate,min){var pool=left.filter(function(l){return l.m.p===fam&&NAm(l.m)&&l.r>0&&rate(l.m)<l.tk}).sort(function(a,b){return b.tk-a.tk}),used=0,cv=[],c=0;pool.forEach(function(l){var k=Math.min(l.r,cap-used);if(k>0){used+=k;cv.push([l.m.n,k,l]);c+=k*rate(l.m)}});if(used<min)return;cv.forEach(function(v){v[2].r-=v[1]});cost+=c;extra.push({n:name+" ("+used+" days)",price:c,cover:cv.map(function(v){return[v[0],v[1]]})})}
if(ed)dayprod("Epic Day Pass","E",7,function(m){return clamp(.5*m.$,50,106)},1);
if(is)dayprod("Ikon Session Pass","I",4,function(){return 166},2);
var tk=0,tl=[];left.forEach(function(l){if(l.r>0){tk+=l.r*l.tk;tl.push([l.m.n,l.r])}});var total=cost+tk,n=set.length+extra.length,score=total+n*20;
if(!best||score<best.score)best={score:score,total:total,items:set.map(function(p,ix){return{n:p.n,price:p.p,cover:rows[ix]}}).filter(function(o){return o.cover.length}).concat(extra),tickets:{cost:tk,list:tl}}})})});
best.base=base;return best}
/* When day tickets win, say which pass came closest and why it loses (owner asked why Jay Peak didn't suggest the
   Indy Pass, Dec 23, 2026: Indy only covers 2 days per mountain, so a 3-day trip still needs a ticket). */
function qnear(P,base,T){try{var a=passAns(P).R.filter(function(o){return o.n!=="Day tickets"&&!/season pass \(est\.\)/.test(o.n)})[0];if(!a)return"";
  var pp0=PRODS.filter(function(p){return p.n===a.n})[0],pr=pp0?pp(pp0):0;var mts=P.filter(function(x){return x.m}).map(function(x){return x.m.n}),one=mts.length===1;
  return'<span class="vnear">'+(one?esc(mts[0])+' is on the '+esc(a.n.replace(/ \(.*$/,"")):'The closest pass is the '+esc(a.n))+(pr?' ('+D(pr)+')':'')+', but it covers only '+a.c+' of your '+T+' day'+(T>1?'s':'')+'. With day tickets for the rest, that comes to about '+D(a.t)+', compared with '+D(base)+' for day tickets alone.</span>'}catch(e){return""}}
function qresult(){var P=S.pq.trips.map(function(x){return{m:mfind(x.n),d:clamp(+x.d||1,1,60)}}),r=passPlan(P),T=P.reduce(function(a,x){return a+x.d},0),none=!r.items.length,cl=function(c){return c.map(function(v){return esc(v[0])+" ("+v[1]+" day"+(v[1]>1?"s":"")+")"}).join(", ")};
if(none)return '<div class="verdict"><span class="vl">Good news</span><b>You don’t need a pass</b><span>Day tickets are the cheapest way to ski your '+T+' day'+(T>1?'s':'')+' (about '+D(r.base)+' at the window). Buying them online ahead of time costs less.</span>'+qnear(P,r.base,T)+'<div class="brow"><button class="btn ghost" id="qreset">Start over</button></div></div>';
return '<div class="verdict"><span class="vl">Your best plan</span><b>'+(r.items.length>1?'Get these '+r.items.length+' passes':'Get the '+esc(r.items[0].n))+'</b><span>About '+D(r.total)+' for your '+T+' ski day'+(T>1?'s':'')+', compared with '+D(r.base)+' at day tickets. That saves you '+D(Math.max(0,r.base-r.total))+'.</span></div><div class="pks">'+
r.items.map(function(o){return '<div class="pk"><div><b>'+esc(o.n)+'</b><small>'+cl(o.cover)+'</small>'+ext(buy(o.n),"See this pass")+'</div><b class="pkp">'+D(o.price)+'</b></div>'}).join("")+
(r.tickets.list.length?'<div class="pk"><div><b>Day tickets for the rest</b><small>'+cl(r.tickets.list)+'</small><span class="fine" style="display:block">Buy online ahead of time. That’s usually cheaper than the window price.</span></div><b class="pkp">'+D(r.tickets.cost)+'</b></div>':'')+'</div><p class="brow"><button class="btn ghost" id="qreset">Start over</button></p><p class="fine">Prices are early December 2026 adult prices. Pass coverage and blackout dates are best-effort, so confirm on the pass site before you buy.</p>'}
IN.pass=function(){var q=S.pq;
if(!q.open)return '<h2>Not sure which pass to get?</h2><p class="sub">Tell me the trips you want to take and I’ll suggest the best pass.</p><button class="btn" id="qopen">Help me find a pass</button>';
return '<h2>Which trips do you want to take?</h2><p class="sub">Pick each mountain and how many days you’ll ski there.</p><div class="pform">'+q.trips.map(function(x,i){return '<div class="prow">'+qsel(i,x.n)+'<span class="pdw"><input class="txt qd" type="number" min="1" max="60" data-i="'+i+'" value="'+x.d+'" aria-label="Days for trip '+(i+1)+'"><span>days</span></span>'+(q.trips.length>1?'<button class="btn dl qrm" data-i="'+i+'" aria-label="Remove trip '+(i+1)+'">✕</button>':'<span></span>')+'</div>'}).join("")+(q.trips.length<4?'<p style="margin:6px 0 0"><button class="chip" id="qadd">+ Add another trip</button></p>':'')+'</div>'+(q.done?'<div style="margin-top:18px">'+qresult()+'</div>':'<p style="margin-top:16px"><button class="btn" id="qgo">Find my best pass</button></p>')};
RES.pass=function(){return ''};
function pcalc(P,items){var t=0,det=[],mc=items.some(function(p){return p.mc});items.forEach(function(p){t+=p.loc?p.p:pp(p)});
P.forEach(function(x){var by=[],k=0;items.forEach(function(p){var c=p.cov(x.m,x.d);if(c>0){by.push(p.loc?"season pass":p.s);k+=c}});k=Math.min(x.d,k);t+=(x.d-k)*x.m.$*(mc&&MCS[x.m.n]?.5:1);det.push({n:x.m.n,d:x.d,k:k,by:by})});return{t:t,det:det}}
function stackHTML(P){var base=P.reduce(function(a,x){return a+x.d*x.m.$},0),seen={},prods=PRODS.slice();
P.forEach(function(x){var m=x.m;if(m.p==="E"||seen[m.n])return;seen[m.n]=1;prods.push({id:"loc"+m.n,s:m.n+" pass",n:m.n+" season pass (est.)",p:Math.round(m.$*(m.$>120?8:6.5)/10)*10,loc:1,cov:function(mm,d){return mm.n===m.n?d:0}})});
var bs=base;prods.forEach(function(p){bs=Math.min(bs,pcalc(P,[p]).t)});var out=[];
for(var i=0;i<prods.length;i++)for(var j=i+1;j<prods.length;j++){var A=prods[i],B=prods[j];if((A.fam&&A.fam===B.fam)||(A.loc&&B.loc))continue;var r=pcalc(P,[A,B]);if(r.t<bs-25&&r.t<Math.min(pcalc(P,[A]).t,pcalc(P,[B]).t)-25)out.push({a:A,b:B,t:r.t,det:r.det})}
out.sort(function(x,y){return x.t-y.t});
if(!out.length)return '<div class="save"><h3><i class=ic-puzzle></i> Pass stacker</h3>No two-pass combo beats your best single option. Add trips to other regions to see if a stack helps.</div>';
var top=out.slice(0,3),indy=top[0].a.id==="indy"||top[0].b.id==="indy";
return '<div class="save"><h3><i class=ic-puzzle></i> Pass stacker</h3><p class="fine" style="margin:0 0 6px">Two passes together can beat one. Best pairs for your plan:</p>'+top.map(function(s,i){var lines=s.det.map(function(d){var by=d.by.length?" ("+d.by.join(" + ")+")":"";return esc(d.n)+": "+d.k+" of "+d.d+" days"+by+(d.k<d.d?", "+(d.d-d.k)+" at tickets":"")}).join("<br>");
return '<div class="row"><span><i class=ic-puzzle></i></span><div><b>'+esc(s.a.s)+' + '+esc(s.b.s)+'</b>'+(i?'':'<span class="tag g">Best</span>')+'<small>Saves '+D(bs-s.t)+' vs. the best single option<br>'+lines+'</small></div><b>'+D(s.t)+'</b></div>'}).join("")+(indy?'<p class="fine">Indy+ often sells out. Join the waitlist on indyskipass.com.</p>':'')+'</div>'}
