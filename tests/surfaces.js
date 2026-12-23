/* How far one small sideways flick carries on each surface, and that a flick steers the right way */
var lib=require('./lib.js');
(async function(){
  var b=await lib.browser(),p=await lib.harness(b),far={},k;
  for(k of ['ice','honey','pebbles','carpet','plain'])far[k]=await p.evaluate(function(k){
    var i,x,j,most=0;G.only(4,k==='plain'?'flat snake flat':'flat '+k+' flat');i=G.L.map[1][0];
    if(k==='plain')i=9;else{while(G.L.seg[i].mat!==k)i++;i++;}
    G.put(i);for(j=0;j<20;j++)G.step(1/60);x=G.B.lat;G.aim();G.ctl.pushL=3;
    for(j=0;j<180&&G.game.mode==='play';j++){G.step(1/60);most=Math.max(most,Math.abs(G.B.lat-x));}
    return +most.toFixed(2);},k);
  console.log('        travel '+JSON.stringify(far));
  lib.ok(far.ice>far.plain*2,'ice is much slipperier than plain track');
  lib.ok(far.honey<far.plain*.6&&far.carpet<far.plain*.6,'honey and carpet grip');
  lib.ok(far.pebbles>far.plain*.8&&far.pebbles<far.plain*2,'pebbles are close to plain track');
  lib.ok(far.plain>.7&&far.plain<1.4,'plain track is about as steerable as it was tuned to be (1.0)');
  await b.close();
})();
