/* WHAT THIS FILE DOES
   Plays the ski video behind the whole home page as you scroll.
   - The video is fixed to the screen behind every home section. How far down
     the home page you are decides which moment of the video is shown, so
     scrolling down plays it forward and scrolling up plays it back.
   - Past the first screen it fades in extra darkness (the --dim setting on
     .hbg) so the sections below stay easy to read.
   - Computers get the wide version (images/hero-carve-wide.mp4), phones a tall
     crop (images/hero-carve-tall.mp4). It starts streaming right away so the
     skier moves at once; the whole file downloads in the background and the
     page swaps to that copy when it arrives, so jumping around is smooth.
   - People who turned on "reduce motion" on their device see a still picture
     instead (the CSS hides the video).
   - It also tells the header when you have scrolled past the first screen, so
     the header gets a background behind it (it switches about a third of the way
     down the first screen, before the page turns light, so its words stay readable). */
(function(){
var hero=document.getElementById("hero"),bg=hero&&hero.querySelector(".hbg"),v=document.getElementById("hv"),bar=document.getElementById("hprog");
if(!hero)return;
function onHome(){return document.body.classList.contains("ishome")}

function pastHero(){document.body.classList.toggle("past-hero",hero.getBoundingClientRect().bottom<=innerHeight*.7)}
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

// Safari on iPhone only shows a new frame after the video has played once.
function prime(el,cb){var p;try{p=el.play()}catch(e){}if(p&&p.then)p.then(function(){el.pause();cb()}).catch(cb);else cb()}
v.addEventListener("loadedmetadata",function(){dur=v.duration||0;schedule()},{once:true});
v.addEventListener("loadeddata",function(){ready=true;v.classList.add("ready");prime(v,schedule);schedule()},{once:true});
// 1) Stream the video straight away, so the skier moves while the file is still downloading.
//    (Safari will not load a video marked preload="none", so preloading is switched on first.)
v.preload="metadata";v.src=src;v.load();
// 2) Meanwhile download the whole file. Once it is in memory, quietly swap to that copy, because jumping around in
//    a file that is already downloaded is smoother. If the download is slow or fails, the streamed copy just stays.
//    To keep the first load light, this waits until you start scrolling the home page (the only time the smoother
//    copy matters), and is skipped on slow connections or with Data Saver on.
var slow=false;try{var cn=navigator.connection;slow=!!(cn&&(cn.saveData||/(^|-)2g|3g/.test(cn.effectiveType||"")))}catch(e){}
function whole(){if(whole.done||slow||!onHome())return;whole.done=1;removeEventListener("scroll",whole);
  var ctl=window.AbortController?new AbortController():null,stop=setTimeout(function(){if(ctl)ctl.abort()},90000);
  fetch(src,ctl?{signal:ctl.signal}:undefined).then(function(r){if(!r.ok)throw new Error(r.status);return r.blob()}).then(function(b){clearTimeout(stop);
    var n=document.createElement("video"),old=v,done=false;n.className="hv";n.muted=true;n.defaultMuted=true;n.playsInline=true;n.setAttribute("playsinline","");n.setAttribute("muted","");n.tabIndex=-1;n.preload="auto";
    function swap(){if(done)return;done=true;n.classList.add("ready");v=n;dur=n.duration||dur;ready=true;n.id="hv";old.removeAttribute("id");schedule();
      setTimeout(function(){old.removeAttribute("src");try{old.load()}catch(e){}old.remove()},700)}
    n.addEventListener("loadeddata",function(){prime(n,function(){n.addEventListener("seeked",swap,{once:true});try{n.currentTime=cur||0.001}catch(e){swap()}setTimeout(swap,1500)})},{once:true});
    n.addEventListener("error",function(){n.remove()},{once:true});
    old.parentNode.insertBefore(n,old.nextSibling);n.src=URL.createObjectURL(b);n.load()}).catch(function(){clearTimeout(stop)})}
if(window.fetch&&window.URL&&URL.createObjectURL&&location.protocol!=="file:")addEventListener("scroll",whole,{passive:true});
// If the streamed copy hasn't shown a frame after a few seconds, ask again.
setTimeout(function(){if(!ready&&v.readyState<2){v.preload="auto";v.load()}},5000);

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
