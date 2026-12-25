/* Owls, here and there: on a checkpoint's flagpole, the beam a hammer hangs from, or the finish. They are only for show.
   One watches the ball come and turns its head right round to see it go; some would rather leave. Chosen afresh on each load. */
import {game} from './state.js';
import {abs,sin,cos,PI,hex,min,max,sqrt,lerp} from './util.js';
import {mul,trans,rot,scaleM} from './matrix.js';
import {WHITE} from './themes.js';
import {Mesh} from './mesh.js';
import {within,blob,sheet,tube,mix} from './shapes.js';
import {cast} from './guests.js';
import {sfx} from './sound.js';
import {L} from './level.js';
import {B} from './physics.js';
import {mi} from './paths.js';

/* back and belly, and the marks on each; face, the ring round it, eyes, beak; s is size, legs how far it stands up */
var KINDS={
  barn:{back:'#e0a552',mark:'#b9ac9c',belly:'#fff6e4',fleck:'#e8c48c',face:'#fffaf0',ring:'#c98a3e',eye:'#2a2026',beak:'#f3cfae',s:1,legs:.5},
  snowy:{back:'#fbfcff',mark:'#8f97a8',belly:'#ffffff',fleck:'#ccd3e0',face:'#ffffff',ring:'#e6ebf5',eye:'#ffd21f',beak:'#3a3d48',s:1.12,legs:0},
  horned:{back:'#8a5c38',mark:'#5a3a24',belly:'#e3c39a',fleck:'#96673f',face:'#d98f4e',ring:'#4a3022',eye:'#ffb81f',beak:'#3d3a40',s:1.12,legs:0},
  grey:{back:'#8b8f9a',mark:'#666a76',belly:'#d3d5db',fleck:'#8e929e',face:'#c3c6ce',ring:'#6d717d',eye:'#ffe04a',beak:'#f2c23a',s:1.2,legs:0},
  burrowing:{back:'#a87c50',mark:'#f1dfc0',belly:'#fbeed6',fleck:'#b98d5e',face:'#d6b184',ring:'#fff6e4',eye:'#ffdf2e',beak:'#dcc79a',s:.82,legs:2.2}
};
Object.keys(KINDS).forEach(function(n){var k=KINDS[n],c;for(c in k)if(typeof k[c]==='string')k[c]=hex(k[c]);k.name=n;});

