/* Quick checks that need no browser: npm run check */
var fs=require('fs'),acorn=require('acorn'),cp=require('child_process'),path=require('path'),build=require('../build.js'),ok=require('./lib.js').ok;
var page=build.page(),built=fs.readFileSync(build.OUT,'utf8'),live='';
function version(t){return +(/var VERSION=(\d+)/.exec(t)||[])[1];}

ok(page===built,'index.html is up to date with src/ (if not: npm run build)');
try{acorn.parse(/<script>([\s\S]*)<\/script>/.exec(built)[1],{ecmaVersion:5});ok(true,'the built script is ES5');}catch(e){ok(false,'the built script is ES5: '+e.message);}
ok(version(built)===+/var VERSION = (\d+);/.exec(built)[1],'the version the Update button looks for matches the one in the game');

/* names used but not defined or imported: the usual slip when moving code between files */
fs.readdirSync(path.join(__dirname,'../src')).filter(function(f){return /\.js$/.test(f);}).forEach(function(f){
  var missing=undefinedNames(fs.readFileSync(path.join(__dirname,'../src',f),'utf8'));
  if(missing.length)ok(false,'src/'+f+' uses names it neither defines nor imports: '+missing.join(', '));
});
fs.readdirSync(path.join(__dirname,'../src')).forEach(function(f){if(/\.js$/.test(f)&&built.indexOf('// src/'+f)<0)ok(false,'src/'+f+' is not in the build: import it in main.js');});
try{live=cp.execSync('git show origin/main:index.html',{cwd:path.join(__dirname,'..'),stdio:['ignore','pipe','ignore'],maxBuffer:1e8}).toString();}catch(e){console.log('  skip  version check: no origin/main here');}
if(live)ok(live===built||version(built)>version(live),'VERSION is raised if the game changed (live '+version(live)+', here '+version(built)+')');

function undefinedNames(src){
  var known='window console document navigator location localStorage sessionStorage matchMedia fetch setTimeout requestAnimationFrame innerWidth innerHeight Math Date JSON Object Error String Number Array Float32Array Uint8Array Int8Array Uint16Array ArrayBuffer parseInt undefined arguments'.split(' '),out={};
  function names(node,set){ /* what this function or file declares, not looking inside inner functions */
    (function w(n){if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(w);
      if(n.type==='FunctionDeclaration'){set[n.id.name]=1;return;}if(/Function/.test(n.type||''))return;
      if(n.type==='VariableDeclarator')set[n.id.name]=1;if(n.type==='ImportSpecifier')set[n.local.name]=1;if(n.type==='CatchClause'&&n.param)set[n.param.name]=1;
      for(var k in n)w(n[k]);})(node);return set;}
  (function w(n,scopes,parent,key){
    if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(function(x){w(x,scopes,parent,key);});
    if(/Function/.test(n.type||'')){var s=names(n.body.body,{});n.params.forEach(function(p){s[p.name]=1;});if(n.id)s[n.id.name]=1;return w(n.body,scopes.concat([s]),n);}
    if(n.type==='Identifier'){if(known.indexOf(n.name)<0&&!scopes.some(function(s){return s.hasOwnProperty(n.name);}))out[n.name]=1;return;}
    if(/^Import|^ExportSpecifier/.test(n.type||''))return;
    for(var k in n)if(k!=='type'&&!(k==='property'&&!n.computed)&&!(k==='key'&&n.type==='Property')&&k!=='label')w(n[k],scopes,n,k);
  })(acorn.parse(src,{ecmaVersion:2015,sourceType:'module'}).body,[names(acorn.parse(src,{ecmaVersion:2015,sourceType:'module'}).body,{})]);
  return Object.keys(out);
}
