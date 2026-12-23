/* WHAT THIS FILE DOES: Pip rating and visitor star ratings for each mountain. Talks to the ratings function. */
/* ===== Pip ratings: value, beginner friendliness, size. Built only from data on this site. ===== */
var PR_PRICES=null;
function prAcres(m){var q=typeof QF!=="undefined"&&QF[m.n];var a=q?+String(q[1]).replace(/[^0-9]/g,""):0;if(a>0)return a;return typeof ACRES!=="undefined"&&ACRES[m.n]?ACRES[m.n]:0}
function prVert(m){var q=typeof QF!=="undefined"&&QF[m.n];var v=q?+String(q[0]).replace(/[^0-9]/g,""):0;return v>0?v:0}
function prCheaper(price){if(!PR_PRICES)PR_PRICES=MT.map(function(x){return x.$}).filter(function(x){return x>0}).sort(function(a,b){return a-b});var c=0;for(var i=0;i<PR_PRICES.length;i++){if(PR_PRICES[i]<price)c++;else break}return Math.round(c/PR_PRICES.length*100)}
/* visitor data: ratings, loaded from the site's own rate function when it exists */
var VISITS={"Vail":1.63,"Breckenridge":1.60,"Mammoth Mountain":1.13,"Keystone":1.04,"Steamboat":0.92,"Beaver Creek":0.92,"Heavenly":0.89,"Northstar":0.74,"Aspen Snowmass":0.73,"Okemo":0.61};/* about 2013-14 season skier visits in millions, from published top-10 lists */
var RT={d:null,url:"/.netlify/functions/rate"};
function rtOK(){return/^https?:$/.test(location.protocol)&&!/(^|\.)claude\.ai$|claudeusercontent/.test(location.hostname)}
function rtMine(){try{return JSON.parse(localStorage.getItem("bsty-myrate")||"{}")||{}}catch(e){return{}}}
function rtStat(n){var x=(typeof RT!=="undefined"&&RT&&RT.d)?RT.d[n]:null;return x?{sum:x[0],cnt:x[1],sav:x[2],avg:x[1]?x[0]/x[1]:0}:{sum:0,cnt:0,sav:0,avg:0}}
function rtLoad(){if(!rtOK())return;var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},10000);fetch(RT.url,{signal:ctl.signal}).then(function(r){clearTimeout(tm);if(!r.ok)throw 0;return r.json()}).then(function(d){RT.d=d;try{if(S.view==="mtn"&&$("mtnbox"))draw("mtn");else if(S.view==="plan"&&S.sub.plan==="trip")draw("trip")}catch(e){}}).catch(function(){})}
function rtPost(b){return fetch(RT.url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)})}
/* OpenSkiMap run data (RD in js/0-data/run-difficulty.js): km of runs, and the share of easy runs by length.
   In North America easy means green; in Europe and Japan green and blue both count as easy, so the bar is higher. */
/* Google star rating and review count (netlify/functions/grating.js), fetched only for the mountain page you open and
   kept for this visit. Google ratings for ski areas sit between about 3.5 and 4.9, so they are stretched to 1 to 5. */
var GR=(function(){try{return JSON.parse(sessionStorage.getItem("bsty-grate")||"{}")||{}}catch(e){return{}}})();
function grScore(r){return Math.max(1,Math.min(5,Math.round(((r-3.5)/1.3*4+1)*10)/10))}
function grPop(n){return n>=15000?5:n>=6000?4.5:n>=2500?4:n>=1000?3.5:n>=400?3:n>=150?2:1}
function grGet(M){if(!M||GR[M.n]!==undefined||!rtOK())return;GR[M.n]=0;
  fetch("/.netlify/functions/grating?n="+encodeURIComponent(M.n)+"&s="+encodeURIComponent(SN[M.s]||M.s||"")+"&c="+encodeURIComponent(M.c||"")).then(function(r){return r.ok?r.json():null}).then(function(j){
    if(!j||!(j.r>0))return;GR[M.n]=j;try{var k={};Object.keys(GR).forEach(function(x){if(GR[x])k[x]=GR[x]});sessionStorage.setItem("bsty-grate",JSON.stringify(k))}catch(e){}
    if(S.view==="mtn"&&S.mtn===M.n)draw("mtn")}).catch(function(){})}
function prKm(km){return km>=150?5:km>=60?4:km>=25?3:km>=8?2:1}
function prBeg(rd,t){var e=rd[1],na=rd[4]==="na",b=na?(e>=35?5:e>=25?4:e>=15?3:e>=8?2:1):(e>=60?5:e>=45?4:e>=30?3:e>=15?2:1);if(t&&t.beg)b=Math.max(b,4);if(t&&t.steep)b=Math.min(b,3);
  return{s:b,why:"About "+e+"% of the runs are easy ("+(na?"green":"green or blue")+"), "+rd[2]+"% intermediate and "+rd[3]+"% advanced, by length of the runs mapped on OpenSkiMap."+(t&&t.beg?" Also known for its beginner areas.":t&&t.steep?" Also known for steep terrain.":"")}}
