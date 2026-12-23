/* Puts src/ together into the one index.html that GitHub Pages serves: npm run build */
var fs=require('fs'),path=require('path'),esbuild=require('esbuild');
var SRC=path.join(__dirname,'src'),OUT=path.join(__dirname,'index.html');

/* the finished page; entry is src/main.js, or the test harness */
function page(entry){
  function read(f){return fs.readFileSync(path.join(SRC,f),'utf8');}
  var js=esbuild.buildSync({entryPoints:[entry||path.join(SRC,'main.js')],bundle:true,write:false,format:'iife',target:'es5',charset:'utf8',logLevel:'error'}).outputFiles[0].text;
  /* The Update button in every released version looks for this exact text in the new page, so keep it in the comment. */
  var ver=/export var VERSION=(\d+);/.exec(read('version.js'));
  if(!ver)throw new Error('src/version.js must contain: export var VERSION=<number>;');
  js="\n/* Built from src/ by npm run build. Edit the files there, not this one. var VERSION="+ver[1]+' */\n'+js;
  return read('index.html').replace('/*CSS*/',function(){return read('style.css');}).replace('/*JS*/',function(){return js;});
}
exports.page=page;exports.OUT=OUT;

if(require.main===module){fs.writeFileSync(OUT,page());console.log('Built index.html, version '+/var VERSION=(\d+)/.exec(page())[1]);}
