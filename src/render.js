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
import {eachPart} from './backdrop.js';
import {eachHopper} from './hoppers.js';
import {eachOwl} from './owls.js';
import {B,floorAt} from './physics.js';
import {dp,dF,dU,dBuf} from './particles.js';

export var W=0,H=0,VP,PX,PY,stats={d:0,q:0},blobs=[],cur=null,tan=.5;
function use(p){gl.useProgram(p.p);}
export function draw(m,M){
  if(m!==cur){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(pWorld.a.p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(pWorld.a.n,3,gl.BYTE,true,20,12);gl.vertexAttribPointer(pWorld.a.c,4,gl.UNSIGNED_BYTE,true,20,16);cur=m;}
  gl.uniformMatrix4fv(pWorld.u.m,false,M);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);stats.d++;stats.q+=m.n/3;
}
var FAR=235; /* how far you can see the track */
export function seen(x,y,z,r){var w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(w<-r||w>FAR+r)return false;
  return abs(VP[0]*x+VP[4]*y+VP[8]*z+VP[12])<w+r*sqrt(PX*PX+1)&&abs(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])<w+r*sqrt(PY*PY+1);}
function attribs(list){for(var i=0;i<5;i++)if(list.indexOf(i)>=0)gl.enableVertexAttribArray(i);else gl.disableVertexAttribArray(i);}
function vals(o){return Object.keys(o).map(function(k){return o[k];});}
export function resize(){W=window.innerWidth;H=window.innerHeight;var s=min(window.devicePixelRatio||1,2)*game.quality;cv.width=max(1,Math.round(W*s));cv.height=max(1,Math.round(H*s));}
/* where the view is this frame: eye, then forward, right and up directions */
var eye,fwd,right,up;
var SKYSUN=norm([-.35,.42,-.8]); /* the sun you can see; SUN is the light */

export function render(){
  if(!W||!H)return;
  var T=theme();
  setView();
  stats.d=stats.q=0;blobs=[];cur=null;
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(T.fog[0],T.fog[1],T.fog[2],1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);
  gl.depthRange(0,.9); /* the backdrop has the last tenth of the depth, so it is always behind */
  drawBall(T);
  drawWorld(T);
  gl.depthRange(.9,1);
  drawBackdrop(T);
  drawSky(T); /* after the solid things, so only the gaps between them cost anything */
  gl.depthRange(0,.9);
  drawShadows();
  if(dp.length)drawDust();
}

function setView(){
  var asp=W/H,rush=calm?0:clamp((sqrt(B.vx*B.vx+B.vz*B.vz)-13)/9,0,1)*.07, /* the view widens at speed */
    shake=calm?0:cam.shake*sin(game.clock*60)*.5,zNear=.25,zFar=300,e=cam.eye,l=cam.look;
  tan=(asp>=1?.56:min(.95,.43/asp))+rush;PY=1/tan;PX=PY/asp;
  eye=[e[0]+shake,e[1]+shake*.6,e[2]];
  fwd=norm([l[0]-e[0],l[1]-e[1],l[2]-e[2]]);right=norm([-fwd[2],0,fwd[0]]);up=cross(right,fwd);
  VP=mul([PX,0,0,0,0,PY,0,0,0,0,(zFar+zNear)/(zNear-zFar),-1,0,0,2*zFar*zNear/(zNear-zFar),0],
    [right[0],up[0],-fwd[0],0,right[1],up[1],-fwd[1],0,right[2],up[2],-fwd[2],0,-dot(right,eye),-dot(up,eye),dot(fwd,eye),1]);
}

function drawBall(T){
  var u=pBall.u,q=B.q,x=q[0],y=q[1],z=q[2],w=q[3],s=R,skin=game.mode==='title'?game.browse:save.skin;
  use(pBall);attribs(vals(pBall.a));gl.bindBuffer(gl.ARRAY_BUFFER,ballBuf);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ballIx);
  gl.vertexAttribPointer(pBall.a.p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(pBall.a.t,2,gl.FLOAT,false,20,12);
  gl.uniformMatrix4fv(u.vp,false,VP);
  gl.uniformMatrix4fv(u.m,false,[s*(1-2*(y*y+z*z)),s*2*(x*y+z*w),s*2*(x*z-y*w),0,s*2*(x*y-z*w),s*(1-2*(x*x+z*z)),s*2*(y*z+x*w),0,s*2*(x*z+y*w),s*2*(y*z-x*w),s*(1-2*(x*x+y*y)),0,B.x,B.y,B.z,1]);
  gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.sun,SUN);gl.uniform3fv(u.sunC,T.sun);gl.uniform3fv(u.amb,T.amb);gl.uniform3fv(u.top,T.top);gl.uniform3fv(u.fog,T.fog);
  gl.uniform1f(u.gloss,SKINS[skin].s);gl.bindTexture(gl.TEXTURE_2D,skinTexture(skin));
  gl.drawElements(gl.TRIANGLES,ballN,gl.UNSIGNED_SHORT,0);
}

