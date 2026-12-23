/* WHAT THIS FILE DOES: Adds "See places to stay on a map" to the Lodging step. It opens a Stay22 map
   (hotels, condos and rentals from Booking.com, Vrbo, Expedia and others) inside the site, already set to
   the mountain, your dates and your group. Bookings made through it earn a commission for the site.
   The map opens in a pop-up window so it doesn't reload every time the planner redraws. */

/* Your Stay22 partner ID (from hub.stay22.com). It is public (it shows in the map's web address), so it's
   safe to keep here. Until you set it, the map uses Stay22's demo ID: it works, but earns nothing. */
var STAY22_AID = "";

function s22Src(){
  var s=S.trip,M=mfind(s.mt);if(!M)return"";
  var dt=s.arr||S.book.date,ret=s.arr&&s.dep?s.dep:addDays(dt,Math.max(1,(s.stay||s.days)-1));
  var a=typeof SNOWAREAS!=="undefined"?SNOWAREAS.filter(function(x){return x[0]===M.n})[0]:null;
  var p=new URLSearchParams();
  p.set("aid",STAY22_AID||"demo_affiliate_id");
  if(a){p.set("lat",a[2]);p.set("lng",a[3])}else p.set("address",M.n+", "+(SN[M.s]||M.s));
  if(dt)p.set("checkin",dt);if(ret)p.set("checkout",ret);
  p.set("adults",Math.max(1,nlOf(s)||1));
  p.set("zoom","12");p.set("maincolor","1667C7");p.set("campaign","lodging-step");
  return"https://www.stay22.com/embed/gm?"+p.toString()}

function s22Dialog(){
  var d=document.getElementById("s22dlg");if(d)return d;
  d=document.createElement("dialog");d.id="s22dlg";d.setAttribute("aria-labelledby","s22ttl");
  d.innerHTML='<div class="s22top"><h2 id="s22ttl">Places to stay</h2><button type="button" class="btn ghost sm" data-s22close>Close</button></div>'+
    '<iframe title="Map of places to stay" loading="lazy"></iframe>'+
    '<p class="fine s22fine">Prices and booking are provided by Stay22 and its partners (Booking.com, Vrbo, Expedia and others). Ski Trip Kit may earn a commission when you book.</p>';
  d.addEventListener("click",function(e){if(e.target===d||e.target.hasAttribute("data-s22close"))d.close()});
  document.body.appendChild(d);return d}

function s22Open(btn){
  var d=s22Dialog(),f=d.querySelector("iframe"),src=s22Src(),M=mfind(S.trip.mt);
  d.querySelector("#s22ttl").textContent="Places to stay near "+(M?M.n:"the mountain");
  if(f.getAttribute("src")!==src)f.setAttribute("src",src);
  d.onclose=function(){if(btn&&document.contains(btn))btn.focus()};
  if(d.showModal)d.showModal();else d.setAttribute("open","")}

(function(o){resRowHTML=function(k,oo){var h=o(k,oo);
  if(k==="lodge"&&h.indexOf('<p class="bkl-h">Find a place to stay</p>')>-1)
    h=h.replace('<p class="bkl-h">Find a place to stay</p>',
      '<p class="bkl-h">Find a place to stay</p><button type="button" class="btn sm s22btn" data-s22open>See places to stay on a map</button>'+(STAY22_AID?'<p class="fine">Map by Stay22. If you book through it, Ski Trip Kit may earn a commission at no extra cost to you.</p>':'')+'<p class="fine s22or">Or search on:</p>');
  return h}})(resRowHTML);

document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-s22open]");if(b){e.preventDefault();s22Open(b)}});
