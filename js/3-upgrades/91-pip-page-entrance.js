/* WHAT THIS FILE DOES: Every time you move to another page, Pip makes an entrance into its spot in the bottom right
   (owner's request, Dec 24, 2026; picked "Surprise me" from the mockup). Each page change plays a different one of six
   short entrances, never the same one twice in a row:
     Quick carve   - drops in from above with one quick S-turn
     Hockey stop   - skis in along the bottom and skids to a stop in a spray of snow
     Big air       - jumps in from the left, crosses the skis into an X in the air, lands in the corner
     Snow wipe     - skis across the screen while the new page is "groomed in" behind him
     Snowball      - a snowball rolls in, grows and bursts open with Pip inside
     Powder pop    - Pip pops up out of a pile of powder
   Only when you switch main sections (Home, Plan a trip, Mountain updates, Activities, Passes, an info page, a
   mountain page), not on planner steps or questions inside a section (owner's choice, Dec 24, 2026). Not on the first load (88 does the ski-in then), not while the ski-in is still running, and not
   at all for people whose device is set to reduce motion. A stand-in Pip with two separate skis does the move while
   the real Pip is hidden (still clickable), then the real Pip comes back. */
(function(){
var NS="http://www.w3.org/2000/svg",cur=null,last=-1,lastKey=null,ready=false;
function reduced(){return!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}
function visible(el){if(!el)return false;var r=el.getBoundingClientRect(),cs=getComputedStyle(el);return r.width>0&&r.height>0&&cs.display!=="none"&&cs.visibility!=="hidden"}
function bodySymbol(){if(document.getElementById("pipns"))return true;var src=document.getElementById("pip");if(!src)return false;
  var s=src.cloneNode(true);s.id="pipns";var rs=s.querySelectorAll("rect");for(var i=0;i<2&&i<rs.length;i++)rs[i].remove();
  src.parentNode.appendChild(s);return true}
function cleanup(c){c=c||cur;if(!c)return;c.an.forEach(function(a){try{a.cancel()}catch(e){}});c.els.forEach(function(e){e.remove()});
  if(!cur||cur===c){c.pip.style.opacity=c.op;cur=null}} /* an older entrance finishing late must not unhide Pip mid-entrance */
/* little flying bits of snow */
function dots(c,x,y,n,a0,a1,pw,delay){c.tm.push(setTimeout(function(){for(var i=0;i<n;i++){var p=document.createElement("span"),z=3+Math.random()*6;p.className="pipdot";p.setAttribute("aria-hidden","true");
  p.style.cssText="left:"+(x-z/2)+"px;top:"+(y-z/2)+"px;width:"+z+"px;height:"+z+"px";document.body.appendChild(p);
  var a=(a0+(a1-a0)*Math.random())*Math.PI/180,v=pw*(.5+Math.random()),dx=Math.cos(a)*v,dy=-Math.sin(a)*v;
  (function(p){p.animate([{transform:"translate(0,0)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px)",opacity:.9,offset:.5},{transform:"translate("+dx*1.4+"px,"+(dy*.4+20)+"px)",opacity:0}],
    {duration:550+Math.random()*400,easing:"ease-out",fill:"forwards"}).finished.then(function(){p.remove()},function(){p.remove()})})(p)}},delay||0))}
function el(c,cls,css){var e=document.createElement("div");e.className=cls;e.setAttribute("aria-hidden","true");e.style.cssText=css;document.body.appendChild(e);c.els.push(e);return e}
/* The six entrances. Distances are in "Pip widths" (f = Pip's width / 52) so a big home-page Pip and the small
   Ask Pip button both look right. Q is how far each ski sits from the middle when they are together. */
var E=[
function carve(g){var K=[],B=[],L=[],R=[],amp=Math.min(90*g.f,g.W*.25),up=Math.min(g.fy-40,320);
  for(var s=0;s<=20;s++){var t=s/20,u=1-Math.pow(1-t,1.6),w=Math.sin(2*Math.PI*u),e=1-u,ang=-30*w*e,o=t*.9;
    K.push({transform:"translate("+(-amp*w*e).toFixed(1)+"px,"+(-up*e).toFixed(1)+"px) scale("+(.7+.3*u).toFixed(3)+")",offset:o});
    B.push({transform:"rotate("+(22*w*e).toFixed(1)+"deg)",offset:o});
    var sa=ang*1.4+(e>.05?(w>0?-35:35)*e:0),sx=1-.4*Math.abs(Math.cos(2*Math.PI*u))*e;
    L.push({transform:g.SK(-g.Q,0,sa,sx),offset:o});R.push({transform:g.SK(g.Q,0,sa,sx),offset:o})}
  K.push({transform:"translate(0,0) scale(1)",offset:1});B.push({transform:"rotate(0deg) scale(1,.88)",offset:.95},{transform:"rotate(0deg) scale(1,1)",offset:1});
  L.push({transform:g.rest(-1),offset:1});R.push({transform:g.rest(1),offset:1});
  return{D:1000,K:K,B:B,L:L,R:R,fx:function(c){dots(c,g.fx,g.fy,12,10,170,20*g.pf,900)}}},
function hockey(g){var o=Math.min(14*g.f,30),sk=function(sd){return[{transform:g.SK(sd*g.Q/2,0,0,1)},{transform:g.SK(sd*g.Q/2,0,0,1),offset:.55},
    {transform:g.SK(sd*g.Q*1.15,1,sd*-8,.55),offset:.72},{transform:g.SK(sd*g.Q*1.15,1,sd*-8,.55),offset:.86},{transform:g.rest(sd)}]};
  return{D:1000,ease:"cubic-bezier(.3,.6,.4,1)",
    K:[{transform:"translate("+(-(g.x+g.w+20))+"px,0)"},{transform:"translate("+o+"px,0)",offset:.72,easing:"ease-out"},{transform:"translate(0,0)",offset:.86},{transform:"translate(0,0)"}],
    B:[{transform:"rotate(10deg)"},{transform:"rotate(8deg)",offset:.5},{transform:"rotate(-16deg)",offset:.72},{transform:"rotate(-4deg) scale(1,.9)",offset:.86},{transform:"rotate(0deg) scale(1,1)"}],
    L:sk(-1),R:sk(1),fx:function(c){dots(c,g.fx+6*g.f,g.fy,46,95,175,60*g.pf,660)}}},
function air(g){var K=[],B=[],L=[],R=[],hi=Math.min(g.H*.4,320);
  for(var s=0;s<=24;s++){var t=s/24,o=t*.85,k=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.15)/.6)));
    K.push({transform:"translate("+(-(g.x+g.w*.5)*(1-t)).toFixed(1)+"px,"+(-hi*4*t*(1-t)).toFixed(1)+"px)",offset:o});
    B.push({transform:"rotate("+(-14*(1-t)).toFixed(1)+"deg)",offset:o});
    L.push({transform:g.SK(-g.Q,0,-34*k,1),offset:o});R.push({transform:g.SK(g.Q,0,34*k,1),offset:o})}
  K.push({transform:"translate(0,0)",offset:1});B.push({transform:"rotate(0deg) scale(1.06,.8)",offset:.9},{transform:"rotate(0deg) scale(1,1)",offset:1});
  L.push({transform:g.rest(-1),offset:1});R.push({transform:g.rest(1),offset:1});
  return{D:1300,K:K,B:B,L:L,R:R,fx:function(c){dots(c,g.fx,g.fy,28,15,165,34*g.pf,1300*.85)}}},
