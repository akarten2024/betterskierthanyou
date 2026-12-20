/* WHAT THIS FILE DOES: Last file to load. Puts back your saved choices, shows the page, then opens a shared trip link if the address has one. */
/* ===== start the app: runs last, after every file above has loaded ===== */
var RESTORE="";try{RESTORE=sessLoad()}catch(e){}
if(/[#&?](s|b|t)=/.test((location.hash||"")+(location.search||"")))openingShow();
go("home");
/* a refresh reopens the page you were on (69-stay-on-page.js); a new visit starts on the home page */
if(typeof pageBack==="function")pageBack();
try{loadLink()}catch(e){}
/* skitripkit.com/#privacy, #about or #contact opens that page directly (Google's sign-in setup links to #privacy). */
(function(){var m=/^#(privacy|about|contact)$/.exec(location.hash||"");if(m){S.info=m[1];go("info");try{scrollTo(0,0)}catch(e){}}})();
if(!/[#&?]s=/.test(location.hash||""))openingHide();
