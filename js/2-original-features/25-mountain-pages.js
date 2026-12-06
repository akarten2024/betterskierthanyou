/* WHAT THIS FILE DOES: A page for each mountain, plus the popular-mountains grid on the home page. */
/* ===== mountain pages, home grid, share buttons ===== */
var MPART=[[2,0,"Couple"],[2,2,"Family of 4"],[4,0,"4 friends"]];
S.mtn="Vail";S.mpi=1;S.mback=null;
function openMt(n,fromv){if(fromv!==false){S.mback={v:S.view,sub:S.sub.plan,step:S.step}}S.mtn=n;go("mtn")}
function mtnEst(M,P){var o={m:M,solo:0,share:1,from:"",arr:"",dep:"",stay:3,days:3,people:P[0],kids:P[1],trav:0,miles:0,tp:"none",ticket:1,lodge:1,gear:1,lunch:0,lesson:0},c=tcalc(o),n=P[0]+P[1],rows=[],tr=0;
c.it.forEach(function(x,i){if(i===2)return;rows.push([x[1].replace(/ \(kids about 60%\)/,""),x[2]])});var tot=c.tot-c.it[2][2];return{rows:rows,tot:tot,n:n}}
function mtnHTML(){var M=mfind(S.mtn),P=MPART[S.mpi],E=mtnEst(M,P),q=encodeURIComponent(M.n),pn=pnote(M),cov=PRODS.filter(function(p){return p.cov(M,3)>0}),
be=(M.p==="E"||M.p==="I")?Math.ceil(PASSP[M.p]/M.$):0,
sim=MT.filter(function(x){return x.n!==M.n&&(x.s===M.s||(x.r===M.r&&x.p===M.p&&x.c===M.c))}).sort(function(a,b){return(b.s===M.s)-(a.s===M.s)||(b.p===M.p)-(a.p===M.p)||b.$-a.$}).slice(0,4),
bk=crumbHTML(M);
return bk+'<div class="card"><div class="mh"><div><p class="eyebrow dk" style="margin:0">'+esc(RG[M.r]||"")+' · '+esc(M.c)+'</p><h1>'+esc(M.n)+'</h1><small>'+esc(SN[M.s]||M.s)+(TT[M.n]?' · '+esc(TT[M.n]):'')+'</small></div><div><span class="pcb '+M.p+'">'+plab(M)+'</span></div></div>'+
'<div class="mtiles"><div><span>Adult day ticket</span><b>about '+D(M.$)+'</b><small><a class="tl" href="'+esc(turl(M))+'" target="_blank" rel="noopener">See live prices on the official site ↗</a></small></div><div><span>Best time to go</span><b style="font-size:17px;line-height:1.3">'+esc(bestTime(M))+'</b></div><div><span>Season pass</span><b style="font-size:17px;line-height:1.3">'+(M.p==="-"?'No big pass. Check local and Indy options.':esc(plab(M))+' Pass'+(be?'<small style="display:block;font-weight:400">pays off after about '+be+' days here</small>':''))+'</b></div></div>'+
(pn.l?'<div class="pnb"><b>Pass access</b><span>'+esc(pn.l)+'</span></div>':'')+'</div>'+
'<div class="mcols" style="margin-top:20px"><div class="card"><h2 style="margin:0">What a trip costs</h2><p class="sub" style="margin:4px 0 10px">3 ski days, budget lodging, rental gear, before travel.</p><div class="seg">'+MPART.map(function(x,i){return '<button class="chip'+(i===S.mpi?' on':'')+'" data-mpart="'+i+'">'+x[2]+'</button>'}).join("")+'</div><table class="gtab">'+E.rows.map(function(r){return '<tr><td>'+esc(r[0])+'</td><td>'+D(r[1])+'</td></tr>'}).join("")+'<tr class="t"><td>Whole group</td><td>'+D(E.tot)+'</td></tr><tr class="t"><td>Per person</td><td>'+D(E.tot/E.n)+'</td></tr></table><div class="brow"><button class="btn" data-mplan="1">Plan a trip to '+esc(M.n)+'</button></div><p class="fine">Kids are priced at about 60% of an adult ticket. You can change everything in the planner.</p></div>'+
'<div class="card"><h2 style="margin:0">Which passes get you in</h2>'+(cov.length?'<div style="margin-top:8px">'+cov.map(function(p){return '<div class="row"><div><b>'+esc(p.n)+'</b><small>'+D(p.p)+' for the season</small></div></div>'}).join("")+'</div>':'<p class="sub">No major multi-resort pass covers this mountain. A day ticket or the mountain’s own pass is the way in.</p>')+
'<p class="lab" style="margin-top:14px">Before you go</p>'+ext(turl(M),'Official site and ticket prices')+ext("https://www.google.com/search?q="+q+"+snow+report","Snow report")+ext("https://www.google.com/search?q="+q+"+ski+lodging","Lodging near "+esc(M.n))+ext("https://www.google.com/search?q="+q+"+trail+map","Trail map")+'</div></div>'+
(sim.length?'<p class="lab" style="margin-top:24px">Similar mountains</p><div class="pgrid">'+sim.map(pmCard).join("")+'</div>':'')}
function pmCard(m){return '<button class="pm" data-p="'+m.p+'" data-mtn="'+esc(m.n)+'"><span class="pmh"><i>'+D(m.$)+'</i><em>adult day ticket</em></span><b>'+esc(m.n)+'</b><small>'+esc(SN[m.s]||m.s)+'</small><span class="pcb '+m.p+'" style="align-self:flex-start;margin-top:6px">'+plab(m)+'</span><span class="pmp">See the trip cost</span></button>'}
(function(){var POP=["Vail","Breckenridge","Park City","Killington","Jackson Hole","Mammoth Mountain","Steamboat","Stowe"],e=document.getElementById("popm");if(!e)return;
e.innerHTML=POP.map(function(n){return MT.filter(function(m){return m.n===n})[0]}).filter(Boolean).map(pmCard).join("")})();
document.addEventListener("click",function(e){var t=e.target,x;
if(x=t.closest("[data-mtn]")){openMt(x.dataset.mtn);return}
if(t.closest("[data-mback]")){var b=S.mback;if(b&&b.v==="home")go("home");else if(b){if(b.step)S.step=b.step;go(b.v,b.v==="plan"&&b.sub?"plan:"+b.sub:null)}else go("home");return}
if(x=t.closest("[data-mpart]")){S.mpi=+x.dataset.mpart;draw("mtn");return}
if(t.closest("[data-mplan]")){var M=mfind(S.mtn),P=MPART[S.mpi];Object.assign(S.trip,{mt:M.n,picked:1,cn:M.c,st:"All",q:"",solo:0,people:P[0],kids:P[1],days:3,stay:3,arr:"",dep:""});setStep(2);return}
var id=t.closest("button")&&t.closest("button").id;
if(id==="tcopy3"){clip(groupMsg(),"Message copied. Paste it into your group chat.");return}
if(id==="tshare"){var m=groupMsg();if(navigator.share){navigator.share({title:"Ski trip to "+mfind(S.trip.mt).n,text:m}).catch(function(){})}else clip(m,"Message copied. Paste it into your group chat.");return}
});
