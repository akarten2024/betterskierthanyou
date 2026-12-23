/* WHAT THIS FILE DOES: The "Mountain updates" tab. Pick a mountain to see how many lifts and trails are open
   (with the full lists), the snow report (new snow, base, season total), the snow forecast for the next week,
   Pip's picks for the best runs, and a trail map from OpenSkiMap (no key needed). Lift, trail and snow reports come from netlify/functions/conditions.js
   (about 70 resorts); the forecast comes from Open-Meteo, like the home page snow check. */

/* Each resort in the report: [report id, name, state or region, latitude, longitude, the site's mountain name]. */
var UPR=[["abasin","Arapahoe Basin","CO",39.642,-105.871,"Arapahoe Basin"],["aspenhighlands","Aspen Highlands","CO",39.182,-106.855,"Aspen Snowmass"],["aspenmountain","Aspen Mountain","CO",39.186,-106.818,"Aspen Snowmass"],
["beavercreek","Beaver Creek","CO",39.604,-106.516,"Beaver Creek"],["breckenridge","Breckenridge","CO",39.481,-106.067,"Breckenridge"],["buttermilk","Buttermilk","CO",39.205,-106.861,"Aspen Snowmass"],
["copper","Copper Mountain","CO",39.502,-106.151,"Copper Mountain"],["crestedbutte","Crested Butte","CO",38.899,-106.965,"Crested Butte"],["keystone","Keystone","CO",39.605,-105.954,"Keystone"],
["steamboat","Steamboat","CO",40.457,-106.805,"Steamboat"],["telluride","Telluride","CO",37.937,-107.846,"Telluride"],["vail","Vail","CO",39.606,-106.355,"Vail"],
["alta","Alta","UT",40.588,-111.638,"Alta"],["deervalley","Deer Valley","UT",40.624,-111.478,"Deer Valley"],["parkcity","Park City","UT",40.651,-111.508,"Park City"],
["snowbird","Snowbird","UT",40.581,-111.657,"Snowbird"],["solitude","Solitude","UT",40.620,-111.592,"Solitude"],
["bigsky","Big Sky","MT",45.284,-111.401,"Big Sky"],["jacksonhole","Jackson Hole","WY",43.587,-110.828,"Jackson Hole"],["taos","Taos","NM",36.596,-105.454,"Taos Ski Valley"],
["heavenly","Heavenly","CA",38.935,-119.940,"Heavenly"],["junemountain","June Mountain","CA",37.767,-119.090,"June Mountain"],["kirkwood","Kirkwood","CA",38.685,-120.065,"Kirkwood"],
["mammoth","Mammoth Mountain","CA",37.651,-119.027,"Mammoth Mountain"],["northstar","Northstar","CA",39.274,-120.121,"Northstar"],["palisades","Palisades Tahoe","CA",39.197,-120.235,"Palisades Tahoe"],
["crystal","Crystal Mountain","WA",46.935,-121.475,"Crystal Mountain (WA)"],["stevenspass","Stevens Pass","WA",47.745,-121.089,"Stevens Pass"],
["killington","Killington","VT",43.626,-72.797,"Killington"],["mountsnow","Mount Snow","VT",42.960,-72.920,"Mount Snow"],["okemo","Okemo","VT",43.401,-72.717,"Okemo"],
["stowe","Stowe","VT",44.530,-72.781,"Stowe"],["stratton","Stratton","VT",43.113,-72.908,"Stratton"],["sugarbush","Sugarbush","VT",44.136,-72.894,"Sugarbush"],
["attitash","Attitash","NH",44.083,-71.229,"Attitash"],["crotched","Crotched Mountain","NH",42.998,-71.874,"Crotched Mountain"],["loon","Loon Mountain","NH",44.036,-71.621,"Loon Mountain"],
["mountsunapee","Mount Sunapee","NH",43.331,-72.080,"Mt. Sunapee"],["wildcat","Wildcat Mountain","NH",44.264,-71.239,"Wildcat"],
["sugarloaf","Sugarloaf","ME",45.031,-70.313,"Sugarloaf"],["sundayriver","Sunday River","ME",44.473,-70.857,"Sunday River"],["hunter","Hunter Mountain","NY",42.202,-74.230,"Hunter Mountain"],
["bigboulder","Big Boulder","PA",41.040,-75.597,"Big Boulder"],["hiddenvalley","Hidden Valley","PA",40.054,-79.256,"Hidden Valley"],["jackfrost","Jack Frost","PA",41.106,-75.653,"Jack Frost"],
["laurelmountain","Laurel Mountain","PA",40.160,-79.170,"Laurel Mountain"],["liberty","Liberty Mountain","PA",39.763,-77.375,"Liberty"],["roundtop","Roundtop Mountain","PA",40.111,-76.926,"Roundtop"],
["sevensprings","Seven Springs","PA",40.023,-79.297,"Seven Springs"],["whitetail","Whitetail","PA",39.741,-77.933,"Whitetail"],
["aftonalps","Afton Alps","MN",44.857,-92.788,"Afton Alps"],["alpinevalley","Alpine Valley","OH",41.531,-81.264,"Alpine Valley"],["bostonmills","Boston Mills","OH",41.264,-81.560,"Boston Mills"],
["brandywine","Brandywine","OH",41.259,-81.540,"Brandywine"],["madrivermountain","Mad River Mountain","OH",40.302,-83.687,"Mad River Mountain"],["mtbrighton","Mt. Brighton","MI",42.533,-83.811,"Mt. Brighton"],
["paolipeaks","Paoli Peaks","IN",38.556,-86.512,"Paoli Peaks"],["snowcreek","Snow Creek","MO",39.412,-94.857,"Snow Creek"],["wilmot","Wilmot Mountain","WI",42.507,-88.183,"Wilmot Mountain"],
["whistlerblackcomb","Whistler Blackcomb","BC",50.115,-122.948,"Whistler Blackcomb"],["revelstoke","Revelstoke","BC",50.958,-118.163,"Revelstoke"],["cypressmountain","Cypress Mountain","BC",49.396,-123.205,"Cypress Mountain"],
["banff","Banff Sunshine","AB",51.078,-115.763,"Banff Sunshine"],["lakelouise","Lake Louise","AB",51.442,-116.162,"Lake Louise"],["norquay","Mt. Norquay","AB",51.204,-115.596,"Mt. Norquay"],
["tremblant","Mont Tremblant","QC",46.210,-74.585,"Mont Tremblant"],["blue","Blue Mountain","ON",44.501,-80.316,"Blue Mountain (ON)"],
["perisher","Perisher","NSW",-36.406,148.411,"Perisher"],["fallscreek","Falls Creek","VIC",-36.865,147.281,"Falls Creek"],["hotham","Mount Hotham","VIC",-36.976,147.135,"Mount Hotham"]];
var UPREG=[["Colorado",["CO"]],["Utah",["UT"]],["Rockies and Southwest",["MT","WY","NM"]],["California and Washington",["CA","WA"]],["Vermont, New Hampshire, Maine and New York",["VT","NH","ME","NY"]],
  ["Pennsylvania",["PA"]],["Midwest",["MN","OH","MI","IN","MO","WI"]],["Canada",["BC","AB","QC","ON"]],["Australia",["NSW","VIC"]]];
