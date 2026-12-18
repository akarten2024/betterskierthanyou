/* WHAT THIS FILE DOES: "Already booked? Enter your flight number." Adds a flight number box to the flight
   there and the flight back. Type something like "UA 1234" and press Find my flight: the site looks up that
   flight on your route and date (through netlify/functions/flight.js) and fills in the airline and times. */

var FLN={to:"",bk:""};
/* "UA 1234", "ua1234", "1234" (uses the airline you picked). Returns [airline code, number] or null. */
function flnParse(v,al){v=String(v||"").toUpperCase().replace(/[^A-Z0-9]/g,"");var m=v.match(/^([A-Z0-9]{2})(\d{1,4})$/);
  if(m&&alName(m[1]))return[m[1],m[2].replace(/^0+/,"")];if(/^\d{1,4}$/.test(v)&&al&&al!=="XX")return[al,v.replace(/^0+/,"")];return null}

(function(o){resLeg=function(key,title,l){var h=o(key,title,l),cur=l.al&&l.al!=="XX"&&l.no?l.al+" "+l.no:(l.no||"");
  var box='<div class="flnum"><label class="f"><span>Already booked? Flight number</span><input class="txt" type="text" maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck="false" data-flno="'+key+'" placeholder="e.g. UA 1234" value="'+esc(cur)+'"></label><button type="button" class="btn ghost sm" data-flnum="'+key+'">Find my flight</button></div>'+
    (FLN[key]?'<p class="fine flnmsg" role="status">'+esc(FLN[key])+'</p>':'');
  return h.replace('<div class="legrow one">',box+'<div class="legrow one">')}})(resLeg);

function flnFind(leg){var r=rsGet(true),l=r[leg],inp=document.querySelector('[data-flno="'+leg+'"]'),v=inp?inp.value:"",p=flnParse(v,l.al),d=flDate(leg),ro=flRoute(leg);
  var say=function(t){FLN[leg]=t;draw("trip")};
  if(!p)return say(/^\d+$/.test(String(v).trim())?"Pick the airline above, or type it with the number, like UA 1234.":"Type the airline and number, like UA 1234.");
  if(!ro[0]||!ro[1])return say("Add your home airport in the trip planner first, so I know which route to check.");
  if(!d)return say("Pick your trip dates first, so I know which day to check.");
  var btn=document.querySelector('[data-flnum="'+leg+'"]');if(btn){btn.disabled=true;btn.textContent="Looking…"}
  var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},25000);
  fetch("/.netlify/functions/flight?from="+ro[0]+"&to="+ro[1]+"&d="+d+"&al="+p[0]+"&no="+p[1],{signal:ctl.signal})
    .then(function(x){return x.json().catch(function(){return{}}).then(function(j){return{ok:x.ok,code:x.status,j:j}})})
    .then(function(x){clearTimeout(tm);var name=(alName(p[0])||p[0])+" "+p[1];
      if(x.ok&&x.j&&Array.isArray(x.j.options)&&x.j.options.length){var f=x.j.options[0];
        l.al=okAl(p[0])||"XX";l.no=okNo(p[1]);l.tm=okTm(f.dep);l.ar=okTm(f.arr);l.nd=f.nextDay?1:0;
        if(typeof sessSave==="function")sessSave();
        return say("Found "+name+": "+ro[0]+" "+fmt12(f.dep)+" → "+ro[1]+" "+fmt12(f.arr)+(f.nextDay?" (next day)":"")+(f.stops?", "+f.stops+" stop"+(f.stops>1?"s":""):", nonstop")+". Times are filled in below.")}
      if(x.ok){l.al=okAl(p[0])||l.al;l.no=okNo(p[1]);if(typeof sessSave==="function")sessSave();
        return say("I couldn’t find "+name+" from "+ro[0]+" to "+ro[1]+" on "+fmtd(d)+". Check the number, airports and date, or type the times below. I saved the flight number.")}
      say(x.code===429?"Too many searches. Wait a minute and try again.":/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)?"Flight lookup only works on the live site. Type the times below instead.":"Couldn’t look up flights right now. Type the times below instead.")})
    .catch(function(){clearTimeout(tm);say("Couldn’t reach the flight service. Type the times below instead.")})}

document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-flnum]");if(!b)return;e.preventDefault();flnFind(b.dataset.flnum==="bk"?"bk":"to")});
document.addEventListener("keydown",function(e){var t=e.target;if(e.key==="Enter"&&t&&t.dataset&&t.dataset.flno){e.preventDefault();flnFind(t.dataset.flno==="bk"?"bk":"to")}});
