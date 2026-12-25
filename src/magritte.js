/* Nods to Magritte, in the game's own shapes: the man behind the apple (The Son of Man), raining gentlemen (Golconda),
   a castle on a flying rock (The Castle of the Pyrenees), a train in a fireplace (Time Transfixed), an apple too big for
   its room (The Listening Room), a lamplit house by day (The Empire of Light), a bird full of sky (The Large Family),
   a door in the open air (The Victory), and a caption that argues with its picture (The Treachery of Images). */
import {sin,cos,PI,hex} from './util.js';
import {trans,rot,mul,scaleM} from './matrix.js';
import {WHITE,GOLD} from './themes.js';
import {within,beam,wire,sheet,tube,blob,mix,label} from './shapes.js';

var COAT=hex('#3a3d4d'),DARKER=hex('#2c2e3b'),SKIN=hex('#eec3a0'),RED=hex('#d8322f'),GREEN=hex('#7cc242'),LEAF=hex('#3f8f35');

/* hat brim at y=0; r is how wide the head is */
export function bowler(m,r,n){
  n=n||18;m.lathe([[0,-.03*r],[1.42*r,.02*r],[1.52*r,.16*r],[1.4*r,.14*r],[1.02*r,.06*r]],n,DARKER,true,.05);
  m.lathe([[1.03*r,.05*r],[1.03*r,.24*r]],n,hex('#191a22'),false);m.lathe([[1.02*r,.24*r],[1.02*r,.55*r],[.86*r,.95*r],[.5*r,1.18*r],[0,1.25*r]],n,COAT,true,.05);
}
/* a green apple of radius r at the origin, with leaves */
export function apple(m,r,n){
  n=n||18;within(m,scaleM(r,r,r),function(){
    m.lathe([[0,-.8],[.2,-.93],[.5,-.86],[.8,-.52],[1,-.02],[1.02,.32],[.86,.7],[.52,.9],[.24,.84],[0,.6]],n,function(j,k){return j>5?mix(GREEN,[.85,.95,.4],.35):k%n<n*.3?mix(GREEN,[.9,.95,.35],.22):GREEN;},true,.16);
    wire(m,[[0,.58,0],[.03,.95,0],[.14,1.22,0]],.05,hex('#6b4a2a'));
    [[1,.1],[-1,.5],[.7,2.4]].forEach(function(q){within(m,mul(trans(.05,1.02,0),mul(rot(1,q[1]),rot(2,q[0]*.3))),function(){var e=q[0]>0?1:-1;sheet(m,[0,0,0],[e*.42,.1,.24],[e*.95,.06,0],[e*.42,.1,-.24],LEAF,.15);});});
    blob(m,-.42,.42,.78,.16,1,1.4,.5,WHITE,.6,6);
  });
}
/* everything but his hat and apple; 100 high to the top of his head, standing at the origin, facing +z */
function suit(m,n){
  [-1,1].forEach(function(e){
    blob(m,e*7,2.4,4,1,5,3,9,hex('#1d1c22'),.05,n);within(m,trans(e*6.6,2,0),function(){m.lathe([[5.2,0],[5.6,30]],n,DARKER,true);});
    within(m,mul(trans(e*19,72,0),rot(2,e*.1)),function(){m.lathe([[4.2,-34],[4.8,-18],[5.8,0],[0,5]],n,COAT,true,.05);m.lathe([[3.4,-36],[3.6,-34]],n,WHITE,true,.2);blob(m,0,-39,.6,1,3.4,4.8,3.6,SKIN,.12,n);});
  });
  within(m,scaleM(1,1,.68),function(){m.lathe([[17,22],[17.4,32],[16,50],[18,66],[17,74],[10,79],[0,80]],n+4,COAT,true,.06);});
  sheet(m,[-6.4,77.5,7.4],[0,53,12.4],[6.4,77.5,7.4],[0,79,8],WHITE,.35); /* shirt, tie, lapels, buttons */
  sheet(m,[-1.7,76,9.2],[-2.6,58,13],[0,54.6,13.4],[0,76,9.4],RED,.2);sheet(m,[0,76,9.4],[0,54.6,13.4],[2.6,58,13],[1.7,76,9.2],mix(RED,[.4,0,0],.2),.2);blob(m,0,76,9.4,1,2.3,1.9,1.4,RED,.2,7);
  [-1,1].forEach(function(e){sheet(m,[e*6.6,78,7.2],[e*.4,52.4,12.8],[e*8.6,62,11.8],[e*10.6,72,9.4],mix(COAT,WHITE,.12),.05);});[46,38,30].forEach(function(y){blob(m,2.4,y,11.7,1.1,1,1,.6,hex('#15161c'),0,6);});
  tube(m,0,76,0,5,5,8,n,SKIN,.12);blob(m,0,91,0,1,8.6,10.4,8.8,SKIN,.14,n+4);[-1,1].forEach(function(e){blob(m,e*8.6,90,0,1,1.5,2.8,2,SKIN,.12,7);blob(m,e*3.2,92.6,8,1,1.2,1.5,.8,hex('#2b2530'),.1,7);});
}
/* one small mesh of him, for skies full of them; about 1 high */
export function gent(m){within(m,scaleM(.0088,.0088,.0088),function(){suit(m,6);within(m,trans(0,97,0),function(){bowler(m,8.6,9);});});}

