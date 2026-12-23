/* Pictures of a piece of track, or a level, saved in tests/out: node tests/shot.js loop [level]   or   node tests/shot.js 7 */
var lib=require('./lib.js'),path=require('path'),what=process.argv[2]||'loop',level=+process.argv[3]||4;
(async function(){
  var b=await lib.browser(),p=await lib.harness(b,1080,810),f,file;await p.addStyleTag({content:'#toast{display:none}'});
  for(f of [.05,.35,.65]){
    await p.evaluate(function(q){var i,L,m,e,goal,t=0,wait=0,B=G.B;if(+q[0]){G.start(+q[0]);G.play();L=G.L;goal=L.fin*q[1];}
      else{G.only(q[2],'flat '+q[0]+' flat');L=G.L;i=L.map.findIndex(function(z){return z[1]===q[0];});if(i<0)throw new Error('no piece called '+q[0]);m=L.map[i][0];e=L.map[i+1][0];goal=m+(e-m)*q[1];}
      while(B.i<goal&&t++<3600){if((wait-=1/60)<=0){wait=.3;G.aim();if(B.vf<11)G.ctl.pushF=8;G.ctl.pushL=(G.target()-B.lat)*3.2-B.vl;}G.step(1/60);}G.render();},[what,f,level]);
    file=path.join(lib.OUT,what+'-'+Math.round(f*100)+'.png');await p.screenshot({path:file});console.log(file);}
  await b.close();
})();
