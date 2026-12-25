/* mesh builder: everything is quads sharing one index buffer */
import {sqrt,max,min,PI,cos,sin,clamp} from './util.js';
import {gl} from './gl.js';
import {norm,cross,at} from './matrix.js';

export var MAXQ=16000,quadIx=gl.createBuffer();
(function(){var a=new Uint16Array(MAXQ*6),i,v;for(i=0,v=0;i<a.length;i+=6,v+=4){a[i]=v;a[i+1]=v+1;a[i+2]=v+2;a[i+3]=v;a[i+4]=v+2;a[i+5]=v+3;}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,quadIx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,a,gl.STATIC_DRAW);})();
export function Mesh(){this.v=[];this.m=null;}
Mesh.prototype={
  /* corners counter-clockwise; n = one normal, or four; glow 0..1 skips lighting */
  quad:function(a,b,c,d,col,glow,n){
    var P=[a,b,c,d],i,p,q,m=this.m,flat=n&&n.length===3,U,V,Z;
    if(m){U=1/(m[0]*m[0]+m[1]*m[1]+m[2]*m[2]);V=1/(m[4]*m[4]+m[5]*m[5]+m[6]*m[6]);Z=1/(m[8]*m[8]+m[9]*m[9]+m[10]*m[10]);} /* so that stretching bends normals the right way */
    if(!n){n=norm(cross([c[0]-a[0],c[1]-a[1],c[2]-a[2]],[d[0]-b[0],d[1]-b[1],d[2]-b[2]]));flat=true;}
    for(i=0;i<4;i++){p=P[i];q=flat?n:n[i];
      if(m){p=at(m,p[0],p[1],p[2]);q=norm([m[0]*q[0]*U+m[4]*q[1]*V+m[8]*q[2]*Z,m[1]*q[0]*U+m[5]*q[1]*V+m[9]*q[2]*Z,m[2]*q[0]*U+m[6]*q[1]*V+m[10]*q[2]*Z]);}
      this.v.push(p[0],p[1],p[2],q[0],q[1],q[2],col[0],col[1],col[2],glow||0);}
  },
  box:function(x,y,z,hx,hy,hz,col,glow){
    var c=[x,y,z],h=[hx,hy,hz],i,s;
    function pt(i,s,a,b){var o=[0,0,0],u=(i+1)%3,v=(i+2)%3;o[i]=c[i]+s*h[i];o[u]=c[u]+a*h[u];o[v]=c[v]+b*h[v];return o;}
    for(i=0;i<3;i++)for(s=-1;s<2;s+=2){
      if(s>0)this.quad(pt(i,s,-1,-1),pt(i,s,1,-1),pt(i,s,1,1),pt(i,s,-1,1),col,glow);
      else this.quad(pt(i,s,-1,-1),pt(i,s,-1,1),pt(i,s,1,1),pt(i,s,1,-1),col,glow);}
  },
  /* spin a [radius,y] profile (listed bottom to top) around y; col may be fn(row,column) */
  lathe:function(pf,n,col,smooth,glow){
    var N=[],j,k,a0,a1,l,r,y,A,B;
    for(j=0;j<pf.length-1;j++){r=pf[j+1][0]-pf[j][0];y=pf[j+1][1]-pf[j][1];l=sqrt(r*r+y*y)||1;N.push([y/l,-r/l]);}
    function nn(j){var a=N[max(j-1,0)],b=N[min(j,N.length-1)],x=a[0]+b[0],y=a[1]+b[1],l=sqrt(x*x+y*y)||1;return [x/l,y/l];}
    for(j=0;j<pf.length-1;j++){A=smooth?nn(j):N[j];B=smooth?nn(j+1):N[j];
      for(k=0;k<n;k++){a0=k/n*2*PI;a1=(k+1)/n*2*PI;var c0=cos(a0),s0=sin(a0),c1=cos(a1),s1=sin(a1),p=pf[j],q=pf[j+1];
        this.quad([p[0]*c0,p[1],p[0]*s0],[q[0]*c0,q[1],q[0]*s0],[q[0]*c1,q[1],q[0]*s1],[p[0]*c1,p[1],p[0]*s1],
          typeof col==='function'?col(j,k):col,glow,[[A[0]*c0,A[1],A[0]*s0],[B[0]*c0,B[1],B[0]*s0],[B[0]*c1,B[1],B[0]*s1],[A[0]*c1,A[1],A[0]*s1]]);}}
  },
  ball:function(r,n,m,col,glow){var pf=[],i;for(i=0;i<=m;i++)pf.push([r*sin(PI*i/m),-r*cos(PI*i/m)]);this.lathe(pf,n,col,true,glow);},
  rod:function(r,y0,y1,n,col,glow){this.lathe([[0,y0],[r,y0],[r,y1],[0,y1]],n,col,false,glow);},
  done:function(){
    var s=this.v,n=s.length/10,ab=new ArrayBuffer(n*20),f=new Float32Array(ab),b=new Int8Array(ab),u=new Uint8Array(ab),i,k,o,r=0,
      lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
    for(i=0;i<n;i++){k=i*10;o=i*20;
      f[i*5]=s[k];f[i*5+1]=s[k+1];f[i*5+2]=s[k+2];
      b[o+12]=s[k+3]*127;b[o+13]=s[k+4]*127;b[o+14]=s[k+5]*127;
      u[o+16]=clamp(s[k+6],0,1)*255;u[o+17]=clamp(s[k+7],0,1)*255;u[o+18]=clamp(s[k+8],0,1)*255;u[o+19]=s[k+9]*255;
      for(r=0;r<3;r++){lo[r]=min(lo[r],s[k+r]);hi[r]=max(hi[r],s[k+r]);}}
    var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);
    if(n/4>MAXQ)console.warn('A mesh has '+n/4+' quads; only '+MAXQ+' are drawn');
    this.v=null;
    return {b:buf,n:min(n/4,MAXQ)*6,x:(lo[0]+hi[0])/2,y:(lo[1]+hi[1])/2,z:(lo[2]+hi[2])/2,
      r:sqrt(Math.pow(hi[0]-lo[0],2)+Math.pow(hi[1]-lo[1],2)+Math.pow(hi[2]-lo[2],2))/2};
  }
};