/* Models face +z, feet at the origin, about 11 high. */
function body(m,k){
  var n=18;
  [-1,1].forEach(function(e){if(k.legs>1)tube(m,e*.95,0,.2,.32,.5,k.legs+.6,7,k.belly);for(var q=-1;q<2;q++)blob(m,e*.95+q*.42,.2,1+(q?0:.2),.3,.8,.8,1.7,k.name==='snowy'?WHITE:hex('#e8b45a'),.1,6);});
  within(m,mul(trans(0,k.legs,0),scaleM(1,1,.86)),function(){
    var P=[[0,0],[1.7,.25],[2.6,1.3],[2.95,2.5],[2.95,3.7],[2.7,4.9],[2.3,6],[1.8,6.9],[0,7.3]],q,y,j,a,r,front,f;
    m.lathe(P,n,function(j,c){return sin((c+.5)/n*2*PI)>.42?k.name==='horned'&&j%2||k.name==='grey'&&c%2?k.fleck:k.belly:k.back;},true,k.name==='snowy'?.3:.12);
    if(k.name!=='grey')for(q=0;q<(k.name==='barn'?26:44);q++){ /* speckles, evenly scattered; only the back for barred bellies */
      a=q*2.4;y=1.2+(q*.7549%1)*5;for(j=1;P[j+1][1]<y;)j++;f=(y-P[j][1])/(P[j+1][1]-P[j][1]);r=lerp(P[j][0],P[j+1][0],f);front=sin(a)>.42;
      if(!front||k.name!=='horned')within(m,mul(trans(cos(a)*r,y,sin(a)*r),rot(1,PI/2-a)),function(){blob(m,0,0,0,front?.2:.24,1,k.name==='barn'?1:1.35,.35,front?k.fleck:k.mark,.12,6,4);});}
  });
  within(m,mul(trans(0,k.legs+1.2,-1.9),rot(0,.35)),function(){m.box(0,-1.2,0,1.2,1.7,.22,k.back);m.box(0,-2.2,0,1.22,.22,.24,k.mark);});
}
function folded(m,k){[-1,1].forEach(function(e){within(m,mul(trans(e*2.55,k.legs+3.7,-.35),rot(2,e*.1)),function(){blob(m,0,0,0,1,.75,2.9,1.9,mix(k.back,k.mark,.16),.08,12);[-.9,.1,1.1].forEach(function(y,i){blob(m,e*.62,y-.6,.35-i*.2,.34,.5,1,1.2,k.mark,.1,6);});});});}
/* out along the wing from the shoulder, a row of feathers at a time */
function wing(m,k,e){
  function w(a,b,c,d,col){if(e>0)sheet(m,a,b,c,d,col,.16);else sheet(m,b,a,d,c,col,.16);}
  w([0,0,1.5],[e*5,.35,1.9],[e*5,.1,-1],[0,-.1,-1],k.back);w([e*5,.35,1.9],[e*9.6,.1,.6],[e*9,0,-1.2],[e*5,.1,-1],mix(k.back,k.mark,.25));
  for(var i=0;i<8;i++){var x=i*1.22,z=i<6?-3.1:-2.9+(i-5)*.35;w([e*x,-.1,-1],[e*(x+1.16),-.05,-1],[e*(x+1.1),-.2,z],[e*(x+.15),-.2,z],i%2?k.mark:mix(k.back,k.belly,.45));}
}
function eyes(m,k,fn){[-1,1].forEach(function(e){within(m,mul(trans(e*1.12,.12,2.12),rot(1,e*.24)),function(){fn(e);});});}
/* turned about its neck, which is at the origin */
function head(m,k){
  within(m,trans(0,1.7,0),function(){
    blob(m,0,0,0,2.6,1.1,.92,.95,k.back,k.name==='snowy'?.3:.12,16);
    if(k.name==='barn'){ /* a heart */
      [[k.ring,1.72,0],[k.face,1.5,.22]].forEach(function(q){[-1,1].forEach(function(e){within(m,mul(trans(e*.92,.3,1.62+q[2]),rot(2,-e*.5)),function(){blob(m,0,-.35,0,q[1],.92,1.16,.5,q[0],.4,14);});});});
    }else eyes(m,k,function(){within(m,mul(trans(0,0,-.35),rot(0,PI/2)),function(){
      m.lathe([[0,-.3],[1.62,-.3],[1.62,.05],[1.36,.24],[1.1,.36],[.84,.44],[0,.5]],18,function(j){return j<3?k.ring:k.name==='grey'&&j===4?k.ring:k.face;},false,.22);});});
    eyes(m,k,function(e){
      var b=k.name==='barn',r=b?.6:.88;blob(m,0,0,.22,r,1,1,.55,k.eye,b?.05:.45,14);if(!b)blob(m,-e*.08,0,.5,.52,1,1,.5,hex('#17141c'),0,12);blob(m,.2,.26,b?.52:.74,.17,1,1,.5,WHITE,1,7);});
    within(m,trans(0,-.62,2.5),function(){m.lathe([[0,-.75],[.24,-.35],[.4,.12],[.26,.5],[0,.6]],8,k.beak,true,.15);});
    if(k.name==='horned')[-1,1].forEach(function(e){within(m,mul(trans(e*1.55,1.55,.5),rot(2,-e*.42)),function(){m.lathe([[.72,0],[.55,.8],[0,2.3]],7,function(j,c){return c%7===1||c%7===2?k.face:k.ring;},false,.1);});});
    if(k.name==='burrowing'||k.name==='horned')[-1,1].forEach(function(e){within(m,mul(trans(e*1.15,1.36,2),rot(2,e*.1)),function(){blob(m,0,0,0,1,1.05,.24,.5,k.name==='horned'?k.belly:k.ring,.35,9);});}); /* raised brows, for a kind look */
    if(k.name==='grey'||k.name==='horned')[-1,1].forEach(function(e){blob(m,e*.62,-1.5,1.95,.62,1.15,.5,.6,WHITE,.35,8);}); /* a white bow tie */
    if(k.name==='snowy')for(var i=0;i<9;i++)blob(m,sin(i*2.1)*1.5,1.55+.55*cos(i*1.7),-.3+cos(i*2.1)*.9,.2,1,.6,1,k.mark,.1,5);
  });
}
function lids(m,k){within(m,trans(0,1.7,0),function(){eyes(m,k,function(){var r=k.name==='barn'?.66:.98;blob(m,0,0,.26,r,1,1,.64,mix(k.face,k.back,.3),.2,12);m.box(0,-.25,.26+r*.6,r*.6,.07,.06,mix(k.ring,[.15,.1,.12],.6));});});}

