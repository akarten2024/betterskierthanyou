/* WHAT THIS FILE DOES: Decides which page is shown when you click around (the 'router'), plus the gear quiz. */
/* ===== draw / routing ===== */
var DR={cal:"days",size:"size",where:"where"};
function draw(t){if(t==="mtn"){$("mtnbox").innerHTML=mtnHTML();return}if(t==="kit")return quiz();if(t==="size"){$("sizebox").innerHTML=sizeHTML();sizeRes();return}if(t==="days"||t==="map"){$("res-"+t).innerHTML=RES[t]();return}
if(t==="free"){return}
var i=$("in-"+t),r=$("res-"+t);if(i)i.innerHTML=IN[t]();if(r)r.innerHTML=RES[t]();if(t==="trip"){renderBox();$("in-cost").innerHTML=IN.cost();$("res-loc").innerHTML=RES.loc();showStep()}if(t==="pass"){renderOwn();renderCmp()}}
var VIEWS=["plan","pass","gear","mtn"];
function go(v,sub){var home=v==="home";document.body.classList.toggle("ishome",home);if(home)v="plan";S.view=home?"home":v;if(sub){var p=sub.split(":");S.sub[p[0]]=p[1]}if(!S.trip.picked&&S.sub.plan!=="book"&&S.step>1){S.sub.plan="trip";S.step=1}
document.querySelectorAll(".homeonly").forEach(function(e){e.style.display=home?"":"none"});var mn=document.querySelector("main");if(mn)mn.style.display=home?"none":"";VIEWS.forEach(function(x){$("v-"+x).classList.toggle("on",x===v)});
document.querySelectorAll("[data-nav]").forEach(function(b){var n=b.dataset.nav;b.classList.toggle("on",(n===v&&!home)&&(b.parentNode.classList.contains("dnav")||b.parentNode.classList.contains("bbar")))});
document.querySelectorAll(".subs").forEach(function(g){});
["plan","gear"].forEach(function(g){var cur=S.sub[g];document.querySelectorAll('[data-sub^="'+g+':"]').forEach(function(b){b.classList.toggle("on",b.dataset.sub===g+":"+cur)});["trip","find","where","days","map","free","book","kit","rb","size"].forEach(function(s){var e=$("s-"+g+"-"+s);if(e)e.classList.toggle("on",s===cur)})});
if(v==="plan"){if(S.sub.plan==="book")S.step=3;else if(S.sub.plan==="trip"&&S.step===3)S.step=1;var tb=document.querySelector('[data-sub="plan:trip"]');if(tb&&S.sub.plan==="book")tb.classList.add("on");var s=S.sub.plan;draw(s)}
if(v==="mtn")draw("mtn");if(v==="pass")draw("pass");if(v==="gear"){var g=S.sub.gear;draw(g)}
window.scrollTo(0,0)}

