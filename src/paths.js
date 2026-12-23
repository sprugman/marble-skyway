/* side quests, portals and moving between paths */
import {game,ctl,cam} from './state.js';
import {abs,PI,clamp,hex,$,max,min} from './util.js';
import {at,mul,trans} from './matrix.js';
import {THEMES} from './themes.js';
import {bumper,tile} from './objects.js';
import {L} from './level.js';
import {B} from './physics.js';
import {sfx} from './sound.js';
import {burst} from './particles.js';
import {toast} from './hud.js';
import {place} from './flow.js';
import {camSnap} from './camera.js';

/* Optional dead ends with a treasure chest. Their nodes follow the main path in the same arrays;
   node.a..node.b is the path a node belongs to and node.m is its place along the main path. */
var FW=2; /* half width of the opening */
export function sidePaths(b){
  var N=b.nodes,end=b.i(),forks=[],i;
  for(i=0;i<=end;i++){N[i].a=0;N[i].b=end;N[i].m=i;}
  function crowded(from,j){for(var k=from;k<N.length;k+=2)for(var q=0;q<from;q++){if(k-from<9&&abs(N[q].m-j)<9)continue;
    if(Math.pow(N[k].x-N[q].x,2)+Math.pow(N[k].z-N[q].z,2)<64)return true;}return false;}
  b.forks.forEach(function(j,n){
    var J=N[j],first=b.rnd()<.5?1:-1,kind=Math.floor(b.rnd()*3),t,keep=[N.length,b.seg.length,b.coins.length,b.objs.length];
    for(t=0;t<6;t++){
      var side=t&1?-first:first,bend=[1,-1,0][t>>1]*side,p=at(J.M,side*3,0,0),a=N.length,k,s,e;
      b.x=p[0];b.y=p[1];b.z=p[2];b.yaw=J.yaw+side*PI/2;b.pitch=b.roll=0;b.w=FW;
      b.seg.push({lanes:null,rail:0});b.node();
      s=b.run(4);b.line(s+1,2,0);
      if(bend)b.curve(-bend*60,9,{bank:0});
      s=b.i();
      if(kind===0){var w=b.d<.1?1.4:1;b.run(9,{lanes:[[-w,w]]});b.line(s+1,4,0);}
      else if(kind===1){b.w=2.6;b.run(11);b.objs.push(bumper(b,s+4,-1.1));b.objs.push(bumper(b,s+8,1.1));b.coin(s+4,1);b.coin(s+8,-1);}
      else{for(k=0;k<4;k++){e=b.gap(2,0);b.objs.push(tile(b,e+1,k%2?.6:0));b.coin(e+1,k%2?.6:0);}b.run(1);}
      b.w=3;e=b.run(8,{rail:3});
      for(k=a;k<N.length;k++){N[k].a=a;N[k].b=N.length-1;N[k].m=j;}
      if(!crowded(a,j)){
        b.chests.push({i:e+5,M:N[e+5].M,on:true});for(k=0;k<3;k++)b.coin(e+2,k*1.6-1.6);
        forks.push({j:j,a:a,side:side});
        for(k=j-3;k<j+3;k++)b.seg[k].rail|=side>0?1:2; /* a rail opposite, so you don't shoot across on the way back */
        b.coin(j-3,side*.6);b.coin(j-1,side*1.8);
        return;
      }
      N.length=keep[0];b.seg.length=keep[1];b.coins.length=keep[2];b.objs.length=keep[3];
    }
  });
  b.w=3;return forks;
}
/* Portals lead to a bonus stretch far above the level, in another level's colours, with a portal back. */
export function warpPaths(b,num){
  var N=b.nodes,portals=[];
  b.warps.forEach(function(q,n){
    var a=N.length,k,s,t=b.rnd()<.5?1:-1,th=THEMES[(num+1+n)%THEMES.length];
    function rows(i,c){for(var k=0;k<c;k++){b.coin(i+k*2,-1.1);b.coin(i+k*2,1.1);}}
    b.x=N[q.i].x;b.y=N[q.i].y+500+n*200;b.z=N[q.i].z;b.yaw=b.pitch=b.roll=0;b.w=2.8;
    b.seg.push({lanes:null,rail:0});b.node();
    b.run(9,{rail:3});rows(a+5,3);
    s=b.curve(t*60,13);b.line(s+1,6,0);
    s=b.slope(14,-.45);rows(s+2,5);
    s=b.run(8);b.pads.push({i:s+1,k:0,q:1});b.line(s+5,2,0);
    s=b.curve(-t*75,16,{rail:t>0?1:2});b.line(s+2,9,t*.9);
    s=b.slope(12,.3);rows(s+2,4);
    s=b.curve(t*70,12);b.line(s+1,7,-t*.9);
    s=b.slope(12,-.4);rows(s+2,4);b.run(4);
    s=b.run(10,{rail:3});
    for(k=a;k<N.length;k++){N[k].a=a;N[k].b=N.length-1;N[k].m=q.i;N[k].th=th;}
    portals.push({i:q.i,M:mul(N[q.i].M,trans(q.x,2.1,0)),r:1.55,to:a+2,back:q.back,on:true});
    portals.push({i:s+7,M:mul(N[s+7].M,trans(0,1.7,0)),r:2.4,to:q.back,exit:true,on:true});
  });
  b.w=3;return portals;
}
export function portals(){
  var k,p,dx,dy,dz,M,x,y,z,v;
  for(k=0;k<L.portals.length;k++){p=L.portals[k];if(!p.on||abs(p.i-B.i)>6)continue;M=p.M;
    dx=B.x-M[12];dy=B.y-M[13];dz=B.z-M[14];x=dx*M[0]+dy*M[1]+dz*M[2];y=dx*M[4]+dy*M[5]+dz*M[6];z=dx*M[8]+dy*M[9]+dz*M[10];
    if(abs(z)>.75||x*x+y*y>p.r*p.r)continue;
    v=clamp(abs(B.vf)*.7,9,14);p.on=false;game.face=game.mainFace=1;game.spawnI=p.exit?p.to:p.back; /* a fall in there just brings you back to the level */
    place(p.to);var f=L.nodes[p.to].f;B.vx=f[0]*v;B.vy=f[1]*v;B.vz=f[2]*v;ctl.gesture=false;camSnap();flash();sfx.portal();
    burst(B.x,B.y,B.z,30,hex('#8df3ff'),5,1);toast(p.exit?'Back on track':'Bonus world!',1.2);return;}
}
function flash(){var f=$('fade');f.style.webkitTransition=f.style.transition='none';f.style.opacity=1;f.offsetWidth;f.style.webkitTransition=f.style.transition='opacity .5s';f.style.opacity=0;setTimeout(function(){f.style.webkitTransition=f.style.transition='';},520);}
export function mi(i){return L.nodes[i].m;}
/* floors the ball could be touching: its own path, plus the other one at a junction */
export function eachSeg(back,ahead,fn){
  var n=L.nodes[B.i],i,k,f;for(i=max(n.a,B.i-back);i<min(n.b,B.i+ahead);i++)fn(i);
  for(k=0;k<L.forks.length;k++){f=L.forks[k];
    if(n.a===0&&abs(B.i-f.j)<7)for(i=f.a;i<f.a+5;i++)fn(i);
    else if(n.a===f.a&&B.i-f.a<7)for(i=f.j-4;i<f.j+4;i++)fn(i);}
}
export function deckBelow(){
  var n=L.nodes[B.i],N=L.nodes,j,best=12,at=-1,d;
  for(j=max(n.a,B.i-110);j<=min(n.b-1,B.i+110);j++){if(abs(j-B.i)<8||!L.seg[j].lanes)continue;d=B.y-N[j].y;
    if(d>-.4&&d<best&&Math.pow(N[j].x-B.x,2)+Math.pow(N[j].z-B.z,2)<11){best=d;at=j;}}
  if(at>=0&&best<3)B.i=at;return at>=0;
}
export function junction(){
  var n=L.nodes[B.i],k,f,J,dx,dy,dz,x,z,p;
  for(k=0;k<L.forks.length;k++){f=L.forks[k];J=L.nodes[f.j];
    if(!(n.a===0&&abs(B.i-f.j)<5||n.a===f.a&&B.i-f.a<3))continue;
    dx=B.x-J.x;dy=B.y-J.y;dz=B.z-J.z;x=(dx*J.r[0]+dy*J.r[1]+dz*J.r[2])*f.side;z=dx*J.f[0]+dy*J.f[1]+dz*J.f[2];
    if(n.a===0&&x>3.15&&abs(z)<FW+.2&&dy>0){B.i=f.a;p=ctl.pushF;ctl.pushF=ctl.pushL*f.side;ctl.pushL=-p*f.side;game.mainFace=game.face;game.face=1;game.spawnI=f.j;}
    else if(n.a===f.a&&x<2.85){B.i=f.j;p=ctl.pushL;ctl.pushL=ctl.pushF*f.side;ctl.pushF=-p*f.side;game.face=game.mainFace;}
    else continue;
    cam.backT=0;ctl.flickDir=0;ctl.gesture=false;cam.swing=true;return;}
}
