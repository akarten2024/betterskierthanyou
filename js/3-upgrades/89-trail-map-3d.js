/* WHAT THIS FILE DOES: The trail map in Mountain updates is a 3D map of the real mountain: satellite imagery
   draped over the real terrain, with the same OpenSkiMap runs and lifts drawn on top (owner's request, Dec 24,
   2026). It replaces the flat OpenSkiMap page that was shown in a frame.
   - The map code (MapLibre, free and open source) only loads when a trail map is opened, pinned to one exact
     version with a checksum so nobody can swap it.
   - The camera looks uphill: it points the way the lifts run (lifts are drawn bottom to top in OpenStreetMap).
   - On phones the page still scrolls with one finger; two fingers move or tilt the map.
   - Tap a run or lift for its name. The 2D button flattens the map; the round arrow goes back to the start view.
   - If the device can't draw 3D maps or the map code doesn't load, the old flat OpenSkiMap map is shown instead.
   Data: runs and lifts from OpenSkiMap.org (OpenStreetMap contributors, ODbL); imagery Sentinel-2 cloudless 2016
   by EOX (CC BY 4.0); terrain from the free Terrain Tiles on AWS (Mapzen; USGS, SRTM and others). No keys. */
(function(){
var LIB="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.",
    SRI={js:"sha384-SYKAG6cglRMN0RVvhNeBY0r3FYKNOJtznwA0v7B5Vp9tr31xAHsZC0DqkQ/pZDmj",css:"sha384-MinO0mNliZ3vwppuPOUnGa+iq619pfMhLVUXfC4LHwSCvF9H+6P/KO4Q7qBOYV5V"},
    loading=null,cur=null,PITCH=60,EX=1.25;
function webgl(){try{var c=document.createElement("canvas");return!!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")))}catch(e){return false}}
var CAN=webgl();
function lib(){if(window.maplibregl)return Promise.resolve();if(loading)return loading;
  loading=new Promise(function(res,rej){
    var l=document.createElement("link");l.rel="stylesheet";l.href=LIB+"css";l.integrity=SRI.css;l.crossOrigin="anonymous";document.head.appendChild(l);
    var s=document.createElement("script");s.src=LIB+"js";s.integrity=SRI.js;s.crossOrigin="anonymous";
    s.onload=function(){window.maplibregl?res():rej()};s.onerror=rej;document.head.appendChild(s);
    setTimeout(rej,15000)});
  loading.catch(function(){loading=null});return loading}

var DIFF=["match",["get","difficulty"],"novice","#3fbf5f","easy","#3fbf5f","intermediate","#3b82f6","advanced","#111111","expert","#111111","freeride","#f97316","extreme","#111111","#cbd5e1"],
    DNAME={novice:"Easy",easy:"Easy",intermediate:"Intermediate",advanced:"Advanced",expert:"Expert",freeride:"Freeride",extreme:"Extreme"},
    LINE=["==",["geometry-type"],"LineString"];
function style(){return{version:8,glyphs:"https://fonts.openmaptiles.org/{fontstack}/{range}.pbf",
  sources:{
    sat:{type:"raster",tiles:["https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"],tileSize:256,maxzoom:14,attribution:'<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> by EOX (contains modified Copernicus Sentinel data 2016)'},
    dem:{type:"raster-dem",tiles:["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],tileSize:256,maxzoom:14,encoding:"terrarium",attribution:"Terrain Tiles (Mapzen, USGS, SRTM and others)"},
    ski:{type:"vector",url:"https://tiles.openskimap.org/openskimap.json"}},
  sky:{"sky-color":"#7fa7cf","horizon-color":"#dfe8f1","fog-color":"#dfe8f1","sky-horizon-blend":.6,"horizon-fog-blend":.6,"fog-ground-blend":.4},
  layers:[
    {id:"sat",type:"raster",source:"sat",paint:{"raster-saturation":-.35,"raster-contrast":.05,"raster-brightness-min":.18,"raster-brightness-max":1}},
    {id:"shade",type:"hillshade",source:"dem",paint:{"hillshade-exaggeration":.6,"hillshade-shadow-color":"#1d2c3d","hillshade-highlight-color":"#f4f8fc","hillshade-accent-color":"#5a6b7c","hillshade-illumination-direction":315}},
    {id:"run-area",type:"fill",source:"ski","source-layer":"runs",filter:["==",["geometry-type"],"Polygon"],paint:{"fill-color":DIFF,"fill-opacity":.18}},
    {id:"run-case",type:"line",source:"ski","source-layer":"runs",filter:LINE,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"rgba(255,255,255,.85)","line-width":["interpolate",["linear"],["zoom"],11,1.5,15,6]}},
    {id:"run",type:"line",source:"ski","source-layer":"runs",filter:LINE,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":DIFF,"line-width":["interpolate",["linear"],["zoom"],11,.8,15,3.6]}},
    {id:"lift-case",type:"line",source:"ski","source-layer":"lifts",paint:{"line-color":"#111","line-width":["interpolate",["linear"],["zoom"],11,1.5,15,4]}},
    {id:"lift",type:"line",source:"ski","source-layer":"lifts",paint:{"line-color":"#fff","line-width":["interpolate",["linear"],["zoom"],11,1,15,2.5],"line-dasharray":[2,1.5]}},
    {id:"run-name",type:"symbol",source:"ski","source-layer":"runs",minzoom:13.5,filter:LINE,layout:{"symbol-placement":"line","text-field":["get","name"],"text-font":["Open Sans Bold"],"text-size":11,"text-max-angle":30},paint:{"text-color":"#fff","text-halo-color":"rgba(11,22,34,.85)","text-halo-width":1.4}},
    {id:"lift-name",type:"symbol",source:"ski","source-layer":"lifts",minzoom:12.5,layout:{"symbol-placement":"line","text-field":["get","name"],"text-font":["Open Sans Bold"],"text-size":11},paint:{"text-color":"#F2C230","text-halo-color":"rgba(11,22,34,.9)","text-halo-width":1.4}}]}}

/* the card */
var LEG='<div class="up3dleg" aria-hidden="true"><span><i style="background:#3fbf5f"></i>Easy</span><span><i style="background:#3b82f6"></i>Intermediate</span><span><i style="background:#111;box-shadow:0 0 0 1px #fff"></i>Advanced</span><span><i style="background:#f97316"></i>Freeride</span><span><i class="lf"></i>Lift</span></div>';
(function(o){upMapHTML=function(id){if(!CAN)return o.apply(this,arguments);var r=upR(id);if(!r)return o.apply(this,arguments);
  var at=r[3].toFixed(4)+"/"+r[4].toFixed(4);
  return'<div class="upcard" id="upmap" data-id="'+id+'"><div class="upch"><h3>Trail map</h3><a class="lnkb" href="https://openskimap.org/#14/'+at+'" target="_blank" rel="noopener">Open full screen</a></div>'+
    '<div class="upmap up3d" data-lat="'+r[3]+'" data-lon="'+r[4]+'" data-name="'+esc(r[1])+'"><div class="up3dmap" role="region" aria-label="3D trail map of '+esc(r[1])+'"></div>'+
    '<div class="up3dtools"><button type="button" data-up3d="flat" aria-pressed="false" title="Switch between 3D and flat">2D</button><button type="button" data-up3d="reset" aria-label="Back to the starting view" title="Back to the starting view"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg></button></div>'+
    LEG+'<p class="up3dload" role="status">Loading the 3D map…</p></div>'+
    '<p class="fine">Real terrain and satellite imagery, with runs and lifts from OpenSkiMap, built from OpenStreetMap data. Runs are colored by difficulty and lifts are dashed white lines. Tap a run or lift for its name. On a phone, use two fingers to move or tilt the map.</p></div>'}})(upMapHTML);

function flat(el){var lat=el.dataset.lat,lon=el.dataset.lon,n=el.dataset.name||"";el.className="upmap live";
  el.innerHTML='<iframe title="Trail map of '+n+'" src="https://openskimap.org/#12.5/'+(+lat).toFixed(4)+'/'+(+lon).toFixed(4)+'" loading="lazy" referrerpolicy="no-referrer"></iframe>'}

/* point the camera uphill and center it on the lifts */
function aim(m,lat,lon){var k=Math.cos(lat*Math.PI/180),sx=0,sy=0,cx=0,cy=0,n=0;
  try{m.querySourceFeatures("ski",{sourceLayer:"lifts"}).forEach(function(f){var g=f.geometry;if(!g||g.type!=="LineString")return;var c=g.coordinates,a=c[0],b=c[c.length-1];
    var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(Math.abs((mx-lon)*k)>0.035||Math.abs(my-lat)>0.035)return;
    var dx=(b[0]-a[0])*k,dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy);if(!L)return;sx+=dx/L;sy+=dy/L;cx+=mx;cy+=my;n++})}catch(e){}
  if(!n)return null;var br=Math.atan2(sx,sy)*180/Math.PI;return{center:[cx/n,cy/n],bearing:Math.round(br)}}

function build(el){if(!document.body.contains(el))return;var lat=+el.dataset.lat,lon=+el.dataset.lon,box=el.querySelector(".up3dmap");
  var m;try{m=new maplibregl.Map({container:box,style:style(),center:[lon,lat],zoom:13.2,pitch:PITCH,bearing:0,maxPitch:75,cooperativeGestures:true,attributionControl:{compact:true}})}catch(e){flat(el);return}
  cur=m;el._map=m;el._home={center:[lon,lat],zoom:13.2,bearing:0};
  m.addControl(new maplibregl.NavigationControl({visualizePitch:true}),"bottom-right");
  m.on("load",function(){try{m.setTerrain({source:"dem",exaggeration:EX})}catch(e){}
    /* keep the credits folded into the small (i) button so they don't cover the map */
    try{var at=box.querySelector(".maplibregl-ctrl-attrib");if(at){at.classList.remove("maplibregl-compact-show");at.removeAttribute("open")}}catch(e){}});
  var aimed=false;function tryAim(){if(aimed)return;var a=aim(m,lat,lon);if(!a)return;aimed=true;el._home={center:a.center,zoom:12.9,bearing:a.bearing};
    if(!el._moved)m.jumpTo({center:a.center,zoom:12.9,bearing:a.bearing,pitch:el.dataset.flat?0:PITCH})}
  m.on("dragstart",function(){el._moved=1});m.on("zoomstart",function(e){if(e.originalEvent)el._moved=1});
  m.on("idle",function(){var ld=el.querySelector(".up3dload");if(ld)ld.remove();tryAim()});
  m.on("sourcedata",function(e){if(e.sourceId==="ski"&&e.isSourceLoaded)tryAim()});
  var pop=null;
  m.on("click",function(e){var p=e.point,f=m.queryRenderedFeatures([[p.x-7,p.y-7],[p.x+7,p.y+7]],{layers:["lift-case","run-case","run-area"]})[0];if(pop){pop.remove();pop=null}if(!f)return;
    var pr=f.properties||{},lift=f.layer.id.indexOf("lift")===0,nm=pr.name||(lift?"Lift":"Run"),d=!lift&&DNAME[pr.difficulty];
    pop=new maplibregl.Popup({closeButton:false,offset:8,className:"up3dpop"}).setLngLat(e.lngLat).setHTML("<b>"+esc(nm)+"</b>"+(lift?(pr.name?"<span>Lift</span>":""):d?"<span>"+d+(pr.name?"":" run")+"</span>":"")).addTo(m)});
  m.on("mousemove",function(e){var p=e.point,f=m.queryRenderedFeatures([[p.x-5,p.y-5],[p.x+5,p.y+5]],{layers:["lift-case","run-case"]});m.getCanvas().style.cursor=f.length?"pointer":""})}

function init(){if(cur&&!document.body.contains(cur.getContainer())){try{cur.remove()}catch(e){}cur=null}
  var el=document.querySelector("#v-upd .up3d:not([data-on])");if(!el)return;el.setAttribute("data-on","1");
  lib().then(function(){build(el)}).catch(function(){flat(el)})}
(function(o){upPaint=function(){var r=o.apply(this,arguments);try{init()}catch(e){}return r}})(upPaint);

document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-up3d]");if(!b)return;var el=b.closest(".up3d"),m=el&&el._map;if(!m)return;e.preventDefault();
  if(b.dataset.up3d==="flat"){var on=!el.dataset.flat;if(on)el.dataset.flat="1";else delete el.dataset.flat;b.textContent=on?"3D":"2D";b.setAttribute("aria-pressed",on?"true":"false");
    try{m.setTerrain(on?null:{source:"dem",exaggeration:EX})}catch(x){}m.jumpTo({pitch:on?0:PITCH})}
  else{var h=el._home;el._moved=0;m.jumpTo({center:h.center,zoom:h.zoom,bearing:h.bearing,pitch:el.dataset.flat?0:PITCH})}});
})();
