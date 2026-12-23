/* matrices (column major) and vectors */
import {cos,sin,sqrt} from './util.js';

export function mul(a,b){var o=new Float32Array(16),i,j;for(i=0;i<4;i++)for(j=0;j<4;j++)
  o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o;}
export var ID=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
export function trans(x,y,z){return [1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];}
export function rot(ax,a){var c=cos(a),s=sin(a);
  return ax===0?[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]:ax===1?[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]:[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];}
export function scaleM(x,y,z){return [x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];}
export function at(M,x,y,z){return [M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]];}
export function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
export function norm(a){var l=sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}
export function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
