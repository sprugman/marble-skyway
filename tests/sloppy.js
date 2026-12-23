/* How hard is it? A sloppy player tries each level several times. Compare before and after a change to the controls or
   the track: node tests/sloppy.js 1,2,3,4 [tries] [piece]   (with a piece, the levels hold only that kind of track) */
var lib=require('./lib.js'),levels=(process.argv[2]||'1,2,3,4,6,8,10,12').split(',').map(Number),tries=+process.argv[3]||3,piece=process.argv[4]||'';
(async function(){
  var b=await lib.browser(),size,p,n,k,o,falls,runs,un,where,out;
  for(size of [[1080,810,'iPad'],[393,740,'phone']]){
    p=await lib.harness(b,size[0],size[1]);falls=runs=un=0;where={};out=[];
    for(n of levels){o=await p.evaluate(function(q){var r=[],k;for(k=1;k<=q[1];k++){if(q[2])G.PLAN[q[0]]='flat '+q[2]+' flat '+q[2];G.start(q[0]);G.play();r.push(G.sloppy(k,q[2]?45:150));}return r;},[n,tries,piece]);
      o.forEach(function(r){falls+=r.falls;runs++;if(!r.done)un++;for(k in r.where)where[k]=(where[k]||0)+r.where[k];});out.push('L'+n+' '+o.map(function(r){return r.falls+(r.done?'':'!');}).join('/'));}
    console.log(size[2]+': '+(falls/runs).toFixed(1)+' falls a level, '+un+' of '+runs+' not finished in time (!)  '+out.join('  ')+'\n    falls at: '+Object.keys(where).sort(function(a,c){return where[c]-where[a];}).map(function(k){return k+' '+where[k];}).join(', '));}
  await b.close();
})();