/* him, as a visitor: used like the pets in pets.js. The apple never quite moves out of the way; he does raise his hat. */
export function gentleman(s,at,phase){
  function on(M){return function(t){var g=at(t);return g&&(M?mul(g,typeof M==='function'?M(t):M):g);};}
  s.add(function(m){suit(m,10);},null,on());
  s.add(function(m){bowler(m,8.7);},null,on(function(t){var q=(t+phase)%7-5,up=q>0?sin(q/2*PI):0;return mul(trans(up*3,97.5+up*11,0),rot(2,-up*.35));}));
  s.add(function(m){apple(m,7.4);},null,on(function(t){return mul(trans(1.3*sin(t*.7+phase),90+1.1*sin(t*1.3),17.5),mul(rot(1,.25*sin(t*.5)),rot(2,.08*sin(t*.9))));}));
}
/* the same hat and apple for anyone else: look(seconds) is where the head is, r how wide a hat, hy where it sits */
export function disguise(s,look,phase,r,hy,ay,az){
  s.add(function(m){bowler(m,r);},null,function(t){return mul(look(t),trans(0,hy,1));});
  s.add(function(m){apple(m,12.5);},null,function(t){var q=(t+phase)%8-5.4,up=q>0?sin(q/2.6*PI):0;return mul(look(t),trans(1.5*sin(t*.8),ay+1.5*sin(t*1.4)+up*34,az));}); /* up it goes, and there is the grin */
}

