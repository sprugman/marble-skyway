/* helpers for building big scenery out of simple shapes */
import {sqrt,abs,sin,cos,PI,max} from './util.js';
import {mul,trans,rot,scaleM,norm,cross} from './matrix.js';

/* draw fn's shapes moved by M, inside whatever the mesh is already moved by */
export function within(m,M,fn){var o=m.m;m.m=o?mul(o,M):M;fn(m);m.m=o;}
export function mix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
/* moved, turned by a around y, and scaled */
export function put(x,y,z,a,s){var M=trans(x,y,z);if(a)M=mul(M,rot(1,a));return s===undefined||s===1?M:mul(M,scaleM(s,s,s));}
export function stretch(x,y,z,sx,sy,sz){return mul(trans(x,y,z),scaleM(sx,sy,sz));}

/* a square bar from a to b, w to each side */
export function beam(m,a,b,w,col,glow){
  var d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=sqrt(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]),y=norm(d),x=norm(cross(y,abs(y[1])>.95?[0,0,1]:[0,1,0])),z=cross(x,y);
  function p(u,v,e){return [e[0]+x[0]*u+z[0]*v,e[1]+x[1]*u+z[1]*v,e[2]+x[2]*u+z[2]*v];}
  [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]].forEach(function(s){m.quad(p(s[0]*w,s[1]*w,a),p(s[2]*w,s[3]*w,a),p(s[2]*w,s[3]*w,b),p(s[0]*w,s[1]*w,b),col,glow);});
  return l;
}
/* bars through a list of points */
export function wire(m,pts,w,col,glow){for(var i=1;i<pts.length;i++)beam(m,pts[i-1],pts[i],w,col,glow);}
/* a flat shape seen from both sides */
export function sheet(m,a,b,c,d,col,glow){m.quad(a,b,c,d,col,glow);m.quad(d,c,b,a,col,glow);}
export function cone(m,x,y,z,r,h,n,col,glow){within(m,trans(x,y,z),function(){m.lathe([[r,0],[0,h]],n,col,false,glow);});}
export function tube(m,x,y,z,r0,r1,h,n,col,glow){within(m,trans(x,y,z),function(){m.lathe([[0,0],[r0,0],[r1,h],[0,h]],n,col,false,glow);});}
export function blob(m,x,y,z,r,sx,sy,sz,col,glow,n,rows){within(m,stretch(x,y,z,sx,sy,sz),function(){m.ball(r,n||12,rows||Math.round((n||12)*.6),col,glow);});}
export function hill(m,x,y,z,r,h,col,n){within(m,trans(x,y,z),function(){m.lathe([[r,0],[r*.86,h*.32],[r*.62,h*.66],[r*.32,h*.92],[0,h]],n||13,col,true);});}
/* flat ground out to the horizon; col(ring,sector) */
export function ground(m,y,col){m.lathe([1900,1300,960,740,560,420,300,200,130,70,0].map(function(r){return [r,y];}),30,col);}
/* call fn(x,z,angle,distance,i) for n places all round; angle 0 is where the landmark stands, which is kept free out to clear */
export function around(rnd,n,near,far,clear,fn){
  for(var i=0;i<n;i++){var a=(i+rnd()*.8)/n*2*PI,d=near+(far-near)*rnd(),off=abs(a>PI?a-2*PI:a);if(off<.62&&d<clear)continue;fn(sin(a)*d,-cos(a)*d,a,d,i);}
}
/* a floating island: grass on top, rock below */
export function isle(m,r,h,grass,rock,rnd){
  var n=13,w=[],k;for(k=0;k<n;k++)w.push(.82+.3*rnd());
  function pt(f,y,k){k%=n;var a=k/n*2*PI,q=r*f*w[k];return [cos(a)*q,y,sin(a)*q];}
  [[1,0,.97,-.05*r,mix(grass,[0,.2,0],.18)],[.97,-.05*r,.72,-.45*h,rock],[.72,-.45*h,.36,-.8*h,mix(rock,[0,0,0],.14)],[.36,-.8*h,.04,-h,mix(rock,[0,0,0],.26)]].forEach(function(s,j){
    for(k=0;k<n;k++)m.quad(pt(s[2],s[3],k),pt(s[0],s[1],k),pt(s[0],s[1],k+1),pt(s[2],s[3],k+1),k%2&&j?mix(s[4],[1,1,1],.08):s[4]);});
  for(k=0;k<n;k++)m.quad([0,.02*r,0],pt(1,0,k+1),pt(1,0,k),[0,.02*r,0],k%2?grass:mix(grass,[1,1,.4],.12));
}
export function fir(m,x,y,z,s,col){tube(m,x,y,z,.16*s,.14*s,.7*s,5,[.5,.34,.2]);cone(m,x,y+.5*s,z,.85*s,1.3*s,7,col);cone(m,x,y+1.2*s,z,.62*s,1.2*s,7,mix(col,[1,1,1],.1));}
/* a box with its base at y, windows lit at random on all sides */
export function tower(m,x,y,z,w,h,d,col,lit,rnd){
  var i,j,nx=max(2,Math.round(w/3)),nz=max(2,Math.round(d/3)),ny=max(2,Math.round(h/6)),e=.06;
  m.box(x,y+h/2,z,w,h/2,d,col);if(!lit)return;
  function win(p,q,u,v){if(rnd()<.5)return;var c=rnd()<.2?[.65,.9,1]:[1,.85,.5];
    if(u)m.quad([p-u,q-1.1,z+v],[p+u,q-1.1,z+v],[p+u,q+1.1,z+v],[p-u,q+1.1,z+v],c,1);}
  function side(p,q,u,v){if(rnd()<.5)return;m.quad([x+v,q-1.1,p+u],[x+v,q-1.1,p-u],[x+v,q+1.1,p-u],[x+v,q+1.1,p+u],[1,.85,.5],1);}
  for(j=0;j<ny;j++){var q=y+(j+.6)/ny*h;
    for(i=0;i<nx;i++){var p=x-w+(i+.5)/nx*2*w;win(p,q,w/nx*.5,d+e);win(p,q,-w/nx*.5,-d-e);}
    for(i=0;i<nz;i++){p=z-d+(i+.5)/nz*2*d;side(p,q,d/nz*.5,w+e);side(p,q,-d/nz*.5,-w-e);}}
}

