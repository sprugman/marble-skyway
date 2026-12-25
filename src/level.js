/* puts a level together */
import {game} from './state.js';
import {min,sqrt,clamp} from './util.js';
import {gl} from './gl.js';
import {at,dot,norm,cross,mul,trans,rot} from './matrix.js';
import {themeFor} from './themes.js';
import {prepare} from './backdrop.js';
import {guests} from './guests.js';
import {hoppers} from './hoppers.js';
import {owls} from './owls.js';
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
  var r=rng(num*13+5),salt=0,b,ends,gems;
  game.theme=themeFor(num);models();
  if(L)L.chunks.forEach(function(c){gl.deleteBuffer(c.b);});
  /* if the track runs into itself, lay it again with other random turns */
  do{b=new Builder(num,salt);ends=layTrack(b,num);}while(selfHit(b)&&++salt<8);
  gems=placeGems(b,r);
  L={num:num,nodes:b.nodes,seg:b.seg,objs:b.objs,coins:b.coins,gems:gems,checks:b.checks,props:b.props,pads:b.pads,pins:ends.pins,fin:ends.fin,end:ends.end,
    forks:ends.forks,chests:b.chests,portals:ends.portals,chunks:[],deco:[],speed:13.5+b.d*1.5,d:b.d,map:b.map,salt:salt};
  L.seg.forEach(collisionBoxes);
  bakeTrack(b);
  decorate(r);
  var worlds=L.portals.filter(function(p){return !p.exit;}).map(function(p){return L.nodes[p.to].th;}).concat(game.theme);
  worlds.forEach(function(T){T.guests=guests(num,T);});prepare(worlds);
  L.cats=hoppers(num,game.theme.guests);L.owls=owls(b);
}

var LOOKS=['check','stripes','rows','chev','diag'];
/* start, planned pieces, finish, bowling lane, then side quests and bonus worlds */
function layTrack(b,num){
  var fin,end,pins,row,k,s;
  b.run(8,{rail:3});b.run(9);b.seg[0].wall=true;b.checks.push({i:7,on:true,hide:true});
  if(num>1)b.style=LOOKS[Math.floor(b.rnd()*5)];
  planFor(num).forEach(function(p){
    if(p==='CHECK'){ /* checkpoints also change the pattern */
      b.style=LOOKS[(LOOKS.indexOf(b.style)+1+Math.floor(b.rnd()*4))%5];
      s=b.run(6);b.checks.push({i:s+2,on:false});
    }else{s=b.style;b.map.push([b.i(),p]);PIECE[p](b);b.style=s;}
  });
  b.run(3);fin=b.i();b.bake.push({i:fin,k:'finish',w:3});
  b.run(6,{rail:3});b.pads.push({i:fin+3,k:0,q:1});b.w=3;b.run(12,{rail:3});b.w=4;b.run(20);
  pins=rack(b,b.i()-12,'pin');pins.sway=num<2?0:min(.5+num*.15,1.6);
  for(row=0;row<4;row++)for(k=0;k<=row;k++)pins.list.push(prop((k-row/2)*1.12,.8,-row*.97));
  b.style='check';end=b.i();
  return {fin:fin,end:end,pins:pins,forks:sidePaths(b),portals:warpPaths(b,num)};
}

/* three gems, one from each third of the course; coins that would touch them go */
function placeGems(b,r){
  var gems=[],n=b.spots.length,i,s,c;
  for(i=0;i<3;i++){s=b.spots[min(n-1,Math.floor((i+.2+r()*.6)*n/3))];c=at(b.nodes[s.i].M,s.x,s.y,0);gems.push({x:c[0],y:c[1],z:c[2],i:s.i,on:true});}
  b.coins=b.coins.filter(function(c){return gems.every(function(g){return Math.pow(c.x-g.x,2)+Math.pow(c.y-g.y,2)+Math.pow(c.z-g.z,2)>1.4;});});
  return gems;
}

