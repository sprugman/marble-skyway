/* WebGL setup and shaders */
import {$} from './util.js';

export var cv=$('c'),opt={alpha:false,antialias:true,depth:true,stencil:false,preserveDrawingBuffer:false};
export var gl=cv.getContext('webgl',opt)||cv.getContext('experimental-webgl',opt);
if(!gl){$('hint').textContent='This browser has WebGL turned off, so the game cannot start.';$('play').hidden=true;throw new Error('no WebGL');}
function program(vs,fs){
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
    if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;}
  var p=gl.createProgram(),i,n,a;gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
  gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);
  var r={p:p,a:{},u:{}};
  for(i=0,n=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i<n;i++){a=gl.getActiveAttrib(p,i).name;r.a[a]=gl.getAttribLocation(p,a);}
  for(i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){a=gl.getActiveUniform(p,i).name;r.u[a]=gl.getUniformLocation(p,a);}
  return r;
}
/* All lighting and fog for the world is per vertex: the pixel shader is a single copy. */
/* far things fade to fog between haze.x and haze.y away, everything by at least haze.z; deep things fade to low */
var FOG='uniform vec3 eye,fog,low,haze;uniform float mist;vec3 foggy(vec3 c,vec3 w){return mix(mix(c,low,smoothstep(mist,mist-26.,w.y)),fog,max(haze.z,smoothstep(haze.x,haze.y,distance(w,eye))));}';
export var pWorld=program(
 'attribute vec3 p;attribute vec3 n;attribute vec4 c;uniform mat4 vp,m;uniform vec3 sun,sunC,amb;varying vec3 v;'+FOG+
 'void main(){vec4 w=m*vec4(p,1.);vec3 N=normalize((m*vec4(n,0.)).xyz);'+
 'vec3 l=amb*(.72+.28*N.y)+sunC*max(dot(N,sun),0.);v=foggy(c.rgb*mix(l,vec3(1.),c.a),w.xyz);gl_Position=vp*w;}',
 'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}');
export var pBall=program(
 'attribute vec3 p;attribute vec2 t;uniform mat4 vp,m;varying vec3 N,W;varying vec2 T;'+
 'void main(){vec4 w=m*vec4(p,1.);W=w.xyz;N=(m*vec4(p,0.)).xyz;T=t;gl_Position=vp*w;}',
 'precision highp float;varying vec3 N,W;varying vec2 T;uniform sampler2D s;uniform vec3 eye,sun,sunC,amb,top,fog;uniform float gloss;'+
 'void main(){vec3 n=normalize(N),e=normalize(eye-W),r=reflect(-e,n);vec3 c=texture2D(s,T).rgb;'+
 'vec3 l=amb*(.68+.32*n.y)+sunC*max(dot(n,sun),0.);float f=pow(1.-max(dot(n,e),0.),3.);'+
 'vec3 sky=mix(fog,top,clamp(r.y,0.,1.));gl_FragColor=vec4(mix(c*l,sky,min(1.,(f*.7+.12)*gloss))+pow(max(dot(r,sun),0.),40.)*gloss*.8,1.);}');
export var pBlob=program(
 'attribute vec3 p;uniform mat4 vp,m;varying vec2 q;void main(){q=p.xz;gl_Position=vp*m*vec4(p,1.);}',
 'precision mediump float;varying vec2 q;uniform float a;void main(){float d=dot(q,q);gl_FragColor=vec4(.05,.08,.2,a*max(0.,1.-d)*(1.-.4*d));}');
export var pSky=program(
 'attribute vec3 p;uniform vec3 right,upv,fwd;varying vec3 d;void main(){d=fwd+right*p.x+upv*p.y;gl_Position=vec4(p.xy,.99999,1.);}',
 'precision mediump float;varying vec3 d;uniform vec3 top,mid,fog,sun,sunC;void main(){vec3 n=normalize(d);'+
 'float s=max(dot(n,sun),0.);vec3 c=mix(mix(fog,mid,smoothstep(.02,.3,n.y)),top,smoothstep(.2,.75,n.y));gl_FragColor=vec4(c+sunC*(pow(s,8.)*.16+smoothstep(.9965,.9975,s)*.6),1.);}');
export var pDot=program(
 'attribute vec3 p;attribute float z;attribute vec4 c;uniform mat4 vp;uniform float k;varying vec4 v;void main(){v=c;gl_Position=vp*vec4(p,1.);gl_PointSize=clamp(z*k/gl_Position.w,1.,60.);}',
 'precision mediump float;varying vec4 v;void main(){vec2 q=gl_PointCoord-.5;if(v.a>.5&&dot(q,q)>.25)discard;gl_FragColor=vec4(v.rgb,1.);}');
