/* The careful bot must finish every level: node tests/levels.js 1 20 [step] */
var lib=require('./lib.js'),a=+process.argv[2]||1,z=+process.argv[3]||a,st=+process.argv[4]||1;
(async function(){
  var b=await lib.browser(),p=await lib.harness(b),n,o;
  for(n=a;n<=z;n+=st){o=await p.evaluate(function(n){G.start(n);G.play();return G.bot(150);},n);
    lib.ok(o.done&&o.falls<4&&!o.gl,'level '+n+': '+(o.done?'done in '+o.secs+'s':'STUCK at '+o.stuck)+', '+o.falls+' falls'+(o.falls?' ('+Object.keys(o.where).join(', ')+')':'')+', '+o.tris+' triangles in '+o.draws+' draws');}
  await b.close();
})();
