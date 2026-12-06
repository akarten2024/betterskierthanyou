/* WHAT THIS FILE DOES: The map of ski areas. */
/* ===== map ===== */
var CANK={BC:1,AB:1,SK:1,MB:1,ON:1,QC:1,NB:1,NS:1,NL:1,PE:1,YT:1,NT:1},MCONT=["North America","Europe","Asia","Oceania","South America"];
S.map={lv:"world",cont:"",cty:""};
function contOf(c){var m=MT.filter(function(x){return x.c===c})[0];return m?m.k:""}
function lvl(n,mx){return n?Math.max(1,Math.ceil(Math.sqrt(n/mx)*4)):0}
function mpath(cls,attr,d,ttl){return '<path class="mp'+cls+'"'+attr+' d="'+d+'"><title>'+esc(ttl)+'</title></path>'}
function naSvg(only,cnt){var mx=1,p="",t="";Object.keys(cnt).forEach(function(k){if(MAPD.r[k]&&cnt[k]>mx)mx=cnt[k]});
Object.keys(MAPD.r).forEach(function(k){if(only&&!only(k))return;var n=cnt[k]||0,lv=lvl(n,mx),nm=SN[k]||k;p+=mpath((n?' has h'+lv:'')+(S.trip.st===k?' sel':''),(n?' data-st="'+k+'" tabindex="0" role="button"':''),MAPD.r[k],nm+(n?': '+n+' mountain'+(n>1?'s':''):': none listed'));if(n>=2&&MAPD.c[k])t+='<text class="mt-l" x="'+MAPD.c[k][0]+'" y="'+(MAPD.c[k][1]+4)+'">'+n+'</text>'});return p+t}
RES.map=function(compact){var M=compact?{lv:"cty",cty:S.trip.cn,cont:""}:S.map,cnt={},cc={};MT.forEach(function(m){cnt[m.s]=(cnt[m.s]||0)+1;cc[m.c]=(cc[m.c]||0)+1});
var svg="",vb="",fit="",chips="",note="";
var mxc=Math.max.apply(null,Object.keys(cc).map(function(k){return cc[k]}));
function ctChip(c){return '<button class="chip" data-ct="'+esc(c)+'">'+esc(c)+' ('+cc[c]+')</button>'}
if(M.lv==="world"||(M.lv==="cont"&&M.cont!=="North America")){
 vb=M.lv==="world"?"0 0 1000 520":GEO.cont[M.cont].join(" ");
 Object.keys(GEO.world).forEach(function(nm){var n=cc[nm]||0,g=GEO.world[nm];if(M.lv==="cont"&&g.k!==M.cont&&!n)return;svg+=mpath(n?' has h'+lvl(n,mxc):'',(n?' data-ct="'+esc(nm)+'" data-n="'+n+'" tabindex="0" role="button"':''),g.d,nm+(n?': '+n+' mountain'+(n>1?'s':''):': none listed'))});
 var lst=cnts().filter(function(c){return M.lv==="world"||contOf(c)===M.cont});chips=lst.map(ctChip).join("");
 note=M.lv==="world"?"Tap a country to see its regions, or pick a continent above.":"Tap a country to zoom in.";
}else if(M.lv==="cont"){vb="0 0 "+MAPD.w+" "+MAPD.h;svg=naSvg(null,cnt);chips=cnts().filter(function(c){return contOf(c)==="North America"}).map(ctChip).join("");note="Darker means more mountains. Tap a state or province, or choose a country.";
}else{
 var c=M.cty,g=GEO.ctry[c],regs=Object.keys(cnt).filter(function(k){return MT.some(function(m){return m.c===c&&m.s===k})}).sort(function(x,y){return(SN[x]||x)<(SN[y]||y)?-1:1});
 if(c==="United States"||c==="Canada"){vb="0 0 "+MAPD.w+" "+MAPD.h;fit="1";svg=naSvg(c==="Canada"?function(k){return CANK[k]}:function(k){return !CANK[k]},cnt)}
 else if(g&&g.regions&&!g.outline){fit="1";var mx=1,rc={};regs.forEach(function(r){var k=g.alias[r];if(k){rc[k]=rc[k]||{n:0,s:[]};rc[k].n+=cnt[r];rc[k].s.push(r)}});Object.keys(rc).forEach(function(k){if(rc[k].n>mx)mx=rc[k].n});
  vb="0 0 800 600";var lab="";Object.keys(g.regions).forEach(function(k){var r=g.regions[k],x=rc[k],n=x?x.n:0;svg+=mpath((n?' has h'+lvl(n,mx):'')+(S.trip.st===(x?x.s.join("|"):"")?' sel':''),(n?' data-st="'+esc(x.s.join("|"))+'" data-n="'+n+'" tabindex="0" role="button"':''),r.d,(x?x.s.join(" / "):k.replace(/^_/,""))+(n?': '+n+' mountain'+(n>1?'s':''):''));if(n)lab+='<text class="mt-l" data-lab="1" x="'+r.c[0]+'" y="'+r.c[1]+'">'+n+'</text>'});svg+=lab}
 else{fit="1";var w=g&&g.d?g:GEO.world[c],n0=cc[c]||0;vb="0 0 800 600";svg=w?mpath(' has h4',' data-st="'+esc(regs.join("|"))+'" data-n="'+n0+'" tabindex="0" role="button"',w.d,c+': '+n0+' mountains'):""}
 chips=regs.map(function(r){return '<button class="chip" data-st="'+esc(r)+'">'+esc(SN[r]||r)+' ('+cnt[r]+')</button>'}).join("");
 note="Tap a region to list its mountains. Regions without a shape are in the buttons below."}
var ctl="";
if(!compact){ctl='<div class="seg" style="margin-bottom:10px"><button class="chip'+(M.lv==="world"?' on':'')+'" data-mc="World">World</button>'+MCONT.map(function(x){return '<button class="chip'+((M.lv==="cont"&&M.cont===x)||(M.lv==="cty"&&contOf(M.cty)===x)?' on':'')+'" data-mc="'+x+'">'+x+'</button>'}).join("")+'</div><label class="f" style="max-width:320px"><span>Zoom to a country</span><select class="txt" id="mcty" style="margin:0">'+opt("","All countries",!M.cty||M.lv!=="cty")+cnts().map(function(x){return opt(x,x+' ('+cc[x]+')',M.lv==="cty"&&M.cty===x)}).join("")+'</select></label>'}
var title=M.lv==="cty"?M.cty:M.lv==="cont"?M.cont:"World";
return (compact?'':'<h2>Map of ski areas · '+esc(title)+'</h2>')+(compact?'':'<p class="sub">Darker means more mountains. '+note+'</p>')+ctl+'<svg class="nam" viewBox="'+vb+'" style="--sw:'+(M.lv==='cty'?'.8':(+vb.split(' ')[2]/1500).toFixed(2))+'"'+(fit?' data-fit="1"':'')+' role="group" aria-label="Ski area map: '+esc(title)+'">'+svg+'</svg><div class="legend" style="margin-top:8px"><span><i style="background:color-mix(in srgb,var(--blue) 25%,var(--card))"></i>Few</span><span><i style="background:var(--blue)"></i>Many</span><span><i style="background:var(--line)"></i>None listed</span></div><div class="seg" style="margin:12px 0 0">'+chips+'</div>'};
(function(){var busy=0;function post(){if(busy)return;busy=1;try{document.querySelectorAll('svg.nam[data-fit="1"]:not([data-done])').forEach(function(s){var ps=s.querySelectorAll("path.mp");if(!ps.length)return;var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,ok=0;ps.forEach(function(p){var b=p.getBBox();if(b.width||b.height){ok=1;x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.width);y1=Math.max(y1,b.y+b.height)}});if(!ok)return;var w=x1-x0,h=y1-y0,pd=Math.max(w,h)*.04;s.setAttribute("viewBox",(x0-pd)+" "+(y0-pd)+" "+(w+2*pd)+" "+(h+2*pd));var fs=Math.max(w,h)/38;s.querySelectorAll("text[data-lab]").forEach(function(t){t.style.fontSize=fs+"px";t.setAttribute("dy",fs*.35)});s.querySelectorAll("path.mp").forEach(function(p){p.style.strokeWidth=Math.max(w,h)/700});s.setAttribute("data-done","1")})}catch(e){}busy=0}
new MutationObserver(post).observe(document.documentElement,{childList:true,subtree:true})})();
