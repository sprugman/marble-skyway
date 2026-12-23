/* ball movement and collisions */
import {game,ctl} from './state.js';
import {clamp,sqrt,abs,lerp,max,min,hex,sin,cos} from './util.js';
import {norm,dot,cross} from './matrix.js';
import {R,TH,RAILW,RAILH,G} from './builder.js';
import {junction,eachSeg,mi} from './paths.js';
import {props} from './props.js';
import {L} from './level.js';
import {sfx} from './sound.js';
import {burst} from './particles.js';

export var B={x:0,y:0,z:0,vx:0,vy:0,vz:0,i:0,q:[0,0,0,1],w:[0,0,0],ground:0,n:[0,1,0],gv:[0,0,0],stun:0,boost:0,lat:0,vf:0,vl:0,grip:false};
/* How each surface feels. side: how fast sideways sliding dies away (plain track 2.8), drag: rolling resistance (plain 1),
   push: how well flicks bite (plain 1), turn: how much of a bend is followed for you (plain .93), vol/pitch: rolling sound */
export var FEEL={ice:{side:.3,drag:.1,push:.6,turn:.6,vol:.5,pitch:1.9},honey:{side:7,drag:6,push:.8,turn:1,vol:.4,pitch:.4},
  pebbles:{side:2.4,drag:1.5,push:1,turn:.93,vol:1.8,pitch:1.6},carpet:{side:6.5,drag:2.2,push:1,turn:1,vol:.3,pitch:.5}};
export var CRUISE=14,MAXL=6; /* top speed from flicks, and the strongest sideways flick */
var ct={d:0,n:[0,0,0],v:[0,0,0],e:0,o:null,k:0}; /* deepest contact this pass */
function cand(M,d,nx,ny,nz,sx,sy,sz,e,o,k){if(d<=ct.d)return;ct.d=d;ct.e=e;ct.o=o;ct.k=k;
  ct.n[0]=M[0]*nx+M[4]*ny+M[8]*nz;ct.n[1]=M[1]*nx+M[5]*ny+M[9]*nz;ct.n[2]=M[2]*nx+M[6]*ny+M[10]*nz;
  ct.v[0]=M[0]*sx+M[4]*sy+M[8]*sz;ct.v[1]=M[1]*sx+M[5]*sy+M[9]*sz;ct.v[2]=M[2]*sx+M[6]*sy+M[10]*sz;}
