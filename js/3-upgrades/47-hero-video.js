/* WHAT THIS FILE DOES
   Plays the ski video behind the whole home page as you scroll.
   - The video is fixed to the screen behind every home section. How far down
     the home page you are decides which moment of the video is shown, so
     scrolling down plays it forward and scrolling up plays it back.
   - Past the first screen it fades in extra darkness (the --dim setting on
     .hbg) so the sections below stay easy to read.
   - Computers get the wide version (images/hero-carve-wide.mp4), phones a tall
     crop (images/hero-carve-tall.mp4). The whole file is downloaded first so
     jumping around in it is smooth.
   - People who turned on "reduce motion" on their device see a still picture
     instead (the CSS hides the video).
   - It also tells the header when you have scrolled past the first screen, so
     the header gets a dark background behind it. */
(function(){
var hero=document.getElementById("hero"),bg=hero&&hero.querySelector(".hbg"),v=document.getElementById("hv"),bar=document.getElementById("hprog");
if(!hero)return;
function onHome(){return document.body.classList.contains("ishome")}

function pastHero(){document.body.classList.toggle("past-hero",hero.getBoundingClientRect().bottom<=90)}
addEventListener("scroll",pastHero,{passive:true});addEventListener("resize",pastHero);pastHero();
// Pip's snowfall bubble is placed next to Pip on "resize" (36-pip-snow-bubble.js);
// nudge it when the home page appears, since it was measured while hidden
if("IntersectionObserver" in window){new IntersectionObserver(function(es){if(es[0].isIntersecting){pastHero();dispatchEvent(new Event("resize"))}}).observe(hero)}

function setDim(){if(bg){var d=scrollY/Math.max(1,innerHeight*0.8);bg.style.setProperty("--dim",d>1?1:d<0?0:d.toFixed(3))}}

var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
if(!v||calm){addEventListener("scroll",setDim,{passive:true});setDim();return}
var phone=window.matchMedia&&matchMedia("(max-width: 760px)").matches;
var src=phone?"images/hero-carve-tall.mp4":"images/hero-carve-wide.mp4";
var dur=0,cur=0,raf=0,ready=false,lastSeek=0;

v.addEventListener("loadedmetadata",function(){dur=v.duration||0;schedule()});
v.addEventListener("loadeddata",function(){ready=true;v.classList.add("ready");
  // Safari on iPhone only shows a new frame after the video has played once
  var p=v.play();if(p&&p.then)p.then(function(){v.pause();schedule()}).catch(function(){});schedule()},{once:true});
// Safari will not load a video marked preload="none" until it is played, so
// switch preloading on before giving it the file, and ask it to load.
function use(url){v.preload="auto";v.src=url;v.load();
  setTimeout(function(){if(!ready&&v.readyState<2)v.load()},4000)}
if(window.fetch&&location.protocol!=="file:"){
  fetch(src).then(function(r){if(!r.ok)throw new Error(r.status);return r.blob()})
  .then(function(b){use(URL.createObjectURL(b))})
  .catch(function(){use(src)});
}else{use(src)}

// 0 at the top of the home page, 1 at the bottom
function progress(){var room=document.documentElement.scrollHeight-innerHeight;if(room<=0)return 0;var p=scrollY/room;return p<0?0:p>1?1:p}
function tick(){raf=0;if(!onHome())return;setDim();
  var p=progress(),target=p*Math.max(0,dur-0.05),d=target-cur;
  cur=Math.abs(d)<0.004?target:cur+d*0.22;
  if(ready&&Math.abs(v.currentTime-cur)>0.008&&(!v.seeking||performance.now()-lastSeek>250)){lastSeek=performance.now();try{v.currentTime=cur}catch(e){}}
  if(bar)bar.style.width=(dur?cur/dur*100:0)+"%";
  hero.classList.toggle("moved",scrollY>40);
  if(Math.abs(target-cur)>0.004||(ready&&Math.abs(v.currentTime-cur)>0.02))schedule()}
function schedule(){if(!raf)raf=requestAnimationFrame(tick)}
addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule);schedule();
})();