/* Kit quiz */
var NAMES={boots:"Ski boots",skis:"Skis + bindings",helmet:"Helmet",goggles:"Goggles",jacket:"Jacket",pants:"Ski pants",base:"Base layer",gloves:"Gloves",socks:"Ski socks"};
var ICON={boots:"",skis:"",helmet:"",goggles:"",jacket:"",pants:"",base:"",gloves:"",socks:""};
var P={boots:[180,250,450],skis:[350,250,560],helmet:[50,80,150],goggles:[40,60,120],jacket:[90,140,300],pants:[70,110,230],base:[30,45,80],gloves:[25,40,80],socks:[12,18,28]};
var PICK={boots:["Rossignol Evo 70","Nordica The Cruise","Atomic Hawx Magna 80"],skis:["","Nordica Steadfast 75","Atomic Maven 84"],helmet:["Giro Ratio MIPS","Smith Method MIPS","Smith Vantage 2 MIPS"],goggles:["Goodr Snow G","Salomon Sentry Prime Sigma","Smith I/O Mag ChromaPop"],jacket:["REI Co-op Powderbound","REI Co-op First Chair GTX","Arc’teryx Sabre"]};
var LINK={boots:[["https://switchbacktravel.com/best-ski-boots-beginners","Boot guide"]],skis:[["https://gearjunkie.com/winter/skiing/best-skis-beginners","Ski guide"]],helmet:[["https://gearjunkie.com/winter/skiing/best-ski-helmets","Helmet guide"]],goggles:[["https://gearjunkie.com/winter/best-ski-goggles","Goggle guide"]],jacket:[["https://www.rei.com/learn/expert-advice/best-ski-jackets-for-men.html","Men’s jackets"],["https://www.rei.com/learn/expert-advice/best-ski-jackets-women.html","Women’s jackets"]]};
var TN=["Scrappy","Smart","Dialed"],TE=["","",""];
var QS=[{k:"b",h:"Boots matter most, so save a little elsewhere.",q:"What’s your budget?",o:[["Around $500","Scrappy",0,""],["Around $1,000","Smart",1,""],["Around $2,000","Dialed",2,""]]},{k:"f",h:"Not sure you’ll love it? Rent first!",q:"How often will you ski?",o:[["My first trip","Not sure yet","first",""],["A few days a year","Casual","few",""],["Most weekends","I’m hooked","lots",""]]},{k:"o",h:"Last one!",q:"Skis: rent or buy?",o:[["Rent for now","Saves the most","rent",""],["Buy a pair","If you ski often","buy",""],["Not sure","Pip decides","auto",""]]}];
var qs=0,qa={};
function quiz(){var b=$("kitbox");if(qs>=QS.length){var t=qa.b,first=qa.f==="first",rent=t===0||qa.o==="rent"||first||(qa.o==="auto"&&qa.f!=="lots"&&t<2),sum=0,h="";
Object.keys(NAMES).forEach(function(k){var ic=ICON[k],n=NAMES[k],p=P[k][t],s="",l="",r=0;
if(k==="skis"&&rent){ic="";n="Ski rental";p=first?180:105;s="3-day rental"+(first?" of skis and boots":", about $35 a day");r=1}
else if(k==="boots"&&first)return;else{if(PICK[k]&&PICK[k][t])s="Try: <b>"+PICK[k][t]+"</b>";l=(LINK[k]||[]).map(function(x){return '<a class="lnk" href="'+x[0]+'" target="_blank" rel="noopener noreferrer">'+x[1]+' ↗</a>'}).join("")}
sum+=p;h+='<div class="row"><span>'+ic+'</span><div><b style="font-weight:600">'+n+'</b>'+(r?'<span class="tag">Rent</span>':'')+'<small>'+s+'</small>'+l+'</div><b>~'+D(p)+'</b></div>'});
b.innerHTML='<h2>'+TE[t]+' Your '+TN[t]+' kit</h2><div class="total">~'+D(sum)+'</div>'+h+pip("Tap a guide to see real picks. Budgets are targets, so check current prices.")+'<p class="fine">Links go to independent reviews from GearJunkie, Switchback Travel and REI.</p><button class="btn" id="rs">Start over</button>';$("rs").onclick=function(){qs=0;qa={};quiz()};return}
var Q=QS[qs];b.innerHTML='<h2>Build my first kit</h2>'+pip(Q.h)+'<h3 style="margin:0 0 12px;font-size:1.35rem;font-weight:700">'+Q.q+'</h3><div class="opts">'+Q.o.map(function(o,i){return '<button class="opt" data-i="'+i+'"><span class="em">'+o[3]+'</span><span>'+o[0]+'<small>'+o[1]+'</small></span></button>'}).join("")+'</div>'+(qs?'<p><button class="chip" id="bk">← Back</button></p>':'');
b.querySelectorAll(".opt").forEach(function(el){el.onclick=function(){qa[Q.k]=Q.o[+el.dataset.i][2];qs++;quiz()}});if(qs)$("bk").onclick=function(){qs--;quiz()}}