var UPD={list:null,lst:"",q:"",det:{},best:{},fc:{},liftOpen:0,trailOpen:0,td:"all"};
if(typeof S.upd!=="string")S.upd="";
var UPURL="/.netlify/functions/conditions";
function upR(id){return UPR.filter(function(r){return r[0]===id})[0]||null}
function upLocal(){return/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)||!/^https?:$/.test(location.protocol)}

/* ---------- getting the data ---------- */
function upGet(url,done){var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},20000);
  fetch(url,{signal:ctl.signal}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){return{ok:r.ok,code:r.status,j:j}})})
    .then(function(x){clearTimeout(tm);done(x)}).catch(function(){clearTimeout(tm);done({ok:false,code:0,j:{}})})}
function upLoadList(){if(UPD.lst==="load"||UPD.lst==="ok")return;UPD.lst="load";
  upGet(UPURL+"?list=1",function(x){if(x.ok&&x.j&&Array.isArray(x.j.resorts)){UPD.list={};x.j.resorts.forEach(function(r){UPD.list[r.id]=r});UPD.lst="ok"}else UPD.lst="err";upPaint()})}
function upLoad(id){var d=UPD.det[id];if(d&&(d.st==="load"||d.st==="err"||d.st==="ok"&&Date.now()-d.t<6e5))return;UPD.det[id]={st:"load"};
  upGet(UPURL+"?r="+id,function(x){UPD.det[id]=x.ok&&x.j&&x.j.id?{st:"ok",t:Date.now(),j:x.j}:{st:"err",code:x.code};upPaint();if(x.ok)upLoadBest(id)})}
