/* turns a level into meshes */
import {game} from './state.js';
import {clamp,min,abs,hex,lerp,max,sqrt,shade,PI,cos,sin} from './util.js';
import {norm,trans,mul,rot,scaleM,at} from './matrix.js';
import {Mesh} from './mesh.js';
import {WOOD,WHITE,DARK} from './themes.js';
import {hsh} from './skins.js';
import {TH,RAILW,RAILH} from './builder.js';
import {L} from './level.js';

function hue(h){h=(h%1+1)%1*6;function c(n){var k=(n+h)%6;return .35+.65*(1-clamp(min(k,4-k),0,1));}return [c(5),c(3),c(1)].map(function(v){return 1.35-v;});}
var MIX={
  check:function(i,k){return (i+k)&1?game.theme.a:game.theme.b;},stripes:function(i,k){return k&1?game.theme.a:game.theme.b;},rows:function(i){return i%4<2?game.theme.a:game.theme.b;},
  chev:function(i,k,n){return (i+Math.floor(abs(k-(n-1)/2)))%4<2?game.theme.a:game.theme.b;},diag:function(i,k){return (i+k)%4<2?game.theme.a:game.theme.b;},
  rainbow:function(i,k){var c=hue(i*.045);return k&1?c:[c[0]*.82+.18,c[1]*.82+.18,c[2]*.82+.18];},planks:function(i,k){return WOOD[(i*7+(k>>2))%3];},
  ice:function(i,k){return (i*5+k*3)%7<2?hex('#ffffff'):(i+k)&1?hex('#cdf1ff'):hex('#b3e6fb');},grass:function(i,k){return (i+k)&1?hex('#79cf56'):hex('#6cc04b');},steel:function(){return hex('#dfe6f2');},
  gravel:function(i,k){return (i*3+k*5)%4<2?hex('#d8c7a6'):hex('#cbb791');},honey:function(i,k){return [hex('#e8930c'),hex('#f0a01c'),hex('#dd8404')][(i*5+k*7)%3];},
  carpet:function(i,k,n){var c=abs(k-(n-1)/2);return c>n/2-1.1?hex('#f6d27a'):(i+Math.round(c))%4===0?hex('#f6d27a'):(i+Math.round(c))%4===2?hex('#8f1d4a'):hex('#c62a55');}};
