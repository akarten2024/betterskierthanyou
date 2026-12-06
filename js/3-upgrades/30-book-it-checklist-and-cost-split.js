/* WHAT THIS FILE DOES: Newer 'Book it' page: checklist, packing, cost split, currency, share link. */
/* ===== group D: Book it, packing, split, share link, QR, vote ===== */
VIEWS.push("vote");
function toUSD(v){return CUR==="CAD"?v/FX:v}
function fromUSD(v){return CUR==="CAD"?v*FX:v}
function money2(v){var x=CUR==="CAD"?v*FX:v;return(CUR==="CAD"?"C$":"$")+(Math.round(x*100)/100).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}
function curSym(){return CUR==="CAD"?"C$":"$"}
function b64e(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function b64d(s){return JSON.parse(decodeURIComponent(escape(atob(s))))}
function hash36(t){var h=5381,i;for(i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return(h>>>0).toString(36)}
function slug(t){return String(t).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function cp(txt,id,ok){var el=$(id),say=function(m){if(el)el.textContent=m};
function fb(){try{var ta=document.createElement("textarea");ta.value=txt;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;left:-9999px;top:0";document.body.appendChild(ta);ta.select();var r=document.execCommand("copy");document.body.removeChild(ta);say(r?ok:"Select the text and copy it.")}catch(e){say("Select the text and copy it.")}}
try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){say(ok)},fb);else fb()}catch(e){fb()}}

/* ---------- QR code encoder (byte mode, error correction L) ---------- */
var QR=(function(){
var ECC=[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
NB=[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25];
function raw(v){var r=(16*v+128)*v+64;if(v>=2){var a=Math.floor(v/7)+2;r-=(25*a-10)*a-55;if(v>=7)r-=36}return r}
function ncw(v){return Math.floor(raw(v)/8)-ECC[v]*NB[v]}
function mul(x,y){var z=0,i;for(i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z}
function gen(d){var r=[],i,j,root=1;for(i=0;i<d;i++)r.push(0);r[d-1]=1;for(i=0;i<d;i++){for(j=0;j<d;j++){r[j]=mul(r[j],root);if(j+1<d)r[j]^=r[j+1]}root=mul(root,2)}return r}
function rem(data,div){var r=div.map(function(){return 0});data.forEach(function(b){var f=b^r.shift();r.push(0);div.forEach(function(c,i){r[i]^=mul(c,f)})});return r}
function align(v){if(v===1)return[];var n=Math.floor(v/7)+2,st=v===32?26:Math.ceil((v*4+4)/(n*2-2))*2,r=[6],p;for(p=v*4+10;r.length<n;p-=st)r.splice(1,0,p);return r}
function make(text){
var bytes=[],i,j;var u=unescape(encodeURIComponent(text));for(i=0;i<u.length;i++)bytes.push(u.charCodeAt(i));
var v,cap;for(v=1;v<=40;v++){cap=ncw(v)*8;if(4+(v<10?8:16)+bytes.length*8<=cap)break}
if(v>40)return null;
var bits=[];function put(val,n){for(var k=n-1;k>=0;k--)bits.push((val>>>k)&1)}
put(4,4);put(bytes.length,v<10?8:16);bytes.forEach(function(b){put(b,8)});
put(0,Math.min(4,cap-bits.length));while(bits.length%8)bits.push(0);
var data=[];for(i=0;i<bits.length;i+=8){var x=0;for(j=0;j<8;j++)x=(x<<1)|bits[i+j];data.push(x)}
for(i=0xEC;data.length<ncw(v);i^=0xEC^0x11)data.push(i);
var nb=NB[v],el=ECC[v],rw=Math.floor(raw(v)/8),ns=nb-rw%nb,sl=Math.floor(rw/nb),blocks=[],k=0,dv=gen(el);
for(i=0;i<nb;i++){var dt=data.slice(k,k+sl-el+(i<ns?0:1));k+=dt.length;var ec=rem(dt,dv);if(i<ns)dt.push(0);blocks.push(dt.concat(ec))}
var all=[];for(i=0;i<blocks[0].length;i++)blocks.forEach(function(b,jj){if(i!==sl-el||jj>=ns)all.push(b[i])});
var size=v*4+17,M=[],F=[];for(i=0;i<size;i++){M.push(new Array(size).fill(false));F.push(new Array(size).fill(false))}
function sf(x,y,d){M[y][x]=d;F[y][x]=true}
for(i=0;i<size;i++){sf(6,i,i%2===0);sf(i,6,i%2===0)}
function finder(cx,cy){var dx,dy;for(dy=-4;dy<=4;dy++)for(dx=-4;dx<=4;dx++){var d=Math.max(Math.abs(dx),Math.abs(dy)),xx=cx+dx,yy=cy+dy;if(xx>=0&&xx<size&&yy>=0&&yy<size)sf(xx,yy,d!==2&&d!==4)}}
finder(3,3);finder(size-4,3);finder(3,size-4);
var ap=align(v),na=ap.length;
for(i=0;i<na;i++)for(j=0;j<na;j++){if((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0))continue;var cx=ap[i],cy=ap[j],dx,dy;for(dy=-2;dy<=2;dy++)for(dx=-2;dx<=2;dx++)sf(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}
function fmt(mask){var d=(1<<3)|mask,r=d;for(i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);var b=((d<<10)|r)^0x5412,g=function(n){return((b>>>n)&1)!==0};
for(i=0;i<=5;i++)sf(8,i,g(i));sf(8,7,g(6));sf(8,8,g(7));sf(7,8,g(8));for(i=9;i<15;i++)sf(14-i,8,g(i));
for(i=0;i<8;i++)sf(size-1-i,8,g(i));for(i=8;i<15;i++)sf(8,size-15+i,g(i));sf(8,size-8,true)}
fmt(0);
if(v>=7){var r=v;for(i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);var vb=(v<<12)|r;for(i=0;i<18;i++){var c=((vb>>>i)&1)!==0,a=size-11+i%3,b=Math.floor(i/3);sf(a,b,c);sf(b,a,c)}}
var n=0,right,vert,jj2;for(right=size-1;right>=1;right-=2){if(right===6)right=5;for(vert=0;vert<size;vert++)for(jj2=0;jj2<2;jj2++){var x2=right-jj2,up=((right+1)&2)===0,y2=up?size-1-vert:vert;if(!F[y2][x2]&&n<all.length*8){M[y2][x2]=((all[n>>>3]>>>(7-(n&7)))&1)!==0;n++}}}
function mk(mask){var x,y;for(y=0;y<size;y++)for(x=0;x<size;x++){if(F[y][x])continue;var inv;switch(mask){case 0:inv=(x+y)%2===0;break;case 1:inv=y%2===0;break;case 2:inv=x%3===0;break;case 3:inv=(x+y)%3===0;break;case 4:inv=(Math.floor(x/3)+Math.floor(y/2))%2===0;break;case 5:inv=x*y%2+x*y%3===0;break;case 6:inv=(x*y%2+x*y%3)%2===0;break;default:inv=((x+y)%2+x*y%3)%2===0}if(inv)M[y][x]=!M[y][x]}}
function pen(){var p=0,x,y,run,dark=0;for(y=0;y<size;y++){run=1;for(x=1;x<size;x++){if(M[y][x]===M[y][x-1]){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
for(x=0;x<size;x++){run=1;for(y=1;y<size;y++){if(M[y][x]===M[y-1][x]){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
for(y=0;y<size-1;y++)for(x=0;x<size-1;x++){var c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
for(y=0;y<size;y++)for(x=0;x<size;x++)if(M[y][x])dark++;var t=size*size;p+=Math.floor(Math.abs(dark*20-t*10)/t)*10;return p}
var best=0,bp=1e9,m;for(m=0;m<8;m++){mk(m);fmt(m);var q=pen();if(q<bp){bp=q;best=m}mk(m)}
mk(best);fmt(best);return M}
function svg(text,px){var M=make(text);if(!M)return"";var n=M.length,q=4,d=[],x,y;for(y=0;y<n;y++)for(x=0;x<n;x++)if(M[y][x])d.push("M"+(x+q)+","+(y+q)+"h1v1h-1z");var w=n+q*2;return'<svg class="qrsvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+w+'" width="'+px+'" height="'+px+'" role="img" aria-label="QR code that opens this link" shape-rendering="crispEdges"><rect width="'+w+'" height="'+w+'" fill="#fff"/><path d="'+d.join("")+'" fill="#000"/></svg>'}
return{svg:svg}})();

/* ---------- saved booking state (per trip, on this device) ---------- */
var BKK="bsty-book-v1";
function bkKey(){var s=S.trip;return s.mt+"|"+(s.arr||"")+"|"+(s.dep||"")}
function bkLoad(){var a=LS.get(BKK,{}),b=a[bkKey()]||{};b.chk=b.chk||{};b.amt=b.amt||{};b.pk=b.pk||{};b.sp=b.sp||{};S.bk=b;return b}
function bkSave(){if(!S.bk)return;var a=LS.get(BKK,{}),k=bkKey(),ks;delete a[k];a[k]=S.bk;ks=Object.keys(a);while(ks.length>25)delete a[ks.shift()];LS.set(BKK,a)}

/* ---------- the booking plan: items, links, totals ---------- */
function shareLink(){return SITE+"#t="+enc()}
function nlOf(s){return s.solo?Math.max(1,s.share):s.people+s.kids}
function bkPlan(){
var s=S.trip,M=mfind(s.mt),c=tcalc(tsettings(M)),cE=tcalc(Object.assign(tsettings(M),{bk:null})),R={},from=s.from||S.book.from,dt=s.arr||S.book.date,ret=s.arr&&s.dep?s.dep:addDays(dt,Math.max(1,(s.stay||s.days)-1)),to=DA[M.n]||DS[M.s]||"",loc=M.n+", "+(SN[M.s]||M.s),n=c.n,nl=nlOf(s),f=parseAp(from),td=c.td,items=[],UR={epic:"https://www.epicpass.com/",epicl:"https://www.epicpass.com/",ikon:"https://www.ikonpass.com/",ikonb:"https://www.ikonpass.com/",mc:"https://www.mountaincollective.com/",indy:"https://www.indyskipass.com/"};
cE.it.forEach(function(x){R[rowKey(x)]=x});
var q=encodeURIComponent(loc);
var tixL=[["Tickets at "+M.n,lk("passes",turl(M))]].concat(PRODS.filter(function(p){return p.cov(M,3)>0}).map(function(p){return[p.n,lk("passes",UR[p.id])]}));
items.push({id:"tix",g:"Lift tickets",lab:"Lift tickets or season pass",plan:R.tix[2],note:R.tix[3]||"Buying online ahead is usually cheaper than the window.",links:tixL});
if(R.lesson)items.push({id:"lesson",g:"Lift tickets",lab:"Group lessons",plan:R.lesson[2],note:"Book through the mountain’s ski school. Lessons often sell out on weekends.",links:[["Ski school at "+M.n,lk("passes",turl(M))]]});
if(s.lodge&&c.nights>0)items.push({id:"lodge",g:"Lodging",lab:"Lodging, "+c.nights+" night"+(c.nights>1?"s":""),plan:c.bkL?c.it[1][2]:R.lodge[2],ent:!!c.bkL,note:"Condos with a kitchen usually beat resort hotels for groups.",links:[["Airbnb",lk("hotels","https://www.airbnb.com/s/"+q+"/homes?checkin="+dt+"&checkout="+ret+"&adults="+nl)],["Booking.com",lk("hotels","https://www.booking.com/searchresults.html?ss="+q+"&checkin="+dt+"&checkout="+ret+"&group_adults="+nl)],["Expedia",lk("hotels","https://www.expedia.com/Hotel-Search?destination="+q+"&startDate="+dt+"&endDate="+ret+"&adults="+nl)],["Vrbo",lk("hotels","https://www.vrbo.com/search?destination="+q+"&startDate="+dt+"&endDate="+ret+"&adults="+nl)]]});
if(s.trav===1){var nofly=R.travel[5];
items.push({id:"flt",g:"Travel",lab:"Flights",plan:c.bkF&&c.fl?c.fl.per*n:(nofly?0:n*c.fare),ent:!!(c.bkF&&c.fl),note:nofly?"Add your home city or airport above to get flight links.":(f&&to?f+" to "+to+". The closest big airport may be a drive from the mountain.":"Add your home airport above to get flight links."),links:f&&to?[["Google Flights",lk("flights","https://www.google.com/travel/flights?q="+encodeURIComponent("Flights from "+f+" to "+to+" on "+dt+" through "+ret+" for "+n+" passengers"))],["Kayak",lk("flights","https://www.kayak.com/flights/"+f+"-"+to+"/"+dt+"/"+ret+"/"+n+"adults")],["Skyscanner",lk("flights","https://www.skyscanner.com/transport/flights/"+f.toLowerCase()+"/"+to.toLowerCase()+"/"+dt.slice(2).replace(/-/g,"")+"/"+ret.slice(2).replace(/-/g,"")+"/?adultsv2="+n)]]:[]});
if(s.rc!==0)items.push({id:"car",g:"Travel",lab:"Rental car",plan:55*td*c.cars,note:"Mountain roads can be snowy. Ask for all-wheel drive or snow tires"+(to?", and check the pickup airport ("+to+")":"")+".",links:(to?[["Kayak cars",lk("cars","https://www.kayak.com/cars/"+to+"/"+dt+"/"+ret)]]:[]).concat([["Turo",lk("cars","https://turo.com/us/en/search?location="+q+"&startDate="+dt+"&endDate="+ret)],["Enterprise",lk("cars","https://www.enterprise.com/")],["Hertz",lk("cars","https://www.hertz.com/")],["Avis",lk("cars","https://www.avis.com/")]])});
if(s.sh)items.push({id:"shuttle",g:"Travel",lab:"Airport shuttle",plan:80*n,note:"Search for a shuttle from "+(to||"the airport")+" to "+M.n+". Book ahead for peak weekends.",links:[["Search shuttles",lk("cars","https://www.google.com/search?q="+encodeURIComponent((to||"airport")+" to "+loc+" ski shuttle"))]]})}
if(s.gear===1)items.push({id:"gear",g:"Gear",lab:"Rental skis or board, boots and helmet",plan:R.gear[2],note:"Reserving online ahead is usually cheaper and faster than the rental shop line.",links:[["Rentals near "+M.n,"https://www.google.com/search?q="+encodeURIComponent(M.n+" ski rentals reserve online")]]});
else if(s.gear===2)items.push({id:"gear",g:"Gear",lab:"Gear to buy",plan:R.gear[2],note:"Boots matter most. Buy those first and try them on in a shop.",links:[["REI",lk("rei","https://www.rei.com/c/skiing")],["evo",lk("evo","https://www.evo.com/")],["Backcountry",lk("backcountry","https://www.backcountry.com/skiing")]]});
var IPR={};try{indiv(tcalc(Object.assign(tsettings(M),{bk:null}))).it.forEach(function(x){IPR[rowKey(x)]=x[2]})}catch(e){}
items.forEach(function(it){var id=it.id;it.kind="ind";it.pn=1;it.tot=it.plan;it.mine=it.plan;
if(id==="tix"||id==="lesson"||id==="gear")it.mine=IPR[id]!==undefined?IPR[id]:it.plan/Math.max(1,c.n);
else if(id==="flt")it.mine=it.plan/Math.max(1,c.n);
else if(id==="shuttle")it.mine=80;
else if(id==="lodge"){it.kind="tot";if(s.solo){it.pn=Math.max(1,c.sh||1);it.mine=it.plan;it.tot=it.plan*it.pn}else{it.pn=Math.max(1,c.n);it.tot=it.plan;it.mine=it.plan/it.pn}}
else if(id==="car"){it.kind="tot";it.pn=Math.max(1,c.n);it.tot=it.plan;it.mine=it.plan/it.pn}});
return{s:s,M:M,c:c,R:R,items:items,from:from,dt:dt,ret:ret,to:to,loc:loc,n:n,nl:nl,f:f}}
function bkMine(it,a){var v=(a===undefined||a===null||a==="")?(it.kind==="tot"?it.tot:it.mine):+a;return it.kind==="tot"?v/Math.max(1,it.pn):v}
function bkVal(P){var b=S.bk||bkLoad(),booked=0,rem=0,est=0;P.items.forEach(function(it){est+=it.mine;if(b.chk[it.id]){var a=b.amt[it.id];booked+=bkMine(it,a)}else rem+=it.mine});return{booked:booked,rem:rem,est:est,done:P.items.filter(function(i){return b.chk[i.id]}).length,count:P.items.length}}
function bkNums(P){var v=bkVal(P),pc=v.est>0?Math.min(100,Math.round((v.est-v.rem)/v.est*100)):(v.count&&v.done===v.count?100:0);
var set=function(id,t){var e=$(id);if(e)e.textContent=t};set("bk-est",D(v.est));set("bk-booked",D(v.booked));set("bk-rem",D(v.rem));set("bk-cnt",v.done+" of "+v.count+" booked");var br=$("bk-bar");if(br)br.style.width=pc+"%";var bw=$("bk-barw");if(bw)bw.setAttribute("aria-valuenow",pc);
var dif=v.booked-(v.est-v.rem);set("bk-dif",v.done?(Math.abs(dif)<1?"Booked amounts match the estimates.":(dif>0?D(dif)+" over the estimate so far.":D(-dif)+" under the estimate so far.")):"Tick each item as you book it.")}

/* ---------- packing list ---------- */
function packList(P){var s=P.s,M=P.M,c=P.c,L=[],m=s.arr?pdate(s.arr).getMonth():0,td=c.td,fly=s.trav===1,k=s.solo?0:s.kids,cold=m===11||m===0||m===1,spring=m>=3&&m<=5,early=m>=9&&m<=10,wx;
if(!s.arr)wx="No dates yet, so this list assumes a normal mid-winter day.";else if(cold)wx="Your dates fall in the coldest part of the season. Pack warm layers and hand warmers.";else if(m===2)wx="March is usually sunny with softer snow. Pack layers you can take off by the afternoon.";else if(spring)wx="Spring skiing: slush, strong sun and big temperature swings. Pack light layers, sunscreen and goggles with a clear lens.";else if(early)wx="Early season can be cold with thin cover. Pack warm layers and check which runs are open.";else wx="Pack layers. Mountain weather changes fast.";
var docs=["Lift tickets or pass confirmation (screenshot it in case there is no signal)","Photo ID or driver’s license","Credit card, plus a little cash for parking and tips"];
if(s.lodge&&c.nights>0)docs.push("Lodging confirmation and check-in details");
if(fly){docs.push("Boarding passes");if(s.rc!==0)docs.push("Rental car confirmation and driver’s license");if(s.sh)docs.push("Airport shuttle booking")}
if(k)docs.push("Kids’ ticket confirmations"+(s.kf?" and proof of age for the free tickets":""));
if(s.lesson)docs.push("Lesson confirmation (arrive 30 minutes early)");
if(s.gear===1)docs.push("Rental reservation confirmation");
L.push({g:"Documents and money",i:docs});
var wear=["Waterproof jacket","Waterproof ski pants","Base layer top and bottom"+(td>2?" (2 sets)":""),"Fleece or mid-layer","Warm ski socks, "+Math.min(4,Math.max(2,td))+" pairs","Gloves or mittens, plus a spare pair","Neck gaiter or face mask","Goggles","Sunglasses","Helmet"+(s.gear===1?" (many rental shops include one, so ask)":""),"Warm hat for off the hill","Dry clothes and warm shoes for after skiing"];
if(cold)wear.push("Hand and toe warmers");if(!cold)wear.push("Light layer you can strip off in the sun");
L.push({g:"What to wear",i:wear});
var eq=[];
if(s.gear===0)eq=["Skis or snowboard, with bindings checked","Boots and a boot bag","Poles (skiing)","Wax or tune-up done before you go"];
else if(s.gear===1)eq=["Your own socks and base layers (rental shops supply boots, skis or board and poles)","Your boot size and height, written down for the rental form","Arrive early at the rental shop on your first morning"];
else eq=["New boots, worn around the house first","Skis or snowboard with bindings set by a shop","Poles (skiing)","Boot bag"];
if(s.beg)eq.push("Patience and a sense of humor. Beginners fall a lot, and that is normal");
L.push({g:"Equipment",i:eq});
var tr=[];
if(fly){tr=["Phone charger and a small power bank","Toiletries that meet airline liquid rules","Boots in your carry-on if you own them (the one thing you cannot replace)"];if(s.gear===0)tr.push("Ski or board bag, checked within the airline’s size and fee rules")}
else tr=["Ice scraper and snow brush","Tire chains or traction tires if the route requires them","Full tank of gas before the last stretch to the mountain","Phone mount and charger","Blanket, water and snacks in case of delays"];
L.push({g:fly?"Flying":"Driving",i:tr});
var ot=["Sunscreen SPF 30 or higher (snow reflects sun)","Lip balm with SPF","Small backpack","Water bottle and snacks"];
if(s.lunch)ot.push("Packed lunch and a small cooler");
if(s.lodge===1&&!s.lm&&c.nights>0)ot.push("Groceries list for the condo kitchen: breakfast, coffee, dinners");
if(k){ot.push("Extra gloves and socks for the kids","Kids’ helmets and goggles","A tag in each kid’s jacket with a parent’s phone number","Snacks and a meeting spot agreed on the mountain")}
L.push({g:"Other",i:ot});
return{wx:wx,g:L}}
function packHTML(P){var pk=packList(P),b=S.bk,tot=0,h='<p class="fine" id="pk-wx">'+esc(pk.wx)+' Check the forecast three days before you leave.</p>';
pk.g.forEach(function(g,gi){h+='<h4 class="pkh">'+esc(g.g)+'</h4><ul class="pkl">'+g.i.map(function(t){tot++;var id=slug(g.g+"-"+t).slice(0,60);return'<li><label class="chk"><input type="checkbox" data-bk="pk" data-id="'+esc(id)+'"'+(b.pk[id]?" checked":"")+'><span>'+esc(t)+'</span></label></li>'}).join("")+'</ul>'});
return{html:h,total:tot,ids:pk.g.reduce(function(a,g){return a.concat(g.i.map(function(t){return slug(g.g+"-"+t).slice(0,60)}))},[])}}
function pkCount(){var el=$("pk-cnt");if(!el||!S.bkp)return;var pc=packHTML(S.bkp),n=pc.ids.filter(function(i){return S.bk.pk[i]}).length;el.textContent=n+" of "+pc.total+" packed"}

/* ---------- calendar ---------- */
function icsText(P){var s=P.s,M=P.M,d=function(x){return x.replace(/-/g,"")},esc2=function(t){return String(t).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\n/g,"\\n")},
fold=function(l){var o=[];while(l.length>73){o.push(l.slice(0,73));l=" "+l.slice(73)}o.push(l);return o.join("\r\n")},
desc="Ski trip planned with BetterSkierThanYou.\n"+P.loc+"\n"+(s.stay||s.days)+" days away, "+s.days+" ski days.\n"+shareLink(),
st=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//BetterSkierThanYou//Ski Trip//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","BEGIN:VEVENT","UID:"+hash36(bkKey())+"@betterskierthanyou","DTSTAMP:"+st,"DTSTART;VALUE=DATE:"+d(P.dt),"DTEND;VALUE=DATE:"+d(addDays(P.ret,1)),"SUMMARY:"+esc2("Ski trip: "+M.n),"LOCATION:"+esc2(P.loc),"DESCRIPTION:"+esc2(desc),"END:VEVENT","END:VCALENDAR"].map(fold).join("\r\n")+"\r\n"}
function outlookLink(P){return"https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&allday=true&subject="+encodeURIComponent("Ski trip: "+P.M.n)+"&startdt="+P.dt+"&enddt="+addDays(P.ret,1)+"&location="+encodeURIComponent(P.loc)}
function gcalLink(P){var d=function(x){return x.replace(/-/g,"")};return"https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent("Ski trip: "+P.M.n)+"&dates="+d(P.dt)+"/"+d(addDays(P.ret,1))+"&location="+encodeURIComponent(P.loc)+"&details="+encodeURIComponent("Ski trip planned with BetterSkierThanYou. "+shareLink())}

/* ---------- split costs ---------- */
function spDefaults(P){var s=P.s,c=P.c,nl=P.nl,td=c.td,rooms=s.lodge===2?Math.ceil(nl/2):Math.ceil(nl/4),cars=Math.ceil(nl/4),fly=s.trav===1,
lodge=s.lodge&&c.nights>0?c.nights*rooms*c.rate:0,car=fly?(s.rc===0?0:55*td*cars):(c.mi*2*.25*cars+18*td*cars);
return{lodge:Math.round(lodge),car:Math.round(car),other:0,lab:[ "Lodging",fly?"Rental car":"Gas and parking","Other shared costs (groceries, etc.)"]}}
function spState(P){var sp=S.bk.sp,df=spDefaults(P),n=Math.min(8,Math.max(2,P.nl));
if(!sp.names||!sp.names.length){sp.names=[];for(var i=0;i<n;i++)sp.names.push("Person "+(i+1))}
if(!sp.amt)sp.amt=[df.lodge,df.car,df.other];if(!sp.who)sp.who=[0,0,0];if(!sp.inc)sp.inc=[[],[],[]];
for(var j=0;j<3;j++){while(sp.inc[j].length<sp.names.length)sp.inc[j].push(1);sp.inc[j].length=sp.names.length;if(sp.who[j]>=sp.names.length)sp.who[j]=0}
return{sp:sp,df:df}}
function spCalc(sp){var N=sp.names.length,bal=[],owe=[],out=[],i,j;for(i=0;i<N;i++){bal.push(0);owe.push(0)}
for(j=0;j<3;j++){var amt=+sp.amt[j]||0,part=[];for(i=0;i<N;i++)if(sp.inc[j][i])part.push(i);if(!amt||!part.length)continue;var sh=amt/part.length;part.forEach(function(p){owe[p]+=sh;bal[p]-=sh});bal[sp.who[j]]+=amt}
var cr=[],db=[];bal.forEach(function(b,k){if(b>0.005)cr.push([k,b]);else if(b<-0.005)db.push([k,-b])});
var a=0,b2=0;while(a<db.length&&b2<cr.length){var x=Math.min(db[a][1],cr[b2][1]);out.push([db[a][0],cr[b2][0],x]);db[a][1]-=x;cr[b2][1]-=x;if(db[a][1]<.005)a++;if(cr[b2][1]<.005)b2++}
return{owe:owe,bal:bal,pay:out}}
function spText(P){var st=spState(P),sp=st.sp,r=spCalc(sp),nm=function(i){return sp.names[i]||"Person "+(i+1)},t="Cost split for the "+P.M.n+" trip"+(P.dt?" ("+rangeLbl(P.dt,P.ret)+")":"")+"\n";
st.df.lab.forEach(function(l,j){if(+sp.amt[j])t+=l+": "+money2(+sp.amt[j])+", paid by "+nm(sp.who[j])+"\n"});
t+="\nEach person's share:\n"+sp.names.map(function(n,i){return"- "+nm(i)+": "+money2(r.owe[i])}).join("\n");
t+="\n\nTo settle up:\n"+(r.pay.length?r.pay.map(function(p){return"- "+nm(p[0])+" pays "+nm(p[1])+" "+money2(p[2])}).join("\n"):"- Nothing to settle")+"\n\nEstimates from BetterSkierThanYou. Use the real receipts when you have them.";return t}
function spHTML(P){var st=spState(P),sp=st.sp,N=sp.names.length,h='<p class="fine">Split lodging and the car between the people sharing them. Amounts start as estimates. Replace them with real prices once you book.</p>';
h+='<div class="spwrap"><table class="sptb"><thead><tr><th scope="col">Who</th>'+st.df.lab.map(function(l,j){return'<th scope="col">'+esc(l.split(" (")[0])+'</th>'}).join("")+'</tr></thead><tbody>';
sp.names.forEach(function(n,i){h+='<tr><td><input class="txt spn" data-sp="name" data-i="'+i+'" value="'+esc(n)+'" maxlength="24" aria-label="Name of person '+(i+1)+'"></td>'+[0,1,2].map(function(j){return'<td><label class="chk"><input type="checkbox" data-sp="inc" data-j="'+j+'" data-i="'+i+'"'+(sp.inc[j][i]?" checked":"")+' aria-label="'+esc(n)+' shares '+esc(st.df.lab[j])+'"><span class="sr">Shares</span></label></td>'}).join("")+'</tr>'});
h+='</tbody></table></div><div class="spc">'+st.df.lab.map(function(l,j){return'<div class="spr"><label class="f"><span>'+esc(l)+' total ('+curSym()+')</span><input class="txt" type="number" min="0" step="1" inputmode="decimal" data-sp="amt" data-j="'+j+'" value="'+Math.round(fromUSD(+sp.amt[j]||0))+'"></label><label class="f"><span>Paid by</span><select class="txt" data-sp="who" data-j="'+j+'">'+sp.names.map(function(n,i){return'<option value="'+i+'"'+(sp.who[j]===i?" selected":"")+'>'+esc(n)+'</option>'}).join("")+'</select></label></div>'}).join("")+'</div>';
h+='<div class="brow">'+(N<8?'<button class="btn ghost sm" type="button" data-sp="add">Add a person</button>':'')+(N>2?'<button class="btn ghost sm" type="button" data-sp="rm">Remove last person</button>':'')+'</div><div id="sp-out" aria-live="polite">'+spOut(P)+'</div>';
return h}
function spOut(P){var st=spState(P),sp=st.sp,r=spCalc(sp),nm=function(i){return esc(sp.names[i]||"Person "+(i+1))};
return'<div class="spres"><b>Each person’s share</b><ul>'+sp.names.map(function(n,i){return'<li><span>'+nm(i)+'</span><b>'+money2(r.owe[i])+'</b></li>'}).join("")+'</ul><b>To settle up</b><ul>'+(r.pay.length?r.pay.map(function(p){return'<li><span>'+nm(p[0])+' pays '+nm(p[1])+'</span><b>'+money2(p[2])+'</b></li>'}).join(""):'<li><span>Nothing to settle</span></li>')+'</ul><div class="brow"><button class="btn sm" type="button" data-sp="copy">Copy summary</button></div><p class="fine" id="sp-msg" aria-live="polite"></p></div>'}

/* ---------- Book it page ---------- */
function bkSub(it){if(it.ent){if(it.kind==="tot")return it.pn>1?'Your total: '+D(it.tot)+' · '+D(it.mine)+' each ('+it.pn+' people)':'Your total: '+D(it.tot);return'Your flights: '+D(it.mine)}if(!it.plan)return'About '+D(0)+' (covered or not needed)';if(it.kind==="tot")return it.pn>1?'Total about '+D(it.tot)+' · about '+D(it.mine)+' each ('+it.pn+' people)':'About '+D(it.tot);return'About '+D(it.mine)+' per person'}
function bkItemHTML(it){var b=S.bk,on=!!b.chk[it.id],a=b.amt[it.id];
return'<div class="bki'+(on?' done':'')+'" data-id="'+it.id+'"><div class="bkt"><label class="chk bkc"><input type="checkbox" data-bk="chk" data-id="'+it.id+'"'+(on?' checked':'')+'><span><b>'+esc(it.lab)+'</b><small>'+bkSub(it)+'</small></span></label><label class="bkamt"><span>'+(it.kind==="tot"?'Total booked':'Your cost')+' ('+curSym()+')</span><input class="txt" type="number" min="0" step="1" inputmode="decimal" data-bk="amt" data-id="'+it.id+'" placeholder="'+Math.round(fromUSD(it.kind==="tot"?it.tot:it.mine))+'" value="'+(a===undefined||a===null||a===""?"":Math.round(fromUSD(+a)))+'"></label></div><p class="fine bkn">'+esc(it.note)+'</p>'+(it.links.length?'<div class="bkl">'+it.links.map(function(l){return bl(l[1],esc(l[0]))}).join("")+'</div>':'')+'</div>'}
RES.book=function(){if(!S.trip.picked)return bookEmpty();ensureDates();bkLoad();var P=bkPlan(),s=P.s,M=P.M,c=P.c,gs=P.nl,h,v;S.bkp=P;
var ip=indiv(tcalc(tsettings(M))),who=s.solo?(s.lodge&&s.share>1?"Sharing with "+(s.share-1)+" other"+(s.share>2?"s":""):"Just you"):(s.people+s.kids)+" people"+(s.kids?" ("+s.kids+" kid"+(s.kids>1?"s":"")+")":"");
h='<h2>Book your trip</h2><div class="bksum" id="bksum" role="group" aria-label="Trip summary"><div class="bkcell"><span class="lab">Mountain</span><b>'+esc(M.n)+'</b><small>'+esc(SN[M.s]||M.s)+'</small><button class="lnkb" data-bkedit="mt" type="button">Edit</button></div><div class="bkcell"><span class="lab">Dates</span><b>'+esc(rangeLbl(P.dt,P.ret)||"Not set")+'</b><small>'+(s.stay||s.days)+' days away, '+s.days+' ski day'+(s.days>1?'s':'')+'</small><button class="lnkb" data-bkedit="dates" type="button">Edit</button></div><div class="bkcell"><span class="lab">People</span><b>'+esc(who)+'</b><small>'+(s.trav===1?'Flying':'Driving')+'</small><button class="lnkb" data-bkedit="people" type="button">Edit</button></div><div class="bkcell"><span class="lab">'+(c.n>1&&!s.solo?'Trip total':'Your total')+'</span><b>About '+D(c.tot)+'</b><small>'+(c.n>1&&!s.solo?'about '+D(ip.tot)+' each':'before extras you choose')+'</small><button class="lnkb" data-bkedit="total" type="button">Edit</button></div></div>';
h+='<p class="sub">Each link opens a partner site already searching for your trip. You check out on their site. Tick an item when you have booked it.</p><div class="selrow"><div class="f"><span>Home city or airport</span>'+acPlace("bfrom",P.from,"City, ZIP code or airport","Home city, ZIP code or airport")+'</div><label class="f"><span>Leave on</span><input class="txt" id="bdate" type="date" value="'+P.dt+'" style="margin:0"></label></div><p class="fine">Return date set to '+P.ret+'. Change the trip length in the trip planner.</p>';
h+='<div class="bktr" id="bktr" role="group" aria-label="Booked tracker"><div class="bkrow"><div><span class="lab">Your share to book</span><b id="bk-est"></b></div><div><span class="lab">Booked so far (your share)</span><b id="bk-booked"></b></div><div><span class="lab">Remaining for you</span><b id="bk-rem" aria-live="polite"></b></div></div><div class="bkbar" id="bk-barw" role="progressbar" aria-label="Share of bookings done" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="bk-bar"></i></div><p class="fine"><span id="bk-cnt"></span>. <span id="bk-dif"></span> Lodging and the rental car show the total, and the tracker counts your share of them. Flights, tickets and gear are your own cost. Food, parking and extras are not counted here because you pay for them as you go. Your ticks and amounts are saved on this device.</p></div>';
h+='<div class="bkact"><a class="btn" href="'+esc(gcalLink(P))+'" target="_blank" rel="noopener noreferrer">Add to Google Calendar ↗</a><a class="btn ghost" href="'+esc(outlookLink(P))+'" target="_blank" rel="noopener noreferrer">Outlook calendar ↗</a><button class="btn ghost" type="button" data-bk="print">Print trip plan</button><button class="btn ghost" type="button" data-bk="share">Share this trip</button><button class="btn ghost" type="button" data-vk="new">Friends vote</button></div><p class="fine" id="bkmsg" aria-live="polite"></p><p class="fine" style="margin-top:-6px"><button class="lnkb" type="button" data-bk="plantxt">Copy plan as text</button> · <button class="lnkb" type="button" data-bk="icscopy">Copy .ics calendar text (Apple Calendar and others)</button></p>';
var groups=["Lift tickets","Lodging","Travel","Gear"],emp={"Lift tickets":"","Lodging":s.lodge?"No lodging to book for a one-day trip.":"You chose no lodging, so there is nothing to book. Change this in the trip planner if you want a place to stay.","Travel":s.trav===1?"":"You chose to drive, so you don’t need flights or a rental car. Gas and parking are paid as you go. <button class=\"chip\" data-setfly=\"1\" style=\"padding:3px 10px\" type=\"button\">Switch to Fly</button> to see flight links.","Gear":s.gear===0?"You said you own your gear, so there is nothing to book. Use the category links below if you need to fill a gap.":""};
groups.forEach(function(g){var its=P.items.filter(function(i){return i.g===g});h+='<section class="bkg" aria-labelledby="bkg-'+slug(g)+'"><h3 id="bkg-'+slug(g)+'">'+g+'</h3>'+(its.length?its.map(bkItemHTML).join(""):'')+(emp[g]&&!its.length?'<p class="fine" style="margin:0">'+emp[g]+'</p>':'')+(g==="Lift tickets"?'<p class="fine">Not sure which pass? <button class="chip" data-nav="pass" style="padding:3px 10px" type="button">Open the pass finder</button></p>':'')+(g==="Gear"?'<details class="bkd"><summary>Shop for gear by category</summary>'+[["Ski boots","ski boots"],["Skis","skis"],["Ski bindings","ski bindings"],["Ski poles","ski poles"],["Snowboards","snowboard"],["Snowboard boots","snowboard boots"],["Snowboard bindings","snowboard bindings"],["Helmets","ski helmet"],["Goggles","ski goggles"],["Jackets","ski jacket"],["Ski pants","ski pants"],["Base layers","ski base layer"],["Gloves and mittens","ski gloves"],["Ski socks","ski socks"],["Neck gaiters and masks","ski neck gaiter"],["Ski and board bags","ski bag"]].map(function(x){var q=encodeURIComponent(x[1]);return'<div class="row grow"><div><b>'+x[0]+'</b></div><div style="flex:none">'+bl(lk("rei","https://www.rei.com/search?q="+q),"REI")+bl(lk("backcountry","https://www.google.com/search?q="+q+"+site%3Abackcountry.com"),"Backcountry")+bl(lk("evo","https://www.google.com/search?q="+q+"+site%3Aevo.com"),"evo")+'</div></div>'}).join("")+'</details>':'')+'</section>'});
h+='<section class="bkg"><h3>Itinerary</h3><ol class="itin">'+itin(M,null,tsettings(M)).map(function(l){return'<li>'+esc(l)+'</li>'}).join("")+'</ol></section>';
v=packHTML(P);
h+='<section class="bkg" id="bkpack"><h3>Packing list <span class="cnt" id="pk-cnt"></span></h3>'+v.html+'</section>';
h+='<section class="bkg" id="spbox"><h3>Split costs with your group</h3>'+spHTML(P)+'</section>';
var anyAff=Object.keys(AFF).some(function(k){return AFF[k]});
h+='<div class="stnav"><button class="btn ghost" data-step="2">← Back to costs</button></div>'+pip("I don’t sell anything myself yet. These links open each partner’s site so you can compare and book.")+'<p class="fine">'+(anyAff?'Some links may earn BetterSkierThanYou a commission at no extra cost to you. ':'')+'Prices and availability are set by each partner. Airport suggestions are a starting point, so check the nearest airport and drive time.</p>';
return h};
function bkAfter(){if(!S.bkp)return;bkNums(S.bkp);pkCount();fillPrint()}

/* ---------- printable plan ---------- */
function shortHost(u){try{return u.replace(/^https?:\/\//,"").replace(/^www\./,"").split(/[\/?#]/)[0]}catch(e){return u}}
function planHTML(){var P=S.bkp||bkPlan(),s=P.s,M=P.M,c=P.c,b=S.bk||bkLoad(),ip=indiv(tcalc(tsettings(M))),v=bkVal(P),pk=packList(P),link=shareLink(),qr=QR.svg(link,150),grp=c.n>1&&!s.solo,sp=spState(P),r=spCalc(sp.sp);
var h='<div class="pp"><h1>Ski trip: '+esc(M.n)+', '+esc(SN[M.s]||M.s)+'</h1><p class="ppm">'+esc(rangeLbl(P.dt,P.ret))+' · '+(s.stay||s.days)+' days away, '+s.days+' ski day'+(s.days>1?'s':'')+' · '+(s.solo?(s.lodge&&s.share>1?'sharing a room with '+(s.share-1):'just me'):(s.people+s.kids)+' people')+' · '+(s.trav===1?'flying':'driving')+'</p>';
h+='<h2>Costs</h2><table class="ppt"><thead><tr><th>Item</th><th>'+(grp?'Group total':'Estimate')+'</th>'+(grp?'<th>Each</th>':'')+'</tr></thead><tbody>'+c.it.map(function(x,i){return'<tr><td>'+esc(x[1])+(x[3]?'<small>'+esc(x[3])+'</small>':'')+'</td><td>'+D(x[2])+'</td>'+(grp?'<td>'+D(ip.it[i][2])+'</td>':'')+'</tr>'}).join("")+'<tr class="ppsum"><td>Total</td><td>'+D(c.tot)+'</td>'+(grp?'<td>'+D(ip.tot)+'</td>':'')+'</tr></tbody></table><p class="ppf">Planning estimates. Real prices come from the booking sites.</p>';
h+='<h2>Booking checklist</h2><table class="ppt"><thead><tr><th></th><th>Item</th><th>Estimate</th><th>Booked</th></tr></thead><tbody>'+P.items.map(function(it){var on=b.chk[it.id],a=b.amt[it.id];return'<tr><td><span class="pbox">'+(on?'x':'')+'</span></td><td>'+esc(it.lab)+'</td><td>'+(it.kind==="tot"&&it.pn>1?D(it.tot)+' total, '+D(it.mine)+' each':D(it.mine))+'</td><td>'+(on?(it.kind==="tot"&&it.pn>1?D((a===undefined||a===null||a==="")?it.tot:+a)+' total':D(bkMine(it,a))):'')+'</td></tr>'}).join("")+'</tbody></table><p class="ppf">Your share: booked so far '+D(v.booked)+'. Remaining for you '+D(v.rem)+'.</p>';
h+='<h2>Itinerary</h2><ol>'+itin(M,null,tsettings(M)).map(function(l){return'<li>'+esc(l)+'</li>'}).join("")+'</ol>';
h+='<h2>Packing list</h2><p class="ppf">'+esc(pk.wx)+'</p><div class="ppcols">'+pk.g.map(function(g){return'<div><h3>'+esc(g.g)+'</h3><ul>'+g.i.map(function(t){var id=slug(g.g+"-"+t).slice(0,60);return'<li><span class="pbox">'+(b.pk[id]?'x':'')+'</span>'+esc(t)+'</li>'}).join("")+'</ul></div>'}).join("")+'</div>';
if(sp.sp.names.length&&(+sp.sp.amt[0]||+sp.sp.amt[1]||+sp.sp.amt[2]))h+='<h2>Split costs</h2><pre class="pppre">'+esc(spText(P))+'</pre>';
h+='<h2>Links</h2><ul class="ppl"><li>'+esc(M.n)+' tickets: '+esc(turl(M))+'</li>'+P.items.filter(function(i){return i.id!=="tix"&&i.links.length}).map(function(i){return'<li>'+esc(i.lab)+': '+i.links.map(function(l){return esc(l[0])+' ('+esc(shortHost(l[1].indexOf("http")===0?decodeURIComponent((l[1].match(/[?&]url=([^&]+)/)||[0,l[1]])[1]):l[1]))+')'}).join(", ")+'</li>'}).join("")+'</ul>';
h+='<div class="ppqr">'+qr+'<p>Open this trip online:<br>'+esc(link.length>150?SITE:link)+(link.length>150?'<br><small>Scan the code to load the same trip.</small>':'')+'</p></div><p class="ppf">Made with BetterSkierThanYou. All prices are estimates for planning.</p></div>';
return h}
function fillPrint(){var e=$("printplan");if(!e)return;try{e.innerHTML=planHTML()}catch(x){e.innerHTML=""}}
function planText(){var P=S.bkp||bkPlan(),s=P.s,M=P.M,c=P.c,b=S.bk,v=bkVal(P),pk=packList(P),t="SKI TRIP: "+M.n+", "+(SN[M.s]||M.s)+"\n"+rangeLbl(P.dt,P.ret)+" | "+(s.stay||s.days)+" days away, "+s.days+" ski days\n\nCOSTS (estimates)\n"+c.it.map(function(x){return"- "+x[1]+": "+D(x[2])}).join("\n")+"\nTotal: "+D(c.tot)+"\n\nBOOKING\n"+P.items.map(function(i){return(b.chk[i.id]?"[x] ":"[ ] ")+i.lab+" ("+(i.ent?(i.kind==="tot"&&i.pn>1?"total "+D(i.tot)+", "+D(i.mine)+" each":D(i.mine)):(i.kind==="tot"&&i.pn>1?"total about "+D(i.tot)+", about "+D(i.mine)+" each":"about "+D(i.mine)))+")"}).join("\n")+"\nYour share remaining to book: "+D(v.rem)+"\n\nITINERARY\n"+itin(M,null,tsettings(M)).map(function(l,i){return(i+1)+". "+l}).join("\n")+"\n\nPACKING\n"+pk.g.map(function(g){return g.g+":\n"+g.i.map(function(x){return"  "+(b.pk[slug(g.g+"-"+x).slice(0,60)]?"[x] ":"[ ] ")+x}).join("\n")}).join("\n")+"\n\nOpen this trip: "+shareLink();return t}

/* ---------- share: short message + link + QR ---------- */
function groupMsg(){var s=S.trip,M=mfind(s.mt),o=tsettings(M),c=indiv(tcalc(o)),pp=Math.max(0,Math.round(c.tot-(c.it[2]?c.it[2][2]:0))),dt=s.arr&&s.dep?rangeLbl(s.arr,s.dep):"Dates to be decided",gs=s.solo?(s.lodge?s.share:1):s.people+s.kids,pn=pnote(M).s,dd=Math.min(s.days,s.stay);
return"Ski trip idea: "+M.n+", "+(SN[M.s]||M.s)+"\n"+dt+", "+dd+" ski day"+(dd>1?"s":"")+", "+(gs>1?"group of "+gs:"just me")+"\nAbout "+D(pp)+" each before travel (tickets, lodging, food, gear, parking)"+(pn?"\nLift access: "+pn:"")+"\n\nOpen the trip, add your own airport and see your cost:\n"+shareLink()+"\n\nIf the link doesn’t open the trip, go to "+SITE+", choose Plan, and paste this code under “Got a code from a friend?”:\n"+enc()}
renderBox=function(){var b=$("tripbox"),list=tget(),link=shareLink();
b.innerHTML='<h2>Share with your group</h2>'+(S.joinNote?'<p class="infob" role="status">You opened a trip that was shared with you. Add your own home airport in step 1 to see what it costs you.</p>':'')+'<p class="sub">Send this message to your friends. The link opens this same trip, so they don’t need to copy a code.</p><textarea class="txt msgbox" id="tmsgtxt" rows="9" readonly aria-label="Message for your group">'+esc(groupMsg())+'</textarea><div class="brow"><button class="btn" id="tshare">Share with my group</button><button class="btn ghost" id="tcopy3">Copy message</button><button class="btn ghost" id="tlink">Copy link only</button><button class="btn ghost" id="tcopy">Copy code only</button></div>'+
'<p class="fine" id="tmsg" aria-live="polite">'+esc(TMSG)+'</p><div class="qrbox"><div class="qrfig">'+QR.svg(link,224)+'</div><div><b>Scan to open this trip</b><p class="fine">Point a phone camera at the code. It opens the same trip, dates and group size.</p><button class="btn ghost sm" type="button" data-vk="new">Let friends vote on dates or a mountain</button></div></div>'+
'<p class="lab" style="margin-top:14px">Save this trip on this device</p><div class="selrow"><input class="txt" id="tname" placeholder="Name this trip (optional)" maxlength="40" style="margin:0"><button class="btn ghost" id="tsave">Save this trip</button></div>'+(list.length?'<p class="lab" style="margin-top:12px">My saved trips</p>'+list.map(function(t,i){var o=dec(t.code);return'<div class="row"><span></span><div><b>'+esc(t.name)+'</b><small>'+(o?esc(o.mt)+' · '+o.days+' days':'')+'</small></div><button class="btn ghost sm" data-load="'+i+'">Load</button><button class="btn dl" data-del="'+i+'">Delete</button></div>'}).join(""):'')+
'<p class="lab" style="margin-top:14px">Got a link or code from a friend?</p><div class="selrow"><input class="txt" id="tin" placeholder="Paste their link, message or code" style="margin:0"><button class="btn ghost" id="tload">Join this trip</button></div>'};

/* ---------- opening shared links ---------- */
function openTrip(o){S.joinNote=1;TMSG="";S.step=2;go("plan","plan:trip");applyTrip(o,true);S.step=2;showStep();try{window.scrollTo(0,0)}catch(e){}}
function loadLink(){var raw=(location.hash||"")+"&"+(location.search||"");try{raw=decodeURIComponent(raw)}catch(e){}
var m=raw.match(/[#?&]t=(SKI[23]-[A-Za-z0-9+\/=]+)/),v=raw.match(/[#?&]v=(VOTE1-[A-Za-z0-9+\/=]+)/),done=0;
if(v&&voteSpec(v[1])){openVote(v[1]);done=1}else if(m){var o=dec(m[1]);if(o){openTrip(o);done=1}}
if(done){try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}}return done}
window.addEventListener("hashchange",function(){try{loadLink()}catch(e){}});

/* ---------- friends vote ---------- */
var VK="bsty-vote-v1";
S.vote={mode:"build",k:"d",dates:[],mts:[],code:"",spec:null,name:"",pick:[],ans:"",tally:"",err:""};
(function(){var v=LS.get(VK,null);if(v&&v.code&&voteSpec(v.code)){S.vote.code=v.code;S.vote.spec=voteSpec(v.code);S.vote.k=S.vote.spec.k;S.vote.tally=v.tally||""}})();
function voteSpec(code){try{var m=String(code).match(/VOTE1-([A-Za-z0-9+\/=]+)/);if(!m)return null;var o=b64d(m[1]);if(!o||(o.k!=="d"&&o.k!=="m")||!Array.isArray(o.o)||o.o.length<2||o.o.length>6)return null;o.o=o.o.map(function(x){return String(x).slice(0,70)});if(o.k==="d"&&!o.o.every(function(x){return/^\d{4}-\d{2}-\d{2}\/\d{4}-\d{2}-\d{2}$/.test(x)}))return null;o.id=hash36(JSON.stringify([o.k,o.o]));return o}catch(e){return null}}
function voteLabel(spec,i){var x=spec.o[i];if(spec.k==="d"){var p=x.split("/");return fmtd(p[0])+" to "+fmtd(p[1])}var M=MT.filter(function(m){return m.n===x})[0];return M?M.n+", "+(SN[M.s]||M.s):x}
function voteSub(spec,i){if(spec.k==="d"){var p=spec.o[i].split("/"),d=Math.round((pdate(p[1])-pdate(p[0]))/864e5)+1,pk=peak(p[0],p[1]);return d+" day"+(d>1?"s":"")+(pk?". Peak pricing: "+pk.lbl:"")}var M=MT.filter(function(m){return m.n===spec.o[i]})[0];return M?plab(M)+" · day ticket about "+D(M.$):""}
function openVote(code){var sp=voteSpec(code);if(!sp)return;S.vote.mode="vote";S.vote.vspec=sp;S.vote.vcode=code;S.vote.pick=[];S.vote.ans="";S.vote.err="";go("vote")}
function voteCrumb(){return'<nav class="crumb" aria-label="Breadcrumb"><ol><li><button class="lnkb" data-nav="home" type="button">Home</button></li><li aria-current="page">Friends vote</li></ol></nav>'}
function voteHTML(){var V=S.vote,h;
if(V.mode==="vote"&&V.vspec){var sp=V.vspec;h='<div class="card vt">'+voteCrumb()+'<h1>Vote on the ski trip</h1><p>'+(sp.k==="d"?'Tick every set of dates that works for you.':'Tick every mountain you would be happy to go to.')+' Then send the short answer back to the person who shared this. Nothing is sent from this page.</p><label class="f"><span>Your name</span><input class="txt" id="vt-name" maxlength="24" value="'+esc(V.name)+'" autocomplete="given-name"></label><fieldset class="vtopts"><legend class="lab">'+(sp.k==="d"?'Dates':'Mountains')+'</legend>'+sp.o.map(function(x,i){return'<label class="chk vtopt"><input type="checkbox" data-vv="'+i+'"'+(V.pick.indexOf(i)>-1?' checked':'')+'><span><b>'+esc(voteLabel(sp,i))+'</b><small>'+esc(voteSub(sp,i))+'</small></span></label>'}).join("")+'</fieldset><p class="warnb" id="vt-err" role="alert"'+(V.err?'':' hidden')+'>'+esc(V.err)+'</p><div class="brow"><button class="btn" type="button" data-vk="answer">Make my answer</button></div>';
if(V.ans){var msg="My vote for the ski trip ("+(V.name||"no name")+"): "+V.ans;h+='<div class="spres"><b>Send this to the person who shared the poll</b><textarea class="txt msgbox" rows="3" readonly id="vt-ans" aria-label="Your answer">'+esc(msg)+'</textarea><div class="brow"><button class="btn sm" type="button" data-vk="copyans">Copy my answer</button></div><p class="fine" id="vt-msg" aria-live="polite"></p></div>'}
return h+'<p class="fine" style="margin-top:14px"><button class="lnkb" type="button" data-vk="new">Start my own vote</button></p></div>'}
var s=S.trip,dts=V.dates.length?V.dates:[[s.arr||"",s.dep||""],["",""],["",""]],mts=V.mts.length?V.mts:[s.picked?s.mt:"","",""];V.dates=dts;V.mts=mts;
h='<div class="card vt">'+voteCrumb()+'<h1>Friends vote</h1><p>Let your group pick. You send one link, friends tick what works for them and send back a short answer, and you paste the answers below to see the tally. Nothing is stored on a server.</p><p class="lab">What should friends vote on?</p><div class="seg" role="group" aria-label="What to vote on"><button class="chip'+(V.k==="d"?' on':'')+'" data-vk="k:d" type="button" aria-pressed="'+(V.k==="d")+'">Dates</button><button class="chip'+(V.k==="m"?' on':'')+'" data-vk="k:m" type="button" aria-pressed="'+(V.k==="m")+'">Mountain</button></div><p class="lab" style="margin-top:14px">Options (2 to 6)</p>';
if(V.k==="d")h+=dts.map(function(d,i){return'<div class="selrow vtrow"><label class="f"><span>Option '+(i+1)+' starts</span><input class="txt" type="date" data-vi="d" data-n="'+i+'" data-f="0" value="'+esc(d[0])+'"></label><label class="f"><span>Ends</span><input class="txt" type="date" data-vi="d" data-n="'+i+'" data-f="1" value="'+esc(d[1])+'"></label></div>'}).join("");
else h+='<datalist id="mtl">'+MT.map(function(m){return'<option value="'+esc(m.n)+'">'}).join("")+'</datalist>'+mts.map(function(m,i){return'<label class="f"><span>Option '+(i+1)+'</span><input class="txt" list="mtl" data-vi="m" data-n="'+i+'" value="'+esc(m)+'" placeholder="Search a mountain, e.g. Vail" autocomplete="off"></label>'}).join("");
h+='<div class="brow">'+((V.k==="d"?dts:mts).length<6?'<button class="btn ghost sm" type="button" data-vk="addopt">Add an option</button>':'')+'<button class="btn" type="button" data-vk="create">Create voting link</button></div><p class="warnb" id="vt-err" role="alert"'+(V.err?'':' hidden')+'>'+esc(V.err)+'</p>';
if(V.code&&V.spec){var link=SITE+"#v="+V.code,txt="Help pick our ski trip "+(V.spec.k==="d"?"dates":"mountain")+". Open the link, tick everything that works for you, and send me back the short answer it gives you.\n"+link+"\n\nIf the link doesn’t open, go to "+SITE+", choose Plan, and paste this code under “Got a link or code from a friend?”:\n"+V.code;
h+='<div class="spres"><b>Your voting link</b><textarea class="txt msgbox" rows="7" readonly id="vt-txt" aria-label="Message with the voting link">'+esc(txt)+'</textarea><div class="brow"><button class="btn sm" type="button" data-vk="copylink">Copy message</button></div><p class="fine" id="vt-msg" aria-live="polite"></p><div class="qrbox"><div class="qrfig">'+QR.svg(link,200)+'</div><div><b>Scan to vote</b><p class="fine">Friends nearby can scan this instead of typing.</p></div></div></div>'+
'<h2 style="margin-top:20px">Tally</h2><p class="fine">Paste the answers friends send back, one per line or all in one block. Answers from other votes are ignored.</p><textarea class="txt" id="vt-in" rows="4" placeholder="Paste answers here (they start with VOTEA1-)" aria-label="Pasted answers">'+esc(V.tally)+'</textarea><div id="vt-out" aria-live="polite">'+tallyHTML()+'</div>'}
return h+'</div>'}
function tallyHTML(){var V=S.vote,sp=V.spec;if(!sp)return"";var txt=V.tally||"",m=txt.match(/VOTEA1-[A-Za-z0-9+\/=]+/g)||[],by={},bad=0,tot=sp.o.map(function(){return[]});
m.forEach(function(c){try{var a=b64d(c.slice(7));if(a.i!==sp.id){bad++;return}var nm=String(a.n||"No name").slice(0,24),key=nm.toLowerCase();by[key]={n:nm,v:(a.v||[]).filter(function(x){return x>=0&&x<sp.o.length})}}catch(e){bad++}});
var ks=Object.keys(by);if(!ks.length)return'<p class="fine">'+(m.length?'None of those answers match this vote.':'No answers yet.')+'</p>';
ks.forEach(function(k){by[k].v.forEach(function(i){tot[i].push(by[k].n)})});
var mx=Math.max.apply(null,tot.map(function(t){return t.length})),top=tot.filter(function(t){return t.length===mx}).length;
return'<p class="fine">'+ks.length+' friend'+(ks.length>1?'s':'')+' answered'+(bad?'. '+bad+' answer'+(bad>1?'s':'')+' ignored (wrong vote or damaged)':'')+'.</p><ul class="tally">'+sp.o.map(function(x,i){var n=tot[i].length,win=mx>0&&n===mx;return'<li class="'+(win?'win':'')+'"><div class="tl2"><b>'+esc(voteLabel(sp,i))+'</b><span>'+n+' of '+ks.length+(win?(top>1?' (tied for most)':' (most votes)'):'')+'</span></div><div class="tbar2"><i style="width:'+Math.round(n/ks.length*100)+'%"></i></div><small>'+(tot[i].length?esc(tot[i].join(", ")):'Nobody yet')+'</small></li>'}).join("")+'</ul>'}
function voteCreate(){var V=S.vote,o=[],err="";
if(V.k==="d"){V.dates.forEach(function(d){if(d[0]&&d[1]){if(d[1]<d[0])err="An end date is before its start date.";else o.push(d[0]+"/"+d[1])}else if(d[0]||d[1])err="Fill in both dates for each option, or clear the row."})}
else V.mts.forEach(function(n){n=n.trim();if(!n)return;var m=MT.filter(function(x){return x.n.toLowerCase()===n.toLowerCase()})[0];if(m)o.push(m.n);else err="“"+n+"” isn’t in the mountain list. Pick one from the suggestions."});
if(!err&&o.length<2)err="Add at least two options.";if(!err&&o.filter(function(x,i){return o.indexOf(x)===i}).length!==o.length)err="Two options are the same.";
if(err){V.err=err;$("votebox").innerHTML=voteHTML();return}
V.err="";var code="VOTE1-"+b64e({k:V.k,o:o});V.code=code;V.spec=voteSpec(code);V.tally="";LS.set(VK,{code:code,tally:""});$("votebox").innerHTML=voteHTML()}
function voteAnswer(){var V=S.vote,sp=V.vspec,nm=($("vt-name")?$("vt-name").value:V.name).trim();V.name=nm;if(!nm){V.err="Add your name so the organizer knows who voted.";V.ans="";$("votebox").innerHTML=voteHTML();return}if(!V.pick.length){V.err="Tick at least one option, or tell the organizer none work.";V.ans="";$("votebox").innerHTML=voteHTML();return}
V.err="";V.ans="VOTEA1-"+b64e({i:sp.id,n:nm,v:V.pick.slice().sort()});$("votebox").innerHTML=voteHTML()}

/* ---------- handlers ---------- */
function bkEdit(k){var st=k==="total"?2:1;if(k==="mt")S.trip.open=1;setStep(st);if(k==="mt")draw("trip");setTimeout(function(){var t=null;if(k==="mt")t=$("mq");else if(k==="dates")t=$("tarr");else if(k==="people")t=document.querySelector('#in-trip .seg[aria-label="Who is going"]');else t=$("st2");if(!t)t=$("in-trip");if(t){t.scrollIntoView({behavior:"smooth",block:"center"});if(t.focus&&t.tagName==="INPUT"){try{t.focus({preventScroll:true})}catch(e){}}t.classList.add("hl");setTimeout(function(){t.classList.remove("hl")},2200)}},80)}
document.addEventListener("click",function(e){var t=e.target,b;
if(b=t.closest("[data-bk]")){var a=b.dataset.bk,P=S.bkp,msg=$("bkmsg");
if(a==="print"){fillPrint();try{window.print();if(msg)msg.textContent="If the print window didn’t open, use your browser’s Print command (Ctrl or Cmd + P) or copy the plan as text."}catch(x){if(msg)msg.textContent="Printing is blocked here. Use your browser’s Print command (Ctrl or Cmd + P) or copy the plan as text."}return}
if(a==="plantxt"&&P){cp(planText(),"bkmsg","Plan copied as text. Paste it into a note or message.");return}
if(a==="icscopy"&&P){cp(icsText(P),"bkmsg","Calendar text copied. Paste it into a plain text file, save it with the name trip.ics, then open that file to add the trip.");return}
if(a==="share"){setStep(2);setTimeout(function(){var x=$("tripbox");if(x)x.scrollIntoView({behavior:"smooth",block:"start"})},80);return}return}
if(b=t.closest("[data-bkedit]")){bkEdit(b.dataset.bkedit);return}
if(b=t.closest("[data-sp]")){var k=b.dataset.sp,P2=S.bkp;if(!P2||!S.bk)return;var sp=spState(P2).sp;
if(k==="add"){sp.names.push("Person "+(sp.names.length+1));bkSave();$("spbox").innerHTML='<h3>Split costs with your group</h3>'+spHTML(P2);fillPrint()}
else if(k==="rm"){sp.names.pop();bkSave();$("spbox").innerHTML='<h3>Split costs with your group</h3>'+spHTML(P2);fillPrint()}
else if(k==="copy"){cp(spText(P2),"sp-msg","Summary copied. Paste it into your group chat.")}return}
if(b=t.closest("[data-vk]")){var v=b.dataset.vk,V=S.vote;
if(v==="new"){V.mode="build";go("vote");return}
if(v.indexOf("k:")===0){V.k=v.slice(2);V.err="";$("votebox").innerHTML=voteHTML();return}
if(v==="addopt"){(V.k==="d"?V.dates:V.mts).push(V.k==="d"?["",""]:"");$("votebox").innerHTML=voteHTML();return}
if(v==="create"){voteCreate();return}
if(v==="answer"){voteAnswer();return}
if(v==="copylink"){cp($("vt-txt").value,"vt-msg","Message copied. Paste it into your group chat.");return}
if(v==="copyans"){cp($("vt-ans").value,"vt-msg","Answer copied. Send it to the organizer.");return}return}
if(t.id==="tlink"){cp(shareLink(),"tmsg","Link copied. Paste it into your group chat.");return}
if(t.id==="tload"){var tv=($("tin").value||"").match(/VOTE1-[A-Za-z0-9+\/=]+/);if(tv&&voteSpec(tv[0])){e.stopImmediatePropagation();openVote(tv[0])}}},true);
document.addEventListener("change",function(e){var t=e.target,d=t.dataset||{};
if(d.bk==="chk"&&S.bk){S.bk.chk[d.id]=t.checked?1:0;bkSave();var row=t.closest(".bki");if(row)row.classList.toggle("done",t.checked);bkAfter();return}
if(d.bk==="pk"&&S.bk){S.bk.pk[d.id]=t.checked?1:0;bkSave();pkCount();fillPrint();return}
if(d.sp&&S.bkp&&S.bk){var sp=spState(S.bkp).sp;if(d.sp==="inc")sp.inc[+d.j][+d.i]=t.checked?1:0;else if(d.sp==="who")sp.who[+d.j]=+t.value;else return;bkSave();$("sp-out").innerHTML=spOut(S.bkp);fillPrint();return}
if(d.vv!==undefined){var V=S.vote,i=+d.vv,x=V.pick.indexOf(i);if(t.checked&&x<0)V.pick.push(i);if(!t.checked&&x>-1)V.pick.splice(x,1);return}
if(d.vi){var V2=S.vote,n=+d.n;if(d.vi==="d")V2.dates[n][+d.f]=t.value;else V2.mts[n]=t.value}});
document.addEventListener("input",function(e){var t=e.target,d=t.dataset||{};
if(d.bk==="amt"&&S.bk){var vv=t.value;S.bk.amt[d.id]=vv===""?"":toUSD(+vv);bkSave();bkAfter();return}
if(d.sp&&S.bkp&&S.bk){var sp=spState(S.bkp).sp;if(d.sp==="name"){sp.names[+d.i]=t.value;var opts=document.querySelectorAll('#spbox select option[value="'+d.i+'"]');for(var q=0;q<opts.length;q++)opts[q].textContent=t.value||"Person "+(+d.i+1)}else if(d.sp==="amt")sp.amt[+d.j]=toUSD(+t.value||0);else return;bkSave();$("sp-out").innerHTML=spOut(S.bkp);fillPrint();return}
if(t.id==="vt-name"){S.vote.name=t.value;return}
if(d.vi){var V2=S.vote,n=+d.n;if(d.vi==="d")V2.dates[n][+d.f]=t.value;else V2.mts[n]=t.value;return}
if(t.id==="vt-in"){S.vote.tally=t.value;LS.set(VK,{code:S.vote.code,tally:t.value});$("vt-out").innerHTML=tallyHTML()}});
(function(o){go=function(v,sub){o(v,sub);if(v==="vote")$("votebox").innerHTML=voteHTML();document.body.classList.toggle("pp-on",S.view==="plan"&&S.sub.plan==="book"&&!!S.trip.picked)}})(go);
(function(o){draw=function(t){o(t);if(t==="book")bkAfter()}})(draw);
