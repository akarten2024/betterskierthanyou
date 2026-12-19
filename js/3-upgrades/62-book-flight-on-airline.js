/* WHAT THIS FILE DOES: "Book" buttons for the flights you picked, on the Book it page's Flight box. Clicking one asks
   netlify/functions/flight.js (?book=1) where that exact flight is sold (from Google Flights, through SerpApi), then
   opens the airline's own site in a new tab with that flight already chosen, ready to pay. If the airline doesn't sell
   it directly, it opens the cheapest seller instead. Each flight (there and back) is booked on its own, as a one-way
   ticket, since they can be on different airlines. Once a confirmation number is saved, the box keeps "Manage on". */

var FLBUY={};
function flBuyLegs(){var T=S.trip,legs=T.ftype==="ow"?["to"]:["to","bk"];if(T.fcn)return[];
  return legs.map(function(leg){var l=legObj(leg)||{},d=legDate(leg),ro=legRoute(leg);
    return l.al&&l.al!=="XX"&&l.no&&d&&ro&&ro[0]&&ro[1]?{leg:leg,al:l.al,no:l.no,d:d,f:ro[0],t:ro[1]}:null}).filter(Boolean)}
function flBuyHTML(){var L=flBuyLegs();if(!L.length)return"";
  return'<div class="flbuy">'+L.map(function(x){var st=FLBUY[x.leg]||"";
    return'<button type="button" class="btn sm" data-flbuy="'+x.leg+'"'+(st==="load"?' aria-busy="true" disabled':'')+'>'+(st==="load"?"Opening "+esc(alName(x.al))+"…":(L.length>1?"Book "+esc(alName(x.al))+" flight "+(x.leg==="to"?"there":"back"):"Book on "+esc(alName(x.al)))+" ↗")+'</button>'}).join("")+
    '<p class="fine flbuymsg" role="status">'+esc(FLBUY.msg||"Opens the airline’s site with your flight already picked. Each flight is a one-way ticket, and the price can change until you pay.")+'</p></div>'}
/* Put the buttons into the Flight box on Book it, above the other links. */
(function(o){RES.book=function(){var h=o();try{var b=flBuyHTML();if(!b)return h;var i=h.indexOf('<section class="bx" data-k="flt">');if(i<0)return h;
  var e=h.indexOf("</section>",i),j=h.indexOf('<div class="bxl">',i);var at=j>-1&&j<e?j:e;return h.slice(0,at)+b+h.slice(at)}catch(x){return h}}})(RES.book);

function flBuyOpen(w,o){if(!o.post){w.location.href=o.url;return}
  var d=w.document;d.open();d.write('<!DOCTYPE html><title>Opening…</title><p style="font:16px system-ui;padding:24px">Opening '+esc(o.who||"the airline")+'…</p>');d.close();
  var f=d.createElement("form");f.method="POST";f.action=o.url;
  new URLSearchParams(o.post).forEach(function(v,k){var i=d.createElement("input");i.type="hidden";i.name=k;i.value=v;f.appendChild(i)});d.body.appendChild(f);f.submit()}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-flbuy]");if(!b)return;e.preventDefault();
  var x=flBuyLegs().filter(function(y){return y.leg===b.dataset.flbuy})[0];if(!x||FLBUY[x.leg]==="load")return;
  var w=window.open("about:blank","_blank");/* opened now, while the click counts, so pop-up blockers allow it */
  if(w){try{w.document.write('<!DOCTYPE html><title>Opening…</title><p style="font:16px system-ui;padding:24px">Finding your '+esc(alName(x.al))+' flight…</p>')}catch(z){}}
  FLBUY[x.leg]="load";FLBUY.msg="";draw("book");
  var url="/.netlify/functions/flight?book=1&from="+encodeURIComponent(x.f.replace(/\//g,","))+"&to="+encodeURIComponent(x.t.replace(/\//g,","))+"&d="+x.d+"&al="+x.al+"&no="+x.no;
  fetch(url).then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok,j:j}})}).then(function(res){
    var o=res.ok&&res.j.options&&res.j.options[0];delete FLBUY[x.leg];
    if(o&&w&&!w.closed){FLBUY.msg=o.own?"Opened "+o.who+" in a new tab.":"Opened "+o.who+" in a new tab ("+alName(x.al)+" doesn’t sell this one directly).";flBuyOpen(w,o)}
    else{if(w)w.close();FLBUY.msg=o?"Your browser blocked the new tab. Allow pop-ups for this site and try again.":(res.j&&res.j.msg)||"Couldn’t find where to book this flight right now. Try again, or search for it on the airline’s site."}
    draw("book")}).catch(function(){delete FLBUY[x.leg];if(w)w.close();FLBUY.msg="Couldn’t reach the flight service. Try again in a moment.";draw("book")})});
