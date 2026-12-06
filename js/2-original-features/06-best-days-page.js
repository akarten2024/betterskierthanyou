/* WHAT THIS FILE DOES: The 'Best days to ski' page (crowds and prices by date). */
/* ===== best days ===== */
function seasonYear(){var n=new Date();return n.getMonth()>=7?n.getFullYear():n.getFullYear()-1}
var MOS=[[11,"Dec"],[0,"Jan"],[1,"Feb"],[2,"Mar"],[3,"Apr"]];
function nthMon(y,m,n){var d=new Date(y,m,1);while(d.getDay()!==1)d.setDate(d.getDate()+1);d.setDate(d.getDate()+7*(n-1));return d}
function crowd(dt){var m=dt.getMonth(),d=dt.getDate(),w=dt.getDay(),y=dt.getFullYear(),we=w===0||w===6,l=we?3:(w===5?2:1);
if(m===11&&d>=20||m===0&&d<=2)return 4;
var mlk=nthMon(y,0,3),pres=nthMon(y,1,3);[mlk,pres].forEach(function(h){var diff=Math.round((dt-h)/864e5);if(diff>=-3&&diff<=0)l=4});
if(m===1&&d>=14||m===2&&d<=28&&d>=7||m===3&&d<=5)l=Math.min(4,l+(we?1:1));
if(m===0&&d>=3&&d<=17)l=Math.max(1,l-(we?1:0));if(m===11&&d<15)l=Math.max(1,l-(we?1:0));if(m===3&&d>10)l=Math.max(1,l-1);return l}
RES.days=function(){var M=mfind(S.trip.mt),mo=MOS[S.cal.mo],y=seasonYear()+(mo[0]===11?0:1),first=new Date(y,mo[0],1),n=new Date(y,mo[0]+1,0).getDate(),today=new Date();today.setHours(0,0,0,0);
var h='<h2>Best days to ski</h2><p class="sub">Crowd levels are a simple estimate from weekdays, holidays and school breaks. Greener means quieter and usually cheaper.</p><div class="f"><span>Mountain</span>'+acHTML("days",S.trip.mt,"Search a mountain","Mountain for the crowd calendar")+'</div>'+
'<div class="seg">'+MOS.map(function(x,i){return '<button class="chip'+(S.cal.mo===i?' on':'')+'" data-t="cal" data-k="mo" data-v="'+i+'">'+x[1]+' '+(seasonYear()+(x[0]===11?0:1))+'</button>'}).join("")+'</div><div class="cal">'+["S","M","T","W","T","F","S"].map(function(x){return '<div class="dh">'+x+'</div>'}).join("");
for(var i=0;i<first.getDay();i++)h+='<div></div>';var cheap=[];
for(var d=1;d<=n;d++){var dt=new Date(y,mo[0],d),l=crowd(dt),past=dt<today;if(l===1&&!past&&(dt.getDay()===2||dt.getDay()===3))cheap.push(dt);h+='<div class="cd l'+l+(past?' x':'')+'" title="'+["","Quiet","Moderate","Busy","Very busy"][l]+'">'+d+'</div>'}
h+='</div><div class="legend"><span><i class="lgi l1"></i>Quiet</span><span><i class="lgi l2"></i>Moderate</span><span><i class="lgi l3"></i>Busy</span><span><i class="lgi l4"></i>Very busy</span></div>';
var est=function(l){return M.$*[0,.7,.85,1,1.1][l]};
h+='<div class="stats"><div class="stat"><b>~'+D(est(1))+'</b><span>Quiet-day ticket</span></div><div class="stat"><b>~'+D(est(4))+'</b><span>Peak-day ticket</span></div><div class="stat"><b>'+D(est(4)-est(1))+'</b><span>Saved per ticket</span></div></div>';
h+=cheap.length?'<p class="lab">Cheapest upcoming days at '+esc(M.n)+'</p><div>'+cheap.slice(0,6).map(function(dt){return '<span class="badge">'+dt.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})+'</span>'}).join("")+'</div>':'<p class="fine">No quiet midweek days left this month. Try the next month.</p>';
return h+pip("Tuesdays and Wednesdays are usually the quietest. Avoid holiday weekends if you can.")+'<p class="fine">Estimates only. Resorts set their own dynamic prices, so check the ticket page.</p>'};