function wipe(g){var ez="cubic-bezier(.4,.1,.5,1)",sk=function(sd){return[{transform:g.SK(sd*g.Q*.7,sd*-1,4,1)},{transform:g.SK(sd*g.Q*.7,sd*-1,4,1),offset:.8},{transform:g.rest(sd)}]};
  return{D:1100,ease:ez,
    K:[{transform:"translate("+(-(g.x+g.w+20))+"px,"+(-40*g.pf)+"px)"},{transform:"translate(0,0)",offset:.85},{transform:"translate(0,0)"}],
    B:[{transform:"rotate(12deg)"},{transform:"rotate(10deg)",offset:.75},{transform:"rotate(0deg) scale(1,.9)",offset:.9},{transform:"rotate(0deg)"}],
    L:sk(-1),R:sk(1),
    fx:function(c){var sh=el(c,"pipwipe",""),bd=el(c,"pipband",""),x0=g.fx-(g.x+g.w+20)-g.w/2;
      c.an.push(sh.animate([{clipPath:"inset(0 0 0 "+Math.max(0,x0)+"px)"},{clipPath:"inset(0 0 0 "+g.W+"px)",offset:.85},{clipPath:"inset(0 0 0 "+g.W+"px)"}],{duration:1100,easing:ez,fill:"both"}));
      c.an.push(bd.animate([{transform:"translateX("+(x0-60)+"px)",opacity:1},{transform:"translateX("+(g.W-50)+"px)",opacity:1,offset:.85},{transform:"translateX("+(g.W-50)+"px)",opacity:0}],{duration:1100,easing:ez,fill:"both"}));
      dots(c,g.fx,g.fy,14,10,170,22*g.pf,935)}}},