var made={};
function partsOf(k){
  function part(fn,e){var m=new Mesh();fn(m,k,e);return m.done();}
  return made[k.name]||(made[k.name]={body:part(body),folded:part(folded),head:part(head),lids:part(lids),left:part(wing,-1),right:part(wing,1)});
}
/* calls draw(part, matrix) for one on the wing at M, flying towards +z; q is how far it has gone from standing to flying */
function aloft(k,M,t,q,each){
  var flap=(.55*sin(t*9)+.2)*min(1,max(.35,1.25-abs(t%3.4-1.7)*.6)),A=mul(M,mul(trans(0,(k.legs+4)*(1-q)+4*q,0),mul(rot(0,1.15*q),trans(0,-k.legs-4,0))));
  each('body',A);each('head',mul(A,mul(trans(0,k.legs+6.7,.2),rot(0,-1.15*q))));
  [-1,1].forEach(function(e){each(e<0?'left':'right',mul(M,mul(trans(e*1.8,5.2,1.5),rot(2,e*flap))));});
}

/* ---- on the track ---- */
var SIZE=.165,WATCH=42; /* how near the ball is, in nodes, when they take an interest */

/* everywhere on the main path that one could sit */
function perches(b){
  var list=[];
  b.checks.forEach(function(c){if(!c.hide)[-1,1].forEach(function(e){list.push({i:c.i,x:e*2.85,y:3.2});});});
  b.bake.forEach(function(o){if(o.k==='gantry')[-1,1].forEach(function(e){list.push({i:o.i,x:e*(o.w+.5),y:6.44});});if(o.k==='finish')[-1,1].forEach(function(e){list.push({i:o.i,x:e*1.9,y:5.46});});});
  return list.filter(function(p){return p.i<=L.fin&&p.i>14;});
}
/* most levels have none */
export function owls(b){
  if(cast.owls===0)return [];
  var r=Math.random,q=r(),n=cast.owls!==undefined?cast.owls:q<.1?2:q<.4?1:0,free=perches(b),names=Object.keys(KINDS),list=[],p;
  while(list.length<n&&free.length&&names.length){
    p=free.splice(Math.floor(r()*free.length),1)[0];free=free.filter(function(o){return abs(o.i-p.i)>40;});
    list.push({i:p.i,k:KINDS[names.splice(Math.floor(r()*names.length),1)[0]],side:p.x<0?-1:1,s:0,t:r()*9,shy:r()<.4,M:mul(L.nodes[p.i].M,trans(p.x,p.y,0))});
  }
  return list;
}
/* s: 0 sitting, 1 flying off, 2 gone */
export function moveOwls(dt){
  L.owls.forEach(function(o){
    var d=o.i-mi(B.i);o.t+=dt;
    if(!o.said&&d<24&&d>0&&game.mode==='play'){o.said=true;sfx.hoot(o.k.s);}
    if(o.s===0&&o.shy&&d<11&&d>0&&game.mode==='play'){o.s=1;o.t=0;}
    if(o.s===1&&o.t>5)o.s=2;
  });
}
export function eachOwl(draw){
  L.owls.forEach(function(o){
    var k=o.k,M=o.M,p=partsOf(k),z=SIZE*k.s,t=o.t,S,H,dx,dy,dz,x,y,w,far=abs(o.i-mi(B.i)),turn,q;
    if(o.s>1||far>80&&!o.s)return;
    if(o.s){ /* up, round, and away over the track ahead */
      q=min(1,t/.7);q=q*q*(3-2*q);turn=o.side*lerp(0,PI*.84,q);
      S=mul(M,mul(trans(o.side*(2.2*t+.5*t*t),1.5*q+1.5*t,-(6*t+3.2*t*t)*q),mul(rot(1,turn),scaleM(z,z,z))));
      aloft(k,S,t,q,function(name,A){draw(p[name],A);});return;
    }
    S=mul(M,scaleM(z,z,z));dx=B.x-M[12];dy=B.y-M[13];dz=B.z-M[14];
    x=M[0]*dx+M[1]*dy+M[2]*dz;y=M[4]*dx+M[5]*dy+M[6]*dz;w=M[8]*dx+M[9]*dy+M[10]*dz;
    q=min(1,max(0,(WATCH-far)/12));
    H=mul(S,mul(trans(0,k.legs+6.7,.2),mul(rot(1,Math.atan2(x,w)*q+(1-q)*.9*sin(t*.5)),mul(rot(0,-max(-.62,Math.atan2(y,sqrt(x*x+w*w)))*q),rot(2,.34*sin(t*.8)*max(0,sin(t*.37)))))));
    draw(p.body,S);draw(p.folded,S);draw(p.head,H);if(t%4.3<.16||t%8.6>8.3)draw(p.lids,H);
  });
}

