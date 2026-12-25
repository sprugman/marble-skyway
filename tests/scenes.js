/* Pictures of the worlds behind the track, saved in tests/out as world-<level>.png: node tests/scenes.js 1,2,6 [turn] [phone]
   A level gives its world and landmark; b8 is the bonus world of level 8; turn is degrees to look round to the right.
   1:lego:peek brings a pet along: sit, peek, balloon or ride, then 1 or -1 for the side, then the second it is, then apple to hide behind one. */
var lib=require('./lib.js'),path=require('path'),turn=+process.argv[3]||0,phone=process.argv[4]==='phone';
var all=(process.argv[2]||'1,2,6,7,8,9,11,12,16,17,21,22,26,27,28,b8,b11').split(',');
(async function(){
  var b=await lib.browser();
  await Promise.all([0,1,2].map(async function(w){
    var p=await lib.harness(b,phone?390:1080,phone?844:810),i,r;await p.addStyleTag({content:'#toast{display:none}'});
    for(i=w;i<all.length;i+=3){
      r=await p.evaluate(function(q){var g=q[0].split(':'),n=+g[0].replace('b',''),t0=performance.now(),k,c,x,z,s,o;G.cast.force=g[1]?[{who:g[1],act:g[2],side:+g[3]||1,wait:0,hidden:g[5]==='apple'}]:null;G.start(n);G.play();var ms=performance.now()-t0,L=G.L,P=L.portals.find(function(p){return !p.exit;});
        if(q[0][0]==='b')G.put(P.to+3);G.game.clock=(+g[4]||5)-1.5;for(k=0;k<90;k++)G.step(1/60);
        if(q[1]){k=q[1]*Math.PI/180;c=Math.cos(k);s=Math.sin(k);o=G.cam;x=o.look[0]-o.eye[0];z=o.look[2]-o.eye[2];o.look[0]=o.eye[0]+x*c-z*s;o.look[2]=o.eye[2]+x*s+z*c;}
        G.render();return [q[0],Math.round(ms)+'ms',G.stats.q+' triangles',G.stats.d+' draws','gl '+G.gl.getError()].join('  ');},[all[i],turn]);
      await p.screenshot({path:path.join(lib.OUT,'world-'+all[i].replace(/:/g,'-')+'.png')});console.log(r);}
  }));
  await b.close();
})();
