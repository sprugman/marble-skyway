/* Owls turn up now and then, on real perches, draw in every pose, and never get in the ball's way */
var lib=require('./lib.js');
(async function(){
  var b=await lib.browser(),p=await lib.harness(b,400,300),r;
  r=await p.evaluate(function(){
    var o={gl:0,most:0,tried:0,none:0,two:0,kinds:{},low:0,left:0},n,k,i,a,q;
    G.pets(null);
    for(k=0;k<3;k++)for(n=1;n<=60;n++){G.start(n);a=G.L.owls;o.tried++;o.none+=!a.length;o.two+=a.length>1;a.forEach(function(w){o.kinds[w.k.name]=1;});}
    /* sitting, blinking, turning to watch, and leaving */
    for(n=1;n<=60;n+=3){G.pets([],0,false,2);G.start(n);G.play();
      G.L.owls.sort(function(a,c){return a.i-c.i;}).forEach(function(w){G.game.mode='play';q=G.L.nodes[w.i];if((w.M[12]-q.x)*q.u[0]+(w.M[13]-q.y)*q.u[1]+(w.M[14]-q.z)*q.u[2]<3)o.low++;w.shy=true;
        for(i=14;i>=-6;i-=4){G.put(w.i-i);for(k=0;k<16;k++){G.step(1/60);if(k%5===0)G.render();}o.most=Math.max(o.most,G.stats.q);}
        for(k=0;k<330;k++){G.step(1/60);if(k%40===0)G.render();}o.left+=w.s>0;o.seen=(o.seen||0)+1;});
      o.gl=o.gl||G.gl.getError();}
    /* the same run with and without them */
    function run(c){var x=1;G.pets([],0,false,c);G.start(12);G.L.owls.forEach(function(w){w.shy=true;});G.play();Math.random=function(){x=(x*1103515245+12345)%2147483648;return x/2147483648;};G.game.clock=0;q=G.bot(12);return [G.B.x,G.B.y,G.B.z,q.falls].join();}
    run(0);run(0);run(0); /* the first runs carry over a trace of what went before */
    o.same=run(0)===run(2)&&run(2)===run(0);return o;});
  console.log('        '+JSON.stringify(r));
  lib.ok(!r.gl&&r.most<130000,'every owl draws, sitting and flying');
  lib.ok(r.none>r.tried*.45&&r.none<r.tried*.8&&r.two<r.tried*.2,'most levels have none, some one, a few two');
  lib.ok(Object.keys(r.kinds).length===5,'all five kinds turn up');
  lib.ok(!r.low,'they sit well above the track');
  lib.ok(r.left===r.seen,'shy ones fly off as the ball arrives');
  lib.ok(r.same,'the ball rolls just the same with them there');
  await b.close();
})();