function ball(g){var S=g.w*.92;
  return{D:1300,
    K:[{opacity:0,transform:"scale(.3)"},{opacity:0,transform:"scale(.3)",offset:.74},{opacity:1,transform:"translate(0,"+(-16*g.pf)+"px) scale(1.12)",offset:.86},{opacity:1,transform:"translate(0,0) scale(1)"}],
    B:[{transform:"scale(1,1)"},{transform:"scale(1,1)",offset:.9},{transform:"scale(1.05,.88)",offset:.95},{transform:"scale(1,1)"}],
    L:[{transform:g.rest(-1)},{transform:g.rest(-1)}],R:[{transform:g.rest(1)},{transform:g.rest(1)}],
    fx:function(c){var b=el(c,"pipball","left:"+(g.fx-S/2)+"px;top:"+(g.fy-S)+"px;width:"+S+"px;height:"+S+"px");
      c.an.push(b.animate([{transform:"translate("+(-g.fx-S)+"px,0) scale(.3) rotate(-900deg)",opacity:1},{transform:"translate(0,0) scale(1) rotate(0deg)",opacity:1,offset:.68,easing:"ease-out"},
        {transform:"translate(0,-4px) scale(1.15,.85)",opacity:1,offset:.75},{transform:"translate(0,-10px) scale(1.6)",opacity:0,offset:.82},{transform:"scale(1.6)",opacity:0}],{duration:1300,fill:"both"}));
      dots(c,g.fx,g.fy-S/2,36,0,360,40*g.pf,990)}}},
function pop(g){var mw=g.w*1.4,mh=g.w*.58;
  return{D:900,
    K:[{opacity:0,transform:"translate(0,"+(40*g.pf)+"px)"},{opacity:0,transform:"translate(0,"+(40*g.pf)+"px)",offset:.3},{opacity:1,transform:"translate(0,"+(-34*g.pf)+"px)",offset:.6,easing:"ease-in"},{transform:"translate(0,0)",offset:.85},{transform:"translate(0,0)"}],
    B:[{transform:"rotate(0)"},{transform:"rotate(0)",offset:.6},{transform:"rotate(-8deg)",offset:.7},{transform:"rotate(8deg)",offset:.8},{transform:"rotate(0) scale(1.05,.88)",offset:.9},{transform:"rotate(0) scale(1,1)"}],
    L:[{transform:g.rest(-1)},{transform:g.rest(-1)}],R:[{transform:g.rest(1)},{transform:g.rest(1)}],
    fx:function(c){var m=el(c,"pipmound","left:"+(g.fx-mw/2)+"px;top:"+(g.fy-mh+4)+"px;width:"+mw+"px;height:"+mh+"px");
      c.an.push(m.animate([{transform:"scale(.2,.2)",opacity:1},{transform:"scale(1,1)",opacity:1,offset:.3},{transform:"scale(1.1,.7)",opacity:1,offset:.45},{transform:"scale(1.3,.2)",opacity:0,offset:.75},{opacity:0}],{duration:900,fill:"both"}));
      dots(c,g.fx,g.fy-10,30,40,140,46*g.pf,380)}}}];
