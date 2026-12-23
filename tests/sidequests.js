/* Side quests can be entered, looted and left again, and portals lead to a bonus world and back */
var lib=require('./lib.js');
(async function(){
  var b=await lib.browser(),p=await lib.harness(b),n,o,i,k;
  for(n of [5,9,13]){o=await p.evaluate(function(n){
    var out=[],L,B=G.B;G.start(n);G.play();L=G.L;
    L.forks.forEach(function(f){
      var ch=L.chests.find(function(c){return L.nodes[c.i].a===f.a;}),t=0,wait=0,stage=0,stay,falls=0,was='play',N,on,dz,q,tx,sb;G.put(f.j-5);
      while(t<45&&stage<3){
        N=L.nodes[B.i];on=N.a>0;if(stage===0&&on)stage=1;if(stage===1&&!ch.on)stage=2;
        if(stage===2&&!on&&G.game.mode==='play'){if(stay===undefined)stay=t;if(t-stay>1&&Math.abs(B.lat)<3)stage=3;}else stay=undefined;
        if((wait-=1/60)<=0&&G.game.mode==='play'){wait=.3;G.aim();
          if(!on){if(stage<2){dz=f.j-B.i;G.ctl.pushF=Math.max(-8,Math.min(6,dz*1.6-B.vf));if(Math.abs(dz)<=1&&Math.abs(B.vf)<3)G.ctl.pushL=5*f.side;}else G.ctl.pushL=-B.lat*2-B.vl;}
          else{q=stage<2?1:-1;tx=0;sb=-9;L.objs.forEach(function(o){var a=(o.i-B.i)*q,m=o.M,M=L.nodes[o.i].M;if(L.nodes[o.i].a!==N.a)return;
              if(o.solid){if(a>-1.4&&a<3.8&&a>sb){sb=a;tx=o.x;}}else if(a>0&&a<4)tx=(m[12]-M[12])*M[0]+(m[14]-M[14])*M[2]>0?-1:1;});
            if(B.vf*q<6)G.ctl.pushF=(6-B.vf*q)*q;G.ctl.pushL=(tx-B.lat)*3-B.vl;}}
        G.step(1/60);t+=1/60;if(G.game.mode==='dead'&&was!=='dead')falls++;was=G.game.mode;}
      out.push({done:stage===3,got:['did not get in','did not reach the chest','did not get back',''][stage],secs:Math.round(t),falls:falls});});
    return {planned:L.map.filter(function(m){return m[1]==='side';}).length,out:out};},n);
    lib.ok(o.planned===o.out.length,'level '+n+': '+o.planned+' side quests planned, '+o.out.length+' built');
    o.out.forEach(function(r,k){lib.ok(r.done,'level '+n+' side quest '+(k+1)+': '+(r.done?'in, chest and back in '+r.secs+'s':r.got)+', '+r.falls+' falls');});}
  for(n of [8,12]){o=await p.evaluate(function(n){
    var L,P,x,t=0,wait=0,B=G.B,seen=false;G.start(n);G.play();L=G.L;P=L.portals.find(function(q){return !q.exit;});if(!P)return null;
    var M=L.nodes[P.i].M;x=(P.M[12]-M[12])*M[0]+(P.M[13]-M[13])*M[1]+(P.M[14]-M[14])*M[2];G.put(P.i-17);
    while(t<30&&!L.nodes[B.i].th){if((wait-=1/60)<=0&&G.game.mode==='play'){wait=.2;G.aim();if(B.vf<12)G.ctl.pushF=8;G.ctl.pushL=(x-B.lat)*3-B.vl;}G.step(1/60);t+=1/60;}
    seen=!!L.nodes[B.i].th;var r=G.bot(120);return {seen:seen,back:!L.nodes[B.i].th,done:r.done,falls:r.falls};},n);
    lib.ok(o&&o.seen&&o.back&&o.done,'level '+n+' portal: '+JSON.stringify(o));}
  await b.close();
})();
