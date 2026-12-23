/* WHAT THIS FILE DOES: The site's look, Dec 2026.
   1. Today's US to Canadian dollar rate. The USD/CAD button in the header switches every price. The rate comes from
      the European Central Bank's daily reference rates (frankfurter.dev, free, no key), with open.er-api.com as a
      backup, and is kept on this device for 12 hours. Until it arrives, the old fixed rate (FX in 01-basic-helpers.js)
      is used.
   2. A soft photo behind each page (light blue over one of the ski photos): Trip planner, Cost breakdown, Book it,
      Passes, Mountain updates, the mountain pages, and Trip activities, which uses the photo of the kind you picked.
   3. A soft light that follows the mouse on computers (not on phones or tablets). */

/* ---------- 1. live exchange rate ---------- */
var FXDATE="";
function fxUse(r,d){if(!(r>1&&r<2))return;var was=FX;FX=Math.round(r*10000)/10000;FXDATE=d||"";if(CUR==="CAD"&&Math.abs(was-FX)>.0001)try{go(S.view==="home"?"home":S.view)}catch(e){}}
(function(){var c=LS.get("bsty-fx",null);if(c&&c.r&&Date.now()-c.t<432e5){fxUse(c.r,c.d);return}
  var save=function(r,d){LS.set("bsty-fx",{r:r,d:d,t:Date.now()});fxUse(r,d)};
  fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=CAD").then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.rates&&j.rates.CAD)return save(j.rates.CAD,j.date);throw 0})
    .catch(function(){return fetch("https://open.er-api.com/v6/latest/USD").then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.rates&&j.rates.CAD)save(j.rates.CAD,"")})}).catch(function(){})})();
/* the currency button says which one you're seeing, with the rate on hover */
function fxPaint(){var b=$("cur");if(!b)return;b.textContent=CUR==="CAD"?"CAD":"USD";b.title=(CUR==="CAD"?"Prices in Canadian dollars. Tap for US dollars.":"Prices in US dollars. Tap for Canadian dollars.")+" Today’s rate: 1 USD = "+FX.toFixed(4)+" CAD"+(FXDATE?" ("+FXDATE+")":"")}
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#cur"))setTimeout(fxPaint,0)});
fxPaint();setTimeout(fxPaint,4000);

/* ---------- 2. a photo behind each page ---------- */
function pgImg(){var v=S.view;if(v==="home")return"";if(v==="act"){var c=typeof actCat==="function"?actCat():null;return c?c.img:"act-food"}
  if(v==="plan"){if(S.sub.plan==="map")return"bg-racer";return S.step===2?"bg-lift":S.step===3?"bg-ridge":"bg-racer"}
  return{board:"bg-ridge",pass:"bg-jump",upd:"bg-carve",mtn:"bg-carve",info:"bg-racer",vote:"bg-lift"}[v]||"bg-racer"}
var PGNOW="";
function pgBg(){var i=pgImg();if(i===PGNOW)return;PGNOW=i;var el=$("pgbg");if(!el){el=document.createElement("div");el.id="pgbg";el.setAttribute("aria-hidden","true");document.body.insertBefore(el,document.body.firstChild)}
  if(!i){el.className="";return}var nx=new Image();nx.onload=function(){if(PGNOW!==i)return;el.style.backgroundImage="url(images/"+i+".jpg)";el.className="on"};nx.src="images/"+i+".jpg"}
(function(o){go=function(){var r=o.apply(this,arguments);pgBg();return r}})(go);
(function(o){setStep=function(){var r=o.apply(this,arguments);pgBg();return r}})(setStep);
/* The Trail sign look (css/trail-sign.css) hides #pgbg, so its photos are no longer downloaded at all.
   To bring the page photos back, delete the next line and the #pgbg rule in trail-sign.css. */
pgBg=function(){};

/* ---------- 3. a light that follows the mouse ---------- */
(function(){try{if(!matchMedia("(hover:hover) and (pointer:fine)").matches)return}catch(e){return}
  var g=document.createElement("div");g.id="cglow";g.setAttribute("aria-hidden","true");document.body.appendChild(g);
  var x=0,y=0,q=0;function paint(){q=0;g.style.transform="translate3d("+(x-110)+"px,"+(y-110)+"px,0)"}
  /* the light hides over anything you can click or type in, and when you click, so it never sits on a button */
  var HOT="button,a,input,select,textarea,label,summary,[role=button],[role=tab],[role=option],[role=menuitem],[role=menu],[role=listbox],.aco,.pcface,.acttile,.ddm,.dd,.dnav,header,.top,.wzmap,svg,#chat,#flpop,.dcal";
  document.addEventListener("mousemove",function(e){x=e.clientX;y=e.clientY;var t=e.target,hot=t.closest&&t.closest(HOT);if(!hot&&t.nodeType===1)try{hot=getComputedStyle(t).cursor==="pointer"}catch(z){}g.classList.toggle("on",!hot);if(!q)q=requestAnimationFrame(paint)},{passive:true});
  document.addEventListener("mousedown",function(){g.classList.remove("on")},{passive:true});
  document.addEventListener("mouseleave",function(){g.classList.remove("on")});
  /* buttons and cards light up a little where the mouse is */
  document.addEventListener("mouseover",function(e){var t=e.target.closest&&e.target.closest(".btn,.bx,.hrow2,.uprow,.chip,.pcopt,.upcard");if(t)t.classList.add("lit")},{passive:true});
  document.addEventListener("mousemove",function(e){var t=e.target.closest&&e.target.closest(".lit");if(!t)return;var r=t.getBoundingClientRect();t.style.setProperty("--mx",(e.clientX-r.left)+"px");t.style.setProperty("--my",(e.clientY-r.top)+"px")},{passive:true})})();
