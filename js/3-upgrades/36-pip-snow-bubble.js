/* WHAT THIS FILE DOES: Pip's speech bubble announcing a random resort's snowfall. */
/* ===== hero Pip announces a random resort's snowfall ===== */
function hbFetch(){var A=SNOWAREAS,key="bsty-snow9:all2";try{var c=JSON.parse(sessionStorage.getItem(key)||"null");if(c&&Date.now()-c.t<1800000)return Promise.resolve(c.d)}catch(e){}
var url="https://api.open-meteo.com/v1/forecast?latitude="+A.map(function(a){return a[2]}).join(",")+"&longitude="+A.map(function(a){return a[3]}).join(",")+"&daily=snowfall_sum&past_days=7&forecast_days=1&timezone=auto";
var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},12000);
return fetch(url,{signal:ctl.signal}).then(function(r){clearTimeout(tm);if(!r.ok)throw 0;return r.json()}).then(function(j){var arr=Array.isArray(j)?j:[j],out=[];
var now=Date.now();arr.forEach(function(o,i){var v=(o.daily&&o.daily.snowfall_sum)||[],tt=(o.daily&&o.daily.time)||[],t=0,k;for(k=0;k<7;k++)t+=typeof v[k]==="number"?v[k]:0;if(A[i]){out.push({n:A[i][0],s:A[i][1],cm:t});
  /* the same numbers go into the snow check's saved copy, so Pip's bubble and the snow report always agree */
  if(v.length>=7)try{sessionStorage.setItem("bsty-snow9:"+A[i][0],JSON.stringify({t:now,d:{v:v.slice(0,7).map(function(x){return typeof x==="number"?x:0}),t:tt.slice(0,7)}}))}catch(e){}}});
if(!out.length)throw 0;try{sessionStorage.setItem(key,JSON.stringify({t:now,d:out}))}catch(e){}return out})}
(function(){var hero=document.getElementById("hero"),pip=hero&&hero.querySelector(".hpipbig");if(!pip)return;
var b=document.createElement("button");b.type="button";b.className="hbub";b.setAttribute("data-snowgo","1");b.hidden=true;b.setAttribute("aria-live","polite");hero.appendChild(b);
function place(){if(b.hidden)return;var h=hero.getBoundingClientRect(),q=pip.getBoundingClientRect();b.style.right=Math.max(8,Math.round(h.right-q.right-6))+"px";b.style.bottom=Math.round(h.bottom-q.top+6)+"px";b.style.left="auto"}
function show(t,sub,pick){b.innerHTML='<span>'+esc(t)+'</span><small>'+esc(sub)+'</small>';if(pick)b.setAttribute("data-snowpick",pick);else b.removeAttribute("data-snowpick");b.hidden=false;hero.classList.add("has-hb");place()}
window.addEventListener("resize",place);setTimeout(place,600);
var list=[],idx=0,timer=0,hov=0;
function fmt(cm){var i=sn9in(cm);return(i>=10?Math.round(i):i.toFixed(1))}
function next(){if(hov||!list.length)return;var x=list[idx++%list.length];b.classList.remove("flip");void b.offsetWidth;b.classList.add("flip");show(fmt(x.cm)+" inches fell this past week at "+x.n+" ("+x.s+")!","Click here to see "+x.n+"'s snow report",x.n)}
b.addEventListener("mouseenter",function(){hov=1});b.addEventListener("mouseleave",function(){hov=0});b.addEventListener("focus",function(){hov=1});b.addEventListener("blur",function(){hov=0});
hbFetch().then(function(all){var good=all.filter(function(x){return sn9in(x.cm)>=3});if(good.length<3)good=all.filter(function(x){return sn9in(x.cm)>=1});
if(!good.length){show("It has been a quiet week for snow.","Click here to check a resort");return}
for(var i=good.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=good[i];good[i]=good[j];good[j]=t}
list=good;next();if(list.length>1&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)timer=setInterval(next,8000)}).catch(function(){show("Ready for a ski trip? See how much snow your resort got this week.","Click here to check a resort")})})();
