/* WHAT THIS FILE DOES: When you pick a flight from Find flights, its price goes into "What your flights cost you",
   so the trip total uses it. Each flight remembers its own price (leg.p, one-way, one person, US dollars, from Google
   Flights via netlify/functions/flight.js), and the box is set to the flights you've picked added up: there + back,
   or there only for one way, plus any extra multi-city flights. Typing your own amount still works; picking another
   flight sets it again. Typing a flight number by hand forgets that flight's price. */
(function(o){okLeg=function(l){var r=o(l);r.p=okAmt((l||{}).p);r.pa=+(l||{}).pa>0?Math.round(+l.pa):0;return r}})(okLeg);
(function(o){xClean=function(x){var r=o(x);r.p=okAmt((x||{}).p);r.pa=+(x||{}).pa>0?Math.round(+x.pa):0;return r}})(xClean);

/* the flights you've picked, with their prices: [[label, price], ...] */
function fpLegs(){var r=rsAct(),t=S.trip.ftype,L=[];if(!r)return L;
  var has=function(l){return l&&l.p>0&&(l.no||l.al)};
  if(has(r.to))L.push([t==="mc"?"first flight":"there",r.to.p,r.to.pa]);
  if(t!=="ow"&&t!=="mc"&&has(r.bk))L.push(["back",r.bk.p,r.bk.pa]);
  if(t==="mc")(S.trip.xl||[]).forEach(function(x,i){if(has(x))L.push(["flight "+(i+2),x.p,x.pa])});
  return L}
function fpSum(){return fpLegs().reduce(function(a,x){return a+x[1]},0)}

/* runs before the pick handlers in 42 and 58 (window, capture), which then fill in the rest and redraw */
window.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-flpick],[data-xpick]");if(!b)return;
  try{var x=b.hasAttribute("data-xpick"),leg=x?b.dataset.xpick:(b.dataset.flpick==="bk"?"bk":"to"),
    list=x?((XFLS[leg]||{}).list||[]):((FLS[leg]||{}).list||[]),op=list[+b.dataset.i];if(!op)return;
    var r=rsGet(true);if(!r)return;var l=x?legX(leg):r[leg];if(!l)return;
    l.p=op.price>0?Math.round(op.price):0;l.pa=+op.at>0?+op.at:Date.now();
    /* fill the leg now so the sum counts it; the handlers below set the same values again */
    l.al=okAl(op.al)||"XX";l.no=okNo(op.no);
    var s=fpSum();if(s>0)r.fc=s;if(x&&typeof xSave==="function")xSave()}catch(err){}},true);

/* typing a flight number or airline by hand: that flight's old price no longer applies */
document.addEventListener("input",function(e){var t=e.target,k=t&&t.dataset&&(t.dataset.res||t.dataset.x||"");
  if(t&&t.dataset&&t.dataset.flno){try{var lo=legObj(t.dataset.flno);if(lo)lo.p=0}catch(err){}return}
  if(!k)return;
  var m=k.match(/^(to|bk)\.(al|no)$/);if(m){var r=rsGet(false);if(r&&r[m[1]])r[m[1]].p=0;return}
  var n=k.match(/^(\d+)\.(al|no)$/);if(n){var xx=(S.trip.xl||[])[+n[1]];if(xx)xx.p=0}},true);

/* a short note under the box saying where the amount came from */
(function(o){resRowHTML=function(k,oo){var h=o(k,oo);if(k!=="travel"||!h)return h;try{var r=rsAct(),L=fpLegs();
  if(!r||!L.length||Math.round(r.fc)!==Math.round(fpSum()))return h;
  var i=h.indexOf('data-res="fc"');if(i<0)return h;var j=h.indexOf("</label>",i);if(j<0)return h;j+=8;
  var parts=L.map(function(x){return D(x[1])+" "+x[0]}).join(" + ");
  return h.slice(0,j)+'<p class="fine fpnote">From the flights you picked: '+parts+(L.length>1?" = <b>"+D(fpSum())+"</b>":"")+'. Google Flights price for one person'+(function(){var t=L.map(function(x){return x[2]||0}).filter(Boolean);return t.length&&typeof agoHTML==="function"?', checked '+agoHTML(Math.min.apply(null,t)):''})()+'. Change it if you paid something different.</p>'+h.slice(j)}catch(e){return h}}})(resRowHTML);
