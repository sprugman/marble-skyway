/* Looking around: the ball waits while the view swings round it. The world itself carries on, on its own time (game.extra),
   so that hammers and the like are just where they were when play goes on. */
import {game,cam} from './state.js';
import {sin,cos,PI,min,clamp,sqrt,lerp} from './util.js';
import {B} from './physics.js';
import {moveHoppers} from './hoppers.js';
import {moveOwls} from './owls.js';
import {moveDust} from './particles.js';

var LOW=-.16,NEAR=3,FAR=30; /* the view tilts up beyond LOW, but the eye goes no lower, to stay out of the track */
var from,home,want,now,back,then; /* the eye and look to go back to; the same as angles; wanted and present angles; how far back at from, 0 to 1 */

export function startLook(){
  if(game.looking){then=null;return;}
  var e=cam.eye,l=cam.look,x=l[0]-e[0],y=l[1]-e[1],z=l[2]-e[2];
  from=[e.slice(),l.slice()];
  home={yaw:Math.atan2(x,-z),pitch:Math.atan2(y,sqrt(x*x+z*z)),d:clamp(sqrt(Math.pow(B.x-e[0],2)+Math.pow(B.y+1-e[1],2)+Math.pow(B.z-e[2],2)),NEAR,FAR)};
  want={yaw:home.yaw,pitch:home.pitch,d:home.d};now={yaw:home.yaw,pitch:home.pitch,d:home.d};
  back=1;then=null;game.looking=true;
}
/* the world follows the finger, by x and y pixels */
export function turnLook(x,y){if(then)return;var k=1.9/min(innerWidth,innerHeight);want.yaw-=x*k;want.pitch=clamp(want.pitch+y*k,-1.35,1.1);}
export function zoomLook(k){if(!then)want.d=clamp(want.d*k,NEAR,FAR);}
/* swing back to where the view was, then call fn */
export function endLook(fn){if(!game.looking||then)return;then=fn;want={yaw:home.yaw+2*PI*Math.round((now.yaw-home.yaw)/(2*PI)),pitch:home.pitch,d:home.d};}
/* straight back, at once */
export function dropLook(){if(!game.looking)return;game.looking=false;cam.eye=from[0];cam.look=from[1];then=null;}

export function lookStep(dt){
  var k=min(1,dt*(then?7:14)),p,q,h,e,l,b,fn=then;
  game.extra+=dt;moveHoppers(dt);moveOwls(dt);moveDust(dt);
  now.yaw=lerp(now.yaw,want.yaw,k);now.pitch=lerp(now.pitch,want.pitch,k);now.d=lerp(now.d,want.d,k);
  back=clamp(back+(then?dt*1.6:-dt*3),0,1);b=back*back*(3-2*back);
  p=min(now.pitch,LOW);h=cos(p)*now.d;q=cos(now.pitch);
  e=[B.x-sin(now.yaw)*h,B.y+1-sin(p)*now.d,B.z+cos(now.yaw)*h];
  l=[e[0]+sin(now.yaw)*q*9,e[1]+sin(now.pitch)*9,e[2]-cos(now.yaw)*q*9];
  /* near the start and end, part of the way to the usual view, which need not be aimed at the ball */
  cam.eye=e.map(function(v,i){return lerp(v,from[0][i],b);});cam.look=l.map(function(v,i){return lerp(v,from[1][i],b);});
  if(fn&&back>=1){dropLook();fn();}
}
