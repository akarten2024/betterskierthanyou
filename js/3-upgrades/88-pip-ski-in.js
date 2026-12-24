/* WHAT THIS FILE DOES: When the website opens, Pip skis in from the top right corner, carves down the screen in a
   zigzag with one little spin, and settles into its usual spot in the bottom right, where he stays (owner's
   request, Dec 24, 2026). It works on whichever Pip is showing: the one on the home page or the Ask Pip button on
   other pages. It plays once per visit (not on every page change), and not at all for people whose device is set
   to reduce motion. Pip can still be clicked the whole time. */
(function(){
var KEY="pipSkiIn";
function skip(){try{if(sessionStorage.getItem(KEY))return true}catch(e){}return!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}
function visible(el){if(!el)return false;var r=el.getBoundingClientRect(),cs=getComputedStyle(el);return r.width>0&&r.height>0&&cs.display!=="none"&&cs.visibility!=="hidden"}
function run(){var pip=[document.querySelector("#hero .hpipbig"),document.getElementById("pipfab")].filter(visible)[0];
  if(!pip||!pip.animate)return;
  try{sessionStorage.setItem(KEY,"1")}catch(e){}
  var r=pip.getBoundingClientRect(),W=innerWidth,
      T=r.top+r.height+30,                       /* how far up the start is: just above the top of the screen */
      R=Math.max(0,W-r.right-8),                 /* room to the right of Pip */
      A=Math.min(220,W*0.28);                    /* how wide each turn swings */
  function k(x,y,rot,o){return{transform:"translate("+Math.round(x)+"px,"+Math.round(y)+"px) rotate("+rot+"deg)",offset:o,easing:"ease-in-out"}}
  var frames=[
    k(R*0.6,-T,25,0),          /* top right, off screen */
    k(-A,-T*0.78,-22,0.2),     /* carve left */
    k(-A*0.1,-T*0.58,24,0.38), /* carve right */
    k(-A*0.55,-T*0.42,384,0.56),/* little spin */
    k(-A*0.85,-T*0.26,338,0.72),/* carve left */
    k(-A*0.15,-T*0.08,382,0.86),/* carve right toward the spot */
    k(0,5,356,0.94),           /* touch down */
    k(0,0,360,1)               /* settled */
  ];
  var an=pip.animate(frames,{duration:2800,delay:350,fill:"backwards"});
  /* a puff of snow where Pip lands */
  setTimeout(function(){var p=document.createElement("span");p.className="pipspray";p.setAttribute("aria-hidden","true");
    var rr=pip.getBoundingClientRect();p.style.left=(rr.left+rr.width/2)+"px";p.style.top=(rr.bottom-6)+"px";document.body.appendChild(p);
    setTimeout(function(){p.remove()},900)},350+2800*0.92);
  /* the snow bubble next to Pip on the home page waits until Pip has landed */
  var bub=document.querySelector("#hero .hbub");if(bub&&bub.animate)bub.animate([{opacity:0},{opacity:0,offset:0.9},{opacity:1}],{duration:3500,fill:"backwards"});
  return an}
/* for testing in the browser: pipSkiIn() plays it again */
window.pipSkiIn=function(){try{sessionStorage.removeItem(KEY)}catch(e){}return run()};
function auto(){if(!skip())run()}
if(document.readyState==="complete")setTimeout(auto,0);else addEventListener("load",function(){setTimeout(auto,0)});
})();
