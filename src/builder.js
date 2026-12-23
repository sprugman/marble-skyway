/* lays track */
import {clamp,cos,sin,PI,lerp,abs} from './util.js';
import {cross,at} from './matrix.js';
import {curl} from './pieces.js';

/* A level is a path of nodes one unit apart. Segment i joins node i to i+1 and
   carries the solid lanes there (null over a gap). Objects sit in a node's frame:
   x = right, y = up, z = back towards the start. */
export var TH=.55,RAILW=.24,RAILH=.45,R=.5,G=24;
export function rng(seed){var s=seed*7919%2147483646+1;return function(){s=s*16807%2147483647;return s/2147483647;};}
export function Builder(num,salt){
  this.nodes=[];this.seg=[];this.objs=[];this.coins=[];this.spots=[];this.checks=[];this.props=[];this.pads=[];this.bake=[];this.forks=[];this.chests=[];this.warps=[];this.map=[];
  this.x=this.y=this.z=0;this.yaw=0;this.pitch=0;this.roll=0;this.w=3;this.rnd=rng(num+(salt||0)*1013);this.ext={};this.style='check';
  this.d=clamp((num-1)*.07,0,1);this.node();
}
Builder.prototype={
  i:function(){return this.nodes.length-1;},
  node:function(){
    var cy=cos(this.yaw),sy=sin(this.yaw),cp=cos(this.pitch),sp=sin(this.pitch),f=[sy*cp,sp,-cy*cp],r=[cy,0,sy],u=cross(r,f),c=cos(this.roll),s=sin(this.roll);
    r=[r[0]*c-u[0]*s,r[1]*c-u[1]*s,r[2]*c-u[2]*s];u=cross(r,f);
    this.nodes.push({x:this.x,y:this.y,z:this.z,f:f,r:r,u:u,yaw:this.yaw,k:0,M:[r[0],r[1],r[2],0,u[0],u[1],u[2],0,-f[0],-f[1],-f[2],0,this.x,this.y,this.z,1]});
  },
  step:function(lanes,rail,dyaw,pitch,roll,dy){
    var y=this.yaw+dyaw/2,p=(this.pitch+pitch)/2;if(!lanes)p=0;
    var g={lanes:lanes,rail:rail||0,st:this.style},e;for(e in this.ext)g[e]=this.ext[e];this.seg.push(g);this.nodes[this.i()].k=dyaw;
    this.x+=sin(y)*cos(p);this.y+=sin(p)+(dy||0);this.z-=cos(y)*cos(p);
    this.yaw+=dyaw;this.pitch=pitch;this.roll=roll;this.node();
  },
  full:function(){return [[-this.w,this.w]];},
  /* run fn with extra properties on every segment it lays (st surface, mat feel, nop no pillars, ...) */
  using:function(e,fn){var old=this.ext,k,n={};for(k in old)n[k]=old[k];for(k in e)n[k]=e[k];this.ext=n;fn(this);this.ext=old;},
  /* n segments whose lanes follow fn(0..1), so edges can taper and wander; turn = total bend in degrees */
  widths:function(n,fn,o){o=o||{};var s=this.i(),k,q=this;for(k=0;k<n;k++)this.using({to:fn((k+1)/n)},function(){q.step(fn(k/n),o.rail,(o.turn||0)*PI/180/n,0,0);});return s;},
  taper:function(w,o){var a=this.w;this.widths(3,function(t){var x=lerp(a,w,t);return [[-x,x]];},o);this.w=w;},
  /* half-pipe: th0..th1 is how far the sides curl up; o.turn bends it, o.pitch tilts it */
  pipe:function(n,th0,th1,o){o=o||{};var s=this.i(),k,q=this;for(k=0;k<n;k++)this.using({prof:curl(lerp(th0,th1,k/n)),prof2:curl(lerp(th0,th1,(k+1)/n)),mat:'pipe',nop:true},
    function(){q.step([[-2.4,2.4]],0,(o.turn||0)*PI/180/n,o.pitch||0,0);});return s;},
  run:function(n,o){o=o||{};for(var k=0;k<n;k++)this.step(o.lanes||this.full(),o.rail,0,0,0);return this.i()-n;},
  curve:function(deg,rad,o){o=o||{};var a=deg*PI/180,n=Math.round(abs(a)*rad),k,s=this.i(),b=o.bank===undefined?.16:o.bank;
    for(k=0;k<n;k++)this.step(o.lanes||this.full(),o.rail,a/n,0,(a>0?b:-b)*sin(PI*(k+1)/n));return s;},
  slope:function(n,p,o){o=o||{};var s=this.i(),k;for(k=0;k<n;k++)this.step(this.full(),o.rail,0,p*sin(PI*(k+1)/n),0);return s;},
  kick:function(n,p,o){o=o||{};var s=this.i(),k;for(k=0;k<n;k++)this.step(this.full(),o.rail,0,p*(k+1)/n,0);return s;},
  gap:function(n,drop,end){var s=this.i(),k;for(k=0;k<n;k++)this.step(null,0,0,k===n-1?end||0:0,0,-drop/n);return s;},
  /* mirror image of kick, placed after a gap: lands you softly, launches you on the way back */
  land:function(n,p){var s=this.i(),k;for(k=0;k<n;k++)this.step(this.full(),0,0,-p*(n-1-k)/n,0);return s;},
  coin:function(i,x,y){if(this.nodes[i]){var p=at(this.nodes[i].M,x,y===undefined?.75:y,0);this.coins.push({x:p[0],y:p[1],z:p[2],i:i,on:true});}},
  line:function(i,n,fn,gap){gap=gap||2;for(var k=0;k<n;k++)this.coin(i+k*gap,typeof fn==='function'?fn(k):fn||0);},
  spot:function(i,x,y){this.spots.push({i:i,x:x,y:y===undefined?.95:y});},
  turn:function(){return this.yaw>.5?-1:this.yaw<-.5?1:this.rnd()<.5?-1:1;}
};
