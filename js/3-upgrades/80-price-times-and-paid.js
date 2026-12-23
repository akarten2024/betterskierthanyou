/* WHAT THIS FILE DOES: Two things.
   1. "Checked 12 min ago" on flight prices. netlify/functions/flight.js stamps each flight with `at`, the time Google
      Flights was really asked (its answers are reused for up to 3 hours), and the Find flights list and the picked-
      flight note (79) show how long ago that was. The times tick forward on their own.
   2. "Who's paid" on the trip board for groups: each person's share of the shared costs (lodging, and gas when
      driving), a name box and a Paid checkbox. It's kept with the trip (S.bk.pd, saved by bkSave) and rides along in the
      share link (the &k= part), so an updated link shows friends who has paid. A shared board shows it read-only. */

/* ---------- 1. how long ago ---------- */
function agoTxt(t){var m=Math.round((Date.now()-t)/60000);if(m<1)return"just now";if(m<60)return m+" min ago";var h=Math.round(m/60);
  if(h<24)return h+" hr ago";try{return"on "+new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}catch(e){return"earlier"}}
function agoHTML(t){var iso="";try{iso=new Date(t).toISOString()}catch(e){}return'<time data-ago="'+Math.round(t)+'" datetime="'+iso+'">'+agoTxt(t)+'</time>'}
setInterval(function(){document.querySelectorAll("time[data-ago]").forEach(function(e){var t=agoTxt(+e.dataset.ago);if(e.textContent!==t)e.textContent=t})},30000);

if(typeof flListHTML==="function")(function(o){flListHTML=function(leg,list){var h=o.apply(this,arguments);try{
  var ts=(list||[]).map(function(x){return +x.at||0}).filter(Boolean);if(!ts.length)return h;
  return h+'<p class="fine flat">Prices from Google Flights, checked '+agoHTML(Math.min.apply(null,ts))+'. Fares change often, so confirm the price when you book.</p>'}catch(e){return h}}})(flListHTML);

/* ---------- 2. who's paid ---------- */
/* each person's share of the shared costs, from the same rows the cost breakdown splits (49) */
function pdShare(){try{var P=planState(),c=P.c,T=c.n,trav=S.trip.trav,sh=0,lb=[];if(T<2||S.trip.solo)return null;
  c.it.forEach(function(x){var k=rowKey(x),v=x[2]||0;if(k==="lodge"&&v){sh+=v;lb.push("lodging")}else if(k==="travel"&&!trav&&v){sh+=v;lb.push("gas")}});
  return sh>0?{each:Math.round(sh),n:T,lb:lb}:null}catch(e){return null}}
function pdShared(){return!!(S.board&&S.board.shared)}
/* the list to show: yours (S.bk.pd) or the one that came in a shared link (S.sharePd) */
function pdGet(n){var src=pdShared()?(S.sharePd||{names:[],paid:[]}):((S.bk||bkLoad()).pd||(S.bk.pd={names:[],paid:[]}));
  /* you're usually the one who booked, so you start ticked */
  var o={names:(src.names||[]).slice(0,n),paid:(src.paid&&src.paid.length?src.paid:[1]).slice(0,n)};
  for(var i=0;i<n;i++){if(typeof o.names[i]!=="string"||!o.names[i])o.names[i]=i===0?"You":"Person "+(i+1);o.paid[i]=o.paid[i]?1:0}
  /* on a friend's screen "You" would mean them, so say who it really is */
  if(pdShared()&&o.names[0]==="You")o.names[0]="Trip organizer";
  return o}
function pdSum(o,each){var k=o.paid.filter(Boolean).length,n=o.names.length;
  return k+" of "+n+" paid"+(k<n?" · "+D(each*(n-k))+" still to collect":" · all settled")}
