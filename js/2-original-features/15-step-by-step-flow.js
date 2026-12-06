/* WHAT THIS FILE DOES: The Step 1, 2, 3 flow in the trip planner. */
/* ===== steps ===== */
S.step=1;
function renderSteps(){var L=["Location","Cost breakdown","Book it"],h='<div class="stepper" role="tablist">'+L.map(function(x,i){var n=i+1;return '<button class="stb'+(S.step===n?' on':'')+(S.step>n?' done':'')+'" data-step="'+n+'"><i>'+(S.step>n?'✓':n)+'</i><span>'+x+'</span></button>'}).join("")+'</div>';["steps-a","steps-b"].forEach(function(id){var e=$(id);if(e)e.innerHTML=h})}
function showStep(){renderSteps();["st1","st2"].forEach(function(id,i){var e=$(id);if(e)e.classList.toggle("on",S.step===i+1)})}
function setStep(n){if(n>1&&!S.trip.picked)n=1;if(n===3){S.step=3;go("plan","plan:book")}else{S.step=n;go("plan","plan:trip")}}
