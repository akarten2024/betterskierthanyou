/* WHAT THIS FILE DOES: Trip activities and Mountain updates open on your trip's mountain. When the trip's mountain
   changes (you pick one in the planner, or open a saved or shared trip), the next visit to either page switches to
   it. If you then choose another mountain on that page, it stays until the trip's mountain changes again.
   S.act.tm remembers which trip mountain the pages last followed (saved with the other activity choices).
   Mountain updates only covers about 75 big mountains; for others it keeps whatever it showed before. */
(function(o){go=function(v){try{var t=S.trip;
  if((v==="act"||v==="upd")&&t&&t.picked&&t.mt&&S.act&&S.act.tm!==t.mt&&mfind(t.mt)){
    S.act.tm=t.mt;S.act.mt=t.mt;if(typeof actSave==="function")actSave();
    var r=(typeof UPR!=="undefined"?UPR:[]).filter(function(x){return x[5]===t.mt})[0];if(r){S.upd=r[0];if(typeof UPD==="object")UPD.td="all"}}
  }catch(e){}return o.apply(this,arguments)}})(go);
