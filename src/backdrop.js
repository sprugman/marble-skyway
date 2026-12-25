/* The far-away world. It moves with the player, sliding by at a fraction of the real speed so it seems huge and distant. */
import {game,cam} from './state.js';
import {gl} from './gl.js';
import {min,max,sqrt,calm,cos,sin,PI} from './util.js';
import {mul,trans,rot} from './matrix.js';
import {rng} from './builder.js';
import {Mesh} from './mesh.js';
import {SCENES,landmark} from './scenes.js';
import {visit} from './visits.js';
import {L} from './level.js';
import {B} from './physics.js';

var SLIDE=.12,MOST=60; /* share of the player's movement it slides by, and the furthest it goes */
var kept={};           /* scenes in graphics memory, by name, landmark and who is visiting */

function key(T){return T.scene+' '+T.spot+' '+T.guests.map(function(g){return g.who+g.act+g.side+g.wait+!!g.hidden;}).join(' ');}
function build(T){
  var parts=[],s={rnd:rng(T.spot.length*97+11),spot:T.spot,high:SCENES[T.scene].high,add:function(fn,M,move,sky){var m=new Mesh();fn(m);parts.push({m:m.done(),M:M,move:move,sky:sky});}};
  SCENES[T.scene].build(s);landmark(s,T.spot);T.guests.forEach(function(g){visit(s,T.scene,g);});return parts;
}
/* get ready the scenes this level uses, and let go of the others */
export function prepare(themes){
  var want={},k;themes.forEach(function(T){want[key(T)]=T;});
  for(k in kept)if(!want[k]){kept[k].forEach(function(p){gl.deleteBuffer(p.m.b);});delete kept[k];}
  for(k in want)if(!kept[k])kept[k]=build(want[k]);
}
/* The way from node a to b that is most often ahead, as an angle; the start counts most, since that is the first thing seen. */
function ahead(a,b){
  var best=0,most=-1,i,j,q,n;
  for(i=0;i<36;i++){q=0;for(j=a;j<=b;j+=2){n=L.nodes[j].f;if(n[0]*sin(i*PI/18)+n[2]*cos(i*PI/18)>.9)q+=j<a+50?3:1;}if(q>most){most=q;best=i*PI/18;}}
  return best+PI;
}
/* calls each(mesh, matrix, isSky) for everything in the world T, around the eye */
export function eachPart(T,eye,each){
  var n=L.nodes[B.i],a=n.th?n.a:0,A=L.nodes[a],x=eye[0]-A.x,y=eye[1]-A.y,q=eye[2]-A.z,l=sqrt(x*x+q*q),k=SLIDE*min(1,MOST/(l*SLIDE||1)),t=calm?20:game.clock+game.extra,
    face=rot(1,A.ahead===undefined?A.ahead=ahead(a,n.th?n.b:L.end):A.ahead),
    high=max(SCENES[T.scene].high*.86,min(SCENES[T.scene].high*1.5,SCENES[T.scene].high+y*SLIDE)),
    base=mul(trans(-x*k,SCENES[T.scene].high?-high:0,-q*k),face);
  kept[key(T)].forEach(function(p){
    var w=p.move?p.move(t):null,M=p.sky?face:base;if(p.move&&!w)return;
    if(p.M)M=mul(M,p.M);if(w)M=mul(M,w);each(p.m,M,p.sky);
  });
}
