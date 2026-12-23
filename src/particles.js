/* sparkles, dust and confetti */
import {max,PI,cos,sin,hex,calm} from './util.js';
import {gl} from './gl.js';

export var DN=260,dp=[],dBuf=gl.createBuffer(),dAB=new ArrayBuffer(DN*20),dF=new Float32Array(dAB),dU=new Uint8Array(dAB);
export function dust(x,y,z,vx,vy,vz,life,size,c,round,g){if(dp.length>=DN)dp.shift();dp.push({x:x,y:y,z:z,vx:vx,vy:vy,vz:vz,t:life,l:life,s:size,c:c,r:round,g:g});}
export function burst(x,y,z,n,c,sp,round){for(var i=0;i<n;i++){var a=Math.random()*2*PI,u=Math.random();dust(x,y,z,cos(a)*sp*u,sp*(.4+Math.random()),sin(a)*sp*u,.4+Math.random()*.4,.2,c,round,12);}}
var CONF=['#ff3b4e','#ffd02e','#2b7bf0','#27b86a','#ff7ac0','#ffffff'].map(hex);
export function confetti(x,y,z){for(var i=0;i<(calm?30:150);i++){var a=Math.random()*2*PI,s=2+Math.random()*7;dust(x+cos(a)*2,y,z+sin(a)*2,cos(a)*s,5+Math.random()*11,sin(a)*s,1.6+Math.random()*1.4,.24,CONF[i%6],0,9);}}
export function moveDust(dt){
  var i,d;
  for(i=dp.length-1;i>=0;i--){
    d=dp[i];d.t-=dt;if(d.t<=0){dp.splice(i,1);continue;}
    d.vy-=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;
    if(!d.r){d.vx*=1-dt;d.vz*=1-dt;d.vy=max(d.vy,-3.5);} /* confetti flutters */
  }
}
