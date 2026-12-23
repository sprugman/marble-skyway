/* moving things on the track */
import {cam} from './state.js';
import {max,cos,sin,PI,abs,clamp,toward} from './util.js';
import {mul,trans,scaleM,rot,at} from './matrix.js';
import {MD} from './models.js';
import {cap,boxT,B} from './physics.js';
import {sfx} from './sound.js';
import {draw,blobs,seen} from './render.js';

export function bumper(b,i,x){return {i:i,t:0,M:mul(b.nodes[i].M,trans(x,0,0)),upd:function(t,dt){this.t=max(0,this.t-dt*4);},
  hit:function(){cap(this.M,0,0,0,0,1.1,0,.56,0,0,0,0,0,0,.1,this,4.5);},bump:function(){this.t=1;sfx.boing();},
  draw:function(){var s=1+.25*this.t;draw(MD.bumper,mul(this.M,scaleM(s,1-.15*this.t,s)));}};}
export function sweeper(b,i,w){return {i:i,M:b.nodes[i].M,a:b.rnd()*6,w:w,upd:function(t){this.g=this.a+t*this.w;},
  hit:function(){var c=cos(this.g)*2.75,s=-sin(this.g)*2.75,w=this.w;cap(this.M,c,.5,s,-c,.5,-s,.3,s*w,0,-c*w,-s*w,0,c*w,.35,this,3);cap(this.M,0,0,0,0,1,0,.32,0,0,0,0,0,0,.3,this,2);},
  bump:function(v){sfx.thud(v);},
  draw:function(){draw(MD.post,this.M);var m=mul(this.M,mul(trans(0,.5,0),rot(1,this.g))),l=scaleM(2.95,1,1);draw(MD.arm,mul(m,l));draw(MD.arm,mul(m,mul(rot(1,PI),l)));}};}
export function hammer(b,i,ph,w){b.bake.push({i:i,k:'gantry',w:2.6});return {i:i,M:b.nodes[i].M,ph:ph,w:w,upd:function(t){this.a=1.12*sin(t*w+ph);this.va=1.12*w*cos(t*w+ph);
    this.x=sin(this.a)*5;this.y=5.95-cos(this.a)*5;},
  hit:function(){var vx=cos(this.a)*5*this.va,vy=sin(this.a)*5*this.va;cap(this.M,this.x,this.y,-.3,this.x,this.y,.3,.88,vx*.7,vy*.7,0,vx*.7,vy*.7,0,.3,this,4.1);},
  bump:function(v){sfx.thud(v+6);cam.shake=.35;},
  draw:function(){draw(MD.hammer,mul(this.M,mul(trans(0,5.95,0),rot(2,this.a))));if(abs(this.x)<2.6)blobs.push([at(this.M,this.x,.03,0),this.M,1.1,.4]);}};}
export function slider(b,i,ph,w){return {i:i,M:b.nodes[i].M,upd:function(t){this.x=1.85*sin(t*w+ph);this.v=1.85*w*cos(t*w+ph);},
  hit:function(){boxT(this.M,this.x,.7,0,1.15,.7,.55,this.v,0,0,.25,this,2);},bump:function(v){sfx.thud(v);},
  draw:function(){draw(MD.slider,mul(this.M,trans(this.x,0,0)));}};}
export function ferry(b,i,ph,w,d){var A=1+d*.5,h=1.9-d*.2;return {i:i,M:b.nodes[i].M,solid:true,hx:h,hz:2.75,upd:function(t){this.x=A*sin(t*w+ph);this.v=A*w*cos(t*w+ph);this.y=0;},
  hit:function(){boxT(this.M,this.x,-.25,0,h,.25,2.75,this.v,0,0,0,this,0);},
  draw:function(){draw(MD.plat,mul(this.M,mul(trans(this.x,0,0),scaleM(h*2,1,5.5))));}};}
export function tile(b,i,x){return {i:i,M:b.nodes[i].M,solid:true,x:x,hx:1.15,hz:.95,y:0,t:-1,upd:function(t,dt){if(this.t>=0){this.t+=dt;var q=this.t-.4;this.y=q>0?-14*q*q:sin(this.t*70)*.03;if(this.t>2)this.reset();}},
  hit:function(){if(this.t<.45)boxT(this.M,x,-.2,0,1.15,.2,.95,0,0,0,0,this,0);},bump:function(){if(this.t<0){this.t=0;sfx.tick();}},reset:function(){this.t=-1;this.y=0;},
  draw:function(){if(this.y>-25)draw(MD.tile,mul(this.M,mul(trans(x,this.y,0),scaleM(2.3,1,1.9))));}};}