export function boxT(M,cx,cy,cz,hx,hy,hz,sx,sy,sz,e,o,k){
  var dx=B.x-M[12],dy=B.y-M[13],dz=B.z-M[14],x=dx*M[0]+dy*M[1]+dz*M[2]-cx,y=dx*M[4]+dy*M[5]+dz*M[6]-cy,z=dx*M[8]+dy*M[9]+dz*M[10]-cz,
    a=x-clamp(x,-hx,hx),b=y-clamp(y,-hy,hy),c=z-clamp(z,-hz,hz),d=a*a+b*b+c*c;
  if(d>=R*R)return;
  if(!k&&!a&&b>R*.8){cand(M,R-b,0,1,0,sx,sy,sz,e,o,k);return;}
  if(d>1e-8){d=sqrt(d);cand(M,R-d,a/d,b/d,c/d,sx,sy,sz,e,o,k);return;}
  a=hx-abs(x);b=hy-abs(y);c=hz-abs(z);
  if(b<=a&&b<=c||y>0&&!k)cand(M,R+b,0,y<0&&k?-1:1,0,sx,sy,sz,e,o,k);else if(a<c)cand(M,R+a,x<0?-1:1,0,0,sx,sy,sz,e,o,k);else cand(M,R+c,0,0,z<0?-1:1,sx,sy,sz,e,o,k);
}
export function cap(M,ax,ay,az,bx,by,bz,r,ux,uy,uz,vx,vy,vz,e,o,k){
  var dx=B.x-M[12],dy=B.y-M[13],dz=B.z-M[14],x=dx*M[0]+dy*M[1]+dz*M[2],y=dx*M[4]+dy*M[5]+dz*M[6],z=dx*M[8]+dy*M[9]+dz*M[10],
    ex=bx-ax,ey=by-ay,ez=bz-az,t=clamp(((x-ax)*ex+(y-ay)*ey+(z-az)*ez)/(ex*ex+ey*ey+ez*ez),0,1),a=x-ax-ex*t,b=y-ay-ey*t,c=z-az-ez*t,d=sqrt(a*a+b*b+c*c);
  if(d<R+r&&d>1e-5)cand(M,R+r-d,a/d,b/d,c/d,lerp(ux,vx,t),lerp(uy,vy,t),lerp(uz,vz,t),e,o,k);
}
var STILL=[0,0,0];
function track(i){
  var s=L.seg[i],v;if(!s||!s.lanes)return;v=s.sv||STILL;
  if(s.wall)boxT(s.M,0,1,.3,3,1,.2,0,0,0,.3,null,1);
  if(s.strips){for(var j=0;j<9;j++)boxT(s.strips[j].M,0,-.2,0,s.strips[j].w+.03,.2,s.h+.05,0,0,0,.1,null,0);return;}
  for(var k=0;k<s.box.length;k++){var l=s.box[k],w=(l[1]-l[0])/2,c=(l[0]+l[1])/2;boxT(s.M,c,s.ly-TH/2,0,w,TH/2,s.h+.05,v[0],v[1],0,.28,null,0);
    if(s.rail&1)boxT(s.M,l[0]+RAILW/2,RAILH/2,0,RAILW/2,RAILH/2,s.h+.05,v[0],v[1],0,.2,null,0);
    if(s.rail&2)boxT(s.M,l[1]-RAILW/2,RAILH/2,0,RAILW/2,RAILH/2,s.h+.05,v[0],v[1],0,.2,null,0);}
}
function findNode(){
  var N=L.nodes,j,b=1e9,bi=B.i,d;for(j=max(N[bi].a,B.i-6);j<=min(N[bi].b,B.i+6);j++){d=Math.pow(N[j].x-B.x,2)+Math.pow(N[j].y-B.y,2)*.5+Math.pow(N[j].z-B.z,2);if(d<b){b=d;bi=j;}}B.i=bi;
  if(game.mode==='play')junction();
}
/* first surface under a point, for the shadow */
export function floorAt(x,y,z){
  var best=1e9,M=null,i,j,s;
  function tryBox(m,cx,cy,hx,hz){if(m[5]<.3)return;var dx=x-m[12],dy=y-m[13],dz=z-m[14],t=(dx*m[4]+dy*m[5]+dz*m[6]-cy)/m[5];if(t<-.6||t>best)return;dy-=t;
    if(abs(dx*m[0]+dy*m[1]+dz*m[2]-cx)<hx&&abs(dx*m[8]+dy*m[9]+dz*m[10])<hz){best=t;M=m;}}
  eachSeg(8,9,function(i){s=L.seg[i];if(s.strips)for(j=0;j<9;j++)tryBox(s.strips[j].M,0,0,s.strips[j].w,s.h+.02);else if(s.lanes)for(j=0;j<s.box.length;j++)tryBox(s.M,(s.box[j][0]+s.box[j][1])/2,s.ly,(s.box[j][1]-s.box[j][0])/2,s.h+.02);});
  for(i=0;i<L.objs.length;i++){s=L.objs[i];if(s.solid&&abs(s.i-B.i)<9)tryBox(s.M,s.x,s.y,s.hx,s.hz);}
  return M?{d:best,M:M}:null;
}
var airT=0;
export function physics(dt){
  var N=L.nodes,i,o,pass,n,d,a;
  game.clock+=dt;
  for(i=0;i<L.objs.length;i++){o=L.objs[i];if(abs(mi(o.i)-mi(B.i))<75)o.upd(game.clock,dt);}
  B.vy-=G*dt;B.x+=B.vx*dt;B.y+=B.vy*dt;B.z+=B.vz*dt;
  findNode();
  B.ground-=dt;B.stun-=dt;B.boost-=dt;
  var sg=L.seg[B.i],mat=sg&&sg.lanes?sg.mat:'',fe=FEEL[mat];
  for(pass=0;pass<4;pass++){ct.d=1e-4;ct.o=null;
    eachSeg(2,3,track);
    for(i=0;i<L.objs.length;i++){o=L.objs[i];if(abs(o.i-B.i)<7)o.hit();}
    if(ct.d<=1e-4)break;
    n=ct.n;B.x+=n[0]*ct.d;B.y+=n[1]*ct.d;B.z+=n[2]*ct.d;
    d=(B.vx-ct.v[0])*n[0]+(B.vy-ct.v[1])*n[1]+(B.vz-ct.v[2])*n[2];
    if(d<0){var hitV=-d,e=d<-3?ct.e:0;a=-(1+e)*d;if(ct.k)a=max(a,ct.k-d);B.vx+=n[0]*a;B.vy+=n[1]*a;B.vz+=n[2]*a;
      if(ct.k){B.stun=max(B.stun,ct.k>4?.32:.16);ctl.pushL*=.3;}
      if(ct.o&&ct.o.bump)ct.o.bump(hitV);else if(hitV>5)sfx.thud(hitV);}
    if(n[1]>.55||mat==='loop'||mat==='pipe'&&n[1]>.2){B.ground=.07;B.n=mat==='rail'&&!ct.o?[sg.M[4],sg.M[5],sg.M[6]]:n.slice();B.gv=ct.v.slice();B.grip=!!(ct.o&&ct.o.solid&&!ct.o.slip);}
  }
  /* steering and rolling, relative to the direction of the track */
  var A=N[B.i],Z=N[min(B.i+1,A.b)],t=clamp((B.x-A.x)*A.f[0]+(B.y-A.y)*A.f[1]+(B.z-A.z)*A.f[2],0,1),
    f=norm([lerp(A.f[0],Z.f[0],t),lerp(A.f[1],Z.f[1],t),lerp(A.f[2],Z.f[2],t)]),on=B.ground>0,up=on?B.n:[0,1,0];
  if(mat==='loop')f=[-sg.M[8],-sg.M[9],-sg.M[10]];
  B.lat=(B.x-A.x)*A.r[0]+(B.y-A.y)*A.r[1]+(B.z-A.z)*A.r[2];
  a=dot(f,up);f=norm([f[0]-up[0]*a,f[1]-up[1]*a,f[2]-up[2]*a]);var r=cross(f,up),g=on?B.gv:[0,0,0],
    rx=B.vx-g[0],ry=B.vy-g[1],rz=B.vz-g[2],vf=rx*f[0]+ry*f[1]+rz*f[2],vl=rx*r[0]+ry*r[1]+rz*r[2];
  /* Flicks add speed, the ball then coasts. Track curvature is mostly followed for you, and
     slopes pull at 40% strength so a slow ball can still climb. */
  var alive=game.mode==='play'||game.mode==='bowl',room,k;
  if(alive){
    k=min(1,dt*22);a=ctl.pushF*k;d=ctl.pushL*k;ctl.pushF-=a;ctl.pushL-=d;if(on&&fe){a*=fe.push;d*=fe.push;}if(on&&mat==='rail')d*=.3;
    room=a>0?1:-1;a*=clamp((CRUISE-vf*room)/7,0,1);
    if(ctl.flickDir*room<0){if(vf*ctl.flickDir<=0){a=0;ctl.pushF=0;}else if(abs(a)>abs(vf))a=-vf;}
    if(!on)d*=.6;d=clamp(vl+d,-MAXL,MAXL)-vl;if((vl+d)*d<0||abs(vl)<=MAXL)vl+=d;else d=0;
    vf+=a;
    if(B.stun<=0){
      if(on){k=mat==='loop'?1:.6;a+=G*f[1]*k*dt;d+=(mat==='pipe'?A.k*vf*vf*.45:G*r[1]*k+A.k*vf*vf*(fe?fe.turn:mat==='rail'?1:.93))*dt;}
      if(on&&mat==='loop'&&abs(vf)<18)a+=(vf<0?-1:1)*60*dt; /* never drop anyone off the top */
      k=on&&mat==='loop'?16:on&&mat==='pipe'?.55:on&&fe?fe.side:on?(B.grip?9:abs(vl)>4.5?4:2.8):.7;if(mat==='rail'&&on){k=5;d-=B.lat*14*dt;}d-=vl*min(1,k*dt);
      if(game.mode==='bowl'){if(vf<18)a+=22*dt;}
      else if(on&&B.boost<=0)a-=(vf>0?1:-1)*min(abs(vf),(fe?fe.drag:mat==='rail'?.35:1)*(.5+abs(vf)*.085+max(0,abs(vf)-CRUISE-1)*.8)*dt);
    }
    if(on&&mat==='pebbles'&&(B.bump+=abs(vf)*dt)>.55){B.bump=0;k=min(1,abs(vf)/9);B.vy+=k*(.7+Math.random()*1.1);d+=(Math.random()-.5)*1.7*k;sfx.pebble(k);}
    B.vx+=f[0]*a+r[0]*d;B.vy+=f[1]*a+r[1]*d;B.vz+=f[2]*a+r[2]*d;
  }
  B.vf=vf;B.vl=vl;
  /* pads */
  for(i=0;i<L.pads.length;i++){o=L.pads[i];if(!on)break;a=B.i-o.i;
    a*=o.q;k=vf*o.q;if(k<.3)continue;
    if(o.k){if((a===0||a===1)&&abs(B.lat)<2.8&&B.vy<o.up-4){B.vy=o.up;d=max(0,12.5-k)*o.q;B.vx+=f[0]*d;B.vz+=f[2]*d;B.ground=0;sfx.boing();burst(B.x,B.y-.3,B.z,10,hex('#ff2f87'),4,1);}}
    else if(a>=0&&a<=3&&abs(B.lat)<1.9&&B.boost<.5){d=max(0,21-k)*o.q;B.vx+=f[0]*d;B.vy+=f[1]*d;B.vz+=f[2]*d;B.boost=1;sfx.boost();}}
  /* roll without slipping */
  if(on){var sp=[(up[1]*rz-up[2]*ry)/R,(up[2]*rx-up[0]*rz)/R,(up[0]*ry-up[1]*rx)/R];k=mat==='ice'?min(1,dt*1.6):1; /* on ice it skids */
    B.w=[lerp(B.w[0],sp[0],k),lerp(B.w[1],sp[1],k),lerp(B.w[2],sp[2],k)];}
  spin(B.w[0]*dt,B.w[1]*dt,B.w[2]*dt);
  for(i=0;i<L.props.length;i++)props(L.props[i],dt,game.clock);
}
export function spin(x,y,z){var a=sqrt(x*x+y*y+z*z);if(a<1e-6)return;var s=sin(a/2)/a,c=cos(a/2),q=B.q;x*=s;y*=s;z*=s;
  var X=c*q[0]+x*q[3]+y*q[2]-z*q[1],Y=c*q[1]+y*q[3]+z*q[0]-x*q[2],Z=c*q[2]+z*q[3]+x*q[1]-y*q[0],W=c*q[3]-x*q[0]-y*q[1]-z*q[2],l=sqrt(X*X+Y*Y+Z*Z+W*W);B.q=[X/l,Y/l,Z/l,W/l];}