function upLoadBest(id){if(UPD.best[id])return;UPD.best[id]={st:"load"};
  upGet(UPURL+"?best=1&r="+id,function(x){UPD.best[id]=x.ok&&x.j&&Array.isArray(x.j.runs)?{st:"ok",runs:x.j.runs}:{st:"err"};upPaint()})}
/* Snow forecast: the last 7 days and the next 7, in inches. */
function upLoadFc(id){var r=upR(id);if(!r||UPD.fc[id])return;UPD.fc[id]={st:"load"};
  /* the same map point as the home page snow check, so "fell in the last 7 days" matches it */
  var sa=(typeof SNOWAREAS!=="undefined"?SNOWAREAS:[]).filter(function(a){return a[0]===r[1]||a[0]===r[5]})[0],la=sa?sa[2]:r[3],lo=sa?sa[3]:r[4];
  var url="https://api.open-meteo.com/v1/forecast?latitude="+la+"&longitude="+lo+"&daily=snowfall_sum,temperature_2m_max,temperature_2m_min&past_days=7&forecast_days=8&timezone=auto&temperature_unit=fahrenheit";
  upGet(url,function(x){var d=x.ok&&x.j&&x.j.daily;if(!d||!d.time){UPD.fc[id]={st:"err"};upPaint();return}
    UPD.fc[id]={st:"ok",days:d.time.map(function(t,i){return{d:t,cm:d.snowfall_sum[i]||0,s:Math.round((d.snowfall_sum[i]||0)/2.54*10)/10,hi:d.temperature_2m_max[i],lo:d.temperature_2m_min[i]}})};upPaint()})}

/* ---------- small pieces ---------- */
var UPDIFF={green:["Easiest","Green circle"],blue:["Intermediate","Blue square"],black:["Advanced","Black diamond"],double:["Expert","Double black diamond"],park:["Terrain park","Terrain park"],other:["Not rated","Difficulty not given by the mountain"]};
function upIcon(d){var t=(UPDIFF[d]||UPDIFF.other)[1],s;
  if(d==="green")s='<circle cx="8" cy="8" r="6.5" fill="#1f9d55"/>';
  else if(d==="blue")s='<rect x="2" y="2" width="12" height="12" fill="#1667C7"/>';
  else if(d==="black")s='<path d="M8 1 15 8 8 15 1 8z" fill="currentColor"/>';
  else if(d==="double")return'<svg class="updi" viewBox="0 0 26 16" width="26" height="16" role="img" aria-label="'+t+'"><path d="M7 1 13 8 7 15 1 8zM19 1 25 8 19 15 13 8z" fill="currentColor"/></svg>';
  else if(d==="park")s='<rect x="1.5" y="1.5" width="13" height="13" rx="3" fill="#E8833A"/>';
  else s='<circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" stroke-width="2"/>';
  return'<svg class="updi" viewBox="0 0 16 16" width="16" height="16" role="img" aria-label="'+t+'">'+s+'</svg>'}
function upIn(v){return v==null?"–":(Math.round(v*10)/10)+"″"}
function upDay(iso){var d=pdate(iso);return d.toLocaleDateString("en-US",{weekday:"short"})}
/* a report more than 2 days old (or none) is not shown as today's */
function upOld(j){return upFresh(j.liftsDate||j.day)>2}
function upFresh(day){if(!day)return 99;return Math.round((pdate(pipToday())-pdate(String(day).slice(0,10)))/864e5)}
function upStat(lab,big,sub,pct){return'<div class="upst"><span class="lab">'+lab+'</span><b>'+big+'</b>'+(sub?'<small>'+sub+'</small>':'')+(pct!=null?'<i class="upbar" aria-hidden="true"><i style="width:'+Math.max(0,Math.min(100,pct))+'%"></i></i>':'')+'</div>'}
var UPLS={open:"Open",hold:"On hold",soon:"Scheduled to open",closed:"Closed"};

