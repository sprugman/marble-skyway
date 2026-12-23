/* shared by the tests: a browser, the harness page, and a small web server */
var fs=require('fs'),path=require('path'),http=require('http'),build=require('../build.js'),chromium=require('playwright').chromium;
var OUT=path.join(__dirname,'out'),CLOUD='/opt/pw-browsers/chromium'; /* Claude's cloud machines come with this browser */
exports.OUT=OUT;fs.mkdirSync(OUT,{recursive:true});

exports.browser=function(){return chromium.launch({executablePath:fs.existsSync(CLOUD)?CLOUD:undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist']});};

/* any error on the page fails the test */
exports.watch=function(page){page.on('pageerror',function(e){console.log('PAGE ERROR',e.stack);process.exitCode=1;});return page;};

/* a page holding window.G from harness.js */
exports.harness=async function(b,w,h){
  var f=path.join(OUT,'harness-'+process.pid+'.html');
  if(!fs.existsSync(f)){fs.writeFileSync(f,build.page(path.join(__dirname,'harness.js')));process.on('exit',function(){fs.rmSync(f,{force:true});});}
  var p=exports.watch(await b.newPage({viewport:{width:w||810,height:h||600}}));p.setDefaultTimeout(110000);
  await p.goto('file://'+f);return p;
};

/* serve the page get() returns; get() may return null for a server error */
exports.serve=function(get){return new Promise(function(done){
  var s=http.createServer(function(q,r){var t=get(q);r.writeHead(t?200:503,{'content-type':'text/html','cache-control':t?'max-age=600':'no-store'});r.end(t||'');}).listen(0,function(){done({url:'http://localhost:'+s.address().port+'/',close:function(){s.close();s.closeAllConnections();}});});
});};

exports.ok=function(good,text){console.log((good?'  ok    ':'  FAIL  ')+text);if(!good)process.exitCode=1;};
