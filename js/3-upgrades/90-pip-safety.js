/* WHAT THIS FILE DOES: If someone types or says anything to Pip about suicide or self-harm, Pip stops being a trip
   helper and answers right away with crisis lines: 988 in the US and Canada, Samaritans in the UK and Ireland,
   findahelpline.com everywhere else, and the local emergency number (owner's request, Dec 24, 2026). It happens in
   the browser before anything is sent, so it works even if the AI service is down. The server (pip.js) has the
   same check as a backup. */
(function(){
var RE=/\b(suicid\w*|kill(ing)? (myself|me)|end(ing)? (it all|my life)|take my (own )?life|want(ed)? to die|wanna die|wish i (was|were) dead|better off dead|self[- ]?harm\w*|hurt(ing)? myself|cut(ting)? myself|harm(ing)? myself|don'?t want to (live|be alive|be here anymore)|no reason to live|overdos\w*)\b/i;
var TXT="I'm really sorry you're feeling this way. I'm only a ski-trip helper, so please talk to someone who can help right now. In the US or Canada, call or text 988 (Suicide and Crisis Lifeline). In the UK or Ireland, call Samaritans at 116 123. Anywhere else, find a free local helpline at findahelpline.com. If you're in danger right now, call your local emergency number, like 911.";
var HTML='<p style="margin:0 0 8px">I’m really sorry you’re feeling this way. I’m only a ski-trip helper, so please talk to someone who can help right now.</p>'+
  '<p style="margin:0 0 6px"><b>US or Canada:</b> call or text <a class="lnk" href="tel:988">988</a> (Suicide and Crisis Lifeline), or <a class="lnk" href="sms:988">text 988</a>.</p>'+
  '<p style="margin:0 0 6px"><b>UK or Ireland:</b> call Samaritans at <a class="lnk" href="tel:116123">116 123</a>.</p>'+
  '<p style="margin:0 0 6px"><b>Anywhere else:</b> find a free local helpline at <a class="lnk" href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>.</p>'+
  '<p style="margin:0">If you’re in danger right now, call your local emergency number, like 911.</p>';
window.pipCrisis=function(t){return RE.test(t||"")};
if(typeof say!=="function")return;
(function(o){say=async function(text){var t=(text||"").trim();
  if(t&&RE.test(t)&&!busy){try{var s=$("chs");if(s)s.innerHTML="";bubble(t,"u");var i=$("chi");if(i)i.value="";
    var d=bubble("","p");d.innerHTML=HTML;d.setAttribute("role","alert");HIST.push({r:"Visitor",t:t},{r:"Pip",t:TXT});HIST=HIST.slice(-8)}catch(e){}return}
  return o.apply(this,arguments)}})(say);
})();