/* ---------- the page ---------- */
function updHTML(){var id=S.upd,r=upR(id);
  var h='<div class="upwrap'+(r?' has':'')+'"><div class="uphead"><h1>Mountain updates</h1><p class="fine">Lifts, trails and snow at '+UPR.length+' mountains, from each mountain’s own report. Pick one to see what’s open today.</p></div>';
  return h+'<div class="upcols"><aside class="uplist" aria-label="Mountains">'+upListHTML()+'</aside><section class="updet" aria-live="polite">'+(r?upDetHTML(id):upEmptyHTML())+'</section></div></div>'}
function upListHTML(){var q=UPD.q.trim().toLowerCase(),L=UPD.list||{};
  var h='<label class="f upq"><span>Find a mountain</span><input class="txt" type="search" id="upq" placeholder="e.g. Vail, Stowe, Whistler" value="'+esc(UPD.q)+'" autocomplete="off"></label>';
  if(UPD.lst==="err")h+='<p class="fine">'+(upLocal()?"Live lift counts only load on the live site.":"Couldn’t load today’s lift counts. Pick a mountain to try again.")+'</p>';
  UPREG.forEach(function(g){var rs=UPR.filter(function(r){return g[1].indexOf(r[2])>-1&&(!q||r[1].toLowerCase().indexOf(q)>-1||r[5].toLowerCase().indexOf(q)>-1)});if(!rs.length)return;
    h+='<h2 class="upg">'+esc(g[0])+'</h2><ul class="upul">'+rs.map(function(r){var x=L[r[0]],fresh=x&&upFresh(x.ld)<=2,sub=x?(fresh&&x.lt?x.lo+" of "+x.lt+" lifts open":"No report today")+(x.s7&&upFresh(x.sd)<=2?" · "+upIn(x.s7)+" new this week":""):(UPD.lst==="load"?"Loading…":"");
      return'<li><button type="button" class="uprow'+(S.upd===r[0]?' on':'')+'" data-upd="'+r[0]+'"'+(S.upd===r[0]?' aria-current="true"':'')+'><b>'+esc(r[1])+'</b><span class="fine">'+esc(r[2])+(sub?' · '+esc(sub):'')+'</span></button></li>'}).join("")+'</ul>'});
  return h}
function upEmptyHTML(){var M=mfind(S.trip.mt),mine=M&&UPR.filter(function(r){return r[5]===M.n})[0];
  return'<div class="upempty"><p class="lab">Choose a mountain</p><p>See open lifts and trails, new snow and the week’s forecast.</p>'+(mine?'<button type="button" class="btn" data-upd="'+mine[0]+'">See '+esc(mine[1])+', your trip</button>':'')+'</div>'}
/* The detail is three parts so the trail map isn't reloaded each time a filter changes: top (name and
   numbers), the map, and the rest (forecast, best runs, lifts, trails). */
function upDetHTML(id){return'<div id="uptop">'+upDetTop(id)+'</div>'+upMapHTML(id)+'<div id="uprest">'+upDetRest(id)+'</div>'}
function upMapHTML(id){var r=upR(id),at=r[3].toFixed(4)+"/"+r[4].toFixed(4);
  return'<div class="upcard" id="upmap" data-id="'+id+'"><div class="upch"><h3>Trail map</h3><a class="lnkb" href="https://openskimap.org/#14/'+at+'" target="_blank" rel="noopener">Open full screen</a></div>'+
    '<div class="upmap live"><iframe title="Trail map of '+esc(r[1])+'" src="https://openskimap.org/#12.5/'+at+'" loading="lazy" referrerpolicy="no-referrer"></iframe></div>'+
    '<p class="fine">From OpenSkiMap, built from OpenStreetMap data. Runs are colored by difficulty and lifts are red lines. Tap a run or lift on the map for its name.</p></div>'}
