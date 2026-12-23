/* crates and bowling pins */
import {clamp,sqrt,sin,cos,abs} from './util.js';
import {R,G} from './builder.js';
import {mi} from './paths.js';
import {B} from './physics.js';
import {sfx} from './sound.js';

/* knock-over props (crates and bowling pins), simulated in their node's local frame */
export function prop(x,y,z){return {x:x,y:y,z:z,x0:x,vx:0,vy:0,vz:0,ax:0,az:0,on:false,wait:0,t:0};}
export function rack(b,i,kind){var g={i:i,M:b.nodes[i].M,kind:kind,list:[],w:kind==='pin'?4:3,half:kind==='pin'?.36:.46,off:0,hit:false,down:0};b.props.push(g);return g;}
function knock(g,p,vx,vy,vz){if(p.on)return;p.on=true;p.vx=vx;p.vy=vy;p.vz=vz;p.ax=clamp(vz*1.1,-14,14);p.az=clamp(-vx*1.1,-14,14);g.down++;g.hit=true;
  if(g.kind==='pin'){var v=sqrt(vx*vx+vz*vz);p.dir=Math.atan2(vx,vz);p.th=.05;p.om=clamp(v*.9,2.5,10)+Math.random()*2;sfx.pin();}else sfx.crate();}
/* A knocked pin tumbles end over end in the direction it was hit. On the ground its weight tips it over, so it comes to rest on its side. */
function tumble(g,p,dt){
  p.th+=p.om*dt;var s=sin(p.th),c=cos(p.th),h=.8*abs(c)+.34*abs(s);
  if(p.y>h||p.y<-1||abs(p.x)>g.w||abs(p.z)>10)return;
  p.y=h;if(p.vy<0){if(p.vy<-2){p.vy*=-.3;p.vx*=.8;p.vz*=.8;p.om*=.6;}else p.vy=0;}
  p.om+=((abs(s)<.2?(p.om<0?-.2:.2)*(s*p.om*c<0?0:1)+s*c:s*c)*110-p.om*9)*dt;p.vx*=1-6*dt;p.vz*=1-6*dt;
}
export function props(g,dt,t){
  if(abs(mi(g.i)-mi(B.i))>26)return;
  var M=g.M,a,b,i,j,p,q,dx=B.x-M[12],dy=B.y-M[13],dz=B.z-M[14],
    bx=dx*M[0]+dy*M[1]+dz*M[2],by=dx*M[4]+dy*M[5]+dz*M[6],bz=dx*M[8]+dy*M[9]+dz*M[10],
    vx=B.vx*M[0]+B.vy*M[1]+B.vz*M[2],vz=B.vx*M[8]+B.vy*M[9]+B.vz*M[10],l=g.list,sp;
  if(g.kind==='pin'&&!g.hit&&g.sway)g.off=g.sway*sin(t*1.5);
  for(i=0;i<l.length;i++){p=l[i];
    if(!p.on){p.x=p.x0+g.off;
      if(p.wait>0){p.wait-=dt;if(p.wait<=0)knock(g,p,(Math.random()-.5)*2,1,vz*.15);continue;}
      a=p.x-bx;b=p.z-bz;var c=(g.kind==='pin'?0:p.y-by),d=sqrt(a*a+b*b+c*c),rr=R+g.half+.05;
      if(d<rr&&(g.kind!=='pin'||by<1.7)){a/=d||1;b/=d||1;sp=sqrt(vx*vx+vz*vz);
        knock(g,p,vx*.75+a*sp*.55,2+sp*.22+Math.random()*2,vz*.8+b*sp*.4);
        var k=g.kind==='pin'?.985:.97;B.vx*=k;B.vz*=k;}
    }else if(p.t<4){p.t+=dt;p.vy-=G*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
      if(g.kind==='pin')tumble(g,p,dt);
      else if(p.y<g.half&&p.y>-1&&abs(p.x)<g.w&&abs(p.z)<10&&p.vy<0){p.y=g.half;p.vy*=-.35;p.vx*=.8;p.vz*=.8;p.ax*=.7;p.az*=.7;}
      sp=sqrt(p.vx*p.vx+p.vz*p.vz);
      for(j=0;j<l.length;j++){q=l[j];if(q.on||q===p)continue;a=q.x-p.x;b=q.z-p.z;c=q.y-p.y;d=sqrt(a*a+b*b);
        if(sp>1.5&&d<g.half*2+.12&&abs(c)<1.1&&d>.01){a/=d;b/=d;knock(g,q,a*sp*.75+p.vx*.1,1.5+Math.random()*2,b*sp*.75+p.vz*.1);p.vx*=.72;p.vz*=.72;}
        else if(g.kind==='crate'&&c>.5&&c<1.5&&d<.8&&q.wait<=0)q.wait=.08;}
    }}
}
export function selfHit(b){var N=b.nodes,n=N[0].b,i,j;for(i=0;i<n;i+=2)for(j=i+16;j<=n;j+=2)if(!N[i].cam&&!N[j].cam&&abs(N[i].y-N[j].y)<4.5&&!(N[i].loop&&N[i].loop===N[j].loop)&&Math.pow(N[i].x-N[j].x,2)+Math.pow(N[i].z-N[j].z,2)<62&&j-i>26)return true;return false;}
