/* drawing */
import {game,cam} from './state.js';
import {abs,sqrt,min,max,calm,clamp,sin,PI,cos} from './util.js';
import {save} from './save.js';
import {gl,pWorld,cv,pBall,pSky,pBlob,pDot} from './gl.js';
import {norm,cross,mul,dot,ID,trans,rot,scaleM} from './matrix.js';
import {quadIx} from './mesh.js';
import {SUN} from './themes.js';
import {MD} from './models.js';
import {ballBuf,ballIx,SKINS,skinTexture,ballN,fullBuf,flatBuf} from './skins.js';
import {R} from './builder.js';
import {mi} from './paths.js';
import {theme,L} from './level.js';
import {B,floorAt} from './physics.js';
import {dp,dF,dU,dBuf} from './particles.js';

export var W=0,H=0,VP,PX,PY,fwd,stats={d:0,q:0},blobs=[],cur=null,tan=.5;
function use(p){gl.useProgram(p.p);}
export function draw(m,M){
  if(m!==cur){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(pWorld.a.p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(pWorld.a.n,3,gl.BYTE,true,20,12);gl.vertexAttribPointer(pWorld.a.c,4,gl.UNSIGNED_BYTE,true,20,16);cur=m;}
  gl.uniformMatrix4fv(pWorld.u.m,false,M);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);stats.d++;stats.q+=m.n/3;
}
export function seen(x,y,z,r){var w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(w<-r||w>165+r)return false;
  return abs(VP[0]*x+VP[4]*y+VP[8]*z+VP[12])<w+r*sqrt(PX*PX+1)&&abs(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])<w+r*sqrt(PY*PY+1);}
