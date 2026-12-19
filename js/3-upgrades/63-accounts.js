/* WHAT THIS FILE DOES: Accounts. A "Sign in" button in the header lets people sign in with Google (through Supabase).
   Signed in, their trips, saved plans, passes and booking details are saved to their account and come back on any
   device; the next visit signs them in automatically. Guests start fresh on every visit (see LS in 01-basic-helpers.js).
   Needs SUPABASE_URL and SUPABASE_ANON_KEY in Netlify (served by netlify/functions/auth-config.js) and the trip_data
   table described in CLAUDE.md. The Supabase code only downloads when it is needed: for signed-in people, right after
   Google sends someone back, or when "Sign in" is clicked. */

/* The saved things that belong to a person's account. */
var ACCTK=/^bsty-(act|cur|from|own|passcost|season|session-v1|trips-v2|book-v1|vote-v1)$/;
var AC={sb:null,user:null,st:"",busy:0,t:null,err:""};
var SBLIB="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js";

function acctKeys(store){var o={};try{for(var i=0;i<store.length;i++){var k=store.key(i);if(ACCTK.test(k))o[k]=store.getItem(k)}}catch(e){}return o}
function acctWrite(data){Object.keys(data||{}).forEach(function(k){if(ACCTK.test(k)&&typeof data[k]==="string")try{localStorage.setItem(k,data[k])}catch(e){}})}
function acctWipeLocal(){ACCT="";clearTimeout(AC.t);AC.t=null;Object.keys(acctKeys(localStorage)).forEach(function(k){localStorage.removeItem(k)});["bsty-acct","bsty-acct-at","bsty-acct-name"].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}})}
/* Saved trips from several places (this visit, the cloud, older saves on this device) are combined, not replaced. */
function acctMergeTrips(list){var seen={},out=[];list.forEach(function(raw){var a;try{a=JSON.parse(raw||"[]")}catch(e){a=[]}if(Array.isArray(a))a.forEach(function(t){var j=JSON.stringify(t);if(!seen[j]){seen[j]=1;out.push(t)}})});return JSON.stringify(out.slice(0,60))}

/* Loads the Supabase code and settings once. */
function acctClient(){if(AC.sb)return Promise.resolve(AC.sb);if(AC.ready)return AC.ready;
  AC.ready=fetch("/.netlify/functions/auth-config").then(function(r){if(!r.ok)throw new Error("config");return r.json()}).then(function(cfg){
    return new Promise(function(ok,no){if(window.supabase&&window.supabase.createClient)return ok(cfg);var s=document.createElement("script");s.src=SBLIB;s.async=true;s.crossOrigin="anonymous";
      s.onload=function(){ok(cfg)};s.onerror=function(){no(new Error("lib"))};document.head.appendChild(s)})}).then(function(cfg){
    AC.cfg=cfg;AC.sb=window.supabase.createClient(cfg.url,cfg.key,{auth:{flowType:"pkce",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:"bsty-auth"}});return AC.sb});
  AC.ready.catch(function(){AC.ready=null});return AC.ready}

function acctRow(){return AC.sb.from("trip_data").select("data,updated_at").eq("user_id",AC.user.id).maybeSingle().then(function(r){if(r.error)throw r.error;return r.data})}
function acctPush(){if(!AC.user||!AC.sb)return Promise.resolve();clearTimeout(AC.t);
  var at=+localStorage.getItem("bsty-acct-at")||Date.now(),data=acctKeys(localStorage);
  if(JSON.stringify(data).length>900000){AC.st="big";acctPaint();return Promise.resolve()}
  AC.st="saving";acctPaint();
  return AC.sb.from("trip_data").upsert({user_id:AC.user.id,data:data,updated_at:new Date(at).toISOString()}).then(function(r){AC.st=r.error?"err":"saved";if(r.error)console.log("account save:",r.error.message);acctPaint()})}
/* Called by LS.set whenever something is saved: send it to the account a moment later. */
function acctDirty(){if(!ACCT)return;try{localStorage.setItem("bsty-acct-at",String(Date.now()))}catch(e){}clearTimeout(AC.t);AC.t=setTimeout(acctPush,1500)}
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"&&AC.t)acctPush()});

function acctName(u){var m=(u&&u.user_metadata)||{};return String(m.full_name||m.name||(u&&u.email)||"").slice(0,60)}
function acctReload(){try{sessionStorage.setItem("bsty-acct-reload","1")}catch(e){}location.reload()}

