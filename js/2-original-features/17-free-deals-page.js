/* WHAT THIS FILE DOES: The 'Free stuff and discounts' page. */
/* ===== free & deals view ===== */
S.free={a:"Everyone"};
RES.free=function(){var a=S.free.a,A=["Everyone","Kids","Beginners","Students","Military"],l=FREE.filter(function(x){return a==="Everyone"||x[2][0]===a||x[2][0]==="Everyone"});
return '<h2>Free stuff and discounts</h2><p class="sub">Ways to ski for less, or free. Details change by resort, so always confirm.</p><div class="seg">'+A.map(function(x){return '<button class="chip'+(a===x?' on':'')+'" data-t="free" data-k="a" data-v="'+x+'">'+(x==="Military"?"Military and first responders":x)+'</button>'}).join("")+'</div>'+
l.map(function(x){return '<div class="row"><span><i class=ic-gift></i></span><div><b>'+esc(x[0])+'</b><small>'+esc(x[1])+'</small></div></div>'}).join("")+pip("Ask at the ticket window. Discounts are not always advertised.")};
(function(){var o=draw;draw=function(t){if(t==="free"){$("res-free").innerHTML=RES.free();return}o(t)}})();