function attribs(list){for(var i=0;i<5;i++)if(list.indexOf(i)>=0)gl.enableVertexAttribArray(i);else gl.disableVertexAttribArray(i);}
function vals(o){return Object.keys(o).map(function(k){return o[k];});}
export function resize(){W=window.innerWidth;H=window.innerHeight;var s=min(window.devicePixelRatio||1,2)*game.quality;cv.width=max(1,Math.round(W*s));cv.height=max(1,Math.round(H*s));}
export function render(){
  var T=theme();
  if(!W||!H)return;
  var asp=W/H,wide=calm?0:clamp((sqrt(B.vx*B.vx+B.vz*B.vz)-13)/9,0,1)*.07,i,o,M,k;
  tan=(asp>=1?.56:min(.95,.43/asp))+wide;PY=1/tan;PX=PY/asp;
  var sx=calm?0:cam.shake*sin(game.clock*60)*.5,E=[cam.eye[0]+sx,cam.eye[1]+sx*.6,cam.eye[2]],f=norm([cam.look[0]-cam.eye[0],cam.look[1]-cam.eye[1],cam.look[2]-cam.eye[2]]),r=norm([-f[2],0,f[0]]),u=cross(r,f),nr=.25,fr=260;fwd=f;
  VP=mul([PX,0,0,0,0,PY,0,0,0,0,(fr+nr)/(nr-fr),-1,0,0,2*fr*nr/(nr-fr),0],[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,E),-dot(u,E),dot(f,E),1]);
  stats.d=stats.q=0;blobs=[];cur=null;
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(T.fog[0],T.fog[1],T.fog[2],1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);
  /* ball */
  use(pBall);attribs(vals(pBall.a));gl.bindBuffer(gl.ARRAY_BUFFER,ballBuf);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ballIx);
  gl.vertexAttribPointer(pBall.a.p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(pBall.a.t,2,gl.FLOAT,false,20,12);
  var q=B.q,x=q[0],y=q[1],z=q[2],w=q[3],s=R;
  M=[s*(1-2*(y*y+z*z)),s*2*(x*y+z*w),s*2*(x*z-y*w),0,s*2*(x*y-z*w),s*(1-2*(x*x+z*z)),s*2*(y*z+x*w),0,s*2*(x*z+y*w),s*2*(y*z-x*w),s*(1-2*(x*x+y*y)),0,B.x,B.y,B.z,1];
  o=pBall.u;gl.uniformMatrix4fv(o.vp,false,VP);gl.uniformMatrix4fv(o.m,false,M);gl.uniform3fv(o.eye,E);gl.uniform3fv(o.sun,SUN);gl.uniform3fv(o.sunC,T.sun);gl.uniform3fv(o.amb,T.amb);gl.uniform3fv(o.top,T.top);gl.uniform3fv(o.fog,T.fog);
  var skin=game.mode==='title'?game.browse:save.skin;gl.uniform1f(o.gloss,SKINS[skin].s);gl.bindTexture(gl.TEXTURE_2D,skinTexture(skin));
  gl.drawElements(gl.TRIANGLES,ballN,gl.UNSIGNED_SHORT,0);
  /* world */
  use(pWorld);attribs(vals(pWorld.a));gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,quadIx);o=pWorld.u;
  gl.uniformMatrix4fv(o.vp,false,VP);gl.uniform3fv(o.eye,E);gl.uniform3fv(o.fog,T.fog);gl.uniform1f(o.mist,cam.mist);gl.uniform3fv(o.sun,SUN);gl.uniform3fv(o.sunC,T.sun);gl.uniform3fv(o.amb,T.amb);
  for(i=0;i<L.chunks.length;i++){k=L.chunks[i];if(seen(k.x,k.y,k.z,k.r))draw(k,ID);}
  for(i=0;i<L.objs.length;i++){k=L.objs[i];if(abs(mi(k.i)-mi(B.i))<75&&seen(k.M[12],k.M[13]+2,k.M[14],k.rad||8))k.draw();}
  for(i=0;i<L.checks.length;i++){k=L.checks[i];M=L.nodes[k.i].M;if(!k.hide&&seen(M[12],M[13],M[14],5)){draw(k.on?MD.flag1:MD.flag0,mul(M,mul(trans(-2.85,2.2,0),rot(1,.25*sin(game.clock*3)))));draw(k.on?MD.flag1:MD.flag0,mul(M,mul(trans(2.85,2.2,0),rot(1,PI+.25*sin(game.clock*3+1)))));}}
  for(i=0;i<L.props.length;i++){k=L.props[i];if(abs(mi(k.i)-mi(B.i))>75||!seen(k.M[12],k.M[13],k.M[14],14))continue;
    k.list.forEach(function(p){if(p.t<4&&p.y>-20){M=mul(k.M,trans(p.x,p.y,p.z));if(p.on)M=mul(M,k.kind==='pin'?mul(rot(1,p.dir),rot(0,p.th)):mul(rot(0,p.ax*min(p.t,1.2)),rot(2,p.az*min(p.t,1.2))));draw(MD[k.kind],M);}});}
  var c=cos(game.clock*3),n=sin(game.clock*3);
  for(i=0;i<L.coins.length;i++){k=L.coins[i];if(k.on&&abs(mi(k.i)-mi(B.i))<55&&seen(k.x,k.y,k.z,.6))draw(MD.coin,[c,0,-n,0,0,1,0,0,n,0,c,0,k.x,k.y,k.z,1]);}
  for(i=0;i<3;i++){k=L.gems[i];if(k.on&&seen(k.x,k.y,k.z,.8))draw(MD.gem,[c,0,-n,0,0,1,0,0,n,0,c,0,k.x,k.y+.12*sin(game.clock*2.5),k.z,1]);}
  for(i=0;i<L.portals.length;i++){k=L.portals[i];if(!seen(k.M[12],k.M[13],k.M[14],k.r+1))continue;var pr=k.r*(1+.03*sin(game.clock*4));
    M=mul(k.M,scaleM(pr,pr,pr));draw(MD.ring,M);if(k.on)draw(MD.swirl,mul(M,rot(2,game.clock*1.8)));}
  for(i=0;i<L.chests.length;i++){k=L.chests[i];if(abs(mi(k.i)-mi(B.i))<75&&seen(k.M[12],k.M[13],k.M[14],1.5))draw(k.on?MD.chest0:MD.chest1,k.M);}
  for(i=0;i<L.deco.length;i++){k=L.deco[i];if(seen(k.x,k.y,k.z,8*k.s))draw(MD[k.m],[cos(k.a)*k.s,0,-sin(k.a)*k.s,0,0,k.s,0,0,sin(k.a)*k.s,0,cos(k.a)*k.s,0,k.x,k.y+sin(game.clock*.6+k.p)*.6,k.z,1]);}
  /* sky behind everything */
  use(pSky);attribs([pSky.a.p]);gl.bindBuffer(gl.ARRAY_BUFFER,fullBuf);gl.vertexAttribPointer(pSky.a.p,3,gl.FLOAT,false,0,0);o=pSky.u;
  gl.uniform3f(o.right,r[0]/PX,r[1]/PX,r[2]/PX);gl.uniform3f(o.upv,u[0]/PY,u[1]/PY,u[2]/PY);gl.uniform3fv(o.fwd,f);gl.uniform3fv(o.top,T.top);gl.uniform3fv(o.fog,T.fog);gl.uniform3fv(o.sun,SKYSUN);gl.uniform3fv(o.sunC,T.sun);
  gl.depthMask(false);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  /* soft shadows */
  k=floorAt(B.x,B.y,B.z);if(k&&k.d<14)blobs.push([[B.x+k.M[4]*.03,B.y-k.d+k.M[5]*.03,B.z+k.M[6]*.03],k.M,.62+k.d*.05,.62*max(.25,1-k.d*.07)]);
  use(pBlob);attribs([pBlob.a.p]);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindBuffer(gl.ARRAY_BUFFER,flatBuf);gl.vertexAttribPointer(pBlob.a.p,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(pBlob.u.vp,false,VP);
  blobs.forEach(function(b){var m=b[1],s=b[2],p=b[0];gl.uniform1f(pBlob.u.a,b[3]);gl.uniformMatrix4fv(pBlob.u.m,false,[m[0]*s,m[1]*s,m[2]*s,0,m[4],m[5],m[6],0,m[8]*s,m[9]*s,m[10]*s,0,p[0],p[1],p[2],1]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);});
  gl.disable(gl.BLEND);
  if(dp.length){for(i=0;i<dp.length;i++){k=dp[i];dF[i*5]=k.x;dF[i*5+1]=k.y;dF[i*5+2]=k.z;dF[i*5+3]=k.s*min(1,k.t/k.l*2);dU[i*20+16]=k.c[0]*255;dU[i*20+17]=k.c[1]*255;dU[i*20+18]=k.c[2]*255;dU[i*20+19]=k.r?255:0;}
    use(pDot);attribs(vals(pDot.a));gl.bindBuffer(gl.ARRAY_BUFFER,dBuf);gl.bufferData(gl.ARRAY_BUFFER,dF,gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(pDot.a.p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(pDot.a.z,1,gl.FLOAT,false,20,12);gl.vertexAttribPointer(pDot.a.c,4,gl.UNSIGNED_BYTE,true,20,16);
    gl.uniformMatrix4fv(pDot.u.vp,false,VP);gl.uniform1f(pDot.u.k,cv.height*PY/2);gl.drawArrays(gl.POINTS,0,dp.length);}
}
var SKYSUN=norm([-.35,.42,-.8]);