/* Work out what the ball collides with on segment i: M is a frame at its middle, h half its length, box the lanes as
   they are half way along, and strips the nine flat pieces that make up a pipe. */
function collisionBoxes(s,i){
  var A=L.nodes[i],Z=L.nodes[i+1],f=[Z.x-A.x,Z.y-A.y,Z.z-A.z],len=sqrt(dot(f,f)),r=[A.r[0]+Z.r[0],A.r[1]+Z.r[1],A.r[2]+Z.r[2]],o,u;
  f=norm(f);o=dot(r,f);r=norm([r[0]-f[0]*o,r[1]-f[1]*o,r[2]-f[2]*o]);u=norm(cross(r,f));
  s.M=[r[0],r[1],r[2],0,u[0],u[1],u[2],0,-f[0],-f[1],-f[2],0,(A.x+Z.x)/2,(A.y+Z.y)/2,(A.z+Z.z)/2,1];
  s.h=len/2;s.ly=s.ly||0;
  s.box=s.lanes&&s.to?s.lanes.map(function(l,j){return [(l[0]+s.to[j][0])/2,(l[1]+s.to[j][1])/2];}):s.lanes;
  if(s.prof)s.strips=s.prof.slice(1).map(function(q,j){
    var p=s.prof[j],p2=s.prof2[j],q2=s.prof2[j+1],ax=(p[0]+p2[0])/2,ay=(p[1]+p2[1])/2,bx=(q[0]+q2[0])/2,by=(q[1]+q2[1])/2;
    return {w:sqrt((bx-ax)*(bx-ax)+(by-ay)*(by-ay))/2,M:mul(s.M,mul(trans((ax+bx)/2,(ay+by)/2,0),rot(2,Math.atan2(by-ay,bx-ax))))};
  });
}

/* clouds, balloons or whatever this world has instead, on both sides of the main path and the bonus worlds, kept clear of the track */
function decorate(r){
  var end=L.end,i,n,over,balloon,side,dist,x,z;
  function pick(th){var l=balloon?th.near.high:th.near.low;return l[Math.floor(r()*l.length)];}
  /* no node from a to b, looking at every third, is within sqrt(d2) */
  function clear(a,b,x,z,d2){for(var j=a;j<=b;j+=3)if(Math.pow(L.nodes[j].x-x,2)+Math.pow(L.nodes[j].z-z,2)<d2)return false;return true;}
  for(i=-10;i<end+60;i+=6){
    n=L.nodes[clamp(i,0,end)];over=i-clamp(i,0,end); /* carry on past both ends */
    balloon=(i+10)%42===12;side=r()<.5?-1:1;dist=balloon?15+r()*16:16+r()*46;
    x=n.x+n.f[0]*over+n.r[0]*side*dist;z=n.z+n.f[2]*over+n.r[2]*side*dist;
    if(clear(0,L.nodes.length-1,x,z,balloon?121:196))
      L.deco.push({m:pick(game.theme),x:x,y:n.y+(balloon?-3+r()*9:-19+r()*17),z:z,a:r()*6,s:balloon?1:.8+r()*1.3,p:r()*6});
  }
  L.portals.forEach(function(p){
    if(p.exit)return;
    var a=L.nodes[p.to].a,b=L.nodes[p.to].b;
    for(i=a;i<b+40;i+=5){
      n=L.nodes[min(i,b)];over=i-min(i,b);side=r()<.5?-1:1;dist=17+r()*34;balloon=i%20===0;
      x=n.x+n.f[0]*over+n.r[0]*side*dist;z=n.z+n.f[2]*over+n.r[2]*side*dist;
      if(clear(a,b,x,z,190))
        L.deco.push({m:pick(L.nodes[a].th),x:x,y:n.y+(balloon?r()*7-1:r()*15-16),z:z,a:r()*6,s:balloon?1:.8+r()*1.2,p:r()*6});
    }
  });
}
