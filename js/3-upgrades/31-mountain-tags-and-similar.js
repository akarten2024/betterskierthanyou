/* WHAT THIS FILE DOES: Terrain tags, mountain sizes and the 'Similar mountains' and 'Cheaper nearby' lists on each mountain page. */

/* Tags come from general reputation, not official terrain data. Anything not in these lists shows "Not listed". */
var BEGF=["Keystone","Breckenridge","Beaver Creek","Copper Mountain","Winter Park","Steamboat","Deer Valley","Park City","Northstar","Okemo","Mount Snow","Stratton","Sunday River","Seven Springs","Wisp","Boyne Mountain","Mt. Bachelor","Sun Valley","Heavenly","Whitefish","Brighton","Snowshoe","Mont Tremblant","Blue Mountain","Crystal Mountain (MI)","Boreal","Hunter Mountain"],
STEEPF=["Jackson Hole","Snowbird","Alta","Taos Ski Valley","Mad River Glen","Jay Peak","Revelstoke","Big Sky","Palisades Tahoe","Telluride","Crested Butte","Arapahoe Basin","Whistler Blackcomb","Kicking Horse","Fernie"],
PARKF=["Mammoth Mountain","Breckenridge","Park City","Mt. Bachelor","Northstar","Keystone","Killington","Mount Snow","Boreal","Stratton","Brighton"],
ACRES={"Whistler Blackcomb":8171,"Park City":7300,"Palisades Tahoe":6000,"Big Sky":5850,"Aspen Snowmass":5517,"Vail":5317,"Heavenly":4800,"Lake Louise":4200,"Mammoth Mountain":3500,"Keystone":3148,"Revelstoke":3121,"Winter Park":3081,"Steamboat":2965,"Breckenridge":2908,"Jackson Hole":2500,"Snowbird":2500,"Copper Mountain":2465,"Sun Valley":2400,"Beaver Creek":1832,"Killington":1509};
function inL(l,n){return l.indexOf(n)>-1}
function terr(m){var t=TT[m.n]||"";return{beg:inL(BEGF,m.n),steep:inL(STEEPF,m.n)||/steep|expert/i.test(t),park:inL(PARKF,m.n)||/park/i.test(t)}}
function hasSchool(m){return m.p==="E"||m.p==="I"}
function passOf(m){return m.p==="E"?"Epic":m.p==="I"?"Ikon":(typeof IND!=="undefined"&&IND&&(IND[m.n]||(IND.indexOf&&IND.indexOf(m.n)>-1)))?"Indy":"None"}
function badge(m){var t=terr(m);if(t.beg)return'<span class="bdg g" title="General reputation, not official trail data">Beginner friendly</span>';if(t.steep)return'<span class="bdg a" title="General reputation, not official trail data">Best for confident skiers</span>';return'<span class="bdg n" title="We don’t have trail difficulty data for this mountain">Beginner info not listed</span>'}
function sizeTxt(m){return ACRES[m.n]?"about "+ACRES[m.n].toLocaleString("en-US")+" acres":"Size not listed"}

/* ---------- similar and cheaper nearby (mountain page) ---------- */
function simHTML(M){var sim=MT.filter(function(x){return x.n!==M.n&&x.c===M.c&&x.p===M.p&&Math.abs(x.$-M.$)<=Math.max(30,M.$*.3)}).sort(function(a,b){return(b.s===M.s)-(a.s===M.s)||(b.r===M.r)-(a.r===M.r)||Math.abs(a.$-M.$)-Math.abs(b.$-M.$)}).slice(0,4),
chp=MT.filter(function(x){return x.n!==M.n&&x.c===M.c&&(x.s===M.s||x.r===M.r)&&x.$<=M.$*.9}).sort(function(a,b){return(b.s===M.s)-(a.s===M.s)||(b.$-a.$)}).slice(0,4);
function card(m,sv){return'<div class="pm2"><div class="pmt"><b><button class="lnkb" data-mtn="'+esc(m.n)+'">'+esc(m.n)+'</button></b>'+'</div><small>'+esc(SN[m.s]||m.s)+plj(m)+'</small><span class="pmp">'+D(m.$)+' <em>day ticket</em></span>'+(sv?'<span class="pms">Save about '+D(M.$-m.$)+' a ticket</span>':'')+'</div>'}
return(sim.length?'<p class="lab" style="margin-top:24px">Similar mountains</p><p class="fine" style="margin:0 0 8px">Same country and pass, with a ticket price within about 30% of '+esc(M.n)+'.</p><div class="pgrid2">'+sim.map(function(m){return card(m)}).join("")+'</div>':'')+
(chp.length?'<p class="lab" style="margin-top:24px">Cheaper nearby</p><p class="fine" style="margin:0 0 8px">In '+esc(SN[M.s]||M.s)+' or the same region, with a lower day ticket. Nearby means the same state or region. We don’t have exact distances.</p><div class="pgrid2">'+chp.map(function(m){return card(m,1)}).join("")+'</div>':'<p class="fine" style="margin-top:24px">No cheaper mountains listed nearby. '+esc(M.n)+' is already one of the lower-priced in its area.</p>')}
(function(o){mtnHTML=function(){var h=o(),M=mfind(S.mtn),i=h.lastIndexOf('<p class="lab" style="margin-top:24px">Similar mountains</p>');if(i>-1)h=h.slice(0,i);
return h+simHTML(M)}})(mtnHTML);
