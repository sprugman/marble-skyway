/* The pets: smiling in the distance, hopping onto the track, and sometimes in the way */
var lib=require('./lib.js'),part=process.argv[2]; /* 1: how they look and who comes; 2: cats on the track */
(async function(){
  var b=await lib.browser(),p=await lib.harness(b,540,405),r;
  if(part!=='2'){
  /* every act in every world, and who turns up over many levels */
  r=await p.evaluate(function(){
    var o={gl:0,most:0,worlds:{},room:[0,0,0,0],strangers:0,hidden:0,cats:0,solid:0,early:0,off:0,tried:0},who=['pickles','ruby','lego'],acts=['sit','peek','balloon','ride'],n,k,i;
    [1,6,11,16,21,26,8].forEach(function(n){acts.forEach(function(a,i){for(k=0;k<2;k++){
      G.cast.force=[{who:who[(i+k+n)%3],act:a,side:k?1:-1,wait:k}];G.start(n);G.play();if(n===8)G.put(G.L.portals.find(function(q){return !q.exit;}).to+2);
      for(i=0;i<12;i++){G.game.clock=i*1.1;G.render();o.most=Math.max(o.most,G.stats.q);}o.gl=o.gl||G.gl.getError();}});});
    ['sit','peek','rain'].concat(who).forEach(function(a,k){[2,7,14,18,23,28].forEach(function(n){if(k<3&&n===7)return;G.pets([k<3?{who:'gentleman',act:a,side:1,wait:0}:{who:a,act:acts[k%2],side:-1,wait:0,hidden:true}],0);
      G.start(n);G.play();for(i=0;i<8;i++){G.game.clock=i*1.3;G.render();o.most=Math.max(o.most,G.stats.q);}o.gl=o.gl||G.gl.getError();});});
    G.pets(null);
    for(n=1;n<=60;n++)for(k=0;k<3;k++){
      G.start(n);i=G.game.theme.guests.length;o.tried++;
      if(G.game.theme.scene==='room')o.room[i]++;else if(i&&G.game.theme.guests[0].who==='gentleman')o.strangers++;else if(i)o.worlds[n-1-(n-1)%5+1]=1;
      G.game.theme.guests.forEach(function(g){if(g.hidden)o.hidden++;});
      if(G.L.cats.length)o.cats++;G.L.cats.forEach(function(c){if(c.solid){o.solid++;if(n<10)o.early++;}});
      G.L.cats.forEach(function(c){var s=G.L.seg[c.i];if(!s.lanes||c.x<s.lanes[0][0]+.6||c.x>s.lanes[0][1]-.6)o.off++;});
    }
    o.worlds=Object.keys(o.worlds);return o;
  });
  console.log('        pets: '+JSON.stringify(r));
  lib.ok(r.gl===0&&r.most<130000,'every pet, act and world draws');
  lib.ok(r.room[0]===0&&r.room[1]>r.room[3],'one pet at a time is the usual thing in their room, and never none');
  lib.ok(r.worlds.length>=2&&r.worlds.length<=4,'pets visit two of the other worlds each time round');
  lib.ok(r.cats>.2*r.tried&&r.cats<.65*r.tried&&!r.off,'cats hop onto some levels, always with track under them');
  lib.ok(r.strangers>0&&r.strangers<.25*r.tried&&r.hidden>0,'the man with the apple is a rare sight, and now and then a pet borrows his hat');
  lib.ok(r.solid>0&&!r.early,'some cats sit in the way, but never before level 10');
  }
  if(part!=='1'){
  /* the same level with and without a cat, rolled through by the bot */
  r=await p.evaluate(function(){var path=[0,0,2].map(function(h){ /* the first run only settles things */
      var x=1,o=[],k,s=0;Math.random=function(){x=(x*1103515245+12345)%2147483648;return x/2147483648;};G.pets([],h,false);G.start(2);G.game.clock=0;x=1;G.play();
      for(k=0;k<1500&&G.game.mode==='play';k++){if(k%18===0){G.aim();if(G.B.vf<11)G.ctl.pushF=8;G.ctl.pushL=(G.target()-G.B.lat)*3.2-G.B.vl;}G.step(1/60);G.render();G.L.cats.forEach(function(c){s|=1<<c.s;});if(k%50===0)o.push(G.B.x.toFixed(4),G.B.z.toFixed(4));}
      return {o:o.join(' '),s:s,n:G.L.cats.length};});return {same:path[1].o===path[2].o,states:path[2].s,cats:path[2].n};});
  lib.ok(r.same&&r.cats>0&&(r.states&30)===30,'a cat hops on, sits, hops off and goes, and the ball rolls exactly as it would without it '+JSON.stringify(r));
  /* solid cats: the ball bounces off one, and there is a way past */
  r=await p.evaluate(function(){
    function go(){var t=0,c,k,hit=false,B=G.B;do{G.pets([],1,true);G.start(12+t);}while(!G.L.cats.length&&t++<30);c=G.L.cats[0];G.play();G.put(c.i-40);
      for(k=0;k<600&&B.i<c.i+4&&G.game.mode==='play'&&c.s<3;k++){if(k%8===0){G.aim();if(B.vf<9)G.ctl.pushF=5;G.ctl.pushL=((c.i-B.i>14?G.target():c.x)-B.lat)*3-B.vl;}G.step(1/60);}
      return {state:c.s,past:B.i>=c.i+4,mode:G.game.mode};}
    /* the same on many levels, counting the runs that get as far as the cat */
    function past(lv){var B=G.B,c,k;G.pets([],1,true);G.start(lv);c=G.L.cats[0];if(!c)return null;G.play();G.put(Math.max(9,c.i-34));
      for(k=0;k<900&&B.i<c.i+4&&G.game.mode==='play'&&c.s<3;k++){if(k%8===0){G.aim();if(B.vf<9)G.ctl.pushF=5;G.ctl.pushL=((c.i-B.i>14?G.target():c.x>0?-1.5:1.5)-B.lat)*3-B.vl;}G.step(1/60);}
      return c.i-B.i>14?null:B.i>=c.i+4&&G.game.mode==='play';}
    var o={at:go(),met:0,past:0},lv,q;for(lv=10;lv<=45;lv++){q=past(lv);if(q!==null){o.met++;o.past+=q;}}return o;});
  lib.ok(r.at.state===3&&!r.at.past,'rolling into one bumps it, and it hops away '+JSON.stringify(r.at));
  lib.ok(r.met>20&&r.past>=r.met*.95,'there is a way round one: past '+r.past+' of '+r.met);
  r=await p.evaluate(function(){var o={levels:0,falls:0,stuck:[]};for(var n=10;n<=24&&o.levels<8;n++){G.pets([],2,true);G.start(n);if(!G.L.cats.length)continue;G.play();var b=G.bot(150);o.levels++;o.falls+=b.falls;if(!b.done||b.falls>4)o.stuck.push(n);}return o;});
  lib.ok(!r.stuck.length&&r.levels>4,'the careful bot finishes levels with two solid cats '+JSON.stringify(r));
  }
  await b.close();
})();