function play(n){if(reduced()||document.querySelector(".piprider:not(.pipenter)"))return;
  cleanup();
  var pip=[document.querySelector("#hero .hpipbig"),document.getElementById("pipfab")].filter(visible)[0];
  if(!pip||!pip.animate||!bodySymbol())return;
  if(n==null){do{n=Math.floor(Math.random()*E.length)}while(n===last&&E.length>1)}last=n;
  var box=pip.tagName.toLowerCase()==="svg"?pip:(pip.querySelector("svg")||pip),r=box.getBoundingClientRect(),
      s=Math.min(r.width/160,r.height/200),ox=(r.width-160*s)/2,oy=(r.height-200*s)/2,footX=ox+80*s,footY=oy+182*s,f=r.width/52;
  var g={W:innerWidth,H:innerHeight,x:r.left,w:r.width,fx:r.left+footX,fy:r.top+footY,f:f,pf:Math.min(f,2.5),Q:20*s/f,
    SK:function(dx,dy,a,sx){return"translate("+(dx*f).toFixed(1)+"px,"+(dy*f).toFixed(1)+"px) rotate("+a.toFixed(1)+"deg) scaleX("+sx.toFixed(3)+")"}};
  g.rest=function(sd){return g.SK(sd*g.Q,0,0,1)};
  var c={pip:pip,op:pip.style.opacity,an:[],els:[],tm:[]};
  var rd=el(c,"piprider pipenter","left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;transform-origin:"+footX+"px "+footY+"px");
  var sk=[0,1].map(function(){var k=document.createElement("i");k.className="pipski";
    k.style.cssText="left:"+(ox+26*s)+"px;top:"+(oy+178*s)+"px;width:"+(108*s)+"px;height:"+(9*s)+"px;border-radius:"+(4.5*s)+"px";
    var y=document.createElement("b");y.style.cssText="left:"+(34*s)+"px;width:"+(40*s)+"px";k.appendChild(y);rd.appendChild(k);return k});
  var bd=document.createElementNS(NS,"svg");bd.setAttribute("viewBox","0 0 160 200");bd.setAttribute("class","pipbody");
  bd.style.transformOrigin=footX+"px "+footY+"px";bd.innerHTML='<use href="#pipns"/>';rd.appendChild(bd);
  var X=E[n](g),opt={duration:X.D,fill:"both"};if(X.ease)opt.easing=X.ease;
  var an=rd.animate(X.K,opt);c.an.push(an,bd.animate(X.B,{duration:X.D,fill:"both"}),sk[0].animate(X.L,{duration:X.D,fill:"both"}),sk[1].animate(X.R,{duration:X.D,fill:"both"}));
  pip.style.opacity="0";cur=c;if(X.fx)X.fx(c);
  an.finished.then(function(){cleanup(c)},function(){});
  return E[n].name}
/* when the section changes, wait a moment for it to be drawn (the home page and other pages show a different Pip) */
function key(){return S.view}
function check(){var k;try{k=key()}catch(e){return}if(k===lastKey)return;lastKey=k;if(!ready)return;setTimeout(function(){play()},30)}
(function(o){go=function(){var r=o.apply(this,arguments);check();return r}})(go);
(function(o){draw=function(){var r=o.apply(this,arguments);check();return r}})(draw);
window.addEventListener("load",function(){try{lastKey=key()}catch(e){}ready=true});
/* for testing in the browser: pipEnter() plays a random one, pipEnter(0..5) a chosen one */
window.pipEnter=function(n){ready=true;return play(n)};
})();
