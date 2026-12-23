/* turns a level into meshes */
import {game} from './state.js';
import {clamp,min,abs,hex,lerp,max,sqrt,shade,PI} from './util.js';
import {norm,trans,mul,rot} from './matrix.js';
import {Mesh} from './mesh.js';
import {WOOD,WHITE,DARK} from './themes.js';
import {SCENERY} from './scenery.js';
import {TH,RAILW,RAILH} from './builder.js';
import {L} from './level.js';

/* rainbow colour at h, which repeats every 1 */
export function hue(h){h=(h%1+1)%1*6;function c(n){var k=(n+h)%6;return .35+.65*(1-clamp(min(k,4-k),0,1));}return [c(5),c(3),c(1)].map(function(v){return 1.35-v;});}
/* How each surface is coloured: tile k of n across, at segment i */
var MIX={
  check:function(i,k){return (i+k)&1?game.theme.a:game.theme.b;},stripes:function(i,k){return k&1?game.theme.a:game.theme.b;},rows:function(i){return i%4<2?game.theme.a:game.theme.b;},
  chev:function(i,k,n){return (i+Math.floor(abs(k-(n-1)/2)))%4<2?game.theme.a:game.theme.b;},diag:function(i,k){return (i+k)%4<2?game.theme.a:game.theme.b;},
  rainbow:function(i,k){var c=hue(i*.045);return k&1?c:[c[0]*.82+.18,c[1]*.82+.18,c[2]*.82+.18];},planks:function(i,k){return WOOD[(i*7+(k>>2))%3];},
  ice:function(i,k){return (i*5+k*3)%7<2?hex('#ffffff'):(i+k)&1?hex('#cdf1ff'):hex('#b3e6fb');},grass:function(i,k){return (i+k)&1?hex('#79cf56'):hex('#6cc04b');},steel:function(){return hex('#dfe6f2');},
  gravel:function(i,k){return (i*3+k*5)%4<2?hex('#d8c7a6'):hex('#cbb791');},honey:function(i,k){return [hex('#e8930c'),hex('#f0a01c'),hex('#dd8404')][(i*5+k*7)%3];},
  carpet:function(i,k,n){var c=abs(k-(n-1)/2);return c>n/2-1.1?hex('#f6d27a'):(i+Math.round(c))%4===0?hex('#f6d27a'):(i+Math.round(c))%4===2?hex('#8f1d4a'):hex('#c62a55');}};
/* rim and side colours, for surfaces that don't take them from the theme */
var EDGE={planks:['#a8672b','#7c4a1e'],ice:['#7fd0f2','#4fa6d6'],grass:['#5aac3d','#8a5a33'],steel:['#dfe6f2','#7e8aa3'],rainbow:['#ffffff','#5a4fd0'],gravel:['#a8926a','#86714d'],honey:['#ffc23a','#b96a00'],carpet:['#e9b949','#7d1740']};
for(var ek in EDGE)EDGE[ek]=EDGE[ek].map(hex);
/* the node a share t of the way from A to Z */
function between(A,Z,t){function m(a,b){return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];}return {x:lerp(A.x,Z.x,t),y:lerp(A.y,Z.y,t),z:lerp(A.z,Z.z,t),r:norm(m(A.r,Z.r)),u:norm(m(A.u,Z.u)),M:A.M};}
var CHUNK=36; /* segments per mesh, so that track out of sight can be skipped */

/* The whole level as meshes in L.chunks. Side quests and bonus worlds never share a chunk with the main path. */
export function bakeTrack(b){
  var N=L.nodes,main=game.theme,i,from,to;
  for(i=0;i<N.length;i=N[i].b+1)for(from=i;from<=N[i].b;from+=CHUNK){
    to=min(from+CHUNK,N[i].b+1);
    game.theme=N[i].th||main;
    bakeChunk(b,from,to);
  }
  game.theme=main;
}

/* segments from..to-1 and everything standing on them */
function bakeChunk(b,from,to){
  var m=new Mesh(),i;
  function here(o){return o.i>=from&&o.i<to;}
  function each(list,fn){list.filter(here).forEach(function(o){fn(m,o,L.nodes[o.i]);m.m=null;});}
  for(i=from;i<to;i++)if(L.seg[i]&&L.seg[i].lanes)bakeSegment(m,i);
  each(L.pads,function(m,p,node){(p.k?bouncePad:boostPad)(m,p.q<0?mul(node.M,rot(1,PI)):node.M);});
  each(L.checks,flagPoles);
  each(b.bake,function(m,o,node){SCENERY[o.k](m,o,node);});
  if(m.v.length)L.chunks.push(m.done());
}