function pipRate(m){var out={},pr=m.$>0?prCheaper(m.$):null;
if(pr!==null){var v=pr>=80?1:pr>=60?2:pr>=40?3:pr>=20?4:5;out.val={s:v,why:"Day ticket about "+D(m.$)+", pricier than "+pr+"% of the "+PR_PRICES.length+" mountains listed."}}else out.val={s:null,why:"Ticket price not listed."};
var a=prAcres(m),vt=prVert(m),q=typeof QF!=="undefined"&&QF[m.n],lf=q?+String(q[3]).replace(/[^0-9]/g,""):0,zs=[];
var rd=typeof RD!=="undefined"&&RD[m.n]?RD[m.n]:null,km=rd?rd[0]:0;if(!lf&&rd&&rd[5])lf=rd[5];
if(a>0)zs.push(a>=3000?5:a>=1500?4:a>=800?3:a>=300?2:1);if(vt>0)zs.push(vt>=3000?5:vt>=2000?4:vt>=1200?3:vt>=600?2:1);if(km>0)zs.push(prKm(km));
if(zs.length){out.ter={s:Math.round(zs.reduce(function(x,y){return x+y},0)/zs.length),why:[a>0?"About "+a.toLocaleString("en-US")+" skiable acres":"",vt>0?vt.toLocaleString("en-US")+" ft of vertical":"",km>0?"about "+Math.round(km)+" km of mapped runs (OpenSkiMap)":"",lf>0?lf+" lifts":""].filter(Boolean).join(", ").replace(/^a/,"A")+"."}}else out.ter={s:null,why:"Not rated. Size and vertical drop are not listed."};
var st=rtStat(m.n),mine=rtMine()[m.n];
var gr=GR[m.n]&&GR[m.n].n>=25?GR[m.n]:null;
if(st.cnt>=5||gr){var gs=gr?grScore(gr.r):null,ev=st.cnt>=5?(gs!==null?(st.avg+gs)/2:st.avg):gs;out.enj={s:Math.round(ev*10)/10,why:[gr?"Google rating "+gr.r.toFixed(1)+" out of 5 from "+gr.n.toLocaleString("en-US")+" reviews.":"",st.cnt>=5?"Average of "+st.cnt+" visitor ratings on this site: "+st.avg.toFixed(1)+" out of 5.":""].filter(Boolean).join(" "),lnk:gr&&/^https:\/\//.test(gr.u||"")?gr.u:""}}else out.enj={s:null,why:st.cnt>0?"Not rated yet. "+st.cnt+" visitor rating"+(st.cnt>1?"s":"")+" so far. It needs 5.":"Not rated yet. Visitors can rate it below."};
var est=null,pz=[];if(a>0)pz.push(a>=3000?5:a>=1500?4:a>=800?3:a>=300?2:1);if(vt>0)pz.push(vt>=3000?5:vt>=2000?4:vt>=1200?3:vt>=600?2:1);if(lf>0)pz.push(lf>=25?5:lf>=15?4:lf>=8?3:lf>=4?2:1);if(km>0)pz.push(prKm(km));
if(pz.length){est=pz.reduce(function(x,y){return x+y},0)/pz.length;if(m.p==="E"||m.p==="I")est=Math.min(5,est+1)}
var it=st.cnt+st.sav,vs=it>=100?5:it>=40?4:it>=15?3:it>=5?2:null;var vis=(typeof VISITS!=="undefined"&&VISITS)?VISITS[m.n]:0;if(vis){var vv=vis>=1?5:vis>=.7?4.5:4;est=est===null?vv:Math.max(est,vv)}
if(gr){var gp=grPop(gr.n);est=est===null?gp:(est+2*gp)/3}
if(est!==null||vs!==null){var ps=est!==null&&vs!==null&&it>=20?(est+vs)/2:(est!==null?est:vs);out.pop={s:Math.round(ps*10)/10,why:(vis?"About "+vis.toFixed(2)+" million skier visits in 2013-14, one of the 10 most visited US resorts (older published figure). ":"")+(est!==null?"Also estimated from lifts, acres, vertical and run length"+(m.p==="E"||m.p==="I"?", plus a boost for being on a major pass network (Epic or Ikon)":"")+".":"")+(gr?" About "+gr.n.toLocaleString("en-US")+" Google reviews.":"")+(it>=5?" Visitors: "+st.cnt+" rating"+(st.cnt===1?"":"s")+".":" Visitor ratings will refine this.")}}else out.pop={s:null,why:"Not rated. We do not have size or visitor data for this mountain."};
var t=terr(m);if(rd){out.beg=prBeg(rd,t)}else if(t.beg)out.beg={s:5,why:"Known for beginner terrain and learning areas. General reputation, not official trail data."};else if(t.steep)out.beg={s:2,why:"Known for steep, expert terrain. General reputation, not official trail data."};else out.beg={s:null,why:"Not rated. We do not have beginner terrain info for this mountain."};
out.sch=hasSchool(m)?{s:5,why:"Has a ski school, based on the list on this site."}:{s:null,why:"Not rated. No ski school listed."};
var W=[["pop",.30],["ter",.25],["val",.20],["enj",.10],["beg",.10],["sch",.05]],sw=0,sv=0,nn=0;W.forEach(function(w){var x=out[w[0]].s;if(x!==null){sw+=w[1];sv+=w[1]*x;nn++}});
out.all=(out.ter.s!==null||out.pop.s!==null)&&nn>=2?Math.round(sv/sw*10)/10:null;out.n=nn;out.size=out.ter;return out}
function prPips(s){if(s===null)return'<span class="prp na" aria-label="Not rated">Not rated</span>';var rs=Math.round(s),h='<span class="prp" role="img" aria-label="'+s+' out of 5">';for(var i=1;i<=5;i++)h+='<i class="'+(i<=rs?'on':'')+'"></i>';return h+'</span>'}
function prLabel(x){return x>=4.2?"Great pick":x>=3.5?"Good pick":x>=2.5?"Okay pick":"Limited fit"}
function rateWidget(M){var mine=rtMine()[M.n],h='<div class="rwid" data-rmt="'+esc(M.n)+'"><b>Been to '+esc(M.n)+'? Rate your experience</b><div class="rstars" role="group" aria-label="Rate from 1 to 5 stars">';
for(var i=1;i<=5;i++)h+='<button type="button" class="rs'+(mine&&i<=mine?' on':'')+'" data-rate="'+i+'" aria-label="'+i+' star'+(i>1?'s':'')+'"'+(mine?' disabled':'')+'></button>';
return h+'</div><small class="rmsg" role="status">'+(mine?"Thanks. You rated this "+mine+" out of 5.":(rtOK()?"One tap. No account needed. Only the stars are saved; your IP address is kept for one day to stop repeat votes.":"Ratings can be saved on the live site."))+'</small></div>'}
function ratingCard(M){var r=pipRate(M);return'<section class="card prcard" id="mrate" aria-labelledby="prh"><div class="prhead"><div><h2 id="prh" style="margin:0">Pip rating</h2><p class="sub" style="margin:2px 0 0">A quick guide to whether '+esc(M.n)+' is a good pick.</p></div>'+(r.all!==null?'<div class="prall"><b>'+r.all.toFixed(1)+'</b><small>out of 5 · '+prLabel(r.all)+'</small></div>':'<div class="prall"><b>Not enough data</b><small>Needs size data</small></div>')+'</div><ul class="prlist">'+[["Popularity and scale",r.pop],["Terrain",r.ter],["Price and value",r.val],["Beginner friendly",r.beg],["Ski school",r.sch],["Overall enjoyment (reviews)",r.enj]].map(function(x){return'<li><div class="prtop"><b>'+x[0]+'</b>'+prPips(x[1].s)+'</div><small>'+esc(x[1].why)+'</small>'+(x[1].lnk?'<small><a class="lnk" href="'+esc(x[1].lnk)+'" target="_blank" rel="noopener noreferrer">See Google reviews ↗</a></small>':'')+'</li>'}).join("")+'</ul>'+rateWidget(M)+'<p class="fine" style="margin:10px 0 0">How this works: popularity and scale count the most (30%), then terrain (25%), price (20%), beginner friendliness (10%), visitor enjoyment (10%) and ski school (5%). Mountains are only scored on what we have data for. Popularity is estimated from lifts, acres, vertical, run length, pass network and the number of Google reviews, and enjoyment uses the Google rating plus visitor ratings on this site. A mountain needs size data to get an overall score. It does not include crowds, lift lines or snow quality. Check recent reviews and the snow report too.</p></section>'}
(function(o){mtnHTML=function(){var M=mfind(S.mtn),h=o(),k=h.indexOf('<div class="mgrid">');return k>0?h.slice(0,k)+ratingCard(M)+h.slice(k):h+ratingCard(M)}})(mtnHTML);
function prPill(M){var r=pipRate(M),t=r.all!==null?'<span class="prt prt0" title="Pip rating, from the factors in the details">Pip rating '+r.all.toFixed(1)+' out of 5</span>':(r.val.s!==null?'<span class="prt prt0" title="Pip value rating, from ticket price">Pip value rating '+r.val.s+' out of 5</span>':'');return t?'<span class="prrow">'+t+prDet(M.n)+'</span>':''}
function prDet(n){return'<span class="prd" role="button" tabindex="0" data-prd="'+esc(n)+'">Show rating details</span>'}
function prRows(M){var r=pipRate(M),a=prAcres(M),vt=prVert(M),pr=M.$>0?prCheaper(M.$):null;
var vz=vt>0?(vt>=3000?5:vt>=2000?4:vt>=1200?3:vt>=600?2:1):null,az=a>0?(a>=3000?5:a>=1500?4:a>=800?3:a>=300?2:1):null;
return[["Beginner friendliness",r.beg.s,r.beg.why],["Vertical drop",vz,vt>0?vt.toLocaleString("en-US")+" ft of vertical.":"Not rated. Vertical drop is not listed."],["Skiable acres",az,a>0?"About "+a.toLocaleString("en-US")+" acres.":"Not rated. Skiable acres are not listed."],["Price",r.val.s,r.val.why],["Popularity",r.pop.s,r.pop.why],["Ski school",r.sch.s,r.sch.why],["Visitor enjoyment",r.enj.s,r.enj.why]]}
function prModal(n){var M=mfind(n);if(!M)return;var r=pipRate(M),old=document.getElementById("prmod");if(old)old.remove();var d=document.createElement("div");d.id="prmod";d.className="prmod";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-labelledby","prmt");
d.innerHTML='<div class="prbox"><button type="button" class="prx" data-prdx="1" aria-label="Close">&times;</button><h2 id="prmt" style="margin:0 0 2px">'+esc(M.n)+'</h2><p class="sub" style="margin:0 0 10px">'+(r.all!==null?'Pip rating <b>'+r.all.toFixed(1)+' out of 5</b> · '+prLabel(r.all):'Not enough data for an overall rating')+'</p><ul class="prlist">'+prRows(M).map(function(x){return'<li><div class="prtop"><b>'+x[0]+'</b>'+prPips(x[1])+'</div><small>'+esc(x[2])+'</small></li>'}).join("")+'</ul><div class="snow-act"><button type="button" class="btn" data-prdfull="'+esc(M.n)+'">See full rating</button><button type="button" class="btn ghost" data-prdx="1">Close</button></div><p class="fine" style="margin:8px 0 0">Popularity and scale count most, then terrain, price, beginner friendliness, enjoyment and ski school. Mountains are scored on the data we have.</p></div>';
document.body.appendChild(d);PRMOD_FROM=document.activeElement;var c=d.querySelector(".prx");if(c)c.focus()}
var PRMOD_FROM=null;
function prClose(){var d=document.getElementById("prmod");if(d)d.remove();try{if(PRMOD_FROM&&PRMOD_FROM.focus)PRMOD_FROM.focus()}catch(e){}}
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-prd],[data-prdx],[data-prdfull],.prmod");if(!t)return;
if(t.dataset&&t.dataset.prd){e.stopPropagation();e.preventDefault();prModal(t.dataset.prd);return}
if(t.dataset&&t.dataset.prdfull){e.stopPropagation();var n=t.dataset.prdfull;prClose();openMt(n,false);return}
if(t.dataset&&t.dataset.prdx){e.stopPropagation();prClose();return}
if(t.id==="prmod"&&e.target===t)prClose()},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&document.getElementById("prmod")){prClose();return}
var t=e.target;if((e.key==="Enter"||e.key===" ")&&t&&t.dataset&&t.dataset.prd){e.preventDefault();e.stopPropagation();prModal(t.dataset.prd)}},true);

document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-rate]");if(!b)return;e.stopPropagation();var w=b.closest("[data-rmt]"),n=w.dataset.rmt,v=+b.dataset.rate,msg=w.querySelector(".rmsg");
if(!rtOK()){msg.textContent="Ratings can be saved on the live site.";return}
rtPost({m:n,stars:v}).then(function(r){if(r.ok||r.status===429){var o=rtMine();o[n]=v;try{localStorage.setItem("bsty-myrate",JSON.stringify(o))}catch(x){}if(r.ok&&RT&&RT.d){var x=RT.d[n]||[0,0,0];RT.d[n]=[x[0]+v,x[1]+1,x[2]]}draw("mtn")}else throw 0}).catch(function(){msg.textContent="Could not save your rating. Try again later."})},true);
rtLoad();
/* ask for the Google rating when a mountain page opens */
(function(o){mtnHTML=function(){var h=o.apply(this,arguments);try{grGet(mfind(S.mtn))}catch(e){}return h}})(mtnHTML);