/* capital letters as strokes on a 4 by 6 grid */
var P=[[0,0],[0,6],[3,6],[4,5],[4,4],[3,3],[0,3]],C=[[4,5],[3,6],[1,6],[0,5],[0,1],[1,0],[3,0],[4,1]];
var LETTERS={A:[[[0,0],[2,6],[4,0]],[[.8,2],[3.2,2]]],B:[P,[[3,3],[4,2],[4,1],[3,0],[0,0]]],C:[C],D:[[[0,0],[0,6],[2.6,6],[4,4.6],[4,1.4],[2.6,0],[0,0]]],
  E:[[[4,6],[0,6],[0,0],[4,0]],[[0,3],[3,3]]],G:[C,[[4,1],[4,2.8],[2.4,2.8]]],I:[[[2,0],[2,6]]],K:[[[0,0],[0,6]],[[4,6],[0,2.4]],[[1.4,3.6],[4,0]]],L:[[[0,6],[0,0],[4,0]]],
  H:[[[0,0],[0,6]],[[4,0],[4,6]],[[0,3],[4,3]]],N:[[[0,0],[0,6],[4,0],[4,6]]],T:[[[0,6],[4,6]],[[2,6],[2,0]]],
  O:[[[1,0],[0,1],[0,5],[1,6],[3,6],[4,5],[4,1],[3,0],[1,0]]],P:[P],R:[P,[[2,3],[4,0]]],S:[[[4,5],[3,6],[1,6],[0,5],[0,4],[1,3],[3,3],[4,2],[4,1],[3,0],[1,0],[0,1]]],
  U:[[[0,6],[0,1],[1,0],[3,0],[4,1],[4,6]]],Y:[[[0,6],[2,3],[4,6]],[[2,3],[2,0]]]};
/* words centred at x, standing on y, facing +z, each grid square s across; bent round a cylinder of radius bend if given */
export function label(m,text,x,y,z,s,col,bend){
  text.split('').forEach(function(c,i){
    var u=x+((i-(text.length-1)/2)*5.6)*s,a=bend?u/bend:0,M=bend?mul(rot(1,a),trans(0,y,z)):trans(u,y,z);
    within(m,M,function(){(LETTERS[c]||[]).forEach(function(l){wire(m,l.map(function(p){return [(p[0]-2)*s,p[1]*s,0];}),.52*s,col,.35);});});
  });
}