function bakeSegment(m,i){
  var s=L.seg[i],A=L.nodes[i],Z=L.nodes[i+1],A1=A,Z1=Z;
  if(s.gap){A1=between(A,Z,.09);Z1=between(A,Z,.91);}
  if(s.prof)bakePipe(m,s,A1,Z1,i);
  else if(!s.rope)s.lanes.forEach(function(lane,k){bakeLane(m,s,A1,Z1,i,lane,s.to?s.to[k]:lane);}); /* rickety() draws rope bridges */
  if(s.mat==='rail'&&i%2===0){m.m=A.M;m.box(0,-.2,0,.95,.08,.14,hex('#6a4a34'));m.m=null;} /* sleepers */
  if(s.wall){m.m=A.M;m.box(0,.4,-.2,3,.4,.2,game.theme.rim);m.box(0,.82,-.2,3,.03,.2,WHITE);m.m=null;}
  if(i%16===8&&!s.nop&&s.lanes.length===1&&abs(A.r[1])<.3){ /* pillar */
    m.m=trans(A.x,A.y,A.z);m.lathe([[1.1,-44],[.55,-9],[.5,-2],[1.3,-TH]],8,shade(game.theme.a,.92),false);m.m=null;
  }
}

/* the point x to the right of a node and y above it */
function point(n,x,y){return [n.x+n.r[0]*x+n.u[0]*y,n.y+n.r[1]*x+n.u[1]*y,n.z+n.r[2]*x+n.u[2]*y];}
/* does segment i carry on under this lane, so that no end cap is needed? atEnd: look at where its lanes finish */
function covers(i,lane,ly,atEnd){
  var s=L.seg[i];
  return s&&s.lanes&&!s.prof&&!s.gap&&abs((s.ly||0)-ly)<.04&&((atEnd&&s.to)||s.lanes).some(function(q){return q[0]<=lane[0]+.01&&q[1]>=lane[1]-.01;});
}

/* One lane of one segment, from node A to node Z. a..e is its width at A, a2..e2 at Z. */
function bakeLane(m,s,A,Z,i,lane,lane2){
  var a=lane[0],e=lane[1],a2=lane2[0],e2=lane2[1],ly=s.ly||0,
    look=MIX[s.st]||MIX.check,edge=EDGE[s.st],rim=edge?edge[0]:game.theme.rim,side=edge?edge[1]:game.theme.side,
    thin=e-a<.6,th=thin?.24:s.st==='carpet'?.12:TH,rw=thin?0:.2,w=e-a-rw*2, /* thickness, rim width, width inside the rims */
    n=thin?1:max(1,Math.round((w+e2-a2-rw*2)/2)*(s.st==='carpet'?3:1)),k, /* tiles across */
    back=covers(i-1,lane,ly,true)&&!s.gap,front=covers(i+1,lane2,ly)&&!s.gap,
    ends=[A.u,A.u,Z.u,Z.u];
  if(!back)ends[0]=ends[1]=Z.u;
  if(!front)ends[2]=ends[3]=A.u;
  function across(x){return a2+(x-a)/(e-a)*(e2-a2);} /* where x at A has got to by Z */
  function top(x0,x1,c){m.quad(point(A,x0,ly),point(A,x1,ly),point(Z,across(x1),ly),point(Z,across(x0),ly),c,s.st==='rainbow'?.25:0,ends);}
  for(k=0;k<n;k++)top(a+rw+w*k/n,a+rw+w*(k+1)/n,look(i,k,n));
  if(rw){top(a,a+rw,rim);top(e-rw,e,rim);}
  m.quad(point(A,e,ly-th),point(Z,e2,ly-th),point(Z,e2,ly),point(A,e,ly),side);
  m.quad(point(A,a,ly-th),point(A,a,ly),point(Z,a2,ly),point(Z,a2,ly-th),side);
  if(s.mat==='loop')m.quad(point(A,a,-th),point(Z,a2,-th),point(Z,e2,-th),point(A,e,-th),hue(i*.045+.08),.3); /* loops are seen from outside */
  if(!back)m.quad(point(A,a,ly-th),point(A,e,ly-th),point(A,e,ly),point(A,a,ly),rim);
  if(!front)m.quad(point(Z,e2,ly-th),point(Z,a2,ly-th),point(Z,a2,ly),point(Z,e2,ly),rim);
  if(s.rail&1)bakeRail(m,1,A,Z,i,a,a2,rim);
  if(s.rail&2)bakeRail(m,2,A,Z,i,e-RAILW,e2-RAILW,rim);
}