var EDGE={planks:['#a8672b','#7c4a1e'],ice:['#7fd0f2','#4fa6d6'],grass:['#5aac3d','#8a5a33'],steel:['#dfe6f2','#7e8aa3'],rainbow:['#ffffff','#5a4fd0'],gravel:['#a8926a','#86714d'],honey:['#ffc23a','#b96a00'],carpet:['#e9b949','#7d1740']};
for(var ek in EDGE)EDGE[ek]=EDGE[ek].map(hex);
function between(A,Z,t){function m(a,b){return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];}return {x:lerp(A.x,Z.x,t),y:lerp(A.y,Z.y,t),z:lerp(A.z,Z.z,t),r:norm(m(A.r,Z.r)),u:norm(m(A.u,Z.u)),M:A.M};}
export function bakeTrack(b){
  var N=L.nodes,S=L.seg,CH=36,c0,m,i,ly=0;
  function P(n,x,y){return [n.x+n.r[0]*x+n.u[0]*y,n.y+n.r[1]*x+n.u[1]*y,n.z+n.r[2]*x+n.u[2]*y];}
  function has(i,l,end){var s=S[i];return s&&s.lanes&&!s.prof&&!s.gap&&abs((s.ly||0)-ly)<.04&&((end&&s.to)||s.lanes).some(function(q){return q[0]<=l[0]+.01&&q[1]>=l[1]-.01;});}
  function bakePipe(m,s,A,Z,i,pv,nx){var p=s.prof,q=s.prof2,k,o=.34;
    function out(pr){return pr.map(function(v,j){var a=pr[max(0,j-1)],b=pr[min(pr.length-1,j+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=sqrt(dx*dx+dy*dy);return [v[0]+dy/l*o,v[1]-dx/l*o];});}
    function nm(n,pr,j){var a=pr[max(0,j-1)],b=pr[min(pr.length-1,j+1)],dx=b[0]-a[0],dy=b[1]-a[1];return norm([-n.r[0]*dy+n.u[0]*dx,-n.r[1]*dy+n.u[1]*dx,-n.r[2]*dy+n.u[2]*dx]);}
    var P1=out(p),Q1=out(q);function pt(n,v){return P(n,v[0],v[1]);}
    for(k=0;k<9;k++){m.quad(pt(A,p[k]),pt(A,p[k+1]),pt(Z,q[k+1]),pt(Z,q[k]),k===0||k===8?game.theme.rim:(i%6<3)===(k%2===0)?game.theme.a:game.theme.b,0,[nm(A,p,k),nm(A,p,k+1),nm(Z,q,k+1),nm(Z,q,k)]);
      m.quad(pt(A,P1[k]),pt(Z,Q1[k]),pt(Z,Q1[k+1]),pt(A,P1[k+1]),game.theme.side);
      if(!pv||!pv.prof)m.quad(pt(A,P1[k]),pt(A,P1[k+1]),pt(A,p[k+1]),pt(A,p[k]),game.theme.rim);if(!nx||!nx.prof)m.quad(pt(Z,Q1[k+1]),pt(Z,Q1[k]),pt(Z,q[k]),pt(Z,q[k+1]),game.theme.rim);}
    m.quad(pt(A,P1[0]),pt(A,p[0]),pt(Z,q[0]),pt(Z,Q1[0]),WHITE);m.quad(pt(A,p[9]),pt(A,P1[9]),pt(Z,Q1[9]),pt(Z,q[9]),WHITE);}
  var base=game.theme,parts=[],c1;for(i=0;i<N.length;i=N[i].b+1)for(c0=i;c0<=N[i].b;c0+=CH)parts.push([c0,min(c0+CH,N[i].b+1),N[i].th||base]);
  parts.forEach(function(q){c0=q[0];c1=q[1];game.theme=q[2];m=new Mesh();
    for(i=c0;i<c1;i++){if(!S[i])continue;var s=S[i],A=N[i],Z=N[i+1];if(!s.lanes)continue;
      var look=MIX[s.st]||MIX.check,rim=EDGE[s.st]?EDGE[s.st][0]:game.theme.rim,sideC=EDGE[s.st]?EDGE[s.st][1]:game.theme.side;
      if(s.gap){var A0=A,Z0=Z;A=between(A0,Z0,.09);Z=between(A0,Z0,.91);}
      if(s.rope){} /* rickety() draws these */
      else if(s.prof)bakePipe(m,s,A,Z,i,S[i-1],S[i+1]);
      else s.lanes.forEach(function(l,li){
        ly=s.ly||0;var l2=s.to?s.to[li]:l,a=l[0],e=l[1],a2=l2[0],e2=l2[1],thin=e-a<.6,rw=thin?0:.2,w=e-a-rw*2,n=thin?1:max(1,Math.round((w+e2-a2-rw*2)/2)*(s.st==='carpet'?3:1)),k,x0,x1,nn=[A.u,A.u,Z.u,Z.u],back=has(i-1,l,true)&&!s.gap,front=has(i+1,l2)&&!s.gap,th=thin?.24:s.st==='carpet'?.12:TH;
        function zx(x){return a2+(x-a)/(e-a)*(e2-a2);}
        if(!back)nn[0]=nn[1]=Z.u;if(!front)nn[2]=nn[3]=A.u;
        function top(x0,x1,c){m.quad(P(A,x0,ly),P(A,x1,ly),P(Z,zx(x1),ly),P(Z,zx(x0),ly),c,s.st==='rainbow'?.25:0,nn);}
        for(k=0;k<n;k++){x0=a+rw+w*k/n;x1=a+rw+w*(k+1)/n;top(x0,x1,look(i,k,n));}
        if(rw){top(a,a+rw,rim);top(e-rw,e,rim);}
        m.quad(P(A,e,ly-th),P(Z,e2,ly-th),P(Z,e2,ly),P(A,e,ly),sideC);
        m.quad(P(A,a,ly-th),P(A,a,ly),P(Z,a2,ly),P(Z,a2,ly-th),sideC);
        if(s.mat==='loop')m.quad(P(A,a,-th),P(Z,a2,-th),P(Z,e2,-th),P(A,e,-th),hue(i*.045+.08),.3); /* loops are seen from outside */
        if(!back)m.quad(P(A,a,ly-th),P(A,e,ly-th),P(A,e,ly),P(A,a,ly),rim);
        if(!front)m.quad(P(Z,e2,ly-th),P(Z,a2,ly-th),P(Z,a2,ly),P(Z,e2,ly),rim);
        [1,2].forEach(function(bit){if(!(s.rail&bit))return;var p=bit===1?a:e-RAILW,q=p+RAILW,p2=bit===1?a2:e2-RAILW,q2=p2+RAILW,h=RAILH;
          m.quad(P(A,p,h),P(A,q,h),P(Z,q2,h),P(Z,p2,h),WHITE);m.quad(P(A,q,0),P(Z,q2,0),P(Z,q2,h),P(A,q,h),rim);m.quad(P(A,p,0),P(A,p,h),P(Z,p2,h),P(Z,p2,0),rim);
          if(!S[i-1]||!(S[i-1].rail&bit))m.quad(P(A,p,0),P(A,q,0),P(A,q,h),P(A,p,h),rim);
          if(!S[i+1]||!(S[i+1].rail&bit))m.quad(P(Z,q2,0),P(Z,p2,0),P(Z,p2,h),P(Z,q2,h),rim);});
      });
      if(s.gap){A=A0;Z=Z0;}
      if(s.mat==='rail'&&i%2===0){m.m=A.M;m.box(0,-.2,0,.95,.08,.14,hex('#6a4a34'));m.m=null;}
      if(s.wall){m.m=A.M;m.box(0,.4,-.2,3,.4,.2,game.theme.rim);m.box(0,.82,-.2,3,.03,.2,WHITE);m.m=null;}
      if(i%16===8&&!s.nop&&s.lanes.length===1&&abs(A.r[1])<.3){m.m=trans(A.x,A.y,A.z);m.lathe([[1.1,-44],[.55,-9],[.5,-2],[1.3,-TH]],8,shade(game.theme.a,.92),false);m.m=null;}
    }
    L.pads.forEach(function(p){if(p.i<c0||p.i>=c1)return;m.m=p.q<0?mul(N[p.i].M,rot(1,PI)):N[p.i].M;var k,x,z,y=.025,c=p.k?hex('#ff2f87'):hex('#19d3ff');
      if(p.k){m.m=mul(m.m,trans(0,0,-1));m.box(0,.02,0,2.7,.04,.95,DARK);m.box(0,.06,0,2.5,.05,.75,c,.6);for(k=-1;k<2;k++)m.box(k*1.5,.115,0,.45,.01,.45,WHITE,.6);}
      else{m.quad([-1.6,y,.2],[1.6,y,.2],[1.6,y,-3.2],[-1.6,y,-3.2],DARK);for(k=0;k<3;k++){z=-k*1.05-.1;x=1.2;y=.04;
        m.quad([-x,y,z],[0,y,z-.75],[0,y,z-1.2],[-x,y,z-.45],c,.8,[0,1,0]);m.quad([0,y,z-.75],[x,y,z],[x,y,z-.45],[0,y,z-1.2],c,.8,[0,1,0]);}}
      m.m=null;});
    L.checks.forEach(function(c){if(c.hide||c.i<c0||c.i>=c1)return;[-1,1].forEach(function(q){m.m=mul(N[c.i].M,trans(q*2.85,0,0));m.rod(.09,0,3.2,8,DARK);});m.m=null;});
    b.bake.forEach(function(o){if(o.i<c0||o.i>=c1)return;var k,j,M=N[o.i].M,n0=N[o.i];
      if(o.k==='tree'){m.m=mul(M,mul(trans(o.x,0,0),scaleM(o.s,o.s,o.s)));m.rod(.17,-.1,.9,7,hex('#8a5a33'));m.lathe([[0,.7],[1,.75],[.55,1.6],[.8,1.6],[.38,2.4],[.55,2.4],[0,3.3]],9,function(j){return j<2?hex('#2f9e54'):j<4?hex('#3bb062'):hex('#4fc474');});m.m=null;return;}
      if(o.k==='rock'){m.m=mul(M,trans(0,0,0));m.lathe([[0,-7],[1.2,-5.6],[2,-3.6],[3.9,-2],[4.9,-.5]],11,function(j,k){return (j+k)%2?hex('#9a6b43'):hex('#87592f');});m.m=null;return;}
      if(o.k==='crystal'){m.m=mul(M,trans(o.x,-.5,0));m.lathe([[.3,0],[.42,.7],[0,1.9]],5,function(j,k){return k%2?hex('#e6fbff'):hex('#8fdcf7');},false,.3);m.m=mul(M,mul(trans(o.x*1.05,-.4,-.5),rot(2,o.x>0?-.5:.5)));m.lathe([[.2,0],[.26,.4],[0,1.1]],5,hex('#bdeeff'),false,.3);m.m=null;return;}
      if(o.k==='tower'){var c=at(M,o.x,0,0);m.m=trans(c[0],n0.y,c[2]);for(k=0;k<14;k++)m.lathe([[1.5,3-k*3.4-3.4],[1.5,3-k*3.4]],12,k%2?game.theme.rim:game.theme.a);m.lathe([[2.1,3],[2.1,3.5],[0,5.6]],12,function(j){return j===0?WHITE:game.theme.rim;});m.m=null;return;}
      if(o.k==='pebbles'){for(k=0;k<8;k++){var u=hsh(o.i,k,1),v=hsh(o.i,k,2),z=.13+.15*hsh(o.i,k,3),c2=[hex('#b9aa90'),hex('#9d9385'),hex('#d9cdb6'),hex('#a98f6c')][k%4];
        m.m=mul(M,mul(trans(((k+u)/4-1)*(o.w-.35),0,-v),rot(1,u*6)));m.lathe([[z,-.02],[z*.8,z*.42],[0,z*.55]],6,c2,true);}m.m=null;return;}
      if(o.k==='drip'){[-1,1].forEach(function(q,j){var l=.35+hsh(o.i,j,4)*1.1,w=.13+.09*hsh(o.i,j,5);m.m=mul(M,trans(q*(o.w+.02),0,-.2-.6*hsh(o.i,j,6)));m.lathe([[0,-TH-l-.12],[w,-TH-l],[w*.55,-TH-l*.5],[w*.8,-.1],[w*1.1,.05],[0,.1]],7,hex('#e8930c'),true,.2);});
        m.m=mul(M,trans((o.s*2-1)*(o.w-.6),0,-.5));z=.25+.3*o.s;m.lathe([[z,0],[z*.7,.05],[0,.07]],10,hex('#ffc54a'),true,.3);m.m=null;return;}
      if(o.k==='fringe'){for(k=0;k<13;k++){z=(k/12*2-1)*(o.w-.06);m.m=mul(M,trans(z,-.05,o.q*.16));m.box(0,0,0,.045,.03,.17,k%2?hex('#fff3cf'):hex('#f6d27a'));}m.m=null;return;}
      if(o.k==='hoop'){var pf=[];for(k=0;k<=6;k++)pf.push([5.2+.2*cos(k/6*2*PI),.2*sin(k/6*2*PI)]);m.m=mul(M,mul(trans(0,.6,0),rot(0,PI/2)));m.lathe(pf,30,hue(o.n*.13),true,.4);m.m=null;return;}
      var h=o.k==='gantry'?6.2:5.2,x=o.w+(o.k==='gantry'?1.1:.35);
      [-1,1].forEach(function(q){m.m=M;m.box(q*x,h/2-.4,0,.2,h/2+.4,.2,o.k==='gantry'?DARK:WHITE);m.box(q*(x+o.w)/2,-.55,0,(x-o.w)/2+.3,.2,.3,DARK);});
      if(o.k==='gantry'){m.box(0,h,0,x+.4,.24,.28,game.theme.rim);}
      else for(k=0;k<14;k++)for(j=0;j<3;j++)m.box(-x+(k+.5)*x/7,h-.95+j*.48,0,x/14,.24,.12,(k+j)%2?hex('#1c2233'):WHITE,.15);
      m.m=null;});
    if(m.v.length)L.chunks.push(m.done());
  });
  game.theme=base;
}
