/* WHAT THIS FILE DOES: Puts each airline's logo next to its flights in the flight list, so you can tell at a glance
   that it really is Southwest, Delta and so on. The logos are small pictures from Google's flight logo images, loaded
   by your browser. If a logo can't load, a colored badge with the airline's two-letter code shows instead. */
var ALC={AA:"#0078D2",DL:"#C8102E",UA:"#005DAA",WN:"#304CB2",F9:"#2B7B3E",B6:"#003876",AS:"#01426A",NK:"#B8A600",G4:"#F58025",SY:"#F1B434",HA:"#4B2E83",AC:"#D22630",WS:"#00A9E0",PD:"#00578A",MX:"#3C1053",XP:"#00AEEF"};
function alLogo(al){al=String(al||"").toUpperCase();if(!/^[A-Z0-9]{2}$/.test(al)||al==="XX")return'';
  return'<i class="allg" style="--alc:'+(ALC[al]||"#5B6B7F")+'" aria-hidden="true"><img src="https://www.gstatic.com/flights/airline_logos/70px/'+al+'.png" alt="" width="28" height="28" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span>'+al+'</span></i>'}
(function(o){flOpt=function(leg,i,o2){var h=o.apply(this,arguments),lg=alLogo(o2&&o2.al);return lg?h.replace('<b>',lg+'<b>').replace('class="flopt"','class="flopt hasl"'):h}})(flOpt);
/* a logo that can't load turns into the badge */
document.addEventListener("error",function(e){var t=e.target;if(t&&t.tagName==="IMG"&&t.parentNode&&t.parentNode.classList&&t.parentNode.classList.contains("allg"))t.parentNode.classList.add("nolg")},true);
