/* WHAT THIS FILE DOES: Two home page sections under the opening video ("How it works" comes first, then the snow).
   1. "Most snow this week": the 5 ski areas with the most new snow in the past 7 days, live from the same weather
      reading as the snow check and Pip's bubble (hbFetch in 36-pip-snow-bubble.js). Each opens that mountain's
      updates (or its mountain page when it has no daily report).
   2. "How it works": the short video (images/how-it-works-2.mp4, 9 tabs vs one booking, cut before its "Link in bio" end card) beside three steps, from
      picking a mountain to booking. The video plays silently while it is on screen and stops when you scroll away;
      "Sound on" turns the sound on. It only loads once you scroll near it, and does not play by itself for people
      who turned on reduce motion. */

(function(){var anchor=$("snowsec")||$("hsteps");if(!anchor)return;
  var lead=document.createElement("section");lead.className="wrap homeonly hsec hlead";lead.id="hlead";lead.setAttribute("aria-labelledby","hleadh");
  lead.innerHTML='<div class="hleadh"><h2 class="h2s" id="hleadh">Most snow this week</h2><p class="fine">New snow in the past 7 days at '+SNOWAREAS.length+' ski areas, from the Open-Meteo weather model. Tap one to see its lifts, trails and forecast.</p></div><ol class="hlist" id="hlist"><li class="fine">Checking the snow…</li></ol>';
  var how=document.createElement("section");how.className="wrap homeonly hsec hhow";how.id="hhow";how.setAttribute("aria-labelledby","hhowh");
  var steps=[["bg-ridge","Pick a mountain","Search "+MT.length+" mountains, or let Pip suggest one for your dates and budget."],
    ["bg-lift","See the real cost","Lift tickets, lodging, flights or gas and rentals, with each person’s share."],
    ["bg-racer","Book each piece","Links to book every part, a trip board to share, and saved trips on every device."]];
  how.innerHTML='<div class="hhowg"><figure class="hvid"><video id="hvid" muted playsinline loop preload="none" poster="images/how-it-works.jpg" aria-label="An 18-second video: planning a ski trip across nine browser tabs, compared with booking it once on Ski Trip Kit"><source src="images/how-it-works-2.mp4" type="video/mp4"></video>'+
    '<button type="button" class="hvsnd" id="hvsnd" aria-pressed="false">Sound on</button></figure>'+
    '<div class="hhowt"><h2 class="h2s" id="hhowh">How it works</h2><p class="hhowl">Nine tabs of lodging, flights and lift tickets, or one plan with every cost in it.</p><ol class="hsteps3">'+steps.map(function(s,i){return'<li><span class="hsn">'+(i+1)+'</span><h3>'+esc(s[1])+'</h3><p>'+esc(s[2])+'</p></li>'}).join("")+'</ol><p><button type="button" class="btn" data-gosub="plan:trip">Plan a trip</button></p></div></div>';
  anchor.parentNode.insertBefore(how,anchor);anchor.parentNode.insertBefore(lead,anchor);
  var fill=function(all){var top=all.slice().sort(function(a,b){return b.cm-a.cm}).slice(0,5),mx=top.length?Math.max(top[0].cm,1):1;
    $("hlist").innerHTML=top.map(function(x){var n=typeof snowMt==="function"?snowMt(x.n):"",u=n&&typeof UPR!=="undefined"?UPR.filter(function(r){return r[5]===n})[0]:null;
      return'<li><button type="button" class="hrow2"'+(u?' data-hlupd="'+u[0]+'"':n?' data-mtn="'+esc(n)+'"':'')+'><span class="hln">'+esc(x.n)+'<small>'+esc(SN[x.s]||x.s)+'</small></span><span class="hlbar" aria-hidden="true"><i style="width:'+Math.max(4,Math.round(x.cm/mx*100))+'%"></i></span><b>'+sn9fmt(x.cm)+'</b></button></li>'}).join("")||'<li class="fine">A quiet week for snow everywhere.</li>'};
  hbFetch().then(fill).catch(function(){$("hlist").innerHTML='<li class="fine">The snow reading isn’t available right now. Try again later.</li>'})})();
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-hlupd]");if(!b)return;S.upd=b.dataset.hlupd;go("upd");window.scrollTo(0,0)});
/* the video: load and play only while it's on screen */
(function(){var v=$("hvid"),b=$("hvsnd");if(!v)return;var still=false;try{still=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
  if(still){v.controls=true;v.preload="metadata";if(b)b.hidden=true;return}
  var play=function(){var p=v.play();if(p&&p.catch)p.catch(function(){v.controls=true})};
  if("IntersectionObserver"in window)new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&S.view==="home")play();else v.pause()})},{threshold:.35}).observe(v);else{v.controls=true}
  b.addEventListener("click",function(){v.muted=!v.muted;b.setAttribute("aria-pressed",v.muted?"false":"true");b.textContent=v.muted?"Sound on":"Sound off";if(!v.muted){v.currentTime=0;play()}});
  (function(o){go=function(){var r=o.apply(this,arguments);if(S.view!=="home")v.pause();return r}})(go)})();
