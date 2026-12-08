/* WHAT THIS FILE DOES: Adds a 3-day weather forecast card to each mountain page. The data comes from netlify/functions/weather.js (WeatherAPI.com). */
var FCMEM={};
function fcPlace(M){
  var a=typeof SNOWAREAS!=="undefined"?SNOWAREAS.filter(function(x){return x[0]===M.n})[0]:null;
  if(a)return{lat:a[2],lon:a[3],lbl:""};
  var ap=DA[M.n]||DS[M.s]||"";
  if(ap&&AC[ap])return{lat:AC[ap][0],lon:AC[ap][1],lbl:"near the "+ap+" airport"};
  return null}
function fcIn(cm){var i=cm/2.54;return i>=10?String(Math.round(i)):(Math.round(i*10)/10).toFixed(1)}
function fcDay(s){var d=new Date(s+"T00:00:00");return isNaN(d)?"":d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}
function fcBody(d,p){
  var h='<div class="fcrow">'+d.days.map(function(x){
    return'<div class="fcd"><b>'+esc(fcDay(x.date))+'</b><span class="fct">'+(x.hi!=null?Math.round(x.hi)+'°':'')+'<small> / '+(x.lo!=null?Math.round(x.lo)+'°':'')+'</small></span><span>'+esc(x.txt)+'</span>'+(x.snow>0?'<span class="fcs">'+fcIn(x.snow)+' in snow</span>':(x.chance>=30?'<span class="fcs">'+Math.round(x.chance)+'% chance of snow</span>':''))+(x.wind!=null?'<small class="fine">Wind to '+Math.round(x.wind)+' mph</small>':'')+'</div>'}).join('')+'</div>';
  return h+'<p class="fine" style="margin:8px 0 0">'+(p.lbl?'Forecast '+esc(p.lbl)+'. Mountain weather is often colder and snowier than the valley. ':'')+'Temperatures in °F. Only the next 3 days can be forecast, so check again before you go. Weather by <a href="https://www.weatherapi.com/" target="_blank" rel="noopener noreferrer">WeatherAPI.com</a>.</p>'}
function fcFill(M){
  var p=fcPlace(M),e=document.getElementById("mfc");if(!e)return;
  if(!p){e.hidden=true;return}
  var key=p.lat+","+p.lon,box=document.getElementById("mfcb");
  function show(d){var b=document.getElementById("mfcb");if(b&&S.mtn===M.n)b.innerHTML=fcBody(d,p)}
  var c=FCMEM[key];if(c&&Date.now()-c.t<1800000){show(c.d);return}
  var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},12000);
  fetch("/.netlify/functions/weather?lat="+p.lat+"&lon="+p.lon,{signal:ctl.signal}).then(function(r){clearTimeout(tm);if(!r.ok)throw 0;return r.json()}).then(function(d){
    if(!d||!d.days||!d.days.length)throw 0;FCMEM[key]={t:Date.now(),d:d};show(d)}).catch(function(){
    var x=document.getElementById("mfc");if(x)x.hidden=true})}
(function(o){mtnHTML=function(){
  var h=o(),M=mfind(S.mtn);if(!M||!fcPlace(M))return h;
  var card='<section class="card" id="mfc" aria-labelledby="mfh"><h2 id="mfh" style="margin:0 0 8px">Weather forecast</h2><div id="mfcb"><p class="fine" role="status">Checking the forecast...</p></div></section>';
  var i=h.indexOf('<section class="card" id="mbest"');
  h=i<0?h+card:h.slice(0,i)+card+h.slice(i);
  setTimeout(function(){fcFill(M)},0);return h}})(mtnHTML);
