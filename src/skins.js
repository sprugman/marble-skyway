/* ball designs, painted per pixel from the direction on the sphere */
import {sin,hex,abs,PI,clamp,sqrt,max,cos,min} from './util.js';
import {save} from './save.js';
import {gl} from './gl.js';
import {norm} from './matrix.js';

export function hsh(x,y,z){var s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);}
function vn(x,y,z){var X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),i,s=0,w;x-=X;y-=Y;z-=Z;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
  for(i=0;i<8;i++){w=(i&1?x:1-x)*(i&2?y:1-y)*(i&4?z:1-z);s+=w*hsh(X+(i&1),Y+(i>>1&1),Z+(i>>2));}return s;}
var ICO=(function(){var g=1.618,a=[],i,j;for(i=-1;i<2;i+=2)for(j=-1;j<2;j+=2)a.push(norm([0,i,j*g]),norm([i,j*g,0]),norm([j*g,0,i]));return a;})();
var C={w:hex('#ffffff'),k:hex('#1c2233'),r:hex('#ff3b4e'),y:hex('#ffd02e'),bl:hex('#2b7bf0'),g:hex('#27b86a'),o:hex('#f27a24')};
/* Saves store balls by position in this list, so add new ones at the end. */
export var SKINS=[
 {n:'Beach ball',c:0,s:.5,f:function(x,y,z,a){return abs(y)>.93?C.w:[C.r,C.w,C.y,C.w,C.bl,C.w][Math.floor((a+PI)/(2*PI)*6)%6];}},
 {n:'Basketball',c:60,s:.15,f:function(x,y,z){return abs(x)<.035||abs(y)<.035||abs(abs(x)-.62)<.03?C.k:C.o;}},
 {n:'Candy swirl',c:120,s:.7,f:function(x,y,z){var a=Math.atan2(y,x)+Math.acos(clamp(z,-1,1))*1.6;return sin(a*5)>0?C.w:C.r;}},
 {n:'Football',c:180,s:.35,f:function(x,y,z){var i,b=0,s=0,d;for(i=0;i<12;i++){d=x*ICO[i][0]+y*ICO[i][1]+z*ICO[i][2];if(d>b){s=b;b=d;}else if(d>s)s=d;}return b>.94||b-s<.022&&b<.94?C.k:C.w;}},
 {n:'Eight ball',c:250,s:.9,f:function(x,y,z){if(z>0){var r=sqrt(x*x+y*y),u=sqrt(x*x+(y-.11)*(y-.11)),l=sqrt(x*x+(y+.12)*(y+.12));if(r<.44)return u<.13&&u>.055||l<.16&&l>.07?C.k:C.w;}return C.k;}},
 {n:'Watermelon',c:320,s:.45,f:function(x,y,z,a){return sin(a*8+vn(x*5,y*7,z*5)*3.4)>.15?hex('#1f7a3d'):hex('#7fd05a');}},
 {n:'Smiley',c:400,s:.5,f:function(x,y,z){if(z>0){var e=Math.pow((abs(x)-.27)/.09,2)+Math.pow((y-.24)/.15,2),r=sqrt(x*x+y*y);if(e<1||r>.46&&r<.55&&y<-.12)return C.k;}return C.y;}},
 {n:'Little planet',c:500,s:.5,f:function(x,y,z){var h=vn(x*2.2+5,y*2.2+5,z*2.2+5)*.7+vn(x*5+9,y*5+9,z*5+9)*.3;return abs(y)>.86?C.w:h>.56?hex('#4cba5b'):h>.52?hex('#f2dc92'):hex('#2377d8');}},
 {n:'Eyeball',c:650,s:.8,f:function(x,y,z){var d=Math.acos(clamp(z,-1,1));if(d<.26)return C.k;if(d<.6)return sin(Math.atan2(y,x)*22)>0?hex('#27a9d9'):hex('#56c9ee');if(d<.66)return hex('#134f7a');return vn(x*7,y*7,z*7)>.76?hex('#ffb1b1'):C.w;}},
 {n:'Mirror ball',c:800,s:1.5,f:function(x,y,z,a){var v=Math.asin(clamp(y,-1,1)),r=Math.floor(v*7),q=Math.floor(a*7*max(.2,cos((r+.5)/7)));var h=hsh(r,q,3);return v*7-r<.1?C.k:[.55+h*.45,.6+h*.4,.72+h*.28];}},
 {n:'Solid gold',c:1200,s:.85,f:function(x,y,z){var k=.9+.1*vn(x*3,y*3,z*3);return [1.0,.8*k,.12*k];}},
 {n:'Ada',c:0,s:.6,hd:2,f:function(x,y,z){ /* the name faces out on four sides, so it stays readable as the ball rolls */
   var v=z>=abs(y)?y:y>=abs(z)?-z:-z>=abs(y)?-y:z,d,a=abs(x);
   function seg(ax,ay,bx,by){var ex=bx-ax,ey=by-ay,t=clamp(((x-ax)*ex+(v-ay)*ey)/(ex*ex+ey*ey),0,1);return sqrt(Math.pow(x-ax-ex*t,2)+Math.pow(v-ay-ey*t,2));}
   function ring(cx){return abs(sqrt(Math.pow(x-cx,2)+Math.pow(v+.09,2))-.13);}
   d=min(seg(-.57,-.22,-.4,.27),seg(-.23,-.22,-.4,.27),seg(-.5,-.05,-.3,-.05),ring(.02),seg(.15,-.22,.15,.27),ring(.4),seg(.53,-.22,.53,.04));
   return d<.05?C.w:a>.8?hex('#ff5fb0'):a>.73?C.w:d<.085?hex('#1748b0'):hex('#2f8bff');}},
 {n:'Green apple',c:350,s:.75,f:function(x,y,z){var k=vn(x*3+2,y*2,z*3)*.5+vn(x*9,y*3,z*9)*.2,r=sqrt(x*x+z*z);if(y>.9)return r<.13?hex('#6b4a2a'):hex('#a7c957');return y<-.97?hex('#6b4a2a'):[.36+k*.42,.68+k*.2,.2+k*.12];}},
 {n:'Blue sky',c:450,s:.35,f:function(x,y,z){var h=vn(x*2.6+3,y*4.4+7,z*2.6+1)*.68+vn(x*7+2,y*9,z*7+4)*.32,k=clamp((h-.5)/.09,0,1);return [.33+.67*k,.66+.34*k,.93+.07*k];}}
];
SKINS.forEach(function(k,i){if(!k.c&&save.own.indexOf(i)<0)save.own.push(i);});
var skinTex=[];
export function skinTexture(i){
  if(skinTex[i])return skinTex[i];
  var hd=SKINS[i].hd||1,W=256*hd,H=128*hd,d=new Uint8Array(W*H*4),x,y,o,p,t,s,c,f=SKINS[i].f;
  for(y=0;y<H;y++)for(x=0;x<W;x++){p=(x+.5)/W*2*PI;t=(y+.5)/H*PI;s=sin(t);var X=s*sin(p),Z=-s*cos(p);
    c=f(X,cos(t),Z,Math.atan2(X,Z));o=(y*W+x)*4;d[o]=c[0]*255;d[o+1]=c[1]*255;d[o+2]=c[2]*255;d[o+3]=255;}
  var q=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,q);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,d);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  return skinTex[i]=q;
}
export var ballBuf=gl.createBuffer(),ballIx=gl.createBuffer(),ballN;
(function(){var U=30,V=20,v=[],ix=[],i,j,p,t,s,a;
  for(j=0;j<=V;j++)for(i=0;i<=U;i++){p=i/U*2*PI;t=j/V*PI;s=sin(t);v.push(s*sin(p),cos(t),-s*cos(p),i/U,j/V);}
  for(j=0;j<V;j++)for(i=0;i<U;i++){a=j*(U+1)+i;ix.push(a,a+U+2,a+U+1,a,a+1,a+U+2);}
  gl.bindBuffer(gl.ARRAY_BUFFER,ballBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ballIx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);ballN=ix.length;})();
export var flatBuf=gl.createBuffer(),fullBuf=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,flatBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,0,1,1,0,1,-1,0,-1,1,0,-1]),gl.STATIC_DRAW);
gl.bindBuffer(gl.ARRAY_BUFFER,fullBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),gl.STATIC_DRAW);
