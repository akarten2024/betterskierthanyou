/* WHAT THIS FILE DOES: Clicks on the passes page. */
/* ===== simple passes page ===== */
document.addEventListener("click",function(e){var t=e.target,x,q=S.pq;
if(x=t.closest("[data-own]")){var k=x.dataset.own,ix=S.own.findIndex(function(o){return o.k===k});if(ix>-1)S.own.splice(ix,1);else{var o=oinfo(k);S.own.push({k:k,h:1,nm:o[1],paid:o[2]})}LS.set("bsty-own",S.own);renderOwn();return}
var id=t.closest("button")&&t.closest("button").id;
if(id==="qopen"){q.open=1;q.done=0;q.trips=[{n:S.trip.picked?S.trip.mt:"Vail",d:3}];draw("pass");return}
if(id==="qadd"){var have=q.trips.map(function(y){return y.n}),nm=MT.filter(function(m){return have.indexOf(m.n)<0&&m.c==="United States"&&m.p!=="-"})[0];if(nm){q.trips.push({n:nm.n,d:3});q.done=0;draw("pass")}return}
if(t.closest(".qrm")){q.trips.splice(+t.closest(".qrm").dataset.i,1);q.done=0;draw("pass");return}
if(id==="qgo"){q.done=1;draw("pass");return}
if(id==="qreset"){q.open=0;q.done=0;draw("pass");return}
});
document.addEventListener("change",function(e){var t=e.target;
if(t.classList&&t.classList.contains("qsel")){S.pq.trips[+t.dataset.i].n=t.value;if(S.pq.done)draw("pass")}
if(t.classList&&t.classList.contains("qd")){S.pq.trips[+t.dataset.i].d=clamp(+t.value||1,1,60);if(S.pq.done)draw("pass")}});

document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".hpipbig"))openChat()});document.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("hpipbig")){e.preventDefault();openChat()}});
