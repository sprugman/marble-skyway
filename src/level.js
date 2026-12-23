/* puts a level together */
import {game} from './state.js';
import {min,sqrt,clamp} from './util.js';
import {gl} from './gl.js';
import {at,dot,norm,cross,mul,trans,rot} from './matrix.js';
import {THEMES} from './themes.js';
import {models} from './models.js';
import {rng,Builder} from './builder.js';
import {PIECE} from './pieces.js';
import {planFor} from './plan.js';
import {sidePaths,warpPaths} from './paths.js';
import {rack,prop,selfHit} from './props.js';
import {bakeTrack} from './bake.js';
import {B} from './physics.js';

export var L=null; /* current level */
export function theme(){return L.nodes[B.i].th||game.theme;}
export function makeLevel(num){
  game.theme=THEMES[(num-1)%THEMES.length];models();
  if(L)L.chunks.forEach(function(c){gl.deleteBuffer(c.b);});
  var b,plan=planFor(num),i,k,s,r=rng(num*13+5),salt=0,LOOKS=['check','stripes','rows','chev','diag'];
  do{b=new Builder(num,salt);
  b.run(8,{rail:3});b.run(9);b.seg[0].wall=true;b.checks.push({i:7,on:true,hide:true});
  if(num>1)b.style=LOOKS[Math.floor(b.rnd()*5)];
  plan.forEach(function(p){if(p==='CHECK'){b.style=LOOKS[(LOOKS.indexOf(b.style)+1+Math.floor(b.rnd()*4))%5];s=b.run(6);b.checks.push({i:s+2,on:false});}else{s=b.style;b.map.push([b.i(),p]);PIECE[p](b);b.style=s;}});
  b.run(3);var fin=b.i();b.bake.push({i:fin,k:'finish',w:3});
  b.run(6,{rail:3});b.pads.push({i:fin+3,k:0,q:1});b.w=3;b.run(12,{rail:3});b.w=4;b.run(20);
  var pinI=b.i()-12,g=rack(b,pinI,'pin'),row,c;g.sway=num<2?0:min(.5+num*.15,1.6);
  for(row=0;row<4;row++)for(c=0;c<=row;c++)g.list.push(prop((c-row/2)*1.12,.8,-row*.97));
  b.style='check';var mainEnd=b.i(),forks=sidePaths(b),gates=warpPaths(b,num);
  }while(selfHit(b)&&++salt<8);
  /* three gems, one from each third of the course */
  var gems=[],n=b.spots.length;for(i=0;i<3;i++){s=b.spots[min(n-1,Math.floor((i+.2+r()*.6)*n/3))];c=at(b.nodes[s.i].M,s.x,s.y,0);gems.push({x:c[0],y:c[1],z:c[2],i:s.i,on:true});}
  b.coins=b.coins.filter(function(c){return gems.every(function(g){return Math.pow(c.x-g.x,2)+Math.pow(c.y-g.y,2)+Math.pow(c.z-g.z,2)>1.4;});});
  L={num:num,nodes:b.nodes,seg:b.seg,objs:b.objs,coins:b.coins,gems:gems,checks:b.checks,props:b.props,pads:b.pads,pins:g,fin:fin,end:mainEnd,forks:forks,chests:b.chests,portals:gates,chunks:[],deco:[],speed:13.5+b.d*1.5,d:b.d,map:b.map,salt:salt};
  /* precompute a box per segment for collisions */
  for(i=0;i<L.seg.length;i++){s=L.seg[i];var A=L.nodes[i],Z=L.nodes[i+1],f=[Z.x-A.x,Z.y-A.y,Z.z-A.z],len=sqrt(dot(f,f));f=norm(f);
    var rr=[A.r[0]+Z.r[0],A.r[1]+Z.r[1],A.r[2]+Z.r[2]],o=dot(rr,f);rr=norm([rr[0]-f[0]*o,rr[1]-f[1]*o,rr[2]-f[2]*o]);var u=norm(cross(rr,f));
    s.M=[rr[0],rr[1],rr[2],0,u[0],u[1],u[2],0,-f[0],-f[1],-f[2],0,(A.x+Z.x)/2,(A.y+Z.y)/2,(A.z+Z.z)/2,1];s.h=len/2;s.ly=s.ly||0;
    s.box=s.lanes&&s.to?s.lanes.map(function(l,j){return [(l[0]+s.to[j][0])/2,(l[1]+s.to[j][1])/2];}):s.lanes;
    if(s.prof)s.strips=s.prof.slice(1).map(function(q,j){var P=s.prof[j],P2=s.prof2[j],q2=s.prof2[j+1],ax=(P[0]+P2[0])/2,ay=(P[1]+P2[1])/2,bx=(q[0]+q2[0])/2,by=(q[1]+q2[1])/2,w=sqrt((bx-ax)*(bx-ax)+(by-ay)*(by-ay));
      return {w:w/2,M:mul(s.M,mul(trans((ax+bx)/2,(ay+by)/2,0),rot(2,Math.atan2(by-ay,bx-ax))))};});}
  bakeTrack(b);
  /* clouds and balloons, kept clear of the track */
  function clear(x,z,d){for(var j=0;j<L.nodes.length;j+=3)if(Math.pow(L.nodes[j].x-x,2)+Math.pow(L.nodes[j].z-z,2)<d*d)return false;return true;}
  for(i=-10;i<mainEnd+60;i+=6){k=L.nodes[clamp(i,0,mainEnd)];var over=i-clamp(i,0,mainEnd),isB=(i+10)%42===12,sd=r()<.5?-1:1,dist=isB?15+r()*16:16+r()*46,
      x=k.x+k.f[0]*over+k.r[0]*sd*dist,z=k.z+k.f[2]*over+k.r[2]*sd*dist;
    if(clear(x,z,isB?11:14))L.deco.push({m:isB?'balloon'+Math.floor(r()*3):'cloud',x:x,y:k.y+(isB?-3+r()*9:-19+r()*17),z:z,a:r()*6,s:isB?1:.8+r()*1.3,p:r()*6});}
  L.portals.forEach(function(p){if(p.exit)return;var A=L.nodes[p.to].a,Z=L.nodes[p.to].b,n;for(i=A;i<Z+40;i+=5){n=L.nodes[min(i,Z)];var q=i-min(i,Z),sd=r()<.5?-1:1,D=17+r()*34,isB=i%20===0;
    x=n.x+n.f[0]*q+n.r[0]*sd*D;z=n.z+n.f[2]*q+n.r[2]*sd*D;for(k=A;k<=Z;k+=3)if(Math.pow(L.nodes[k].x-x,2)+Math.pow(L.nodes[k].z-z,2)<190)break;
    if(k>Z)L.deco.push({m:isB?'balloon'+Math.floor(r()*3):'cloud',x:x,y:n.y+(isB?r()*7-1:r()*15-16),z:z,a:r()*6,s:isB?1:.8+r()*1.2,p:r()*6});}});
}
