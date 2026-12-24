/* WHAT THIS FILE DOES: Nothing in the trip planner is picked for you (owner's request, Dec 24, 2026). A new trip
   starts with an empty list of choices (S.trip.chosen, see isSet in 01). Transportation, rental car, airport
   shuttle, lodging, lift tickets, gear, lessons and beginner extras each stay "Not set" until the visitor taps a
   choice, and anything not set adds $0 to the trip cost and shows "Not set" in the cost breakdown.
   Something already booked (flights or lodging typed in) always counts as picked. */
(function(){
/* remember a choice the moment it is tapped (runs before the buttons' own handlers) */
document.addEventListener("click",function(e){var t=e.target,b;if(!t.closest)return;
  if(t.closest("[data-trv]"))setPicked("trav");
  if(t.closest("[data-tkt]"))setPicked("tix");
  if(b=t.closest("[data-beg]")){setPicked("beg");if(+b.dataset.beg){setPicked("lesson");setPicked("gear")}}
  if((b=t.closest(".chip[data-t='trip'][data-k]"))&&PICKK[b.dataset.k])setPicked(PICKK[b.dataset.k]);
  if(b=t.closest("[data-lodg]")){e.preventDefault();S.trip.lodge=+b.dataset.lodg;setPicked("lodge");if(typeof sessSave==="function")sessSave();draw("trip");
    var nb=document.querySelector('[data-lodg="'+b.dataset.lodg+'"]');if(nb)try{nb.focus({preventScroll:true})}catch(x){}}},true);
/* Pip setting travel from a typed answer */
if(typeof pipApply==="function")(function(o){pipApply=function(p){if(p&&p.travel)setPicked("trav");return o.apply(this,arguments)}})(pipApply);

/* the cost: leave out anything not picked */
(function(o){tsettings=function(){var x=o.apply(this,arguments),s=S.trip,bk=x.bk||{};
  var ns={trav:!isSet("trav")&&!(bk.fPer>0),lodge:!isSet("lodge")&&!bk.lodge,tix:!isSet("tix")&&!s.spass&&!(S.own&&S.own.length),gear:!isSet("gear")};
  if(!isSet("rc"))x.rc=0;if(!isSet("sh"))x.sh=0;if(ns.lodge)x.lodge=0;if(ns.gear)x.gear=0;if(!isSet("lesson"))x.lesson=0;
  x.ns=ns;return x}})(tsettings);
var NOTE="Not set. Pick this in the trip planner to add it to your cost.";
(function(o){tcalc=function(x){var c=o.apply(this,arguments);if(!x||!x.ns)return c;var ns=x.ns,hit={};
  c.it.forEach(function(r){var k=rowKey(r),off=(k==="tix"&&ns.tix)||(k==="lodge"&&ns.lodge)||(k==="travel"&&ns.trav)||(k==="gear"&&ns.gear);
    if(off){hit[k]=1;r[2]=0;r[3]=NOTE;r[5]=false;r[6]=0;r[7]=1}});
  if(hit.tix){c.fixT=0;c.px=0}if(hit.travel){c.fixF=0;c.fl=null}
  c.tot=c.it.reduce(function(a,r){return a+r[2]},0);
  c.mv=c.mv.filter(function(m){var i=m[0];return!((ns.tix&&/ic-ticket/.test(i))||(ns.lodge&&/ic-bed/.test(i))||(ns.trav&&/ic-car|ic-gift/.test(i))||(ns.gear&&/ic-tag/.test(i)))});
  c.sv=c.mv.reduce(function(a,m){return a+m[2]},0);return c}})(tcalc);
})();

/* Book it and the trip board: anything not picked shows as "Not set" with a Change button, not as a guessed choice
   (51 calls window.partsNS on its list of boxes) */
window.partsNS=function(X,s,M){try{var ns=(tsettings(M).ns)||{};
  function nsRow(k,wz,t,what){return{k:k,wz:wz,t:t,sel:"Not set",sub:"Pick "+what+" in the trip planner to add it to your trip and cost.",cost:0,links:[]}}
  var out=[];
  if(s.stay>1&&ns.lodge&&!X.some(function(x){return x.k==="lodge"}))out.push(nsRow("lodge",5,"Where you’re staying","where you’ll stay"));
  X.forEach(function(x){
    if(ns.trav&&(x.k==="flt"||x.k==="bus"||x.k==="drive"||x.k==="car"||x.k==="shuttle")){if(!out.some(function(y){return y.k==="trav"}))out.push(nsRow("trav",4,"Getting there","how you’re getting there"));return}
    if(ns.tix&&x.k==="tix"){out.push(nsRow("tix",6,"Ski pass","how you’ll pay for lift tickets"));return}
    out.push(x)});
  /* flying: a "Not set" box for the rental car and shuttle, right after the flight and any car already picked */
  var fi=-1;out.forEach(function(x,i){if(x.k==="flt"||x.k==="car"||x.k==="shuttle")fi=i});
  if(fi>-1&&!ns.trav){var add=[];if(!isSet("rc"))add.push(nsRow("car",4,"Rental car","whether you want a rental car"));if(!isSet("sh"))add.push(nsRow("shuttle",4,"Airport shuttle","whether you want an airport shuttle"));
    var ci=-1;out.forEach(function(x,i){if(x.k==="flt"||x.k==="car")ci=i});out.splice.apply(out,[ci+1,0].concat(add.filter(function(a){return a.k==="car"})));
    fi=-1;out.forEach(function(x,i){if(x.k==="flt"||x.k==="car"||x.k==="shuttle")fi=i});out.splice.apply(out,[fi+1,0].concat(add.filter(function(a){return a.k==="shuttle"})))}
  return out}catch(e){return X}};
/* the booking list itself: no rental car or shuttle until picked */
if(typeof bkPlan==="function")(function(o){bkPlan=function(){var P=o.apply(this,arguments);try{if(P&&P.items)P.items=P.items.filter(function(i){return!((i.id==="car"&&!isSet("rc"))||(i.id==="shuttle"&&!isSet("sh")))})}catch(e){}return P}})(bkPlan);

/* Shared trip links carry which choices were picked, so a friend sees the same "Not set" items and the same cost.
   Links made before this change have nothing here, so everything in them counts as picked. */
(function(){if(typeof TE==="undefined"||typeof enc!=="function"||typeof dec!=="function")return;
var OK=["trav","rc","sh","lodge","tix","gear","lesson","beg"];TE.push("_ch");var at=TE.length-1;
(function(o){enc=function(){var c=S.trip.chosen;S.trip._ch=c?Object.keys(c).filter(function(k){return c[k]&&OK.indexOf(k)>-1}).join(","):"*";try{return o.apply(this,arguments)}finally{delete S.trip._ch}}})(enc);
(function(o){dec=function(t){var r=o.apply(this,arguments);if(!r)return r;r.chosen=null;try{var m=String(t).match(/SKI4-([A-Za-z0-9+\/=]+)/);if(m){var arr=JSON.parse(decodeURIComponent(escape(atob(m[1])))),v=arr[TF.length+TX.length+at];
  if(typeof v==="string"&&v!=="*"){var c={};v.split(",").forEach(function(k){if(OK.indexOf(k)>-1)c[k]=1});r.chosen=c}}}catch(e){}return r}})(dec);
})();
