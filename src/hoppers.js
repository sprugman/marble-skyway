/* Now and then a cat, small enough to fit, hops onto the track ahead, watches the ball come, and hops off again as it arrives.
   Most are only for show: they keep to the side of clear, level stretches and the ball never touches them. From level SOLID on,
   some sit in the way instead. Those are solid, but soft: there is always room to get past, and one that is bumped hops away. */
import {game} from './state.js';
import {abs,min,lerp,PI} from './util.js';
import {at,mul,trans,rot,scaleM} from './matrix.js';
import {Mesh} from './mesh.js';
import {PETS} from './pets.js';
import {cast} from './guests.js';
import {sfx} from './sound.js';
import {L} from './level.js';
import {B,cap} from './physics.js';
import {mi} from './paths.js';

var SOLID=10,EARLY=64; /* solid cats come sooner, to be seen in good time */
var SIZE=.0185,SEEN=48,LEAVE=9,UP=.65,OFF=.6; /* how near the ball is, in nodes, when they come and go; seconds each hop takes */
var parts={},sat; /* meshes by cat, made once; sat is where the one being drawn is */

function partsOf(who){
  if(!parts[who]){parts[who]=[];PETS[who]({add:function(fn,M,move){var m=new Mesh();fn(m);parts[who].push({m:m.done(),move:move});}},function(){return sat;},0);}
  return parts[who];
}
/* where across node i a cat has room, as x, or 0: at the edge on that side, or for a solid one nearer the middle */
function room(i,side,solid){
  var j,s,w=9,n=L.nodes[i],x,p;
  if(n.u[1]<.97||abs(n.f[1])>.25)return 0;
  for(j=i-(solid?13:4);j<=i+3;j++){s=L.seg[j];if(!s||!s.lanes||s.lanes.length!==1||s.prof)return 0;w=min(w,side>0?s.lanes[0][1]:-s.lanes[0][0]);}
  function close(list,d){return list.some(function(o){return abs(o.i-i)<d;});}
  if(w<(solid?2.7:2.2)||close(L.objs,8)||close(L.checks,6)||close(L.pads,6)||close(L.props,8)||close(L.portals,7)||close(L.chests,5)||close(L.forks||[],8))return 0;
  x=side*(solid?.5+.5*Math.random():w-.8);p=at(n.M,x,.6,0);
  return L.coins.concat(L.gems).some(function(c){return Math.pow(c.x-p[0],2)+Math.pow(c.y-p[1],2)+Math.pow(c.z-p[2],2)<1.6;})?0:x;
}
/* some levels get one, a few get two */
export function hoppers(num,giants){
  var r=Math.random,q=r(),n=cast.hop!==undefined?cast.hop:q<.12?2:q<.42?1:0,list=[],who=['pickles','ruby'],k,i,x,side,solid;
  if(giants)who=who.filter(function(w){return !giants.some(function(g){return g.who===w;});}); /* not one who is already there as a giant */
  for(k=0;k<60&&list.length<n&&who.length;k++){
    i=Math.floor(24+r()*(L.fin-40));side=r()<.5?-1:1;solid=cast.solid!==undefined?cast.solid:num>=SOLID&&r()<.45;x=room(i,side,solid);
    if(x&&!list.some(function(c){return abs(c.i-i)<70;}))list.push({solid:solid,i:i,x:x,side:side,who:who[Math.floor(r()*who.length)],s:0,t:0});
  }
  list.forEach(function(c){if(c.solid)L.objs.push(obstacle(c));});
  return list;
}
/* the part of a solid cat that the ball can hit */
function obstacle(c){
  return {i:c.i,t:0,cat:c,M:mul(L.nodes[c.i].M,trans(c.x,0,0)),upd:function(){},draw:function(){},
    hit:function(){if(c.s===2)cap(this.M,0,0,0,0,1.3,0,.58,0,0,0,0,0,0,.1,this,2.8);},
    bump:function(){if(c.s===2){c.s=3;c.t=0;sfx.boing();sfx.meow(1.45);}}};
}
/* s: 0 not here yet, 1 hopping on, 2 sitting, 3 hopping off, 4 gone */
export function moveHoppers(dt){
  L.cats.forEach(function(c){
    var d=c.i-mi(B.i);c.t+=dt;
    if(c.s===0&&d<(c.solid?EARLY:SEEN)&&d>(c.solid?28:LEAVE+8)&&game.mode==='play'){c.s=1;c.t=0;sfx.meow(1);}
    else if(c.s===1&&c.t>UP){c.s=2;c.t=0;}
    else if(c.s===2&&d<(c.solid?-5:LEAVE)){c.s=3;c.t=0;sfx.meow(1.25);}
    else if(c.s===2&&d>EARLY+15){c.s=0;}
    else if(c.s===3&&c.t>OFF)c.s=4;
  });
}
/* calls draw(mesh, matrix) for every part of every cat in sight, and shadow(matrix) for those sitting */
export function eachHopper(draw,shadow){
  L.cats.forEach(function(c){
    if(!c.s||c.s>3)return;
    var q=c.s===1?min(1,c.t/UP):c.s===3?1-min(1,c.t/OFF):1,x=lerp(c.x+c.side*(c.solid?5.4:3.6),c.x,q),y=lerp(-6,0,q)+18*q*(1-q),M=mul(L.nodes[c.i].M,mul(trans(x,y,0),rot(1,-c.side*.22+(c.s===3?(1-q)*c.side*PI*.6:0))));
    if(c.s===2)shadow(M);
    sat=mul(M,scaleM(SIZE,SIZE,SIZE));
    partsOf(c.who).forEach(function(p){var w=p.move(game.clock+game.extra);if(w)draw(p.m,w);});
  });
}