/* is something at node i within d nodes of the ball, along the main path? */
function near(i,d){return abs(mi(i)-mi(B.i))<=d;}
/* is the origin of matrix M in view, give or take r? */
function seenM(M,r){return seen(M[12],M[13],M[14],r);}

function drawWorld(T){
  var u=pWorld.u,t=game.clock+game.extra,c=cos(t*3),n=sin(t*3);
  function spinning(x,y,z){return [c,0,-n,0,0,1,0,0,n,0,c,0,x,y,z,1];}
  use(pWorld);attribs(vals(pWorld.a));gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,quadIx);
  gl.uniformMatrix4fv(u.vp,false,VP);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.fog,T.fade);gl.uniform1f(u.mist,cam.mist);gl.uniform3fv(u.low,T.low);gl.uniform3f(u.haze,65,FAR-15,0);gl.uniform3fv(u.sun,SUN);gl.uniform3fv(u.sunC,T.sun);gl.uniform3fv(u.amb,T.amb);
  L.chunks.forEach(function(k){if(seen(k.x,k.y,k.z,k.r))draw(k,ID);});
  L.objs.forEach(function(o){if(near(o.i,74)&&seen(o.M[12],o.M[13]+2,o.M[14],o.rad||8))o.draw();});
  L.checks.forEach(function(k){
    var M=L.nodes[k.i].M,flag=k.on?MD.flag1:MD.flag0;if(k.hide||!seenM(M,5))return;
    draw(flag,mul(M,mul(trans(-2.85,2.2,0),rot(1,.25*sin(t*3)))));
    draw(flag,mul(M,mul(trans(2.85,2.2,0),rot(1,PI+.25*sin(t*3+1)))));
  });
  L.props.forEach(function(g){if(near(g.i,75)&&seenM(g.M,14))g.list.forEach(function(p){if(p.t<4&&p.y>-20)draw(MD[g.kind],propM(g,p));});});
  L.coins.forEach(function(k){if(k.on&&near(k.i,54)&&seen(k.x,k.y,k.z,.6))draw(MD.coin,spinning(k.x,k.y,k.z));});
  L.gems.forEach(function(k){if(k.on&&seen(k.x,k.y,k.z,.8))draw(MD.gem,spinning(k.x,k.y+.12*sin(t*2.5),k.z));});
  L.portals.forEach(function(k){
    var r=k.r*(1+.03*sin(t*4)),M;if(!seenM(k.M,k.r+1))return;
    M=mul(k.M,scaleM(r,r,r));draw(MD.ring,M);if(k.on)draw(MD.swirl,mul(M,rot(2,t*1.8)));
  });
  eachHopper(draw,function(M){blobs.push([[M[12]+M[4]*.03,M[13]+M[5]*.03,M[14]+M[6]*.03],M,.85,.5]);});
  eachOwl(function(m,M){if(seenM(M,3))draw(m,M);});
  L.chests.forEach(function(k){if(near(k.i,74)&&seenM(k.M,1.5))draw(k.on?MD.chest0:MD.chest1,k.M);});
  L.deco.forEach(function(k){ /* clouds and balloons bob */
    var d=T.near.clear?clamp((130-sqrt(Math.pow(k.x-eye[0],2)+Math.pow(k.z-eye[2],2)))/45,0,1):1,s=k.s*d,a=cos(k.a)*s,b=sin(k.a)*s;if(!d)return;
    if(seen(k.x,k.y,k.z,8*s))draw(MD[k.m],[a,0,-b,0,0,s,0,0,b,0,a,0,k.x,k.y+sin(t*.6+k.p)*.6,k.z,1]);
  });
}
/* The far-away world, straight after drawWorld and with its settings. It is drawn as if the eye were at 0,0,0. */
function drawBackdrop(T){
  var u=pWorld.u,n=4,f=2600,V=mul([PX,0,0,0,0,PY,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0],[right[0],up[0],-fwd[0],0,right[1],up[1],-fwd[1],0,right[2],up[2],-fwd[2],0,0,0,0,1]),sky=null;
  gl.uniformMatrix4fv(u.vp,false,V);gl.uniform3f(u.eye,0,0,0);gl.uniform1f(u.mist,-1e5);gl.uniform3fv(u.fog,T.fog);gl.uniform3f(u.amb,T.amb[0]*1.28,T.amb[1]*1.28,T.amb[2]*1.28);
  eachPart(T,eye,function(m,M,isSky){
    var x=M[0]*m.x+M[4]*m.y+M[8]*m.z+M[12],y=M[1]*m.x+M[5]*m.y+M[9]*m.z+M[13],z=M[2]*m.x+M[6]*m.y+M[10]*m.z+M[14],r=m.r*max(sqrt(M[0]*M[0]+M[1]*M[1]+M[2]*M[2]),sqrt(M[4]*M[4]+M[5]*M[5]+M[6]*M[6])),w=V[3]*x+V[7]*y+V[11]*z;
    if(w<-r||abs(V[0]*x+V[4]*y+V[8]*z)>w+r*sqrt(PX*PX+1)||abs(V[1]*x+V[5]*y+V[9]*z)>w+r*sqrt(PY*PY+1))return;
    if(sky!==!!isSky){sky=!!isSky;if(sky)gl.uniform3f(u.haze,9000,9999,0);else gl.uniform3f(u.haze,170,1300,.1);} /* the moon and stars are not hazy */
    draw(m,M);
  });
}
/* where a crate or pin is, tumbling if it has been knocked */
function propM(g,p){
  var M=mul(g.M,trans(p.x,p.y,p.z)),t=min(p.t,1.2);
  if(!p.on)return M;
  return mul(M,g.kind==='pin'?mul(rot(1,p.dir),rot(0,p.th)):mul(rot(0,p.ax*t),rot(2,p.az*t)));
}

