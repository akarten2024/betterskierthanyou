/* WHAT THIS FILE DOES: Last file to load. Puts back your saved choices, shows the page, then opens a shared trip link if the address has one. */
/* ===== start the app: runs last, after every file above has loaded ===== */
var RESTORE="";try{RESTORE=sessLoad()}catch(e){}
if(/[#&?](s|b|t)=/.test((location.hash||"")+(location.search||"")))openingShow();
go("home");
if(RESTORE&&S.trip.picked)go(RESTORE);
try{loadLink()}catch(e){}
if(!/[#&?]s=/.test(location.hash||""))openingHide();
