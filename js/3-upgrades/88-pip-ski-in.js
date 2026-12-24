/* WHAT THIS FILE DOES: When the website opens, Pip skis in like the "Groomer cruise" mockup the owner picked
   (Dec 24, 2026): starting small near the top right, Pip carves big, smooth turns down the screen, getting bigger
   (closer) with each turn, on two separate skis that point where Pip is going, and leaves two thin white ski tracks.
   Pip then lands in its usual spot in the bottom right and stays there. The run takes about 3.2 seconds (slowed a little at the owner's request, Dec 24, 2026).
   How: a stand-in Pip (the same drawing, but with two separate skis) does the run while the real Pip is hidden;
   when they land, the skis close up into the normal ski shape and the real Pip takes over. It works on whichever
   Pip is showing (the big one on the home page or the Ask Pip button on other pages), plays every time the site
   opens or is refreshed (owner's request, Dec 24, 2026), and not at all for people whose device is set to reduce motion. The real Pip can be clicked the whole time. */
(function(){
var NS="http://www.w3.org/2000/svg",D=3200,WAIT=350,N=120,TE=0.92;
function skip(){return!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}
function visible(el){if(!el)return false;var r=el.getBoundingClientRect(),cs=getComputedStyle(el);return r.width>0&&r.height>0&&cs.display!=="none"&&cs.visibility!=="hidden"}
function sm(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
/* Pip without the joined skis, made once from the page's own Pip drawing */
function bodySymbol(){if(document.getElementById("pipns"))return true;var src=document.getElementById("pip");if(!src)return false;
  var s=src.cloneNode(true);s.id="pipns";var rs=s.querySelectorAll("rect");for(var i=0;i<2&&i<rs.length;i++)rs[i].remove();
  src.parentNode.appendChild(s);return true}
function run(){var pip=[document.querySelector("#hero .hpipbig"),document.getElementById("pipfab")].filter(visible)[0];
  if(!pip||!pip.animate||!bodySymbol())return;
  var box=pip.tagName.toLowerCase()==="svg"?pip:(pip.querySelector("svg")||pip),r=box.getBoundingClientRect(),W=innerWidth,
      s=Math.min(r.width/160,r.height/200),ox=(r.width-160*s)/2,oy=(r.height-200*s)/2,   /* drawing units to pixels */
      footX=ox+80*s,footY=oy+182*s,                       /* where the skis touch the snow, inside Pip's box */
      T=r.top+r.height+30,R=Math.max(0,W-r.right-8),A=Math.min(400,W*0.45);
  /* the path: u goes 0 to 1 down the slope (fast at first, easing into the landing); Pip swings side to side in
     2.5 big turns that shrink to nothing at the spot, and grows from 45% size (far away) to full size */
  var S=[],i;
  for(i=0;i<=N;i++){var t=i/N,u=t>=TE?1:1-Math.pow(1-t/TE,1.4),w=Math.sin(2.5*Math.PI*u),e=Math.pow(1-u,0.5),amp=A*(0.75+0.25*u);
    S.push({t:t,x:-amp*e*(0.5+0.5*w)+R*0.6*Math.pow(1-u,2),y:-T*(1-u),sc:0.45+0.55*sm(u/0.9),
      rot:-22*w*Math.pow(1-u,0.4),sy:1-0.06*Math.abs(w)*e})}
  /* which way Pip is heading, so the skis point that way (and look shorter when coming straight at you) */
  var pa=0,ph=1;S.forEach(function(q,i){var a=S[Math.max(0,i-1)],b=S[Math.min(N,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy),ang=pa,h=ph;
    if(d>0.4){ang=Math.atan2(dy,dx)*180/Math.PI;h=Math.abs(dx)/d;while(ang-pa>90)ang-=180;while(ang-pa<-90)ang+=180}q.ang=ang;q.h=h;pa=ang;ph=h});
  /* the stand-in Pip */
  var rd=document.createElement("div");rd.className="piprider";rd.setAttribute("aria-hidden","true");
  rd.style.cssText="left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;transform-origin:"+footX+"px "+footY+"px";
  var sk=[0,1].map(function(){var k=document.createElement("i");k.className="pipski";
    k.style.cssText="left:"+(ox+26*s)+"px;top:"+(oy+178*s)+"px;width:"+(108*s)+"px;height:"+(9*s)+"px;border-radius:"+(4.5*s)+"px";
    var y=document.createElement("b");y.style.cssText="left:"+(34*s)+"px;width:"+(40*s)+"px";k.appendChild(y);rd.appendChild(k);return k});
  var bd=document.createElementNS(NS,"svg");bd.setAttribute("viewBox","0 0 160 200");bd.setAttribute("class","pipbody");
  bd.style.transformOrigin=footX+"px "+footY+"px";bd.innerHTML='<use href="#pipns"/>';rd.appendChild(bd);
  var KR=[],KB=[],KL=[],KRt=[],TR=[[],[]],P=10*s,fx0=r.left+footX,fy0=r.top+footY;
  S.forEach(function(q){var t=q.t,e=sm((t-(TE-0.04))/0.08),sy=q.sy;
    if(t>=TE){var c=t<TE+0.035?(t-TE)/0.035:Math.max(0,1-(t-TE-0.035)/(1-TE-0.035));sy*=1-0.13*c}
    KR.push({transform:"translate("+q.x.toFixed(1)+"px,"+q.y.toFixed(1)+"px) scale("+q.sc.toFixed(3)+")",offset:t});
    KB.push({transform:"rotate("+(q.rot*(1-e)).toFixed(1)+"deg) scale(1,"+sy.toFixed(3)+")",offset:t});
    [-1,1].forEach(function(sd,j){var a=q.ang,ln=0.45+0.55*q.h,tg=Math.round(a/180)*180;a+=(tg-a)*e;ln+=(1-ln)*e;
      var ra=a*Math.PI/180,p=sd*P*(1-e),tx=-Math.sin(ra)*p+sd*20*s*e,ty=Math.cos(ra)*p;
      (j?KRt:KL).push({transform:"translate("+tx.toFixed(1)+"px,"+ty.toFixed(1)+"px) rotate("+a.toFixed(1)+"deg) scaleX("+ln.toFixed(3)+")",offset:t});
      if(t<=TE+0.01)TR[j].push([t,fx0+q.x+q.sc*tx,fy0+q.y+q.sc*ty])})});
  var opt={duration:D,delay:WAIT,fill:"both"},an=rd.animate(KR,opt);bd.animate(KB,opt);sk[0].animate(KL,opt);sk[1].animate(KRt,opt);
  document.body.appendChild(rd);tracks(TR,an);
  /* hide the real Pip (still clickable) until the stand-in lands, then swap */
  pip.classList.add("piphide");
  /* show every Pip again (the section may have changed during the run, so the visible Pip can be a different one) */
  function done(){document.querySelectorAll("#pipfab,#hero .hpipbig").forEach(function(p){if(!document.querySelector(".pipenter"))p.classList.remove("piphide")});rd.remove()}
  an.finished.then(done,done);
  /* a puff of snow where Pip lands */
  setTimeout(function(){var p=document.createElement("span");p.className="pipspray";p.setAttribute("aria-hidden","true");
    p.style.left=fx0+"px";p.style.top=(fy0-4)+"px";document.body.appendChild(p);
    setTimeout(function(){p.remove()},900)},WAIT+D*TE);
  /* the snow bubble next to Pip on the home page waits until Pip has landed */
  var bub=document.querySelector("#hero .hbub");if(bub&&bub.animate)bub.animate([{opacity:0},{opacity:0,offset:0.9},{opacity:1}],{duration:WAIT+D+300,fill:"backwards"});
  return an}
/* the two thin ski tracks: worked out before the run starts, then drawn in step with the skis so they never fall
   behind (even on a slow phone). They stay a moment after Pip lands, then fade away. */
function tracks(TR,an){var sv=document.createElementNS(NS,"svg");sv.setAttribute("class","piptrail");sv.setAttribute("aria-hidden","true");
  sv.setAttribute("width",innerWidth);sv.setAttribute("height",innerHeight);
  TR.forEach(function(pts){var len=[0];for(var i=1;i<pts.length;i++){var dx=pts[i][1]-pts[i-1][1],dy=pts[i][2]-pts[i-1][2];len.push(len[i-1]+Math.sqrt(dx*dx+dy*dy))}
    var L=len[len.length-1]||1,P=pts.map(function(p){return p[1].toFixed(1)+","+p[2].toFixed(1)}).join(" "),
        F=pts.map(function(p,i){return{strokeDashoffset:(L-len[i]).toFixed(1),offset:p[0]}});F.push({strokeDashoffset:0,offset:1});
    ["pt-glow","pt-line"].forEach(function(c){var pl=document.createElementNS(NS,"polyline");pl.setAttribute("class",c);pl.setAttribute("points",P);
      pl.style.strokeDasharray=L+" "+(L+20);pl.style.strokeDashoffset=L;sv.appendChild(pl);pl.animate(F,{duration:D,delay:WAIT,fill:"both"})})});
  document.body.appendChild(sv);
  an.finished.then(function(){setTimeout(function(){sv.classList.add("out");setTimeout(function(){sv.remove()},1100)},1400)},function(){sv.remove()})}
/* for testing in the browser: pipSkiIn() plays it again */
window.pipSkiIn=function(){return run()};
function auto(){if(!skip())run()}
if(document.readyState==="complete")setTimeout(auto,0);else addEventListener("load",function(){setTimeout(auto,0)});
})();
