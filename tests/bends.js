/* Bends are the player's to steer. Pushed forwards only, the ball drifts wide and often falls where the track is narrow;
   wide curves forgive it, and going slower is never worse. */
var lib=require('./lib.js');
(async function(){
  var b=await lib.browser(),r={};
  await Promise.all(['curve','plank','narrow','helix'].map(async function(name){var p=await lib.harness(b,300,200);
    r[name]=await p.evaluate(function(name){return [7,11].map(function(v){
      var ok=0,n=0,far=0,lv,k,t,x,m,end,N,S;
      for(lv=2;lv<=60;lv+=4)for(k=-1;k<2;k+=2){
        x=k*7+lv+99;Math.random=function(){x=(x*1103515245+12345)%2147483648;return x/2147483648;};
        G.only(lv,'flat '+name+' flat');end=G.L.map[2][0]+2;m=0;G.game.clock=0;G.put(G.L.map[1][0]-6);N=G.L.nodes[G.B.i];G.B.x+=N.r[0]*k*.25;G.B.z+=N.r[2]*k*.25;
        for(t=0;t<2400&&G.game.mode==='play'&&G.B.i<end;t++){
          if(t%12===0){G.aim();G.ctl.pushF=G.B.vf<v?4:0;}G.step(1/60);
          S=G.L.seg[G.B.i];if(S&&S.lanes&&G.B.i<end-4)m=Math.max(m,Math.min(1,Math.abs(G.B.lat)/((S.lanes[0][1]-S.lanes[0][0])/2)));}
        n++;ok+=G.game.mode==='play'&&G.B.i>=end;far+=m;}
      return {ok:ok/n,far:far/n};});},name);}));
  Object.keys(r).forEach(function(k){console.log('        '+k+': '+r[k].map(function(q,i){return ['slow','fast'][i]+' '+Math.round(q.ok*100)+'% get through, '+q.far.toFixed(2)+' of the way to the edge';}).join('; '));});
  lib.ok(r.curve[1].ok>.8,'wide curves forgive a player who does not steer');
  lib.ok(r.curve[1].far>.4,'but the ball drifts wide on them');
  lib.ok(r.plank[1].ok<.75&&r.narrow[1].ok<.75,'narrow switchbacks need steering');
  lib.ok(r.helix[1].ok<.4,'so do corkscrews');
  lib.ok(['curve','plank','narrow','helix'].every(function(k){return r[k][0].ok>=r[k][1].ok-.04;}),'slowing down never hurts');
  await b.close();
})();
