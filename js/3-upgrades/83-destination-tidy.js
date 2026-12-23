/* WHAT THIS FILE DOES: Tidies the first trip planner page, "Choose your ski destination" (owner picked mockup
   option 2, Dec 22, 2026). The map stays as it is.
   - The two rows of region and pass buttons become two dropdowns, Region and Pass.
   - When a state is picked (from the map or the list), a tag such as "Colorado (28)" shows above the mountain
     list; its x goes back to the whole country.
   - The row of state buttons under the map is removed (the map and the State dropdown do the same job).
   - Each mountain in the list reads "Name (state)" with its pass as a colored badge on the right. Prices and the
     orange pass notes are left off the list (both are still on each mountain's own page). */
(function(o){window.destWrap=destWrap=function(picker){var h=o.apply(this,arguments);try{var s=S.trip;
  /* region and pass dropdowns in place of the two chip rows */
  var a=h.indexOf('aria-label="Search mountains">'),b=h.indexOf('<div class="mlist"');
  if(a>-1&&b>a){a+='aria-label="Search mountains">'.length;
    var regs=regsFor(s.cn),PF=["All","Epic","Ikon","Indy Pass","Mountain Collective","Independent"];
    var sel=function(id,lab,list,cur,all){return'<label class="f"><span>'+lab+'</span><select class="txt" id="'+id+'" style="margin:0">'+
      list.map(function(v){return'<option value="'+esc(v)+'"'+(v===cur?" selected":"")+'>'+esc(v==="All"?all:v==="Independent"?"No pass":v)+'</option>'}).join("")+'</select></label>'};
    var row='<div class="selrow dfrow">'+(regs.length>1?sel("rgsel","Region",["All"].concat(regs),s.reg,"All regions"):"")+sel("pfsel","Pass",PF,s.pf,"All passes")+'</div>';
    var tag="";if(s.st&&s.st!=="All"){var ks=s.st.split("|"),n=MT.filter(function(m){return(s.cn==="All"||m.c===s.cn)&&ks.indexOf(m.s)>-1}).length;
      tag='<div class="sttag"><button type="button" data-sttag="1" aria-label="Show all of '+esc(s.cn==="All"?"the world":s.cn)+'">'+esc(ks.map(function(k){return SN[k]||k}).join(" / "))+' ('+n+') <span aria-hidden="true">×</span></button><span class="fine">Tap another state on the map to switch.</span></div>'}
    h=h.slice(0,a)+row+tag+h.slice(b)}
  /* no state buttons under the map */
  h=h.replace(/<div class="seg" style="margin:12px 0 0">[\s\S]*?<\/div><\/aside>/,"</aside>");
  }catch(e){}return h}})(destWrap);

/* list rows: "Palisades Tahoe (CA)" with the pass badge on the right; no price and no orange pass notes
   (owner's choice, Dec 22, 2026; the price is still on the mountain's page and in the cost breakdown) */
var PBK={"Epic":"ep","Ikon":"ik","Indy Pass":"in","Mountain Collective":"mc"};
/* Each pass shows as a small upright pass card (our own design: rounded card, lanyard slot, name, colored
   foot), the same shape for every pass; only the colors change. Mountains on no pass just say "No pass" in plain text. No pass company's logo or card art is copied, so
   the companies are named in plain text only (that's how the Terms describe it). */
function pcardHTML(k,name){return'<b class="pbg '+k+'"><i class="pslot" aria-hidden="true"></i><span>'+esc(name).replace(" ","<br>")+'</span><i class="pfoot" aria-hidden="true"></i></b>'}
(function(o){mlist=function(){var h=o.apply(this,arguments);try{var t=document.createElement("template");t.innerHTML=h;
  t.content.querySelectorAll("button.mt[data-m]").forEach(function(bt){var m=mfind(bt.dataset.m);if(!m)return;
    var pass=typeof plabF==="function"?plabF(m):"",sp=bt.querySelector("span"),pr=bt.querySelector(":scope>b");
    var where=m.c==="United States"||m.c==="Canada"?m.s:S.trip.cn==="All"?(m.c||m.s):(SN[m.s]||m.s);
    if(sp)sp.innerHTML=esc(m.n)+' <span class="mtst">('+esc(where)+')</span>';
    if(pr){var k=PBK[pass];pr.outerHTML=k?pcardHTML(k,pass):'<b class="nopass">No pass</b>'}
    bt.setAttribute("aria-label",m.n+", "+(SN[m.s]||m.s)+", "+(PBK[pass]?pass:"no pass"))});
  return t.innerHTML}catch(e){return h}}})(mlist);

document.addEventListener("change",function(e){var t=e.target;if(!t)return;
  if(t.id==="rgsel"){S.trip.reg=t.value;draw("trip")}else if(t.id==="pfsel"){S.trip.pf=t.value;draw("trip")}});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-sttag]");if(!b)return;
  e.preventDefault();S.trip.st="All";draw("trip");setTimeout(function(){var q=document.getElementById("mq");if(q)q.focus()},50)});
