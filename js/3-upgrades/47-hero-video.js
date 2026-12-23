/* WHAT THIS FILE DOES
   Plays the ski video behind the whole home page, on a loop by itself (no
   scrolling needed). It pauses while you're on another page or the tab is hidden.
   - The video is fixed to the screen behind every home section.
   - Past the first screen it fades in extra darkness (the --dim setting on
     .hbg) so the sections below stay easy to read.
   - Computers get the wide version (images/hero-carve-wide.mp4), phones a tall
     crop (images/hero-carve-tall.mp4).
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
// The video plays by itself on a loop (owner's choice, Dec 22, 2026; it used to follow scrolling).
// It pauses while you're on another page or the tab is hidden, to save battery and data.
v.muted=true;v.defaultMuted=true;v.loop=true;v.setAttribute("loop","");v.autoplay=true;v.setAttribute("autoplay","");
v.addEventListener("loadeddata",function(){v.classList.add("ready");sync()},{once:true});
v.addEventListener("playing",function(){v.classList.add("ready")});
v.preload="auto";v.src=src;v.load();
function sync(){var on=onHome()&&!document.hidden;if(on){if(v.paused){var p;try{p=v.play()}catch(e){}if(p&&p.catch)p.catch(function(){})}}else if(!v.paused)v.pause()}
document.addEventListener("visibilitychange",sync);
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:["class"]});
// iPhones in Low Power Mode refuse to autoplay; the first tap anywhere starts it
addEventListener("touchstart",function t(){sync();removeEventListener("touchstart",t)},{passive:true});
if(bar)bar.style.display="none";
function onScroll(){if(onHome()){setDim();hero.classList.toggle("moved",scrollY>40)}}
addEventListener("scroll",onScroll,{passive:true});onScroll();sync();
})();
