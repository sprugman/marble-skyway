/* follows the ball */
import {cam,game} from './state.js';
import {lerp,toward,clamp,min,max,PI,abs,sin,cos} from './util.js';
import {deckBelow} from './paths.js';
import {L} from './level.js';
import {B} from './physics.js';

function camGoal(){
  var k=cam.k,q=cam.loopK*cam.loopK*(3-2*cam.loopK),x=lerp(B.x,cam.loopC[0],q*.85),z=lerp(B.z,cam.loopC[2],q*.85),b=lerp(4,lerp(7.6,12,cam.rev)+q*1.5,k),h=lerp(1.5,lerp(3.7,7.5,cam.rev)-q*1.2,k),y=lerp(B.y,lerp(cam.up,cam.loopC[1],q*.8),k),a=lerp(3,lerp(5,-2,cam.rev)*(1-q*.8),k);
  return [[x-cam.dir[0]*b+cam.loopC[3]*q*11,y+h,z-cam.dir[2]*b+cam.loopC[4]*q*11],[x+cam.dir[0]*a,y+lerp(-1.15,.35,k),z+cam.dir[2]*a]];
}
export function camSnap(){var g=camGoal();cam.eye=g[0];cam.look=g[1];}
export function camera(dt,low){
  cam.k=toward(cam.k,game.mode==='title'?0:1,dt*1.6);
  var n=L.nodes[clamp(B.i+3*game.face,L.nodes[B.i].a,L.nodes[B.i].b)],q=min(1,dt*4.5),i;
  if(game.mode==='dead'||game.mode==='play'&&B.y<low-1.1&&!deckBelow())cam.frozen=true;
  var lc=L.nodes[B.i].cam;if(lc)cam.loopC=lc;cam.loopK=toward(cam.loopK,lc?1:0,dt*(lc?3:1.8));
  if(!cam.frozen){
    /* rolling away from the view for a full second turns the camera round; short nudges do not */
    if(game.mode==='play'){if(B.vf*game.face<-2)cam.backT+=dt;else cam.backT=max(0,cam.backT-dt*3);if(cam.backT>1){game.face=-game.face;cam.backT=0;cam.swing=true;}}else game.face=1;
    cam.rev=lerp(cam.rev,game.mode==='play'?clamp((-B.vf*game.face-1.5)/4,0,1):0,min(1,dt*2.6));
    var turn=n.yaw+(game.face<0?PI:0)-cam.yaw;turn-=2*PI*Math.round(turn/(2*PI));
    
    /* big turns ease in and out; ordinary bends are followed more closely */
    if(cam.swing){if(abs(turn)>2.4&&turn*cam.v<0)turn+=cam.v>0?2*PI:-2*PI;cam.v+=(clamp(turn*2.6,-2.9,2.9)-cam.v)*min(1,dt*6);if(abs(turn)<.08)cam.swing=false;}
    else cam.v+=(turn*4.5-cam.v)*min(1,dt*16);
    cam.yaw+=cam.v*dt;cam.dir[0]=sin(cam.yaw);cam.dir[2]=-cos(cam.yaw);cam.up=lerp(cam.up,B.y,min(1,dt*(B.ground>0?9:5)));
    var g=camGoal();cam.eye=g[0];cam.look=g[1];}
  else if(game.mode==='play'||game.mode==='dead')for(i=0;i<3;i++)cam.look[i]=lerp(cam.look[i],[B.x,B.y,B.z][i],min(1,dt*4));
  cam.shake=max(0,cam.shake-dt);
}