export function pyrenees(m){ /* top of the rock at 0, castle on it, about 60 above and 95 below */
  var c=['#8d8f9b','#a2a3ad','#7c7e8b','#959aa8'].map(hex),n=15,k,j,rows=[[0,18],[-4,40],[-20,58],[-42,60],[-64,46],[-82,26],[-94,6],[-96,0]];
  function pt(j,k){k%=n;var a=k/n*2*PI,w=rows[j][1]*(1+.13*sin(k*2.7+j*1.9)+.07*sin(k*5.1+j));return [cos(a)*w,rows[j][0]+3*sin(k*3.3+j*2),sin(a)*w*.9];}
  for(j=0;j<rows.length-1;j++)for(k=0;k<n;k++)m.quad(pt(j+1,k),pt(j,k),pt(j,k+1),pt(j+1,k+1),c[(j*3+k*2)%4]);
  for(k=0;k<n;k++)m.quad([0,2,0],pt(0,k+1),pt(0,k),[0,2,0],c[1]);
  var w=hex('#b9b6b4'),d=hex('#9c999b');
  m.box(0,8,0,17,9,12,w);m.box(-3,24,-2,9,10,8,w);m.box(-4,39,-3,5,7,5,w);[[-17,10,8,19],[17,10,7,15],[-14,-8,6,24],[13,-9,6,21]].forEach(function(t){tube(m,t[0],-2,t[1],t[2]*.72,t[2]*.66,t[3]+6,9,function(j,k){return k%2?w:d;});tube(m,t[0],t[3]+4,t[1],t[2]*.84,t[2]*.84,3,9,d);});
  for(k=-2;k<3;k++){m.box(k*7.6,18.6,11,2,1.8,1,d);}for(k=-1;k<2;k++)m.box(-3+k*6,35.4,5,1.6,1.6,1,d);[-10,0,10].forEach(function(x){m.box(x,9,12.2,1.3,2.6,.3,hex('#4b4a55'));});m.box(-3,25,6.2,1.3,2.6,.3,hex('#4b4a55'));
}
/* a fireplace against a wall, facing +z, with a clock and candlesticks, and an engine steaming out of it */
export function fireplace(m){
  var a=hex('#e9e2d6'),b=hex('#d6ccbb'),k=hex('#2a2a33'),i,g=hex('#4a5160');
  [-1,1].forEach(function(e){m.box(e*74,62,14,20,62,16,a);m.box(e*74,62,31,13,50,1.5,b);m.box(e*74,6,16,24,6,20,b);});m.box(0,118,14,94,16,16,a);m.box(0,137,18,104,5,24,b);m.box(0,56,2,56,56,2,hex('#6b5e58'));m.quad([-54,2,5],[54,2,5],[54,100,5],[-54,100,5],hex('#40383a'));
  /* the engine, coming straight out at head height */
  within(m,mul(trans(0,66,4),rot(0,PI/2)),function(){m.lathe([[0,0],[21,0],[21,58],[23,58],[23,63],[19,66],[0,67]],20,function(j){return j>1&&j<4?hex('#c9a13b'):j>3?k:g;},false,.05);});
  blob(m,0,66,71,5,1,1,.6,GOLD,.3,10);tube(m,0,84,56,5.6,7.6,17,12,k);tube(m,0,100,56,9,9,3,12,GOLD,.2);blob(m,0,88,30,8,1,.9,1,hex('#c9a13b'),.1,10);
  m.box(0,42,62,25,3,4,RED);[-15,15].forEach(function(x){within(m,mul(trans(x,42,66),rot(0,PI/2)),function(){m.lathe([[0,0],[3,0],[3,5],[5.4,5],[5.4,7],[0,7]],10,g);});});m.box(0,90,60,3.4,3.4,2,GOLD,.6);
  [-1,1].forEach(function(e){[18,40].forEach(function(z){within(m,mul(trans(e*18,44,z),rot(2,PI/2)),function(){m.lathe([[0,-2],[9,-2],[9,2],[0,2]],14,RED);m.lathe([[3,-2.4],[3,2.4],[0,2.4]],8,GOLD);});});});
  /* on the mantel, a clock and two candlesticks */
  m.box(0,146,18,17,4,8,k);tube(m,0,150,18,12,12,1,14,k);within(m,mul(trans(0,162,11),rot(0,PI/2)),function(){m.lathe([[0,0],[15,0],[15,13],[13,14]],20,k);m.lathe([[13,13.6],[0,13.8]],20,WHITE,false,.5);});
  beam(m,[0,162,26],[-5,166,26],.8,k);beam(m,[0,162,26],[6,171,26],.7,k);[-68,68].forEach(function(x){tube(m,x,142,18,8,3,4,10,GOLD);tube(m,x,146,18,1.8,1.8,18,8,GOLD);tube(m,x,164,18,5,4,2,10,GOLD);});
}
export function smoke(m){blob(m,0,0,0,1,9,8,9,hex('#f2f2f5'),.35,9);blob(m,7,5,2,1,7,6,7,WHITE,.35,8);}

