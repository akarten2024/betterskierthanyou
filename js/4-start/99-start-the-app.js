/* WHAT THIS FILE DOES: Last file to load. Shows the home page and starts the welcome tour. */
/* ===== start the app: runs last, after every file above has loaded ===== */
go("home");if(!LS.get("bsty-tour",0))setTimeout(startTour,700);