function upDetTop(id){var r=upR(id),d=UPD.det[id]||{},j=d.j||{},s=j.snow||{},M=mfind(r[5]);upLoad(id);upLoadFc(id);
  var h='<div class="updh"><div><button type="button" class="lnkb upback" data-upd="">All mountains</button><h2>'+esc(r[1])+'</h2><p class="fine">'+esc(r[2])+(d.st==="ok"?' · '+upWhen(j,s):'')+'</p></div>'+
    (M?'<div class="updact"><button type="button" class="btn sm" data-upplan="'+esc(M.n)+'">Plan a trip here</button></div>':'')+'</div>';
  if(d.st==="load"||!d.st)h+='<p class="fine" role="status">Loading today’s report…</p>';
  else if(d.st==="err")h+='<p class="fine" role="status">'+(upLocal()?"Lift and trail reports only load on the live site. The snow forecast below still works.":"Couldn’t load this mountain’s report right now.")+' <button class="lnkb" type="button" data-upretry="'+id+'">Try again</button></p>';
  else{var lifts=j.lifts||[],trails=j.trails||[],lo=lifts.filter(function(x){return x.s==="open"}).length,to=trails.filter(function(x){return x.o}).length,old=upOld(j),sold=upFresh(s.date)>2,site=M&&typeof RU!=="undefined"&&RU[M.n];
    if(old)h+='<p class="upnote">'+esc(r[1])+'’s lift and trail report hasn’t updated since '+esc(fmtd(String(j.liftsDate||j.day||"").slice(0,10)||"")||"last season")+', so it isn’t shown here. '+(site?'Check <a href="'+esc(site)+'" target="_blank" rel="noopener">the mountain’s own site</a> for today’s report.':'Check the mountain’s own site for today’s report.')+'</p>';
    h+='<div class="upstats">'+(old?"":upStat("Lifts open",lifts.length?lo+" <small>of "+lifts.length+"</small>":"–",(function(){var n=lifts.filter(function(x){return x.s==="soon"}).length;return n?n+" scheduled to open":""})(),lifts.length?lo/lifts.length*100:null)+upStat("Trails open",trails.length?to+" <small>of "+trails.length+"</small>":"–","",trails.length?to/trails.length*100:null))+
      (sold?upStat("New snow, 24 hours","–","No snow report today")+upStat("Base depth","–",""):upStat("New snow, 24 hours",upIn(s.s24),s.s7!=null?upIn(s.s7)+" in the last 7 days":"")+upStat("Base depth",upIn(s.base),s.season!=null?upIn(s.season)+" so far this season":""))+'</div>'+
      (s.cond&&!sold?'<p class="fine">Conditions: '+esc(s.cond)+'</p>':'')}
  return h}
function upDetRest(id){var d=UPD.det[id]||{},j=d.j||{},h=upFcHTML(id);
  if(d.st==="ok"){var old=upOld(j);h+=upBestHTML(id,j.trails||[],old);if(!old){h+=upLiftsHTML(j.lifts||[]);h+=upTrailsHTML(j.trails||[])}}
  return h}
function upWhen(j,s){var u=s.updated?String(s.updated).replace(/^Updated\s*/i,""):"";if(u&&/T\d\d:/.test(u)){var t=new Date(u);if(!isNaN(t))u=t.toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}
  return u?"Updated "+esc(u):j.day?"Report from "+esc(fmtd(j.day)):""}
function upFcHTML(id){var f=UPD.fc[id]||{};var h='<div class="upcard"><h3>Snow forecast</h3>';
  if(f.st!=="ok")return h+'<p class="fine" role="status">'+(f.st==="err"?"Couldn’t load the forecast right now.":"Loading the forecast…")+'</p></div>';
  var t=pipToday(),past=f.days.filter(function(x){return x.d<t}),next=f.days.filter(function(x){return x.d>=t}).slice(0,7),all=past.slice(-7).concat(next),mx=Math.max(1,Math.max.apply(null,all.map(function(x){return x.s})));
  var sp=typeof sn9in==="function"?sn9in(past.slice(-7).reduce(function(a,x){return a+(x.cm||0)},0)):past.slice(-7).reduce(function(a,x){return a+x.s},0),sn=next.reduce(function(a,x){return a+x.s},0);
  h+='<p class="upfcs"><span><b>'+upIn(Math.round(sn*10)/10)+'</b> expected in the next 7 days</span><span><b>'+upIn(Math.round(sp*10)/10)+'</b> fell in the last 7 days</span></p>';
  h+='<div class="upfc" role="img" aria-label="Daily snowfall. Last 7 days: '+all.slice(0,past.slice(-7).length).map(function(x){return upDay(x.d)+" "+x.s+" inches"}).join(", ")+'. Next 7 days: '+next.map(function(x){return upDay(x.d)+" "+x.s+" inches"}).join(", ")+'.">'+
    all.map(function(x){var fut=x.d>=t,today=x.d===t;return'<div class="upfd'+(fut?' fut':'')+(today?' now':'')+'"><span class="upv">'+(x.s>=0.1?x.s+"″":"")+'</span><i style="height:'+(x.s?Math.max(4,x.s/mx*100):0)+'%"></i><span class="upx">'+(today?"Today":upDay(x.d))+'</span><span class="upt">'+Math.round(x.hi)+'°</span></div>'}).join("")+'</div>';
  return h+'<p class="fine">Forecast from Open-Meteo for the mountain’s location. Highs in °F. Past days are shaded lighter.</p></div>'}
