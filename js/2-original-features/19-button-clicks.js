/* WHAT THIS FILE DOES: Reacts to clicks and typing across the site (first batch). */
/* ===== events ===== */
function setChip(t,k,v){var x=S[t];x[k]=(v!==""&&!isNaN(v)&&k!=="mt"&&k!=="q"&&k!=="tp"&&k!=="reg"&&k!=="pf"&&k!=="cn"&&k!=="a")?+v:v}
document.addEventListener("click",function(e){var t=e.target;
var gs=t.closest("[data-gosub]");if(gs){var gp=gs.dataset.gosub.split(":");if(gs.dataset.gosub==="plan:trip"){setStep(1);return}go(gp[0],gs.dataset.gosub);return}
var nv=t.closest("[data-nav]");if(nv){go(nv.dataset.nav);return}
var sb=t.closest("[data-sub]");if(sb){go(S.view,sb.dataset.sub);return}
var pr=t.closest(".pre");if(pr){S.trip.stay=+pr.dataset.s;S.trip.days=+pr.dataset.d;if(S.trip.arr)S.trip.dep=addDays(S.trip.arr,S.trip.stay-1);draw("trip");return}
var sp=t.closest("[data-step]");if(sp){setStep(+sp.dataset.step);return}
var c=t.closest(".chip");if(c&&c.dataset.t){setChip(c.dataset.t,c.dataset.k,c.dataset.v);var tt=c.dataset.t;if(tt==="trip"&&c.dataset.k==="days"){}draw(DR[tt]||tt);return}
var m=t.closest(".mt");if(m){S.trip.mt=m.dataset.m;S.trip.picked=1;S.trip.open=0;draw("trip");return}
var mcb=t.closest("[data-mc]");if(mcb){var v0=mcb.dataset.mc;S.map=v0==="World"?{lv:"world",cont:"",cty:""}:{lv:"cont",cont:v0,cty:""};draw("map");return}
var ctb=t.closest("[data-ct]");if(ctb){var cn0=ctb.dataset.ct;S.map={lv:"cty",cont:contOf(cn0),cty:cn0};if(S.view==="plan"&&S.sub.plan==="trip"){S.trip.cn=cn0;S.trip.st="All";S.trip.reg="All";S.trip.q="";draw("trip")}else draw("map");return}
var st=t.closest(".mp.has,.chip[data-st]");if(st){var sv=st.dataset.st,s1=sv.split("|")[0],fm=MT.filter(function(x){return x.s===s1})[0];S.trip.st=sv;S.trip.cn=fm.c;S.trip.reg="All";S.trip.pf="All";S.trip.q="";S.trip.mt=fm.n;S.trip.picked=1;S.trip.open=1;setStep(1);return}
var st_old=t.closest(".mp.has");if(st_old){S.trip.st=st.dataset.st;S.trip.cn=MT.filter(function(x){return x.s===st.dataset.st})[0].c;S.trip.reg="All";S.trip.pf="All";S.trip.q="";var f=MT.filter(function(x){return x.s===st.dataset.st})[0];S.trip.mt=f.n;S.trip.picked=1;setStep(1);return}
var pl=t.closest("[data-plan]");if(pl){var w=S.where;Object.assign(S.trip,{days:w.days,people:w.people,kids:0,lodge:w.lodge,gear:w.gear});S.trip.mt=pl.dataset.plan;S.trip.picked=1;S.trip.open=0;S.trip.cn=mfind(pl.dataset.plan).c;S.trip.st="All";S.trip.q="";S.step=2;go("plan","plan:trip");return}
var q=t.closest(".pqa");if(q){S.pass.plan.push({n:q.dataset.m,d:3});draw("pass");return}
var rm=t.closest(".prm");if(rm){S.pass.plan.splice(+rm.dataset.i,1);draw("pass");return}
var ld=t.closest("[data-load]");if(ld){var it=tget()[+ld.dataset.load],o=it&&dec(it.code);if(o){TMSG="Loaded "+it.name+".";applyTrip(o)}return}
var dl=t.closest("[data-del]");if(dl){var L=tget();L.splice(+dl.dataset.del,1);LS.set(TK,L);TMSG="Deleted.";renderBox();return}
var od=t.closest("[data-odel]");if(od){S.own.splice(+od.dataset.odel,1);LS.set("bsty-own",S.own);draw("pass");return}
var sd=t.closest("[data-sdel]");if(sd){S.season.logs.splice(+sd.dataset.sdel,1);LS.set("bsty-season",S.season.logs);draw("season");return}
var sg=t.closest(".sg");if(sg){say(sg.dataset.q);return}
var bt=t.closest("button");switch(bt&&bt.id?bt.id:t.id){
case"padd":var n=S.pass.am||(MS.filter(function(x){return S.pass.as==="All"||x.s===S.pass.as})[0]||{}).n;if(n){S.pass.plan.push({n:n,d:S.pass.ad});draw("pass")}break;
case"oadd":addOwn();draw("pass");break;
case"pmore":S.pass.more=S.pass.more?0:1;$("res-pass").innerHTML=RES.pass();break;
case"tsave":var nm=($("tname").value||"").trim()||mfind(S.trip.mt).n+" trip",L2=tget();L2.push({name:nm.slice(0,40),code:enc()});if(L2.length>20)L2.shift();LS.set(TK,L2);TMSG="Saved on this device.";renderBox();break;
case"tcopy":clip(enc(),"Share code copied.");break;
case"tcopy2":clip(LAST,"Summary copied.");break;
case"tload":var o2=dec($("tin").value);if(o2){TMSG="You joined this trip. Set your home airport to see your own cost.";applyTrip(o2,true)}else $("tmsg").textContent="That code didn’t work. Check that you pasted all of it.";break;
case"sadd":var nn=($("sm").value||"").trim(),mm=MT.filter(function(x){return x.n.toLowerCase()===nn.toLowerCase()})[0];if(!mm){$("smsg").textContent="Pick a mountain from the list.";break}S.season.logs.push({n:mm.n,d:$("sd").value||"",c:Math.max(0,+$("sc").value||0),v:Math.max(0,+$("sv").value||0)});S.season.logs.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});LS.set("bsty-season",S.season.logs);draw("season");break;
case"theme":setTheme(effTheme()==="dark"?"light":"dark");break;
case"cur":CUR=CUR==="CAD"?"USD":"CAD";LS.set("bsty-cur",CUR);$("cur").textContent=CUR;go(S.view,null);break;
case"banx":$("ban").style.display="none";LS.set("bsty-ban",1);break;
case"askpip":case"pipbtn":case"pipfab":openChat();break;
case"chx":$("chat").classList.remove("on");document.body.classList.remove("chaton");break;
case"tourbtn":startTour();break;
case"tn":tourNext();break;case"ts":endTour();break}
});
document.addEventListener("input",function(e){var t=e.target,k=t.dataset&&t.dataset.k,g=t.dataset&&t.dataset.t;
if(g&&k&&(t.type==="range"||t.type==="number")){S[g][k]=+t.value||0;var o=$("o-"+g+k);if(o)o.textContent=OUT[k]?OUT[k](+t.value):t.value;
if(g==="trip"){$("res-trip").innerHTML=RES.trip();var c=$("tcode");if(c)c.value=enc()}else if(g==="where")$("res-where").innerHTML=RES.where();else if(g==="rb")$("res-rb").innerHTML=RES.rb();else if(g==="size"){if(k==="hi")S.size.h=+t.value*2.54;if(k==="fi")S.size.foot=+t.value*2.54;sizeRes()}return}
if(t.id==="mq"){S.trip.q=t.value;$("mlist").innerHTML=mlist();return}
if(t.id==="ad")S.pass.ad=clamp(+t.value||1,1,60);
if(t.classList&&t.classList.contains("pd")){S.pass.plan[+t.dataset.i].d=+t.value||0;$("res-pass").innerHTML=RES.pass()}
if(t.id==="spc"){S.season.pc=Math.max(0,+t.value||0);LS.set("bsty-passcost",S.season.pc);$("res-season").innerHTML=RES.season()}});
document.addEventListener("change",function(e){var t=e.target,v=t.value;
if(t.id==="cn"){S.trip.cn=v;S.trip.st="All";S.trip.reg="All";S.trip.q="";S.trip.mt=(MT.filter(function(m){return m.c===v})[0]).n;S.trip.picked=0;draw("trip")}
if(t.id==="st"){S.trip.st=v;draw("trip")}
if(t.id==="mcty"){S.map=v?{lv:"cty",cont:contOf(v),cty:v}:{lv:"world",cont:"",cty:""};draw("map")}
if(t.id==="hs"){S.pass.home=v;draw("pass")}
if(t.id==="as"){S.pass.as=v;S.pass.am="";draw("pass")}
if(t.id==="am")S.pass.am=v;
if(t.id==="otype"){S.oform.k=v;renderOwn();return}
if(t.id==="odays"){S.oform.n=+v||1}
if(t.id==="omt"){S.oform.m=v}
if(t.classList&&t.classList.contains("opaid")){S.own[+t.dataset.i].paid=Math.max(0,+v||0);LS.set("bsty-own",S.own);renderOwn()}
if(t.classList&&t.classList.contains("oh")){S.own[+t.dataset.i].h=clamp(+v||1,1,8);LS.set("bsty-own",S.own);renderOwn()}
if(t.id==="calm"){S.trip.mt=v;draw("days")}});
