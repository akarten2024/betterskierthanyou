/* WHAT THIS FILE DOES: Last file to load. Puts back your saved choices, shows the page, starts the welcome tour on a first visit, then opens a shared trip link if the address has one. */
/* ===== start the app: runs last, after every file above has loaded ===== */
var RESTORE="";try{RESTORE=sessLoad()}catch(e){}
if(/[#&?](s|b|t)=/.test((location.hash||"")+(location.search||"")))openingShow();
go("home");if(!LS.get("bsty-tour",0))setTimeout(startTour,700);
if(RESTORE&&S.trip.picked)go(RESTORE);
try{loadLink()}catch(e){}
if(!/[#&?]s=/.test(location.hash||""))openingHide();