/* A rope bridge. Every slat sways, bobs and tilts, sags under the ball, and carries the ball with it. */
export function rickety(b,a,n){
  var S=b.seg,N=b.nodes,q=.85+b.d*.5,load=0,last=-1,P=[],D=[];
  /* movement at a place u along the bridge (in slats): sideways, up, tilt */
  function wave(t,u,o){var e=sin(PI*clamp(u/n,0,1))*q*(1+load*.35);
    o[0]=e*.3*sin(t*1.7+u*.26);o[1]=e*.085*sin(t*2.6+u*.4);o[2]=e*.11*sin(t*2.1+u*.24+1);return o;}
  function sag(u,at){return -.17*load*sin(PI*clamp(u/n,0,1))*Math.exp(-Math.pow((u-at)/2.6,2));}
  return {i:a+n/2,M:N[a+n/2].M,rad:n*.62,hit:function(){},
    upd:function(t,dt){
      var k,s,M,Z,c,v,o=[0,0,0],bn=N[B.i],at=B.i-a+clamp((B.x-bn.x)*bn.f[0]+(B.z-bn.z)*bn.f[2],-.5,.5),on=at>0&&at<n&&B.ground>0,e;
      load=toward(load,on?1:0,dt*4);
      if(on&&Math.floor(at)!==last){last=Math.floor(at);if(abs(B.vf)>1)sfx.creak();}
      for(k=0;k<n;k++){s=S[a+k];if(!s.M0){s.M0=[].slice.call(s.M);s.sv=[0,0,0];s.at=null;}
        wave(t,k+.5,o);e=sin(PI*(k+.5)/n)*q*(1+load*.8);
        o[0]+=e*.05*sin(t*3.7+k*2.1);o[1]+=e*.02*sin(t*5.3+k*1.7);o[2]+=e*.02*sin(t*4.3+k*2.6);
        v=s.sv;if(s.at&&dt>0){v[0]=clamp((o[0]-s.at[0])/dt,-2,2);v[1]=clamp((o[1]-s.at[1])/dt,-1.5,1.5);}else v[0]=v[1]=0;
        s.at=[o[0],o[1]];o[1]+=sag(k+.5,at);
        M=s.M;Z=s.M0;c=cos(o[2]);e=sin(o[2]);
        for(var j=0;j<3;j++){M[j]=c*Z[j]+e*Z[4+j];M[4+j]=c*Z[4+j]-e*Z[j];M[12+j]=Z[12+j]+Z[j]*o[0]+Z[4+j]*o[1];}}
      this.now=t;this.at=at;},
    draw:function(){
      var k,j,s,o=[0,0,0],A,Z,m,c,e;
      for(k=0;k<=n;k++){m=N[a+k];wave(this.now||0,k,o);o[1]+=sag(k,this.at||0);c=cos(o[2]);e=sin(o[2]);
        P[k]=[m.x+m.r[0]*o[0]+m.u[0]*o[1],m.y+m.r[1]*o[0]+m.u[1]*o[1],m.z+m.r[2]*o[0]+m.u[2]*o[1]];
        D[k]=[c*m.r[0]+e*m.u[0],c*m.r[1]+e*m.u[1],c*m.r[2]+e*m.u[2],c*m.u[0]-e*m.r[0],c*m.u[1]-e*m.r[1],c*m.u[2]-e*m.r[2]];}
      for(k=0;k<=n;k++){A=P[k];if(!seen(A[0],A[1],A[2],2.5))continue;m=D[k];
        if(k===n){c=N[a+n].f;draw(MD.rpost,[m[0],m[1],m[2],0,m[3],m[4],m[5],0,-c[0],-c[1],-c[2],0,A[0],A[1],A[2],1]);continue;}
        Z=P[k+1];draw(MD['rope'+k%4],[m[0],m[1],m[2],0,m[3],m[4],m[5],0,A[0]-Z[0],A[1]-Z[1],A[2]-Z[2],0,A[0],A[1],A[2],1]);
        draw(MD['slat'+(k*7+(k>>2))%3],mul(S[a+k].M,rot(1,.07*sin(k*5.3))));}}};
}
export function tree(b,i,x){b.bake.push({i:i,k:'tree',x:x,s:.85+b.rnd()*.4});return {i:i,M:mul(b.nodes[i].M,trans(x,0,0)),t:0,upd:function(){},bump:function(v){sfx.thud(v);},hit:function(){cap(this.M,0,0,0,0,2,0,.32,0,0,0,0,0,0,.2,this,0);},draw:function(){}};}
export function log(b,i,w){return {i:i,M:b.nodes[i].M,solid:true,slip:true,x:0,y:0,hx:.7,hz:5,upd:function(t){this.g=-t*w/1.2;},
  hit:function(){cap(this.M,0,-1.2,-4.95,0,-1.2,4.95,1.2,w,0,0,w,0,0,0,this,0);},draw:function(){draw(MD.log,mul(this.M,mul(trans(0,-1.2,0),rot(2,this.g))));}};}