function upBestHTML(id,trails,old){var b=UPD.best[id]||{},by={};trails.forEach(function(t){by[t.n]=t});
  var h='<div class="upcard"><h3>Best runs</h3>';
  if(b.st==="load"||!b.st)return h+'<p class="fine" role="status">Pip is picking the best runs…</p></div>';
  if(b.st==="err"||!b.runs.length)return h+'<p class="fine">Pip couldn’t pick runs for this mountain right now.</p></div>';
  return h+'<ul class="upbest">'+b.runs.map(function(x){var t=by[x.n]||{};return'<li>'+upIcon(x.d)+'<div><b>'+esc(x.n)+'</b> '+(old?'':'<span class="uptag '+(t.o?"on":"off")+'">'+(t.o?"Open":"Closed")+'</span>')+'<span class="fine">'+esc(x.why)+'</span></div></li>'}).join("")+'</ul><p class="fine">Pip’s picks from this mountain’s trail list. Check the trail map for where they are.</p></div>'}
function upLiftsHTML(lifts){if(!lifts.length)return"";var rank={open:0,hold:1,soon:2,closed:3},show=(UPD.liftOpen?lifts.filter(function(x){return x.s==="open"}):lifts.slice()).sort(function(a,b){return rank[a.s]-rank[b.s]}),areas={};
  show.forEach(function(x){(areas[x.a||"Lifts"]=areas[x.a||"Lifts"]||[]).push(x)});
  var h='<div class="upcard"><div class="upch"><h3>Lifts</h3><button type="button" class="fsb" data-uplo aria-pressed="'+!!UPD.liftOpen+'">Open only</button></div>';
  if(!show.length)return h+'<p class="fine">No lifts are open right now.</p></div>';
  Object.keys(areas).forEach(function(a){var ks=Object.keys(areas).length>1;h+=(ks?'<h4>'+esc(a)+'</h4>':'')+'<ul class="uplines">'+areas[a].map(function(x){return'<li><span class="updot '+x.s+'" aria-hidden="true"></span><b>'+esc(x.n)+'</b><span class="fine">'+UPLS[x.s]+(x.s==="open"&&x.w!=null?" · "+x.w+" min wait":"")+(x.tm?" · "+esc(x.tm):"")+'</span></li>'}).join("")+'</ul>'});
  return h+'</div>'}
function upTrailsHTML(trails){if(!trails.length)return"";var order=["green","blue","black","double","park","other"],have=order.filter(function(d){return trails.some(function(t){return t.d===d})});
  var td=have.indexOf(UPD.td)>-1?UPD.td:"all",show=trails.filter(function(t){return(td==="all"||t.d===td)&&(!UPD.trailOpen||t.o)});
  show.sort(function(a,b){return order.indexOf(a.d)-order.indexOf(b.d)||(b.o-a.o)||a.n.localeCompare(b.n)});
  var c=function(d){return trails.filter(function(t){return t.d===d}).length},oc=function(d){return trails.filter(function(t){return t.d===d&&t.o}).length};
  var h='<div class="upcard"><div class="upch"><h3>Trails</h3><button type="button" class="fsb" data-upto aria-pressed="'+!!UPD.trailOpen+'">Open only</button></div>'+
    '<div class="fsort" role="group" aria-label="Difficulty"><button type="button" class="fsb" data-uptd="all" aria-pressed="'+(td==="all")+'">All</button>'+have.map(function(d){return'<button type="button" class="fsb" data-uptd="'+d+'" aria-pressed="'+(td===d)+'">'+upIcon(d)+' '+UPDIFF[d][0]+' <small>'+oc(d)+'/'+c(d)+'</small></button>'}).join("")+'</div>';
  if(!show.length)return h+'<p class="fine">No trails match. Turn off Open only to see closed trails.</p></div>';
  return h+'<ul class="uplines uptr">'+show.map(function(t){return'<li>'+upIcon(t.d)+'<b>'+esc(t.n)+'</b><span class="fine">'+(t.o?"Open":"Closed")+(t.g?" · Groomed":"")+(t.a?" · "+esc(t.a):"")+'</span></li>'}).join("")+'</ul></div>'}