function drawSky(T){
  var u=pSky.u;
  use(pSky);attribs([pSky.a.p]);gl.bindBuffer(gl.ARRAY_BUFFER,fullBuf);gl.vertexAttribPointer(pSky.a.p,3,gl.FLOAT,false,0,0);
  gl.uniform3f(u.right,right[0]/PX,right[1]/PX,right[2]/PX);gl.uniform3f(u.upv,up[0]/PY,up[1]/PY,up[2]/PY);gl.uniform3fv(u.fwd,fwd);
  gl.uniform3fv(u.top,T.top);gl.uniform3fv(u.mid,T.mid);gl.uniform3fv(u.fog,T.fog);gl.uniform3fv(u.sun,SKYSUN);gl.uniform3f(u.sunC,T.sun[0]*T.glow,T.sun[1]*T.glow,T.sun[2]*T.glow);
  gl.depthMask(false);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}

/* Soft round shadows: the ball's, and any that objects added to blobs as they were drawn, as [place, matrix, size, darkness] */
function drawShadows(){
  var k=floorAt(B.x,B.y,B.z),u=pBlob.u;
  if(k&&k.d<14)blobs.push([[B.x+k.M[4]*.03,B.y-k.d+k.M[5]*.03,B.z+k.M[6]*.03],k.M,.62+k.d*.05,.62*max(.25,1-k.d*.07)]);
  use(pBlob);attribs([pBlob.a.p]);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER,flatBuf);gl.vertexAttribPointer(pBlob.a.p,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(u.vp,false,VP);
  blobs.forEach(function(b){
    var p=b[0],m=b[1],s=b[2];gl.uniform1f(u.a,b[3]);
    gl.uniformMatrix4fv(u.m,false,[m[0]*s,m[1]*s,m[2]*s,0,m[4],m[5],m[6],0,m[8]*s,m[9]*s,m[10]*s,0,p[0],p[1],p[2],1]);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  });
  gl.disable(gl.BLEND);
}

/* 20 bytes a speck: place and size as floats, then colour and roundness as bytes */
function drawDust(){
  var i,k,f,b;
  for(i=0;i<dp.length;i++){
    k=dp[i];f=i*5;b=i*20+16;
    dF[f]=k.x;dF[f+1]=k.y;dF[f+2]=k.z;dF[f+3]=k.s*min(1,k.t/k.l*2);
    dU[b]=k.c[0]*255;dU[b+1]=k.c[1]*255;dU[b+2]=k.c[2]*255;dU[b+3]=k.r?255:0;
  }
  use(pDot);attribs(vals(pDot.a));gl.bindBuffer(gl.ARRAY_BUFFER,dBuf);gl.bufferData(gl.ARRAY_BUFFER,dF,gl.DYNAMIC_DRAW);
  gl.vertexAttribPointer(pDot.a.p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(pDot.a.z,1,gl.FLOAT,false,20,12);gl.vertexAttribPointer(pDot.a.c,4,gl.UNSIGNED_BYTE,true,20,16);
  gl.uniformMatrix4fv(pDot.u.vp,false,VP);gl.uniform1f(pDot.u.k,cv.height*PY/2);
  gl.drawArrays(gl.POINTS,0,dp.length);
}
