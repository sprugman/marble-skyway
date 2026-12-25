/* The careful bot must finish every level: node tests/levels.js 1 20 [step]
   Same luck and same starting moment every run, so a failure means that something changed. */
var lib=require('./lib.js'),a=+process.argv[2]||1,z=+process.argv[3]||a,st=+process.argv[4]||1;
(async function(){
  var b=await lib.browser(),p=await lib.harness(b),n,o;
  for(n=a;n<=z;n+=st){o=await p.evaluate(function(n){var x=1;Math.random=function(){x=(x*1103515245+12345)%2147483648;return x/2147483648;};G.start(n);G.play();G.game.clock=0;return G.bot(150);},n);
    lib.ok(o.done&&o.falls<4&&!o.gl,'level '+n+': '+(o.done?'done in '+o.secs+'s':'STUCK at '+o.stuck)+', '+o.falls+' falls'+(o.falls?' ('+Object.keys(o.where).join(', ')+')':'')+', '+o.tris+' triangles in '+o.draws+' draws');}
  await b.close();
})();