/* First sign-in on this device: combine what's here with what's in the account, then switch the site to the account. */
function acctAdopt(user){AC.user=user;return acctRow().then(function(row){
  var cloud=(row&&row.data)||{},guest=acctKeys(sessionStorage),old=acctKeys(localStorage),all={};
  [old,cloud,guest].forEach(function(o){Object.keys(o).forEach(function(k){if(ACCTK.test(k)&&typeof o[k]==="string")all[k]=o[k]})});
  all["bsty-trips-v2"]=acctMergeTrips([old["bsty-trips-v2"],cloud["bsty-trips-v2"],guest["bsty-trips-v2"]]);
  acctWrite(all);localStorage.setItem("bsty-acct",user.id);localStorage.setItem("bsty-acct-name",acctName(user));localStorage.setItem("bsty-acct-at",String(Date.now()));
  Object.keys(guest).forEach(function(k){sessionStorage.removeItem(k)});ACCT=user.id;
  return acctPush()}).then(acctReload)}

/* Every visit by a signed-in person: confirm the sign-in, then bring in changes made on another device. */
function acctResume(user){AC.user=user;AC.err="";acctPaint();return acctRow().then(function(row){
  var local=+localStorage.getItem("bsty-acct-at")||0,cloud=row&&row.updated_at?Date.parse(row.updated_at):0,again=false;
  try{again=sessionStorage.getItem("bsty-acct-reload")==="1";sessionStorage.removeItem("bsty-acct-reload")}catch(e){}
  if(row&&cloud>local+1000&&!again){acctWrite(row.data);localStorage.setItem("bsty-acct-at",String(cloud));acctReload();return}
  if(!row||local>cloud+1000)return acctPush();AC.st="saved";acctPaint()})}

function acctStart(){var back=/[?&](code|error)=/.test(location.search);if(!ACCT&&!back)return;
  acctClient().then(function(sb){return sb.auth.getSession().then(function(r){
    var u=r.data&&r.data.session&&r.data.session.user;
    if(back){var q=new URLSearchParams(location.search),e=q.get("error_description")||q.get("error");["code","error","error_code","error_description","state"].forEach(function(k){q.delete(k)});
      history.replaceState(history.state,"",location.pathname+(q.toString()?"?"+q:"")+location.hash);if(e&&!u){AC.err="Google sign-in didn’t finish. Try again.";acctOpen()}}
    if(!u){if(ACCT){acctWipeLocal();acctReload()}return}
    if(ACCT&&ACCT!==u.id){acctWipeLocal();ACCT="";}
    return ACCT?acctResume(u):acctAdopt(u)})}).catch(function(e){console.log("account:",e&&e.message);AC.st=ACCT?"offline":"";acctPaint()})}

function acctSignIn(){AC.busy=1;AC.err="";acctPaint();
  acctClient().then(function(sb){/* make sure Google sign-in is switched on, so nobody lands on a bare error page */
    return fetch(AC.cfg.url+"/auth/v1/settings",{headers:{apikey:AC.cfg.key}}).then(function(r){return r.json()}).catch(function(){return null}).then(function(st){
      if(st&&st.external&&st.external.google===false)throw new Error("config");return sb})}).then(function(sb){return sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}})}).then(function(r){if(r&&r.error)throw r.error})
  .catch(function(e){AC.busy=0;AC.err=e&&e.message==="config"?"Sign-in isn’t switched on yet. Please try again later.":"Couldn’t reach Google sign-in. Check your connection and try again.";acctPaint()})}
function acctSignOut(){AC.busy=1;acctPaint();var done=function(){window.LSOFF=1;acctWipeLocal();try{Object.keys(acctKeys(sessionStorage)).forEach(function(k){sessionStorage.removeItem(k)})}catch(e){}location.href=location.pathname};
  (AC.t?acctPush():Promise.resolve()).then(function(){return acctClient()}).then(function(sb){return sb.auth.signOut()}).then(done,done)}
function acctDelete(){if(!confirm("Delete all trips and details saved in your account? This can’t be undone. You’ll be signed out."))return;AC.busy=1;acctPaint();clearTimeout(AC.t);AC.t=null;
  acctClient().then(function(sb){return sb.from("trip_data").delete().eq("user_id",AC.user.id)}).then(function(r){if(r.error)throw r.error;return acctSignOut()}).catch(function(){AC.busy=0;AC.err="Couldn’t delete right now. Try again.";acctPaint()})}

