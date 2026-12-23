ObjC.import('Foundation');
function read(p){return $.NSString.stringWithContentsOfFileEncodingError(p,$.NSUTF8StringEncoding,null).js}
var base=$.NSFileManager.defaultManager.currentDirectoryPath.js+"/js/"; /* run from the ski-site folder */
var src=read(base+"1-foundation/02-mountains-and-pass-rules.js");
var window={},document={addEventListener:function(){}},localStorage={getItem:function(){return null}};
var out;
try{ (new Function("window","document", src+"\n;return {MT:MT,SN:SN};"))(window,document) ; out=(new Function("window","document", src+"\n;return JSON.stringify(MT.map(function(m){return {n:m.n,s:m.s,sn:SN[m.s]||m.s,c:m.c||'',p:m.p,d:m.$,r:m.r}}));"))(window,document);}catch(e){out="ERR "+e}
out
