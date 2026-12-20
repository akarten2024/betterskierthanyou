/* WHAT THIS FILE DOES: Better "where are you leaving from".
   1. ZIP codes are placed exactly. Before, a ZIP was placed by its first 3 digits only, which could be 150 miles off
      (Mammoth Lakes, 93546, landed near Mojave, so drives to Tahoe came out hours too long). The exact spot comes from
      netlify/functions/drive.js (?geo=zip, free OpenStreetMap lookup) and is remembered on this device.
   2. You can leave from a state or province ("Colorado" starts from its biggest city, Denver) or from a ski resort
      ("Mammoth Mountain (ski resort)", for trips from one mountain to another). Both show up in the suggestions. */

var GEOC=LS.get("bsty-geo",{})||{};
/* only found places are kept on the device, so a lookup that failed once is tried again next visit */
function geoSave(){try{var o={},k=Object.keys(GEOC).filter(function(x){return Array.isArray(GEOC[x])}).slice(-200);k.forEach(function(x){o[x]=GEOC[x]});LS.set("bsty-geo",o)}catch(e){}}
/* Look a place up once; redraw the planner when the answer comes back. */
function geoAsk(key,url){if(GEOC[key]!==undefined)return GEOC[key];GEOC[key]="load";
  fetch(url).then(function(r){return r.ok?r.json():null}).then(function(j){GEOC[key]=j&&isFinite(j.lat)?[j.lat,j.lon]:"none";geoSave();if(typeof drvRedraw==="function")drvRedraw()}).catch(function(){GEOC[key]="none"});return"load"}
function geoLL(v){return v&&v!=="load"&&v!=="none"?v:null}
function stateBig(code){var b=null;pidx().forEach(function(p){if(p.st===code&&(!b||p.n>b.n))b=p});return b}
function stateOf(v){var l=v.toLowerCase().replace(/\s*\((state|province)\)\s*$/,"").trim();
  return Object.keys(SN).filter(function(k){return/^[A-Z]{2}$/.test(k)&&SN[k].toLowerCase()===l&&stateBig(k)})[0]||""}
function mtnOf(v){var n=v.replace(/\s*\(ski resort\)\s*$/i,"").trim().toLowerCase();return MT.filter(function(m){return m.n.toLowerCase()===n})[0]||null}

(function(o){originOf=function(v){var t=(v||"").trim(),na=function(lat,lon){var a=nearAps(lat,lon,1)[0];return a?a.a.code:""};
  /* a state or province: its biggest city ("New York" and "Washington" stay cities) */
  var st=stateOf(t),cityToo=pidx().some(function(p){return p.city.toLowerCase()===t.toLowerCase()});
  if(st&&(/\(state\)$/i.test(t)||!cityToo)){var b=stateBig(st);return{lat:b.lat,lon:b.lon,ap:b.ap,name:SN[st]+" (from "+b.city+")"}}
  /* a ski resort */
  var M=mtnOf(t);if(M&&(/\(ski resort\)$/i.test(t)||!cityToo)){var p=typeof snowPt==="function"?snowPt(M):null,ll=p?[p[2],p[3]]:geoLL(geoAsk("m"+M.n,"/.netlify/functions/drive?geo=mtn&n="+encodeURIComponent(M.n)+"&s="+encodeURIComponent(M.s||"")+"&c="+encodeURIComponent(M.c||"")));
    if(!ll){var ap=DA[M.n]||DS[M.s];if(AC[ap])ll=AC[ap]}
    if(ll)return{lat:ll[0],lon:ll[1],ap:na(ll[0],ll[1]),name:M.n}}
  var r=o.apply(this,arguments);
  /* exact ZIP */
  var z=t.match(/^(?:zip\s*)?(\d{5})(?:-\d{4})?$/i);
  if(z&&r){var g=geoLL(geoAsk("z"+z[1],"/.netlify/functions/drive?geo=zip&z="+z[1]));if(g)return{lat:g[0],lon:g[1],ap:na(g[0],g[1]),name:r.name}}
  return r}})(originOf);

/* suggestions: states and ski resorts too */
(function(o){placeMatches=function(q){var out=o.apply(this,arguments),l=(q||"").trim().toLowerCase();if(l.length<2||/^\d+$/.test(l))return out;
  Object.keys(SN).forEach(function(k){if(/^[A-Z]{2}$/.test(k)&&SN[k].toLowerCase().indexOf(l)===0&&stateBig(k)&&out.length<11){var b=stateBig(k);out.unshift({label:SN[k]+" (state)",state:1,sub:"Leave from "+b.city+", the biggest city"})}});
  var ms=MT.filter(function(m){var n=m.n.toLowerCase();return n.indexOf(l)===0||n.indexOf(" "+l)>-1}).slice(0,3);
  ms.forEach(function(m){out.push({label:m.n+" (ski resort)",mtn:1,sub:"Ski resort in "+(SN[m.s]||m.s)})});return out}})(placeMatches);
(function(o){placeRow=function(p,i){if(!p.state&&!p.mtn)return o.apply(this,arguments);
  return'<button type="button" class="aco" role="option" data-i="'+i+'"><span class="an"><b>'+esc(p.label)+'</b><small>'+esc(p.sub)+'</small></span></button>'}})(placeRow);
