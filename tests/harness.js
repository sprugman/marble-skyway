/* The game without its frame loop, opened up as window.G so a test can step it by hand.
   Two players live here: a careful bot that finds levels nobody could finish, and a sloppy one that shows how hard they are. */
import {game,cam,ctl} from '../src/state.js';
import {boot} from '../src/loop.js';
import {gl} from '../src/gl.js';
import {L} from '../src/level.js';
import {B} from '../src/physics.js';
import {PLAN} from '../src/plan.js';
import {PIECE} from '../src/pieces.js';
import {SKINS} from '../src/skins.js';
import {place,start,play,step} from '../src/flow.js';
import {camSnap} from '../src/camera.js';
import {render,stats} from '../src/render.js';
import {aim,down,move} from '../src/input.js';
import {toast} from '../src/hud.js';
import {cast,visited} from '../src/guests.js';
import '../src/hoppers.js';
import {MD} from '../src/models.js';

var G=window.G={cast:cast,visited:visited,B:B,PLAN:PLAN,PIECE:PIECE,SKINS:SKINS,game:game,cam:cam,ctl:ctl,gl:gl,stats:stats,start:start,play:play,step:step,render:render,aim:aim,down:down,move:move,
  get L(){return L;},get MD(){return MD;},
  /* drop the ball at node i, facing the finish */
  put:function(i){game.face=1;game.spawnI=i;place(i);cam.k=1;step(1/60);toast('');camSnap();},
  /* the piece of track the ball is on, and how far into it */
  where:function(){var m=L.map.filter(function(z){return z[0]<=B.i;}).pop()||[0,'start'];return {piece:m[1],at:B.i-m[0]};},
  /* make level n out of these pieces only */
  only:function(n,pieces){PLAN[n]=pieces;start(n);play();}
};

/* no surprise visitors unless a test asks for them, so that every run is the same */
G.pets=function(force,hop,solid,owls){cast.force=force;cast.hop=hop;cast.solid=solid;cast.owls=owls===undefined&&force?0:owls;};G.pets([],0);

/* the sideways place to aim for from here */
G.target=function(){
  var n=L.nodes[B.i],tx=0,best=1e9,nb=1e9,sb=-9,s,lim;
  function at(d){return L.seg[Math.max(n.a,Math.min(n.b-1,B.i+d))];}
  s=[3,5,7,9].map(at).find(function(z){return z&&z.lanes&&z.lanes.length>1&&z.mat!=='rail';})||at(3);
  if(s&&s.mat==='rail')return 0;
  if(s&&s.lanes)(s.box||s.lanes).forEach(function(l){var c=(l[0]+l[1])/2,d=Math.abs(c-B.lat)-(l[1]-l[0]);if(d<best){best=d;tx=c;}});
  lim=s&&s.box&&s.box.find(function(l){return tx>=l[0]&&tx<=l[1];});
  L.objs.forEach(function(o){
    var a=o.i-B.i,N=L.nodes[o.i],x;if(N.a!==n.a)return;
    if(o.slip){if(Math.abs(a)<7){sb=0;tx=0;}return;}
    if(o.solid){if(a>-1.4&&a<3.8&&a>sb){sb=a;tx=o.x;}return;}
    if(a<=0||a>7||a>nb)return;
    if(o.va!==undefined){if(a<6){nb=a;tx=o.va>0?-1.7:1.7;}}
    else if(o.v!==undefined){nb=a;tx=o.x>0?-2.2:2.2;}
    else if(o.g!==undefined){nb=a;tx=o.w>0?1.8:-1.8;}
    else if(o.t!==undefined){nb=a;x=(o.M[12]-N.M[12])*N.M[0]+(o.M[14]-N.M[14])*N.M[2];tx=x>0?x-1.9:x+1.9;}
  });
  if(sb<-8&&lim)tx=Math.max(lim[0]+.35,Math.min(lim[1]-.35,tx));
  return tx;
};

/* careful bot: steers about three times a second until the level is done or max seconds pass */
G.bot=function(max){
  var t=0,wait=0,falls=0,was='play',where={},tris=0,draws=0,e,w;
  while(game.mode!=='done'&&t<max){
    if((wait-=1/60)<=0&&game.mode==='play'){wait=.3;aim();if(B.vf<11)ctl.pushF=8;e=(G.target()-B.lat)*3.2-B.vl;if(Math.abs(e)>.6)ctl.pushL=Math.max(-8,Math.min(8,e));}
    step(1/60);t+=1/60;
    if(Math.round(t*60)%40===0){render();tris=Math.max(tris,stats.q);draws=Math.max(draws,stats.d);}
    if(game.mode==='dead'&&was!=='dead'){falls++;w=G.where().piece;where[w]=(where[w]||0)+1;}
    was=game.mode;
  }
  return {done:game.mode==='done',secs:Math.round(t),falls:falls,where:where,stuck:game.mode==='done'?'':G.where().piece,tris:tris,draws:draws,gl:gl.getError()};
};

/* sloppy player: sees the world 0.3s late and flicks with rough length and direction, through the real touch code */
G.sloppy=function(seed,max){
  var x=seed*7919+L.num*104729,now=1e6,t=0,falls=0,was='play',next=.5,side=false,q=[],hist=[],where={},real=Date.now,h,e,dx,dy,a,c,s,X,Y,f,i,w;
  function R(){x=(x*1103515245+12345)%2147483648;return x/2147483648;}
  function N(){return (R()+R()+R()-1.5)/1.5;}
  Date.now=function(){return now;};
  while(game.mode!=='done'&&t<max){
    hist.push({e:G.target()-B.lat,vl:B.vl,vf:B.vf});if(hist.length>18)hist.shift();
    if(t>=next&&game.mode==='play'&&!q.length){
      h=hist[0];e=h.e-h.vl*.35;dx=dy=0;
      if(Math.abs(e)>.9&&!(h.vf<5&&side))dx=Math.sign(e)*(70+45*Math.min(3,Math.abs(e))+50*N());else if(h.vf<9)dy=-(150+60*N());
      dx*=game.face;dy*=game.face;side=!!dx;
      if(dx||dy){a=N()*.3;c=Math.cos(a);s=Math.sin(a);X=dx*c-dy*s;Y=dx*s+dy*c;for(i=0;i<=5;i++)q.push([i,300+X*i/5,400+Y*i/5]);}
      next=t+.42+.15*R();
    }
    if(q.length){f=q.shift();if(f[0])move(f[1],f[2]);else down(f[1],f[2]);}
    step(1/60);t+=1/60;now+=16.67;
    if(game.mode==='dead'&&was!=='dead'){falls++;w=G.where().piece;where[w]=(where[w]||0)+1;}
    was=game.mode;
  }
  Date.now=real;
  return {done:game.mode==='done',secs:Math.round(t),falls:falls,where:where};
};

boot();
