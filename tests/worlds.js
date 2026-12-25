/* Every world and landmark builds and draws, whichever way you look, and nothing in one is missing or too big to draw */
var lib=require('./lib.js');
(async function(){
  var b=await lib.browser(),p=await lib.harness(b,540,405),warned=[],r;
  p.on('console',function(m){if(m.type()==='warning'&&/quads/.test(m.text()))warned.push(m.text());});
  r=await p.evaluate(function(){
    var seen={},missing=[],gl=0,most=0,n,k;
    function look(T){
      var c=G.cam,x=c.look[0]-c.eye[0],z=c.look[2]-c.eye[2],l=Math.sqrt(x*x+z*z),a=Math.atan2(x,z);seen[T.scene+' '+T.spot]=1;
      for(k=0;k<4;k++){c.look[0]=c.eye[0]+l*Math.sin(a+k*Math.PI/2);c.look[2]=c.eye[2]+l*Math.cos(a+k*Math.PI/2);G.render();most=Math.max(most,G.stats.q);}
      gl=gl||G.gl.getError();
    }
    for(n=1;n<=30;n++){
      G.start(n);G.play();look(G.game.theme);
      G.L.deco.forEach(function(d){if(!G.MD[d.m])missing.push(d.m);});
      G.L.portals.forEach(function(q){if(!q.exit){G.put(q.to+2);look(G.L.nodes[q.to].th);}});
    }
    return {seen:Object.keys(seen),missing:missing,gl:gl,most:most};
  });
  console.log('        '+r.seen.join(', ')+'; at most '+r.most+' triangles');
  lib.ok(r.seen.length===17,'30 levels show all 17 pairs of world and landmark');
  lib.ok(!r.missing.length,'every floating thing has a model '+r.missing.slice(0,3));
  lib.ok(r.gl===0,'no drawing errors');
  lib.ok(!warned.length,'no mesh is too big '+warned.slice(0,2));
  lib.ok(r.most<130000,'not too much to draw');
  await b.close();
})();