/* a side rail, with its left edge at p by A and p2 by Z; bit is its place in seg.rail */
function bakeRail(m,bit,A,Z,i,p,p2,rim){
  var q=p+RAILW,q2=p2+RAILW,h=RAILH,before=L.seg[i-1],after=L.seg[i+1];
  m.quad(point(A,p,h),point(A,q,h),point(Z,q2,h),point(Z,p2,h),WHITE);
  m.quad(point(A,q,0),point(Z,q2,0),point(Z,q2,h),point(A,q,h),rim);
  m.quad(point(A,p,0),point(A,p,h),point(Z,p2,h),point(Z,p2,0),rim);
  if(!before||!(before.rail&bit))m.quad(point(A,p,0),point(A,q,0),point(A,q,h),point(A,p,h),rim);
  if(!after||!(after.rail&bit))m.quad(point(Z,q2,0),point(Z,p2,0),point(Z,p2,h),point(Z,q2,h),rim);
}

/* Half-pipes and the like: s.prof is the cross-section at A as ten [x,y] points, s.prof2 the one at Z */
function bakePipe(m,s,A,Z,i){
  var p=s.prof,q=s.prof2,P=outside(p),Q=outside(q),before=L.seg[i-1],after=L.seg[i+1],T=game.theme,k;
  function slope(pr,j){var a=pr[max(0,j-1)],b=pr[min(pr.length-1,j+1)];return [b[0]-a[0],b[1]-a[1]];}
  /* the same cross-section, .34 further out */
  function outside(pr){return pr.map(function(v,j){var d=slope(pr,j),dx=d[0],dy=d[1],l=sqrt(dx*dx+dy*dy);return [v[0]+dy/l*.34,v[1]-dx/l*.34];});}
  function normal(n,pr,j){var d=slope(pr,j),dx=d[0],dy=d[1];return norm([-n.r[0]*dy+n.u[0]*dx,-n.r[1]*dy+n.u[1]*dx,-n.r[2]*dy+n.u[2]*dx]);}
  function pt(n,v){return point(n,v[0],v[1]);}
  for(k=0;k<9;k++){
    m.quad(pt(A,p[k]),pt(A,p[k+1]),pt(Z,q[k+1]),pt(Z,q[k]),k===0||k===8?T.rim:(i%6<3)===(k%2===0)?T.a:T.b,0,[normal(A,p,k),normal(A,p,k+1),normal(Z,q,k+1),normal(Z,q,k)]);
    m.quad(pt(A,P[k]),pt(Z,Q[k]),pt(Z,Q[k+1]),pt(A,P[k+1]),T.side);
    if(!before||!before.prof)m.quad(pt(A,P[k]),pt(A,P[k+1]),pt(A,p[k+1]),pt(A,p[k]),T.rim);
    if(!after||!after.prof)m.quad(pt(Z,Q[k+1]),pt(Z,Q[k]),pt(Z,q[k]),pt(Z,q[k+1]),T.rim);
  }
  m.quad(pt(A,P[0]),pt(A,p[0]),pt(Z,q[0]),pt(Z,Q[0]),WHITE);
  m.quad(pt(A,p[9]),pt(A,P[9]),pt(Z,Q[9]),pt(Z,q[9]),WHITE);
}

function bouncePad(m,M){
  var k;m.m=mul(M,trans(0,0,-1));
  m.box(0,.02,0,2.7,.04,.95,DARK);m.box(0,.06,0,2.5,.05,.75,hex('#ff2f87'),.6);
  for(k=-1;k<2;k++)m.box(k*1.5,.115,0,.45,.01,.45,WHITE,.6);
}
function boostPad(m,M){
  var k,z,x=1.2,y=.025,c=hex('#19d3ff'),up=[0,1,0];m.m=M;
  m.quad([-1.6,y,.2],[1.6,y,.2],[1.6,y,-3.2],[-1.6,y,-3.2],DARK);
  for(k=0,y=.04;k<3;k++){z=-k*1.05-.1; /* arrows */
    m.quad([-x,y,z],[0,y,z-.75],[0,y,z-1.2],[-x,y,z-.45],c,.8,up);m.quad([0,y,z-.75],[x,y,z],[x,y,z-.45],[0,y,z-1.2],c,.8,up);}
}
function flagPoles(m,c,node){
  if(c.hide)return;
  [-1,1].forEach(function(q){m.m=mul(node.M,trans(q*2.85,0,0));m.rod(.09,0,3.2,8,DARK);});
}