/* a house after dark, under a daytime sky */
export function nightHouse(m){
  var w=hex('#4a4668'),t=hex('#241f38'),i;isleOf(m);
  m.box(0,24,0,34,24,18,w);m.box(-26,34,-4,12,34,14,mix(w,t,.3));within(m,trans(0,48,0),function(){m.quad([-37,0,21],[37,0,21],[26,20,0],[-26,20,0],t);m.quad([37,0,-21],[-37,0,-21],[-26,20,0],[26,20,0],t);m.quad([37,0,21],[37,0,-21],[26,20,0],[26,20,0],t);m.quad([-37,0,-21],[-37,0,21],[-26,20,0],[-26,20,0],t);});
  m.box(22,68,-4,4,9,4,t);[[-10,34],[6,34]].forEach(function(p){m.box(p[0],p[1],18.4,4.4,6.4,.6,[1,.82,.42],1);m.box(p[0],p[1],19,.5,6.4,.4,t);});[[-10,14],[22,14],[22,34]].forEach(function(p){m.box(p[0],p[1],18.4,4.4,6.4,.6,hex('#2b2745'));});m.box(6,10,18.4,5,10,.6,hex('#2f5d3f'));
  for(i=0;i<9;i++){var a=2.2+i*.55,r=44+i%3*9;blob(m,cos(a)*r,18+i%4*7,sin(a)*r*.6-12,1,15,26+i%3*8,13,i%2?hex('#231f36'):hex('#2d2843'),0,8);}
  tube(m,30,0,34,3,1.6,8,8,t);tube(m,30,8,34,1.3,1.1,30,7,t);within(m,trans(30,38,34),function(){m.lathe([[2.4,0],[4.6,9],[0,9]],6,[1,.93,.65],false,1);m.lathe([[5.8,9],[0,14]],6,t);});blob(m,30,.8,34,1,20,.7,16,[1,.86,.5],.75,14);
}
function isleOf(m){m.lathe([[92,-3],[84,0],[0,.4]],22,hex('#3b3a5c'));}
/* a bird in flight, cut out of a cloudy sky */
export function skyBird(m){
  var a=hex('#6db7ee'),b=hex('#9fd3f7'),c=hex('#f4fbff');function w(p,q,r,s,k){sheet(m,p,q,r,s,k,.9);}
  w([-34,-4,0],[10,-9,0],[34,3,0],[-6,10,0],a);w([34,3,0],[42,7,0],[36,12,0],[24,8,0],b);w([42,7,0],[50,6,0],[42,10,0],[42,10,0],hex('#f2b84a'));w([-34,-4,0],[-6,10,0],[-60,16,0],[-66,2,0],b);
  [-1,1].forEach(function(e){w([-14,2,0],[16,4,0],[4,26,e*34],[-26,24,e*36],a);w([-26,24,e*36],[4,26,e*34],[-22,40,e*70],[-22,40,e*70],b);});
  [[-20,3,8],[4,0,9],[-46,7,6],[16,5,5]].forEach(function(p){blob(m,p[0],p[1],0,1,p[2],p[2]*.45,1.2,c,.95,8);});[-1,1].forEach(function(e){blob(m,-8,20,e*26,1,9,2.4,5,c,.95,8);blob(m,36,8.4,e*.7,1,1.2,1.3,.5,[.1,.1,.15],0,6);});
}
/* a door ajar with nothing round it but its frame, and a small cloud on its way through */
export function openDoor(m){
  var f=hex('#c98a52'),d=hex('#e0a56c');[-1,1].forEach(function(e){m.box(e*25,46,0,4,46,5,f);});m.box(0,95,0,29,4,5,f);m.box(0,1,0,29,1.4,7,f);
  within(m,mul(trans(-21,0,2),rot(1,-.95)),function(){m.box(21,47,0,20.4,45,1.6,d);[[22,72],[22,26]].forEach(function(p){m.box(p[0],p[1],0,13,16,2.2,mix(d,WHITE,.18));});blob(m,37,48,3,2.2,1,1,1,GOLD,.2,8);});
}
/* an easel with a picture of a beach ball, which denies it */
export function notABall(m){
  var w=hex('#b5793f'),i;[-1,1].forEach(function(e){beam(m,[e*38,0,8],[e*12,172,-4],2,w);});beam(m,[0,0,-44],[0,160,-6],2,w);m.box(0,70,6,56,2.4,5,w);
  within(m,mul(trans(0,117,3),rot(0,-.08)),function(){m.box(0,0,0,62,44,2,hex('#8a5a30'));m.box(0,0,1.6,57,39,1.5,hex('#f3e7c9'),.25);
    within(m,trans(0,9,5),function(){m.ball(21,24,14,function(j,k){return j<1||j>12?WHITE:[RED,WHITE,hex('#ffd02e'),WHITE,hex('#2b7bf0'),WHITE][(k>>2)%6];},.3);});
    label(m,'THIS IS NOT A BALL',0,-32,3.6,1.02,hex('#4a3a2a'));});
}
