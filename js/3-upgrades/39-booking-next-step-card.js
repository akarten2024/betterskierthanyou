/* WHAT THIS FILE DOES: 'Next up' card and 'Did you book it?' prompt. */
/* ===== smoother booking: next-up card and "did you book it?" prompt ===== */
function bnxItem(){var P=S.bkp,b=S.bk;if(!P||!b)return null;for(var i=0;i<P.items.length;i++){if(!b.chk[P.items[i].id])return P.items[i]}return null}
function bnxCard(){var P=S.bkp;if(!P||!P.items.length)return"";var it=bnxItem(),v=bkVal(P),h;
if(!it)return'<div class="bnx bnxd" role="group" aria-label="Booking progress"><span class="lab">All booked</span><b>Every item on your list is ticked off.</b><p class="fine" style="margin:4px 0 10px">Print the plan or send it to your group so everyone has the details.</p><div class="bkl" style="margin:0"><button class="btn" type="button" data-bk="print">Print trip plan</button> <button class="btn ghost" type="button" data-bk="share">Share this trip</button></div></div>';
h='<div class="bnx" data-id="'+it.id+'" role="group" aria-label="Next thing to book"><span class="lab">Next up · '+(v.done+1)+' of '+v.count+'</span><b>'+esc(it.lab)+'</b><p class="fine" style="margin:4px 0 10px">'+esc(it.note)+'</p>';
if(it.links.length){h+='<div class="bkl" style="margin:0">'+it.links.map(function(l,i){return'<a class="btn'+(i?' ghost sm':'')+'" href="'+l[1]+'" target="_blank" rel="noopener noreferrer sponsored">'+(i?'':'Open ')+esc(l[0])+' ↗</a> '}).join("")+'</div>'}
h+='<div class="bnxr"><button class="btn ghost sm" type="button" data-nb="'+it.id+'">I booked this</button><button class="lnkb" type="button" data-nbskip="'+it.id+'">Skip for now</button></div></div>';
return h}
(function(o){RES.book=function(){var h=o();try{if(S.bkp&&S.bk)h=h.replace('<div class="bkact">',bnxCard()+'<div class="bkact">')}catch(e){}return h}})(RES.book);
function bnxRedraw(){var y=window.scrollY;$("res-book").innerHTML=RES.book();if(typeof renderSteps==="function")renderSteps();if(typeof bkAfter==="function")bkAfter();window.scrollTo(0,y)}
var BNXP=null,BNXT=0;
function bnxMark(id){if(!S.bk)return;S.bk.chk[id]=1;bkSave();bnxAsk(null);if(S.view==="plan"&&$("res-book")&&$("res-book").innerHTML)bnxRedraw()}
function bnxAsk(it){var e=$("bkask");if(!it){if(e)e.remove();return}
if(!e){e=document.createElement("div");e.id="bkask";e.className="bkask";e.setAttribute("role","status");document.body.appendChild(e)}
e.innerHTML='<span>Did you book <b>'+esc(it.lab)+'</b>?</span><button class="btn sm" type="button" data-nb="'+it.id+'">Yes, mark it booked</button><button class="btn ghost sm" type="button" data-nbno="1">Not yet</button>'}
document.addEventListener("click",function(e){var t=e.target,a=t.closest&&t.closest(".bkl a,.bnx a");
if(a&&S.bkp){var w=a.closest("[data-id]"),id=w&&w.getAttribute("data-id"),it=id&&S.bkp.items.filter(function(x){return x.id===id})[0];if(it&&S.bk&&!S.bk.chk[id]){BNXP=it;BNXT=Date.now()}return}
var b=t.closest&&t.closest("[data-nb]");if(b){bnxMark(b.getAttribute("data-nb"));return}
if(t.closest&&t.closest("[data-nbno]")){bnxAsk(null);return}
var s=t.closest&&t.closest("[data-nbskip]");if(s&&S.bkp){var id2=s.getAttribute("data-nbskip"),P=S.bkp,k=P.items.map(function(x){return x.id}).indexOf(id2);if(k>-1){P.items.push(P.items.splice(k,1)[0]);var y=window.scrollY;var host=$("res-book");var c=host&&host.querySelector(".bnx");if(c){var tmp=document.createElement("div");tmp.innerHTML=bnxCard();if(tmp.firstChild)c.replaceWith(tmp.firstChild)}}}});
function bnxBack(){if(!BNXP||document.hidden)return;if(Date.now()-BNXT<3000)return;var it=BNXP;BNXP=null;if(S.bk&&!S.bk.chk[it.id])bnxAsk(it)}
document.addEventListener("visibilitychange",bnxBack);window.addEventListener("focus",bnxBack);