function pdHTML(){var s=pdShare();if(!s)return"";var o=pdGet(s.n),ro=pdShared();
  var h='<section class="bdpaid" id="bdpaid" aria-labelledby="bdpaid-h"><h2 class="bh2" id="bdpaid-h">Who’s paid</h2>'+
    '<p class="fine">Each person’s share of the '+s.lb.join(" and ")+' is <b>'+D(s.each)+'</b>. '+
    (ro?'This shows who had paid when the link was sent.':'Tick people off as they pay the person who booked. Send the link again to show the group.')+'</p><ul class="pdl">';
  o.names.forEach(function(n,i){var id="pd-"+i;
    h+='<li class="'+(o.paid[i]?"on":"")+'">'+(ro?'<span class="pdn">'+esc(n)+'</span>':'<input class="txt pdn" type="text" maxlength="24" data-pd="name" data-i="'+i+'" value="'+esc(n)+'" aria-label="Name of person '+(i+1)+'">')+
      '<span class="pdam">'+D(s.each)+'</span>'+
      '<label class="chk pdc" for="'+id+'"><input type="checkbox" id="'+id+'" data-pd="paid" data-i="'+i+'"'+(o.paid[i]?" checked":"")+(ro?" disabled":"")+'><span>Paid</span></label></li>'});
  return h+'</ul><p class="fine pdsum" id="pdsum" aria-live="polite">'+pdSum(o,s.each)+'</p></section>'}

(function(o){boardHTML=function(){var h=o.apply(this,arguments);try{var p=pdHTML();if(!p)return h;
  var i=h.indexOf('<section class="bdshare"');return i<0?h+p:h.slice(0,i)+p+h.slice(i)}catch(e){return h}}})(boardHTML);

/* saving: no redraw, so typing a name keeps the cursor where it is */
function pdSave(o){var b=S.bk||bkLoad();b.pd={names:o.names.slice(),paid:o.paid.slice()};bkSave();
  try{if(typeof sessLater==="function")sessLater();var link=shareLink();document.querySelectorAll('input[aria-label="Trip board link"]').forEach(function(x){x.value=link});if(typeof baddrSet==="function")baddrSet()}catch(e){}}
function pdEdit(e){var t=e.target;if(!t||!t.dataset||!t.dataset.pd||pdShared())return;var s=pdShare();if(!s)return;
  var o=pdGet(s.n),i=+t.dataset.i;if(!(i>=0&&i<s.n))return;
  if(t.dataset.pd==="name"){o.names[i]=String(t.value||"").slice(0,24)}
  else if(t.dataset.pd==="paid"){o.paid[i]=t.checked?1:0;var li=t.closest("li");if(li)li.classList.toggle("on",t.checked)}
  pdSave(o);var sm=$("pdsum");if(sm)sm.textContent=pdSum(o,s.each)}
document.addEventListener("input",pdEdit);document.addEventListener("change",function(e){if(e.target&&e.target.dataset&&e.target.dataset.pd==="paid")pdEdit(e)});

/* the share link carries it: {p:[names, paid]} inside the BK2 part */
(function(o){bkShareStr=function(){var r=o.apply(this,arguments);try{var s=pdShare(),b=S.bk||bkLoad();
  /* passing on a shared board keeps the paid list it came with */
  if(pdShared()){if(!s||!S.sharePd)return r;var sq={};if(r){var sm=r.match(/BK2-([A-Za-z0-9+\/=]+)/);if(sm)sq=b64d(sm[1])||{}}sq.p=[S.sharePd.names,S.sharePd.paid];return"&k=BK2-"+b64e(sq)}
  if(!s||!b.pd||!(b.pd.paid||[]).some(function(v,i){return i>0?v:!v})&&!(b.pd.names||[]).some(function(n,i){return n&&n!==(i===0?"You":"Person "+(i+1))}))return r;
  var q=pdGet(s.n),obj={};if(r){var m=r.match(/BK2-([A-Za-z0-9+\/=]+)/);if(m)obj=b64d(m[1])||{}}
  obj.p=[q.names,q.paid];return"&k=BK2-"+b64e(obj)}catch(e){return r}}})(bkShareStr);
(function(o){bkShareLoad=function(raw){var r=o.apply(this,arguments);S.sharePd=null;try{var m=String(raw).match(/[#?&]k=BK2-([A-Za-z0-9+\/=]+)/);if(!m)return r;
  var x=b64d(m[1]),p=x&&x.p;if(Array.isArray(p)&&Array.isArray(p[0])&&Array.isArray(p[1]))
    S.sharePd={names:p[0].slice(0,12).map(function(n){return okText(String(n||""),24)}),paid:p[1].slice(0,12).map(function(v){return v?1:0})}}catch(e){}return r}})(bkShareLoad);
