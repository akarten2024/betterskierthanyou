/* WHAT THIS FILE DOES: Real driving distance and time for the "Drive" option in the trip planner. Once your home city,
   ZIP code or airport is known, it asks netlify/functions/drive.js for the road route to the mountain (free,
   OpenStreetMap + OSRM) and shows the miles each way, the round trip and the driving time. The gas cost uses those
   road miles. Until the route arrives, or if there is no road (another continent), the old straight-line estimate
   stays. Answers are remembered for this visit in DRV. */

/* The free route server (OSRM) assumes slow speeds, so its times run about 15 to 20% longer than Google or Apple Maps
   (Boston to Killington 3 hr 30 min instead of about 2 hr 55). DRVFIX scales them to match, checked on five routes in
   Dec 2026. */
var DRVFIX=.85;
var DRV={};
function drvKey(from,M){var o=from&&typeof originOf==="function"?originOf(from):null;if(!o||o.lat==null||!M)return null;return{k:o.lat.toFixed(2)+","+o.lon.toFixed(2)+"|"+M.n,o:o}}
/* The road route for this home and mountain: {mi,mins} when known. ask=true looks it up if it hasn't been yet. */
function drvGet(from,M,ask){var x=drvKey(from,M);if(!x)return null;var v=DRV[x.k];
  if(v===undefined&&ask){DRV[x.k]="load";var to=null;/* mountain-top points route over back roads; the server finds the base */
    fetch("/.netlify/functions/drive?from="+x.k.split("|")[0]+"&n="+encodeURIComponent(M.n)+"&s="+encodeURIComponent(M.s||"")+"&c="+encodeURIComponent(M.c||"")+(to?"&to="+to[0].toFixed(3)+","+to[1].toFixed(3):""))
      .then(function(r){return r.ok?r.json():null}).then(function(j){DRV[x.k]=j&&j.mi>0?{mi:j.mi,mins:Math.round(j.mins*DRVFIX)}:"none";drvRedraw()}).catch(function(){DRV[x.k]="none"})}
  return v&&v.mi?v:null}
function drvPending(from,M){var x=drvKey(from,M);return!!x&&DRV[x.k]==="load"}
/* Show the new numbers, unless someone is typing in a box right now (then they appear on the next change). */
function drvRedraw(){var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;if(S.view==="plan")try{draw("trip")}catch(e){}}
function drvTime(m){m=Math.round(m/5)*5;var h=Math.floor(m/60),r=m%60;return((h?h+" hr ":"")+(r?r+" min":"")).trim()||"under 5 min"}
function drvDist(mi){return CUR==="CAD"?Math.round(mi*1.609).toLocaleString()+" km":mi.toLocaleString()+" mi"}

/* The planner's drive panel */
(function(o){driveInfo=function(fi,M,s){var r=drvGet(s.from,M,true),old=fi?o(fi,M,s):"",i=old.indexOf('<p class="infob"'),tip=i>-1?old.slice(i):"";
  if(!r)return(old||"")+(drvPending(s.from,M)?'<p class="fine" role="status">Checking the road route…</p>':"");
  var org=originOf(s.from);
  return'<p class="drvbox"><span><b>'+drvDist(r.mi)+'</b> each way</span><span><b>'+drvDist(r.mi*2)+'</b> round trip</span><span><b>'+drvTime(r.mins)+'</b> driving each way</span></p>'+
    '<p class="fine" style="margin:0 0 8px">By road from '+esc(org?org.name:"home")+' to '+esc(M.n)+', not counting stops'+(r.mins>480?'. That is a long day, so plan an overnight stop.':'.')+' Road data © OpenStreetMap.</p>'+tip}})(driveInfo);

/* The cost math: gas uses the real road miles */
(function(o){tcalc=function(oo){var c=o(oo);try{if(oo.trav!==1&&!S.trip.gt&&oo.m){var r=drvGet(oo.from,oo.m,oo.m.n===S.trip.mt);
  if(r){var cars=c.cars||Math.ceil(c.n/4),td=c.td||1,g=r.mi*2*.25*cars+18*td*cars;
    c.it.forEach(function(x){if(/^Gas/.test(x[1])){c.tot+=g-x[2];x[2]=g;var org=originOf(oo.from);x[3]="About "+drvDist(r.mi)+" each way by road"+(org?" from "+org.name:"")+" ("+drvDist(r.mi*2)+" round trip, about "+drvTime(r.mins)+" each way)"}});c.mi=r.mi}}}catch(e){}return c}})(tcalc);