/* ---- header button and menu ---- */
var GLOGO='<svg viewBox="0 0 48 48" aria-hidden="true" width="18" height="18"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
function acctBtnHTML(){var n=ACCT?(localStorage.getItem("bsty-acct-name")||"Account"):"";
  return ACCT?'<span class="acctav" aria-hidden="true">'+esc((n.trim()[0]||"A").toUpperCase())+'</span><span class="accttx">Account</span>':'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><span class="accttx">Sign in</span>'}
var ACSTAT={saving:"Saving…",saved:"Your trips are saved to your account.",err:"Couldn’t save just now. We’ll try again when you make a change.",offline:"Can’t reach your account right now. Changes are kept on this device.",big:"Too much saved to sync. Delete some saved trips."};
function acctPopHTML(){if(ACCT){var u=AC.user,n=(u&&acctName(u))||localStorage.getItem("bsty-acct-name")||"";
    return'<p class="acctwho"><b>'+esc(n)+'</b>'+(u&&u.email&&u.email!==n?'<span>'+esc(u.email)+'</span>':'')+'</p><p class="fine acctst" role="status">'+esc(AC.err||ACSTAT[AC.st]||"Checking your account…")+'</p>'+
      '<button type="button" class="btn ghost" data-acct="out"'+(AC.busy?" disabled":"")+'>Sign out</button><button type="button" class="lnkb acctdel" data-acct="del"'+(AC.busy||!AC.user?" disabled":"")+'>Delete my saved trips</button>'}
  return'<h2 class="accth" id="accth">Save your trips</h2><p class="fine">Sign in to keep your trips, saved plans and booking details, and pick up where you left off on any device. Without an account, each visit starts fresh.</p>'+
    '<button type="button" class="gbtn" data-acct="in"'+(AC.busy?' disabled aria-busy="true"':'')+'>'+GLOGO+'<span>'+(AC.busy?"Opening Google…":"Continue with Google")+'</span></button>'+
    (AC.err?'<p class="fine accterr" role="alert">'+esc(AC.err)+'</p>':'')+'<p class="fine">Google shares your name, email and picture with us. <button type="button" class="lnkb" data-acct="privacy">Privacy</button></p>'}
function acctPaint(){var b=$("acctbtn");if(b){b.innerHTML=acctBtnHTML();b.setAttribute("aria-label",ACCT?"Your account":"Sign in")}var p=$("acctpop");if(p&&!p.hidden)p.innerHTML=acctPopHTML()}
function acctOpen(){var p=$("acctpop"),b=$("acctbtn");if(!p||!b)return;p.hidden=false;b.setAttribute("aria-expanded","true");p.innerHTML=acctPopHTML();
  var f=p.querySelector("button:not([disabled])");if(f)f.focus()}
function acctClose(back){var p=$("acctpop"),b=$("acctbtn");if(!p||p.hidden)return;p.hidden=true;b.setAttribute("aria-expanded","false");AC.err="";if(back)b.focus()}

(function(){var r=document.querySelector(".top .right"),ask=$("askpip");if(!r)return;
  var b=document.createElement("button");b.type="button";b.className="ibtn acctbtn";b.id="acctbtn";b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls","acctpop");
  r.insertBefore(b,ask||r.firstChild);
  var p=document.createElement("div");p.id="acctpop";p.className="acctpop";p.setAttribute("role","dialog");p.setAttribute("aria-label","Account");p.hidden=true;r.appendChild(p);acctPaint()})();
document.addEventListener("click",function(e){var t=e.target;
  if(t.closest&&t.closest("#acctbtn")){var p=$("acctpop");if(p.hidden){acctOpen();if(ACCT&&!AC.user&&!AC.ready)acctStart()}else acctClose(true);return}
  var a=t.closest&&t.closest("[data-acct]");if(a){var k=a.dataset.acct;if(k==="in")acctSignIn();else if(k==="out")acctSignOut();else if(k==="del")acctDelete();else if(k==="privacy"){acctClose();S.info="privacy";go("info")}return}
  if(t.closest&&!t.closest("#acctpop"))acctClose()});
document.addEventListener("keydown",function(e){if(e.key==="Escape")acctClose(true)});
acctStart();
