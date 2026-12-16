/* WHAT THIS FILE DOES: Estimates how busy a ski day is (quiet to peak) from the weekday, holidays and school breaks. Used by the trip planner and mountain pages. */
function seasonYear(){var n=new Date();return n.getMonth()>=7?n.getFullYear():n.getFullYear()-1}
var MOS=[[11,"Dec"],[0,"Jan"],[1,"Feb"],[2,"Mar"],[3,"Apr"]];
function nthMon(y,m,n){var d=new Date(y,m,1);while(d.getDay()!==1)d.setDate(d.getDate()+1);d.setDate(d.getDate()+7*(n-1));return d}
function crowd(dt){var m=dt.getMonth(),d=dt.getDate(),w=dt.getDay(),y=dt.getFullYear(),we=w===0||w===6,l=we?3:(w===5?2:1);
if(m===11&&d>=20||m===0&&d<=2)return 4;
var mlk=nthMon(y,0,3),pres=nthMon(y,1,3);[mlk,pres].forEach(function(h){var diff=Math.round((dt-h)/864e5);if(diff>=-3&&diff<=0)l=4});
if(m===1&&d>=14||m===2&&d<=28&&d>=7||m===3&&d<=5)l=Math.min(4,l+(we?1:1));
if(m===0&&d>=3&&d<=17)l=Math.max(1,l-(we?1:0));if(m===11&&d<15)l=Math.max(1,l-(we?1:0));if(m===3&&d>10)l=Math.max(1,l-1);return l}