/* ---- far away ---- */
/* one going round the sky of the scene s; go(seconds) is where, nose along +x */
export function skyOwl(s,name,go,size){
  var k=KINDS[name];
  [['body',body],['head',head],['left',wing,-1],['right',wing,1]].forEach(function(q){
    s.add(function(m){q[1](m,k,q[2]);},null,function(t){var out;aloft(k,mul(go(t),mul(rot(1,PI/2),scaleM(size,size,size))),t*.5,1,function(n,M){if(n===q[0])out=M;});return out;});});
}
/* owls that grew out of the ground as leaves, after Magritte's Companions of Fear */
export function leafOwls(m){
  var a=hex('#5f9a4a'),b=hex('#7fb85e'),c=hex('#457a3c');
  function leaf(x,z,h,w,lean,col){within(m,mul(trans(x,0,z),mul(rot(1,Math.atan2(x,z)),rot(0,lean))),function(){sheet(m,[-w*.3,0,0],[0,0,w*.3],[0,h*.55,w*.42],[-w,h*.5,0],col,.12);sheet(m,[0,0,w*.3],[w*.3,0,0],[w,h*.5,0],[0,h*.55,w*.42],mix(col,WHITE,.1),.12);
    sheet(m,[-w,h*.5,0],[0,h*.55,w*.42],[0,h,0],[0,h,0],col,.12);sheet(m,[0,h*.55,w*.42],[w,h*.5,0],[0,h,0],[0,h,0],mix(col,WHITE,.1),.12);});}
  [[-20,0,1.05,.16],[4,-7,1.4,-.1],[25,3,.95,-.22]].forEach(function(q,i){
    within(m,mul(trans(q[0],0,q[1]),scaleM(q[2],q[2],q[2])),function(){
      m.lathe([[1.6,0],[3.4,8],[8,17],[10,28],[9.4,39],[10.6,47],[9,55],[0,59]],14,function(j,k){return (k>>1)%2?a:mix(a,b,.55);},true,.12);
      [-1,1].forEach(function(e){within(m,mul(trans(e*6.5,53,1),rot(2,-e*.36)),function(){m.lathe([[3.4,0],[2.6,4],[0,12]],6,c,false,.1);});
        blob(m,e*4.1,47.5,7.6,4.6,1,1,.45,mix(b,WHITE,.35),.25,14);blob(m,e*4.1,47.5,9,2.7,1,1,.5,hex('#f6d64a'),.45,12);blob(m,e*3.9,47.5,10,1.5,1,1,.5,hex('#1c2418'),0,9);blob(m,e*3.9+.6,48.3,10.6,.5,1,1,.5,WHITE,1,6);
        within(m,mul(trans(e*9,29,0),rot(2,e*.07)),function(){blob(m,0,0,0,1,2.4,13,7,c,.1,10);});});
      within(m,trans(0,43,9.4),function(){m.lathe([[0,-3],[1.4,0],[0,2.6]],7,hex('#d9b64a'),false,.15);});
    });
    for(var j=0;j<5;j++)within(m,trans(q[0],0,q[1]),function(){leaf(sin(j*1.26+i)*5,cos(j*1.26+i)*5,20+j%3*5,5.5,.55,j%2?b:c);});
  });
}
