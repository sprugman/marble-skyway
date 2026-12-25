/* Every kind of track on its own, early and late in the game: node tests/pieces.js [piece,piece] or [part/parts] */
var lib=require('./lib.js'),want=process.argv[2]||'1/1';
(async function(){
  var b=await lib.browser(),p=await lib.harness(b),list=await p.evaluate(function(){return Object.keys(G.PIECE).filter(function(k){return k!=='side'&&k!=='portal'&&k!=='CHECK';});}),m=/^(\d+)\/(\d+)$/.exec(want),i,o;
  list=m?list.filter(function(k,j){return j%m[2]===m[1]-1;}):want.split(',');
  for(i=0;i<list.length;i++)for(var lv of [4,20]){o=await p.evaluate(function(q){var x=1;Math.random=function(){x=(x*1103515245+12345)%2147483648;return x/2147483648;}; /* the same luck and timing every run */
      G.only(q[1],['flat',q[0],'flat',q[0]].join(' '));G.game.clock=0;return G.bot(60);},[list[i],lv]);
    lib.ok(o.done&&o.falls<4&&!o.gl,list[i]+' at level '+lv+': '+(o.done?'done in '+o.secs+'s':'STUCK')+', '+o.falls+' falls');}
  await b.close();
})();
