/* WHAT THIS FILE DOES: The big search box and stats at the top of the home page. */
/* ===== hero: search, stats, Pip prompts ===== */
(function(){var q=$("hq"),box=$("hsug");if(!q||!box)return;var POP=["Vail","Park City","Breckenridge","Jackson Hole","Whistler Blackcomb","Killington","Mammoth Mountain","Big Sky"],cur=-1,list=[];
function byName(n){return MT.filter(function(x){return x.n===n})[0]}
function rx(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}
function row(m,t,i){var nm=esc(m.n);if(t){var k=m.n.toLowerCase().indexOf(t);if(k>-1)nm=esc(m.n.slice(0,k))+"<mark>"+esc(m.n.slice(k,k+t.length))+"</mark>"+esc(m.n.slice(k+t.length))}
var pc=m.p==="E"?'<span class="sp e">Epic</span>':m.p==="I"?'<span class="sp i">Ikon</span>':'<span class="sp n">'+plab(m)+'</span>';
return '<button type="button" class="so" role="option" data-i="'+i+'"><span class="sn"><b>'+nm+'</b></span>'+pc+'<span class="sd">'+D(m.$)+' / day</span></button>'}
function render(){var t=q.value.trim().toLowerCase(),h="",last="";cur=-1;
list=MT.filter(function(m){return !t||m.n.toLowerCase().indexOf(t)>-1||(SN[m.s]||"").toLowerCase().indexOf(t)>-1}).sort(function(x,y){var a=SN[x.s]||x.s,b=SN[y.s]||y.s;return a<b?-1:a>b?1:x.n<y.n?-1:1});
if(!list.length){box.innerHTML='<div class="se">No mountain matches “'+esc(q.value.trim())+'”. Try another name.</div>'}
else{list.forEach(function(m,i){var st=SN[m.s]||m.s;if(st!==last){last=st;h+='<div class="sh">'+esc(st)+'</div>'}h+=row(m,t,i)});box.innerHTML=h}
box.scrollTop=0;box.hidden=false;q.setAttribute("aria-expanded","true")}
function close(){box.hidden=true;q.setAttribute("aria-expanded","false");cur=-1}
function mark(){[].forEach.call(box.querySelectorAll(".so"),function(e,i){e.classList.toggle("on",i===cur);if(i===cur)e.scrollIntoView({block:"nearest"})})}
function pick(m){q.value=m.n;close();$("hform").dispatchEvent(new Event("submit",{cancelable:true,bubbles:true}))}
q.addEventListener("focus",function(){if(q.value)try{q.select()}catch(e){}render()});q.addEventListener("click",function(){if(box.hidden)render()});q.addEventListener("input",render);
q.addEventListener("keydown",function(e){if(box.hidden&&(e.key==="ArrowDown"))render();if(e.key==="ArrowDown"){e.preventDefault();cur=Math.min(list.length-1,cur+1);mark()}else if(e.key==="ArrowUp"){e.preventDefault();cur=Math.max(0,cur-1);mark()}else if(e.key==="Enter"&&cur>-1){e.preventDefault();pick(list[cur])}else if(e.key==="Escape")close()});
box.addEventListener("mousedown",function(e){var b=e.target.closest(".so");if(b){e.preventDefault();pick(list[+b.getAttribute("data-i")])}});
document.addEventListener("click",function(e){if(!e.target.closest(".hsw"))close()});
$("hform").addEventListener("submit",close,true)})();
(function(){var dl=null;
var s1=$("hs1");if(s1)s1.textContent=MT.length+"+";var s2=$("hs2");if(s2)s2.textContent=PRODS.length;
$("hform").addEventListener("submit",function(e){e.preventDefault();var q=$("hq").value.trim().toLowerCase();if(!q){setStep(1);return}var m=MT.filter(function(x){return x.n.toLowerCase()===q})[0]||MT.filter(function(x){return x.n.toLowerCase().indexOf(q)>-1})[0];if(!m){$("hq").setCustomValidity("");$("hq").placeholder="No match. Try another name.";$("hq").value="";return}
S.trip.mt=m.n;S.trip.picked=1;S.trip.open=0;S.trip.cn=m.c;S.trip.st="All";S.trip.q="";S.trip.reg="All";S.trip.pf="All";setStep(1)});
document.addEventListener("click",function(e){var h=e.target.closest(".hask");if(h){openChat();say(h.dataset.q)}})})();