/* ---------- drawing and clicks ---------- */
function upPaint(){if(S.view!=="upd")return;var box=$("updbox");if(!box)return;var a=document.activeElement,qf=a&&a.id==="upq",pos=qf?a.selectionStart:0;
  var y=window.scrollY,mp=box.querySelector("#upmap");
  if(S.upd&&mp&&mp.dataset.id===S.upd&&upR(S.upd)){box.querySelector(".uplist").innerHTML=upListHTML();$("uptop").innerHTML=upDetTop(S.upd);$("uprest").innerHTML=upDetRest(S.upd)}
  else box.innerHTML=updHTML();if(qf){var q=$("upq");if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(e){}}}window.scrollTo(0,y)}
(function(){var main=$("main")||document.querySelector("main");if(main&&!$("v-upd")){var v=document.createElement("div");v.className="view";v.id="v-upd";v.innerHTML='<div id="updbox"></div>';main.appendChild(v)}
  VIEWS.push("upd");
  var nav=document.querySelector(".dnav");if(nav&&!nav.querySelector('[data-nav="upd"]')){var b=document.createElement("button");b.setAttribute("data-nav","upd");b.textContent="Mountain updates";nav.appendChild(b)}
  var bar=document.querySelector(".bbar");if(bar&&!bar.querySelector('[data-nav="upd"]')){var c=document.createElement("button");c.setAttribute("data-nav","upd");
    c.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>Updates';bar.appendChild(c)}})();
(function(o){go=function(v,sub){o(v,sub);if(v==="upd"){if(!S.upd){var M=mfind(S.trip.mt),m=M&&UPR.filter(function(r){return r[5]===M.n})[0];if(m&&window.innerWidth>760)S.upd=m[0]}upLoadList();upPaint();window.scrollTo(0,0)}}})(go);
document.addEventListener("click",function(e){var t=e.target,b;if(!t.closest||!t.closest("#v-upd"))return;
  if(b=t.closest("[data-upd]")){e.preventDefault();S.upd=b.dataset.upd;UPD.td="all";upPaint();if(S.upd||window.innerWidth<=760)window.scrollTo(0,0);var h=document.querySelector(".updet h2");if(h&&S.upd){h.setAttribute("tabindex","-1");h.focus({preventScroll:true})}return}
  if(b=t.closest("[data-upplan]")){e.preventDefault();if(typeof pipApply==="function")pipApply({mountain:b.dataset.upplan});pipGoStep(1);return}
  if(b=t.closest("[data-upretry]")){e.preventDefault();delete UPD.det[b.dataset.upretry];upPaint();return}
  /* the trail map now loads by itself (owner's choice, Dec 22, 2026); this tap-to-load handler is kept for old pages */
  if(b=t.closest("[data-upmapon]")){e.preventDefault();b.parentNode.classList.add("live");var f=b.parentNode.querySelector("iframe");if(f){if(!f.getAttribute("src")&&f.dataset.src)f.src=f.dataset.src;f.focus()}return}
  if(t.closest("[data-uplo]")){UPD.liftOpen=UPD.liftOpen?0:1;upPaint();return}
  if(t.closest("[data-upto]")){UPD.trailOpen=UPD.trailOpen?0:1;upPaint();return}
  if(b=t.closest("[data-uptd]")){UPD.td=b.dataset.uptd;upPaint();return}});
document.addEventListener("input",function(e){if(e.target&&e.target.id==="upq"){UPD.q=e.target.value;upPaint()}});
