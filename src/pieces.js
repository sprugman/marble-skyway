/* one function per kind of track */
import {sin,cos,lerp,PI,min,sqrt,max,abs} from './util.js';
import {at} from './matrix.js';
import {tree,rickety,log,bumper,sweeper,hammer,slider,ferry,tile} from './objects.js';
import {rack,prop} from './props.js';

var PL=3.7;
export function curl(t){var r=PL/t,o=[],k,a;for(k=0;k<=9;k++){a=t*(k/4.5-1);o.push([r*sin(a),r*(1-cos(a))]);}return o;}
function pipeCoin(b,i,a){var r=PL/1.25,q=r-.8;b.coin(i,q*sin(a),r-q*cos(a));}
/* Track pieces. Each registers one risky "spot" where a gem may be placed. */
export var PIECE={
  portal:function(b){var s=b.run(8,{rail:3}),x=b.turn()*1.75,k;b.pads.push({i:s+2,k:0,q:1});b.kick(5,.42,{rail:3});b.gap(10,0,-.42);
    var w=b.w;b.w=4;b.land(5,.42);var e=b.run(14);b.w=w;b.pads.push({i:e+7,k:0,q:-1});
    for(k=0;k<5;k++)b.coin(s-4+k*2,x*(k+1)/5);b.coin(s+10,x);b.coin(s+13,x,1);b.spot(e+4,x>0?-3:3);b.warps.push({i:s+19,x:x,back:e+2});},
  side:function(b){var s=b.run(14);b.forks.push(s+7);},
  flat:function(b){var s=b.run(14),q=b.turn();b.line(s+2,6,function(k){return q*2*sin(k*1.1);});b.spot(s+8,-q*2.5);},
  curve:function(b){
    /* every bend is dressed differently: wide or skinny, railed on the outside, both sides or not at all */
    var q=b.turn(),out=q>0?1:2,easy=b.d<.08,w=easy?3:[3,3,2.2,1.5,3.6][Math.floor(b.rnd()*5)],
      rail=easy?out:[0,out,3,3-out,0][Math.floor(b.rnd()*5)],s,n;if(w<2&&rail===0&&b.d<.4)rail=out;
    b.taper(w,{rail:0});s=b.curve(q*(50+b.rnd()*35),15-b.d*3,{rail:rail,bank:w>3?.3:undefined});n=b.i()-s;
    b.line(s+2,Math.floor(n/2)-1,-q*w*.4);b.spot(s+(n>>1),-q*(w-.6));b.taper(3);b.run(2);},

  /* --- shapes --- */
  hourglass:function(b){var m=1.15-b.d*.4,s=b.widths(24,function(t){var x=lerp(3,m,Math.pow(sin(t*2*PI),2));return [[-x,x]];});b.line(s+3,9,0);b.spot(s+12,2.4);b.run(3);},
  snake:function(b){var q=b.turn(),h=1.5-b.d*.25,s;b.taper(h);s=b.widths(30,function(t){var c=q*1.7*sin(t*4*PI)*min(1,t*5,(1-t)*5);return [[c-h,c+h]];});
    for(var k=1;k<15;k++){var t=k/15;b.coin(s+k*2,q*1.7*sin(t*4*PI)*min(1,t*5,(1-t)*5));}b.spot(s+11,q*2*sin(11/30*4*PI));b.taper(3);b.run(3);},
  helix:function(b){ /* a corkscrew down around a tower */
    var R0=8,turns=b.d<.2?1:2,side=b.turn(),best=-1,w=2.3-b.d*.4;b.run(3);b.taper(w);
    [side,-side].forEach(function(q){var n=b.nodes[b.i()],x=n.x+n.r[0]*q*R0,z=n.z+n.r[2]*q*R0,m=1e9,k;for(k=0;k<b.i()-14;k++)m=min(m,Math.pow(b.nodes[k].x-x,2)+Math.pow(b.nodes[k].z-z,2));if(m>best+60){best=m;side=q;}});
    var A=b.nodes[b.i()],n=Math.round(2*PI*R0*turns),s=b.i(),k,out=side>0?1:2;
    b.bake.push({i:s,k:'tower',x:side*R0,h:turns*8});
    b.using({nop:true,st:'rows'},function(){for(k=0;k<n;k++)b.step(b.full(),b.d<.45?out:0,side*2*PI*turns/n,-.165*min(1,(k+1)/5,(n-k-1)/5),(side>0?.2:-.2)*min(1,(k+1)/5,(n-k-1)/5));});
    b.line(s+4,Math.floor(n/3)-2,function(k){return k%6<3?.8:-.8;},3);b.spot(s+(n>>1),-side*(w-.6));b.yaw=A.yaw;b.run(3);b.taper(3);b.run(2);},
  loop:function(b){ /* loop-the-loop: the pad gives the speed, the track holds you on */
    var q=b.turn(),R0=3.9,n=24,s,k,c;b.taper(1.7);s=b.run(8,{rail:3});b.pads.push({i:s+1,k:0,q:1});
    var N0=b.nodes[b.i()];c=at(N0.M,q*2.3,R0,0);s=b.i();
    b.using({mat:'loop',nop:true,st:'rainbow'},function(){for(k=0;k<n;k++){b.step(b.full(),0,0,(k+1)/n*2*PI,0);var e=q*4.6/n;b.x+=N0.r[0]*e;b.z+=N0.r[2]*e;b.nodes.pop();b.node();}});
    for(k=s-9;k<=s;k++)b.nodes[k].loop=s;c.push(-q*N0.r[0],-q*N0.r[2]);for(k=s-5;k<s+n;k++)b.nodes[k].cam=c;b.pitch=0;b.nodes.pop();b.node();
    for(k=3;k<n-2;k+=2)b.coin(s+k,0);b.spot(s+(n>>1),0,.95);b.run(9);for(k=s+n;k<=b.i();k++)b.nodes[k].loop=s;b.taper(3);b.run(3);},
  pipe:function(b){var s,k,q=b.turn();b.run(2);b.pipe(4,.12,1.25);s=b.pipe(24,1.25,1.25);b.pipe(4,1.25,.12);b.run(4);for(k=0;k<11;k++)pipeCoin(b,s+1+k*2,q*.95*sin(k*.62));var r0=PL/1.25,a=-q*1.0;b.spot(s+15,(r0-.9)*sin(a),r0-(r0-.9)*cos(a));},
  luge:function(b){var q=b.turn(),s,k;b.run(2);b.pipe(4,.12,1.25,{pitch:-.1});s=b.pipe(20,1.25,1.25,{turn:q*65,pitch:-.3});b.pipe(26,1.25,1.25,{turn:-q*110,pitch:-.3});b.pipe(16,1.25,1.25,{turn:q*45,pitch:-.15});b.pipe(4,1.25,.12);b.run(6);
    for(k=0;k<20;k++)pipeCoin(b,s+2+k*3,(k<7?-q:k<15?q:-q)*.5);var r0=PL/1.25;b.spot(s+34,(r0-.9)*sin(q),r0-(r0-.9)*cos(1));},
  coaster:function(b){ /* two steel rails with the ball sitting in the groove between them */
    var q=b.turn(),s,k,G0=.42,ly=.5-sqrt(.25-G0*G0);b.run(2);b.widths(6,function(t){var x=lerp(3,.75,t);return [[-x,x]];},{rail:3});s=b.i();
    function rails(g){return [[-g-.24,-g],[g,g+.24]];}
    b.using({mat:'rail',nop:true,st:'steel'},function(){
      for(k=0;k<4;k++)(function(g){b.using({ly:.5-sqrt(.25-g*g)},function(){b.step(rails(g),0,0,0,0);});})(G0*(k+.5)/4);
      b.using({ly:ly},function(){function go(n,turn,pit){for(var j=0;j<n;j++)b.step(rails(G0),0,turn*PI/180/n,pit*sin(PI*(j+1)/n),(turn>0?.25:turn<0?-.25:0)*sin(PI*(j+1)/n));}
        go(12,0,-.5);go(16,q*60,0);go(12,0,.3);go(20,-q*95,-.2);go(12,0,-.4);go(12,q*35,.2);});
      for(k=3;k>=0;k--)(function(g){b.using({ly:.5-sqrt(.25-g*g)},function(){b.step(rails(g),0,0,0,0);});})(G0*(k+.5)/4);});
    b.line(s+5,26,0,3);b.spot(s+46,0,1.1);b.w=3;b.widths(4,function(t){var x=lerp(.75,3,t);return [[-x,x]];});b.run(5);},
  /* --- surfaces --- */
  islands:function(b){var j,s,q=b.turn();for(j=0;j<2;j++){b.using({st:'grass',nop:true},function(){s=b.widths(12,function(t){var x=max(.8,5.4*sqrt(max(0,1-Math.pow(t*2-1,2))));return [[-x,x]];});});
      b.bake.push({i:s+6,k:'rock'});[[-2.9,4],[3,7],[q*1.1,j?5:9]].forEach(function(p){b.objs.push(tree(b,s+p[1],p[0]));});
      for(var k=0;k<5;k++)b.coin(s+3+k*1.5|0,-q*2*sin(k*.8+j));if(j)b.spot(s+6,q*3.9);
      b.using({st:'planks'},function(){b.run(5,{lanes:[[-.85,.85]],rail:0});});b.coin(s+14,0);}b.taper(3);b.run(3);},
  bridge:function(b){b.taper(1.5);var s=b.i();b.using({st:'planks',gap:true,rope:true,nop:true},function(){b.slope(12,-.3,{rail:3});b.slope(12,.3,{rail:3});});b.objs.push(rickety(b,s,24));b.line(s+2,9,0);b.spot(s+11,.8);b.taper(3);b.run(3);},
  plank:function(b){var q=b.turn(),w=.95-b.d*.25,s,k;b.run(2);b.taper(w);s=b.i();b.using({st:'planks'},function(){for(k=0;k<4;k++){b.curve((k%2?-q:q)*(k===0||k===3?35:35),7,{lanes:[[-w,w]],bank:0});b.run(4,{lanes:[[-w,w]]});}});b.line(s+2,Math.floor((b.i()-s)/2)-1,0);b.spot(s+((b.i()-s)>>1),0,1);b.taper(3);b.run(4);},
  ice:function(b){var q=b.turn(),s;b.run(3);b.using({st:'ice',mat:'ice'},function(){s=b.run(8);b.curve(q*45,15,{rail:q>0?1:2});b.run(5);b.curve(-q*55,15,{rail:b.d<.6?(q>0?2:1):0});b.run(6);});
    for(var k=s+3;k<b.i()-3;k+=5)b.bake.push({i:k,k:'crystal',x:(k%2?1:-1)*3.35});b.line(s+3,Math.floor((b.i()-s)/3)-2,function(k){return 1.5*sin(k*.8);},3);b.spot(s+10,q*2.5);b.run(4);},
  pebbles:function(b){var q=b.turn(),s,k;b.run(3);b.using({st:'gravel',mat:'pebbles'},function(){s=b.run(6);b.curve(q*45,14,{rail:b.d<.5?(q>0?1:2):0});b.run(8);});
    for(k=s;k<b.i();k++)b.bake.push({i:k,k:'pebbles',w:b.w});b.line(s+3,Math.floor((b.i()-s)/2)-2,function(k){return 1.4*sin(k*.7);});b.spot(s+12,-q*2.4);b.run(4);},
  honey:function(b){var j,s,k;b.run(4);for(j=0;j<2;j++){b.using({st:'honey',mat:'honey'},function(){s=b.run(8);});
      for(k=0;k<8;k++)b.bake.push({i:s+k,k:'drip',w:b.w,s:b.rnd()});b.line(s+1,4,j?-1.2:1.2);if(j)b.spot(s+4,2.3);b.run(j?9:5);}},
  carpet:function(b){var q=b.turn(),s,k,n=36;b.run(2);b.taper(1.4-b.d*.25);s=b.i();
    b.using({st:'carpet',mat:'carpet',nop:true},function(){for(k=0;k<n;k++)b.step(b.full(),0,q*.095*sin((k+.5)/n*4*PI),.13*sin((k+1)/n*6*PI),0);});
    b.bake.push({i:s,k:'fringe',w:b.w,q:1},{i:s+n,k:'fringe',w:b.w,q:-1});b.line(s+2,17,0);b.spot(s+18,0,1.1);b.taper(3);b.run(4);},
  stairs:function(b){var k,s=b.run(3);for(k=0;k<7;k++){b.gap(1,.55);b.style=['rows','check'][k%2];b.run(3);b.coin(b.i()-2,k%2?1.2:-1.2);}b.spot(b.i()-9,2.4);b.run(5);},
  log:function(b){var k,s,q=b.turn();b.run(4);for(k=0;k<2;k++){s=b.gap(10,.3);b.objs.push(log(b,s+5,(k?-q:q)*(1.2+b.d*.6)));b.line(s+2,4,0);b.run(k?6:4);}b.spot(s+5,0,1.1);},
  hoops:function(b){var q=b.turn(),s,k;b.run(2);b.using({st:'rainbow',nop:true},function(){s=b.run(4);b.pads.push({i:s+1,k:0,q:1});b.curve(q*40,20,{rail:q>0?1:2});b.slope(12,-.3);b.curve(-q*40,20,{rail:q>0?2:1});b.run(4);});
    for(k=s+2;k<b.i();k+=5)b.bake.push({i:k,k:'hoop',n:(k-s)/5});b.line(s+5,Math.floor((b.i()-s)/2)-4,function(k){return 1.6*sin(k*.5);});b.spot(s+22,-q*2.3);b.run(4);},

  hill:function(b){var s=b.slope(12,.3);b.run(2);b.slope(14,-.36);b.line(s+3,5,0);b.line(s+17,5,0);b.spot(s+14,2.5);b.run(3);},
  dip:function(b){var s=b.slope(12,-.42);b.run(2);b.slope(10,.28);b.line(s+4,8,function(k){return sin(k*.9)*1.6;});b.spot(s+13,-2.5);b.run(3);},
  bumpers:function(b){var n=b.d<.3?3:5,g=b.d<.3?7:6,s=b.run(6+n*g),k,q=b.turn();for(k=0;k<n;k++){var x=q*(k%2?-1:1)*((b.d>.5?1.6:1.1)+b.rnd()*.5);b.objs.push(bumper(b,s+5+k*g,x));if(b.d>.5)b.objs.push(bumper(b,s+5+k*g,x>0?-2.6:2.6));b.coin(s+5+k*g,-x*.7);b.coin(s+6+k*g,-x*.7);}b.spot(s+5,q*2.6);},
  sweep:function(b){var n=b.d<.2?1:2,s=b.run(8+n*9),k,q=b.turn();for(k=0;k<n;k++){b.objs.push(sweeper(b,s+8+k*9,(k%2?-1:1)*q*(1.35+b.d*.6)));b.line(s+5+k*9,4,function(j){return q*(k%2?-1:1)*1.7;});}b.spot(s+8,-q*1.6);},
  hammer:function(b){var n=b.d<.2?2:3,w=b.w;b.w=2.6;var s=b.run(8+n*6),k,ph=b.rnd()*6;for(k=0;k<n;k++){b.objs.push(hammer(b,s+7+k*6,ph+k*1.5,1.7+b.d*.6));b.coin(s+4+k*6,0);b.coin(s+5+k*6,0);}b.spot(s+10,2.1);b.w=w;},
  slide:function(b){var n=b.d<.3?2:4,s=b.run(8+n*5),k;for(k=0;k<n;k++){b.objs.push(slider(b,s+7+k*5,k*2.1+b.rnd(),1.5+b.d*.8));b.coin(s+4+k*5,k%2?1.6:-1.6);b.coin(s+5+k*5,k%2?1.6:-1.6);}b.spot(s+9,-2.4);},
  narrow:function(b){var w=1.15-b.d*.35,l=[[-w,w]],q=b.turn(),s=b.run(5)+3;b.run(5,{lanes:l});if(b.d>.1){b.curve(q*40,13,{lanes:l,bank:0});b.curve(-q*40,13,{lanes:l,bank:0});}b.run(6,{lanes:l});b.line(s+4,Math.floor((b.i()-s-4)/2),0);b.spot(s+Math.floor((b.i()-s)*.55),0,1);b.run(5);},
  split:function(b){var q=b.turn(),A=[-3,-.5],B=[1.6,2.7];if(q<0){A=[.5,3];B=[-2.7,-1.6];}var s=b.run(7)+3;b.run(15,{lanes:[A,B]});b.line(s+5,7,(B[0]+B[1])/2);b.line(s+6,3,(A[0]+A[1])/2,5);b.objs.push(bumper(b,s+11,A[0]+(q>0?.45:2.05)));b.spot(s+13,(B[0]+B[1])/2);b.run(7);},
  jump:function(b){b.run(6);var s=b.kick(5,.4),g=b.d<.3?3:4,k;b.gap(g,0,-.4);b.land(5,.4);var e=b.run(9);for(k=0;k<3;k++)b.coin(s+5+k*2,0,1.2);b.spot(s+6,b.turn()*1.5,1.5);b.line(e+3,3,0);},
  big:function(b){var s=b.run(8,{rail:3});b.pads.push({i:s+2,k:0,q:1});b.kick(5,.42,{rail:3});b.gap(10,0,-.42);var w=b.w;b.w=4;b.land(5,.42);var e=b.run(14);b.w=w;b.pads.push({i:e+7,k:0,q:-1});var H=[1.2,1.7,1.95,1.95,1.7],k;for(k=0;k<5;k++)b.coin(s+14+k*2,0,H[k]);b.spot(s+18,1.7,2);b.line(b.i()-7,3,0);},
  bounce:function(b){var s=b.run(9);b.pads.push({i:s+7,k:1,q:1,up:12.8});b.gap(7,-2);var e=b.run(14);b.pads.push({i:e+2,k:1,q:-1,up:8});for(var k=0;k<4;k++)b.coin(s+9+k*2,0,[2.6,3,2.7,2][k]);b.spot(s+12,-1.6,3);},
  ferry:function(b){var n=b.d<.4?2:3,k,s,ph=b.rnd()*6;b.run(4);for(k=0;k<n;k++){s=b.gap(6,0);b.objs.push(ferry(b,s+3,ph+k*.9,.9+b.d*.3,b.d));b.coin(s+3,0);}b.spot(s+3,1.4);b.run(7);},
  crumble:function(b){var n=6+Math.round(b.d*4),k,x=0,s,q=b.turn();b.run(4);for(k=0;k<n;k++){s=b.gap(2,0);b.objs.push(tile(b,s+1,x));b.coin(s+1,x);if(k===n-3)b.spot(s+1,x,1);if(k>0){if(abs(x+q*.7)>2.2)q=-q;x+=q*.7;}}b.w=3.4;b.run(6);b.w=3;},
  crates:function(b){var s=b.run(16),n=b.d<.2?1:2,k,i,j;for(k=0;k<n;k++){var g=rack(b,s+7+k*5,'crate');for(i=0;i<6;i++)for(j=0;j<2;j++)g.list.push(prop(-2.5+i,.5+j,0));}b.line(s+10+(n-1)*5,2,0);b.spot(s+14,2.4);}
};
