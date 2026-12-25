/* What is far away in each world. A scene is built standing on y=0 around the player, who is `high` above it.
   The landmark goes at angle 0, straight ahead for most of the level; s.add(build, where, move) adds a mesh, and
   move(seconds) may return a matrix to apply first, or null to hide it. Colours here can be strong: distance pales them. */
import {sin,cos,PI,hex,abs,min,max,sqrt} from './util.js';
import {trans,rot,mul,scaleM} from './matrix.js';
import {WHITE,GOLD} from './themes.js';
import {within,beam,wire,sheet,cone,tube,blob,hill,ground,around,isle,fir,tower,mix,put,stretch,label} from './shapes.js';
import {goldenGate,eiffel,liberty,windmill,sails,lighthouse,pyramids,arch,rock,castle,cake,flames} from './landmarks.js';

import {gent,gentleman,apple,bowler,pyrenees,fireplace,smoke,nightHouse,skyBird,openDoor,notABall} from './magritte.js';

import {skyOwl,leafOwls} from './owls.js';
/* where something is at angle a (0 ahead, positive to the right), distance d, height y, facing the player */
export function spot(a,d,y,s,turn){return mul(trans(sin(a)*d,y||0,-cos(a)*d),mul(rot(1,-a+(turn||0)),scaleM(s||1,s||1,s||1)));}
/* going round and round at distance d, once every `secs`, nose first (built facing +x) */
export function circling(d,y,secs,from,s,bob){return function(t){var a=from+t/secs*2*PI;return mul(trans(sin(a)*d,y+(bob||0)*sin(t*.8+from),-cos(a)*d),mul(rot(1,-a),scaleM(s,s,s)));};}
function bird(m,col,up){var g=.5;sheet(m,[-1.6,0,0],[1.6,0,0],[.6,up,5],[-1.2,up,5],col,g);sheet(m,[-1.2,up,-5],[.6,up,-5],[1.6,0,0],[-1.6,0,0],col,g);sheet(m,[-1.2,up,5],[.6,up,5],[-.4,up*.4,10],[-1.4,up*.4,10],col,g);sheet(m,[-1.4,up*.4,-10],[-.4,up*.4,-10],[.6,up,-5],[-1.2,up,-5],col,g);blob(m,0,0,0,1,4,1,1.1,col,g,6);}
/* a flock in a V, flapping between two shapes */
function flock(s,d,y,secs,from,col){
  [3,-2].forEach(function(up,f){var go=circling(d,y,secs,from,1.5,8);
    s.add(function(m){for(var i=-3;i<4;i++)within(m,trans(-abs(i)*14,abs(i)*1.5,i*13),function(){bird(m,col,up);});},null,function(t){return (sin(t*7)>0)===(f===0)?go(t):null;});});
}
export function puffs(m,x,y,z,s,col){[[0,0,0,3.4],[3.4,-.5,.6,2.5],[-3.3,-.4,.3,2.7],[1.2,.8,-1.6,2.6],[6,-.9,0,1.6],[-6,-.9,.5,1.7]].forEach(function(p){blob(m,x+p[0]*s,y+p[1]*s,z+p[2]*s,p[3]*s,1.15,.75,1,col,.4,9);});}
function stars(s,n,low){s.add(function(m){
  for(var i=0;i<n;i++){var a=s.rnd()*2*PI,q=s.rnd(),e=low+(1.35-low)*(low<0?q:q*q),d=1500,r=(i%9===0?5.6:3.3)*(.6+.6*s.rnd()),c=[WHITE,[1,.93,.75],[.8,.88,1]][i%3];
    within(m,mul(rot(1,a),mul(rot(0,e),trans(0,0,-d))),function(){m.quad([-r,0,0],[0,-r,0],[r,0,0],[0,r,0],c,1);});}},null,null,true);}
function shooting(s,a,each,from){s.add(function(m){m.quad([-60,0,0],[0,-1.8,0],[4,0,0],[0,1.8,0],WHITE,1);},null,function(t){var q=(t+from)%each;return q>.9?null:mul(rot(1,-a),mul(trans(-260+q*640,430-q*250,-1200),rot(2,-.37)));},true);}
function moon(s,a,y,r,col){s.add(function(m){blob(m,0,0,0,r,1,1,1,col,.8,22);[[-.3,.3,.22],[.35,.1,.16],[0,-.4,.2],[.2,.55,.1]].forEach(function(c){blob(m,c[0]*r,c[1]*r,r*sqrt(1-c[0]*c[0]-c[1]*c[1])*.93,c[2]*r,1,1,.35,mix(col,[.55,.5,.6],.25),.75,10);});},spot(a,1250,y,1),null,true);}

var ART={ /* one-mesh landmarks: what, distance, height, size, turn */
  goldengate:[goldenGate,330,0,1.3,.32],liberty:[liberty,285,0,1.22,.1],eiffel:[eiffel,340,60,.96,.35],pyramids:[pyramids,330,0,1.7,0],arch:[arch,340,0,1.75,.15],castle:[castle,300,40,.86,.12],cake:[cake,300,0,1.4,0],
  eiffelLit:[eiffel,330,0,1.17,.35,true],libertyLit:[liberty,285,0,1.24,.1,true],goldengateLit:[goldenGate,330,0,1.3,.32,true]
};
/* things a landmark needs besides its own mesh */
var EXTRA={
  eiffel:function(s){s.add(function(m){isle(m,95,110,hex('#6cc24a'),hex('#9a7352'),s.rnd);within(m,trans(0,1,0),function(){for(var i=0;i<16;i++){var a=i/16*2*PI+.2;fir(m,cos(a)*74,0,sin(a)*74,7,hex('#2f9e54'));}});},spot(.06,340,59,.9));},
  windmill:function(s){
    var M=spot(.12,300,74,1.5,.3);
    s.add(function(m){isle(m,62,90,hex('#7bcf52'),hex('#9a7352'),s.rnd);within(m,trans(0,1,0),function(){windmill(m);['#ff4d5e','#ffc21a','#ff7ab8','#ffffff'].forEach(function(c,r){for(var i=0;i<9;i++)blob(m,-34+i*5+r,2.4,24+r*5,1.7,1,1,1,hex(c),.2,5);});m.box(-36,4,-14,9,5,7,WHITE);});},M);
    s.add(sails,M,function(t){return mul(trans(0,47,15.4),rot(2,-t*.7));});},
  cake:function(s){s.add(flames,spot(.06,300,0,1.4),function(t){return mul(trans(0,96.5,0),mul(scaleM(1,1+.12*sin(t*9),1),trans(0,-96.5,0)));});},
  pyrenees:function(s){s.add(pyrenees,null,function(t){return mul(spot(.04,330,137+4*sin(t*.4),1,.2),rot(2,.012*sin(t*.5)));});},
  bigApple:function(s){s.add(function(m){apple(m,86,30);},spot(.3,430,70,1));},
  train:function(s){
    var M=mul(trans(60,0,-450),scaleM(1.02,1.02,1.02));s.add(function(m){fireplace(m);m.box(0,310,-150,112,310,149,hex('#f0d2ae'));m.box(0,17,-148,114,17,149,WHITE);},M); /* on a chimney breast, out from the wall */
    [0,1,2,3].forEach(function(i){s.add(smoke,M,function(t){var q=(t*.32+i/4)%1,k=.5+q*1.9;return q>.96?null:mul(trans(12*sin(q*5+i),106+q*76,60+q*26),scaleM(k,k,k));});});},
  sonOfMan:function(s){gentleman(s,function(t){return mul(spot(.05,285,0,1.34),rot(2,.01*sin(t)));},0);},
  castle:function(s){s.add(function(m){hill(m,0,0,0,150,41,hex('#9be8b8'),18);wire(m,[[0,38,52],[12,30,84],[-10,14,120],[8,2,150]],5,hex('#fff0c4'));},spot(0,300,0,1));},
  saturn:function(s){s.add(function(m){
      m.lathe([0,.16,.3,.42,.55,.68,.8,.9,1].map(function(q){var a=PI*q;return [120*sin(a),-120*cos(a)];}),30,function(j){return ['#e9b96f','#f3d08f','#d99a5b','#f7dfa8','#e5ad66','#f0c57f','#d49457','#edc27c'].map(hex)[j];},true,.2);
      [[150,176,'#cdb7ff'],[180,214,'#f4dcff'],[219,236,'#a58be0']].forEach(function(r){m.lathe([[r[1],0],[r[0],0]],44,hex(r[2]),false,.45);m.lathe([[r[0],-.5],[r[1],-.5]],44,hex(r[2]),false,.45);});
    },mul(spot(.05,620,85,.85),mul(rot(2,.38),rot(0,.3))),function(t){return rot(1,t*.05);});},
  goldfish:function(s){ /* bigger than a bus, with somewhere to be */
    function M(t){return circling(330,112,80,-.3,1.7,10)(t);}
    s.add(function(m){fish(m,hex('#ff8a1f'),hex('#ffd9a0'),true);},null,M);
    s.add(function(m){tail(m,hex('#ffb04a'));},null,function(t){return mul(M(t),mul(trans(-30,0,0),rot(1,.5*sin(t*2.6))));});}
};

export function fish(m,col,belly,big){ /* facing +x */
  var n=big?26:14,h=big?16:9;blob(m,0,0,0,1,34,20,13,function(j,k){return j<h*.3?belly:j<h*.42?mix(col,belly,.5):big&&(j+k)%2?mix(col,WHITE,.1):col;},.12,n,h);
  [-1,1].forEach(function(e){blob(m,21,6,e*8.6,1,5.6,5.6,3.4,WHITE,.4,10);blob(m,22.5,6,e*11,1,3,3.4,1.6,[.06,.06,.1],0,8);sheet(m,[4,-4,e*12],[-12,-12,e*22],[-14,-3,e*23],[2,2,e*12],mix(col,WHITE,.25),.1);});
  sheet(m,[-14,16,0],[14,17,0],[2,32,0],[-20,30,0],mix(col,WHITE,.2),.1);blob(m,33,-3,0,1,3,2.4,4.4,mix(col,[.6,.1,.1],.35),0,8);
}
export function tail(m,col){sheet(m,[2,-4,0],[2,4,0],[-24,22,0],[-17,1,0],col,.1);sheet(m,[2,-4,0],[-17,1,0],[-24,-22,0],[-24,-22,0],col,.1);}
export function whale(m){
  var b=hex('#4b7fc4'),w=hex('#dfeaf8');blob(m,0,0,0,1,44,19,20,b,.1,18);blob(m,6,-6,0,1,36,14.5,17.6,w,.15,16);
  [-1,1].forEach(function(e){blob(m,27,2,e*15.6,1,2.2,2.6,1.4,[.05,.05,.1],0,8);sheet(m,[14,-7,e*16],[2,-14,e*34],[-6,-13,e*36],[2,-6,e*17],b);});
  blob(m,-42,4,0,1,16,7,6,b,.1,10);sheet(m,[-52,6,0],[-60,12,-20],[-72,14,-24],[-64,8,0],b);sheet(m,[-52,6,0],[-64,8,0],[-72,14,24],[-60,12,20],b);
}
export function boat(m,hull,sail){
  m.lathe([[3,0],[7,5],[0,5]],10,hull);m.box(-6,3.4,0,7,1.7,3.4,hull);m.box(0,17,0,.35,13,.35,hex('#7a5230'));
  sheet(m,[.8,7,0],[13,7.5,2],[.8,29,0],[.8,29,0],sail,.2);sheet(m,[-12,7.5,2],[-.8,7,0],[-.8,26,0],[-.8,26,0],mix(sail,WHITE,.5),.2);
}
function palm(m,x,z,h){
  wire(m,[[x,0,z],[x+h*.05,h*.4,z],[x+h*.16,h*.8,z],[x+h*.26,h,z]],h*.035,hex('#9a6b3f'));
  for(var i=0;i<7;i++){var a=i/7*2*PI,c=cos(a)*h*.36,d=sin(a)*h*.36,X=x+h*.26;sheet(m,[X,h,z],[X+c*.5-d*.16,h*1.09,z+d*.5+c*.16],[X+c,h*.82,z+d],[X+c*.5+d*.16,h*1.05,z+d*.5-c*.16],hex(i%2?'#2f9e54':'#3fb765'));}
}
function cactus(m,x,z,h){var c=hex('#4f9a5b');within(m,put(x,0,z,x),function(){m.lathe([[h*.11,0],[h*.12,h*.85],[0,h]],7,c,true);wire(m,[[0,h*.4,0],[h*.32,h*.44,0],[h*.32,h*.75,0]],h*.06,c);wire(m,[[0,h*.55,0],[-h*.28,h*.58,0],[-h*.28,h*.82,0]],h*.055,c);});}
function lollipop(m,x,z,h,c){
  beam(m,[x,0,z],[x,h,z],h*.025,WHITE);var a=Math.atan2(-x,-z);
  within(m,mul(put(x,h,z,a),rot(0,PI/2)),function(){m.lathe([[0,-h*.05],[h*.26,-h*.05],[h*.29,0],[h*.26,h*.05],[h*.13,h*.055],[0,h*.055]],20,function(j,k){return (k+j)%4<2?c:WHITE;},false,.4);});
}
function gumdrop(m,x,z,r,c){within(m,trans(x,0,z),function(){m.lathe([[r,0],[r*.96,r*.5],[r*.72,r*1.1],[r*.3,r*1.42],[0,r*1.48]],12,c,true,.12);});}
function coral(m,x,z,h,c,rnd){for(var i=0;i<6;i++){var a=i+rnd(),q=h*(.5+.5*rnd());wire(m,[[x,0,z],[x+cos(a)*q*.25,q*.5,z+sin(a)*q*.25],[x+cos(a)*q*.34,q,z+sin(a)*q*.34]],h*.05,c);blob(m,x+cos(a)*q*.34,q,z+sin(a)*q*.34,h*.08,1,1,1,mix(c,WHITE,.25),0,6);}}
function crate(m,M,w,c,letter){within(m,M,function(){m.box(0,w,0,w,w,w,c);m.box(0,w,w+.4,w*.8,w*.8,.5,hex('#fff4dc'));label(m,letter,0,w*.55,w+1.4,w*.15,c);
  within(m,rot(1,PI/2),function(){m.box(0,w,w+.4,w*.8,w*.8,.5,hex('#fff4dc'));label(m,letter,0,w*.55,w+1.4,w*.15,c);});within(m,rot(1,-PI/2),function(){m.box(0,w,w+.4,w*.8,w*.8,.5,hex('#fff4dc'));label(m,letter,0,w*.55,w+1.4,w*.15,c);});});}

export var SCENES={
  islands:{high:125,build:function(s){
    var rnd=s.rnd,cl=WHITE;
    s.add(function(m){ground(m,0,hex('#f4fbff'));around(rnd,34,180,760,0,function(x,z,a,d){puffs(m,x,2,z,5+rnd()*6,cl);});});
    s.add(function(m){around(rnd,11,260,620,460,function(x,z,a,d,i){var r=24+rnd()*30,y=60+rnd()*110;
      within(m,trans(x,y,z),function(){isle(m,r,r*1.25,hex(i%3?'#7bcf52':'#94d95a'),hex('#a07a58'),rnd);
        for(var k=0;k<5;k++){var b=rnd()*6.3,q=r*.6*sqrt(rnd());fir(m,cos(b)*q,0,sin(b)*q,5+rnd()*5,hex('#2f9e54'));}
        if(i%3===0){m.box(0,5,0,6,5,5,WHITE);within(m,put(0,10,0,PI/4),function(){m.lathe([[10,0],[0,7]],4,hex('#e8574a'));});}
        if(i%2===0){var h=norm2(x,z),fx=-h[0]*r*.92,fz=-h[1]*r*.92,px=-h[1]*4,pz=h[0]*4;sheet(m,[fx-px,.6,fz-pz],[fx+px,.6,fz+pz],[fx*1.1+px*1.3,-r*2.6,fz*1.1+pz*1.3],[fx*1.1-px*1.3,-r*2.6,fz*1.1-pz*1.3],hex('#bdeaff'),.7);} /* waterfall */
      });});});
    s.add(function(m){['#ff8f8f','#ffc078','#fff08a','#a4eca0','#8fd0ff','#c9a8ff'].forEach(function(c,i){var k=mix(hex(c),[.72,.9,1],.5);m.lathe([[560-i*13,0],[546-i*13,0]],64,k,false,1);m.lathe([[546-i*13,0],[560-i*13,0]],64,k,false,1);});},mul(spot(-.6,1150,-230,1),rot(0,PI/2)),null,true);
    s.add(whale,null,circling(430,150,150,1.1,1.25,18));
    flock(s,360,190,95,-.6,WHITE);}},
  bay:{high:78,build:function(s){
    var rnd=s.rnd,sea=[hex('#2fa3bd'),hex('#37aec6'),hex('#2b9ab6')];
    s.add(function(m){ground(m,0,function(j,k){return sea[(j*7+k*3)%3];});
      around(rnd,46,90,560,0,function(x,z){within(m,put(x,.6,z,0),function(){m.quad([-9,0,1],[9,0,1],[7,0,-1],[-7,0,-1],hex('#d6f4f6'),.5);});});});
    s.add(function(m){ /* headlands, and the city on the far shore */
      around(rnd,15,560,900,1000,function(x,z,a,d,i){hill(m,x,-4,z,120+rnd()*90,60+rnd()*90,hex(['#6aa55a','#86b562','#5c9a63'][i%3]));});
      [-1,1].forEach(function(e){hill(m,e*430-20,-4,-400-e*120,150,95,hex('#8aa85a'));hill(m,e*560,-4,-420,190,130,hex('#6d9d58'));});
      around(rnd,26,470,560,2000,function(x,z,a,d,i){if(a>1.2&&a<2.6)tower(m,x,0,z,10+rnd()*9,40+rnd()*100,10+rnd()*9,hex(['#e9ecf2','#cfd9e8','#f1dfcd','#b9cbe0'][i%4]));});
      within(m,put(sin(1.75)*500,0,-cos(1.75)*500,PI/4),function(){m.lathe([[24,0],[0,185]],4,hex('#f4f1ea'));}); /* the pointy one */
    });
    s.add(function(m){hill(m,0,-3,0,42,14,hex('#a59a88'),9);within(m,trans(0,9,0),function(){lighthouse(m);});},spot(-.95,300,0,1.5));
    [['#ffffff','#ff5a5f'],['#2b5fae','#ffffff'],['#ffffff','#ffc21a'],['#c8372d','#fff4dc'],['#ffffff','#35b8a6']].forEach(function(c,i){
      s.add(function(m){boat(m,hex(c[0]),hex(c[1]));},null,function(t){var a=i*1.27-.9+.16*sin(t*.03+i);return mul(spot(a,185+i*26,sin(t*.9+i)*.8,1.5+i%2*.5),rot(2,.05*sin(t*1.1+i)));});});
    s.add(whale,null,function(t){var q=(t%26)/5;if(q>1)return null;return mul(spot(.55,260,-42+sin(q*PI)*62,.9),mul(trans(-60+q*120,0,0),rot(2,.7-q*1.4)));}); /* leaps */
    flock(s,300,120,110,-.9,WHITE);}},
  room:{high:72,build:function(s){
    var rnd=s.rnd,W=760,H=640,wall=hex('#f3d9b8'),wood=[hex('#c48a56'),hex('#cd9561'),hex('#bb814e'),hex('#d19c68')];
    s.add(function(m){ /* floorboards, rug, walls */
      for(var i=-19;i<19;i++)for(var j=0;j<8;j++)m.quad([i*40,0,-W+j*190+190],[i*40+39,0,-W+j*190+190],[i*40+39,0,-W+j*190],[i*40,0,-W+j*190],wood[(i*3+j*5+80)%4]);
      m.quad([-W,-1,W],[W,-1,W],[W,-1,-W],[-W,-1,-W],hex('#8f5f38'));
      m.lathe([[330,.8],[300,1],[270,1],[200,1],[130,1],[60,1],[0,1]],36,function(j){return ['#f7f0e2','#5a8fc7','#f7f0e2','#ef8a6a','#f7f0e2','#ffd27a'].map(hex)[j];});
      for(i=0;i<4;i++)within(m,rot(1,i*PI/2),function(){
        for(var k=0;k<12;k++){var x=-W+k*W/6;m.quad([x,30,-W],[x+W/6,30,-W],[x+W/6,H,-W],[x,H,-W],k%2?wall:mix(wall,WHITE,.35));}
        m.box(0,17,-W+4,W,17,4,WHITE);m.box(0,H-14,-W+6,W,14,6,WHITE);});
    });
    s.add(function(m){ /* a window on the wall ahead, and one behind */
      [1,-1].forEach(function(e){within(m,mul(rot(1,e>0?-.0:PI),trans(e*-330,0,-W+5)),function(){
        within(m,mul(trans(0,-92,0),scaleM(1,.93,1)),function(){m.box(0,370,0,142,172,3,WHITE);m.quad([-126,214,4],[126,214,4],[126,526,4],[-126,526,4],hex('#9fdcff'),.8);
        [[-60,440,1],[50,480,.7],[70,330,.8]].forEach(function(c){puffs(m,c[0],c[1],8,6*c[2],WHITE);});m.quad([-126,214,5],[126,214,5],[126,262,5],[-126,236,5],hex('#8fd07a'),.7);
        m.box(0,370,14,3.5,158,2,WHITE);m.box(0,370,14,126,3.5,2,WHITE);m.box(0,206,14,158,7,14,WHITE);
        [-1,1].forEach(function(q){for(var i=0;i<5;i++)m.box(q*(178-i*13),366,16+i%2*7,8,196,6,hex(i%2?'#ff9d8a':'#ffb3a3'));});m.box(0,562,20,205,5,5,hex('#a5703f'));});});});
    });
    s.add(function(m){ /* pictures on the walls */
      function frame(a,x,y,w,h,fn){within(m,mul(rot(1,a),trans(x,y,-W+6)),function(){m.box(0,0,0,w+9,h+9,4,hex('#b5793f'));m.box(0,0,3,w,h,3,hex('#fffaf0'));within(m,trans(0,0,8),fn);});}
      function paw(c){return function(){blob(m,0,-12,0,1,24,20,3,c,.2,14);[[-27,12],[-10,28],[10,28],[27,12]].forEach(function(p){blob(m,p[0],p[1],0,1,9.5,12,3,c,.2,10);});};}
      frame(0,270,268,50,50,paw(hex('#ff7aa8')));frame(0,490,262,120,48,function(){label(m,'ADA',0,-26,2,8.6,hex('#5b7ff0'));});frame(PI/2,-250,265,58,58,paw(hex('#5b9ff0')));frame(-PI/2,420,270,58,58,paw(hex('#4fbf7a')));
      frame(PI/2,-480,262,130,46,function(){label(m,'GOOD DOG',0,-15,2,5,hex('#e0703a'));});
    });
    s.add(function(m){ /* sofa on the right with cushions, bookshelf on the left, lamp */
      within(m,mul(rot(1,-PI/2),trans(0,0,-W+110)),function(){var c=hex('#c9bfae'),d=hex('#bdb2a0');
        m.box(0,60,0,280,40,90,c);m.box(0,140,-75,280,85,28,d);[-1,1].forEach(function(e){m.box(e*285,90,0,28,80,96,d);m.box(e*138,112,12,134,16,80,mix(c,WHITE,.25));});
        within(m,mul(trans(-190,190,-18),rot(2,.2)),function(){m.box(0,0,0,58,56,18,hex('#e8402a'));});within(m,mul(trans(150,186,-18),rot(2,-.14)),function(){m.box(0,0,0,64,52,18,hex('#fff4e4'));for(var i=0;i<5;i++)for(var k=0;k<6;k++)beam(m,[-52+k*18,-40+i*19,19],[-43+k*18,-30+i*19,19],3.4,hex('#4a4a50'));});});
      within(m,mul(rot(1,PI/2),trans(90,0,-W+50)),function(){var c=hex('#a86f3e'),i,k,x;m.box(0,215,-34,190,215,6,hex('#8a5830'));[-190,190].forEach(function(e){m.box(e,215,0,8,215,40,c);});for(i=0;i<5;i++){m.box(0,6+i*106,0,190,6,40,c);
        if(i<4)for(x=-172,k=0;x<120+i*18;k++){var w=8+rnd()*8,h=30+rnd()*16;m.box(x+w,12+i*106+h,4,w-.8,h,26,['#e8574a','#4f8fe0','#ffc84a','#4fb98a','#a06be0','#f08ab8'].map(hex)[(k*5+i)%6]);x+=w*2;}}});
      within(m,trans(-560,0,-600),function(){m.lathe([[50,0],[50,8],[6,12],[5,300],[0,300]],16,hex('#a5703f'));m.lathe([[92,280],[60,390]],22,hex('#fff0c9'),false,.75);m.lathe([[60,390],[92,280]].reverse(),22,hex('#ffe9b0'),false,.8);});
    });
    s.add(function(m){ /* toys */
      crate(m,spot(-.62,300,0,1,.3),24,hex('#e8574a'),'A');crate(m,spot(-.78,318,0,1,-.2),24,hex('#4f8fe0'),'D');crate(m,mul(spot(-.7,309,48,1),rot(1,.5)),24,hex('#4fb98a'),'A');
      within(m,spot(.72,265,34,1),function(){blob(m,0,0,0,34,1,1,1,hex('#f06fa8'),.1,20);for(var i=0;i<9;i++)within(m,mul(rot(1,i*.7),rot(2,i*1.1)),function(){m.lathe([[33.6,-1.6],[35.4,0],[33.6,1.6]],30,hex(i%2?'#ff94c2':'#d9508c'),true);});});
      wire(m,Array.apply(null,Array(40)).map(function(q,i){var a=i*.3,r=20+i*.7;return [205+cos(a)*r+i*1.2,1.6,-205+sin(a)*r-i*.4];}),1.1,hex('#f06fa8'));
      within(m,spot(1.15,300,0,1,.6),function(){blob(m,0,13,0,1,26,13,14,hex('#9aa3b5'),0,14);blob(m,17,24,-8,1,2.4,7,7,hex('#f2b6c0'),0,10);blob(m,17,24,8,1,2.4,7,7,hex('#f2b6c0'),0,10);blob(m,26,13,0,1,2.6,2.6,2.6,hex('#e8574a'),0,8);wire(m,[[-24,10,0],[-44,5,8],[-62,8,-4],[-80,4,6]],1.6,hex('#f2b6c0'));});
      within(m,spot(-1.25,270,12,1,.4),function(){beam(m,[-24,0,0],[24,0,0],6,hex('#fff6e4'));[-26,26].forEach(function(x){blob(m,x,0,-7,10,1,1,1,hex('#fff6e4'),0,10);blob(m,x,0,7,10,1,1,1,hex('#fff6e4'),0,10);});});
      within(m,spot(2.75,280,26,1),function(){m.ball(26,20,12,function(j,k){return j>4&&j<7?WHITE:k%10<5?hex('#ffd23a'):hex('#8fd14f');});});
    });}},
  desert:{high:72,build:function(s){
    var rnd=s.rnd,c=[hex('#eeb676'),hex('#f2bf82'),hex('#e8ab6a')];
    s.add(function(m){ground(m,0,function(j,k){return c[(j*5+k*7)%3];});
      around(rnd,26,170,780,420,function(x,z,a,d,i){within(m,stretch(x,-5,z,1.7,1,1),function(){hill(m,0,0,0,50+rnd()*80,16+rnd()*24,c[i%3],14);});});});
    s.add(function(m){around(rnd,17,480,900,760,function(x,z,a,d,i){rock(m,x,z,26+rnd()*52,80+rnd()*150,i);});
      around(rnd,26,130,360,300,function(x,z){cactus(m,x,z,15+rnd()*20);});
      within(m,spot(-1,250,0,1),function(){m.lathe([[46,1.2],[0,1.2]],18,hex('#3fb8c9'));m.lathe([[58,.6],[0,.7]],18,hex('#8cc46a'));[[-44,8],[-30,-28],[34,-26],[47,12],[8,-46]].forEach(function(p,i){palm(m,p[0],p[1],40+i%3*8);});});
    });
    s.add(function(m){blob(m,0,0,0,130,1,1,1,hex('#fff2b8'),1,26);},spot(.42,1500,250,1),null,true);
    flock(s,340,150,120,-.8,hex('#7a3b46'));}},
  candy:{high:72,build:function(s){
    var rnd=s.rnd,c=['#ff8fc0','#8fe3cf','#ffe08a','#b79bff','#8fd0ff','#ffb27a'].map(hex);
    s.add(function(m){ground(m,0,function(j,k){return hex((j+k)%2?'#ffc9de':'#ffd6e6');});
      around(rnd,20,330,800,420,function(x,z,a,d,i){hill(m,x,-3,z,70+rnd()*110,34+rnd()*70,mix(c[i%6],WHITE,.25),16);});});
    s.add(function(m){around(rnd,24,140,430,310,function(x,z,a,d,i){if(i%2)lollipop(m,x,z,50+rnd()*56,c[i%6]);else gumdrop(m,x,z,10+rnd()*14,c[i%6]);});
      around(rnd,9,200,460,330,function(x,z,a,d,i){within(m,put(x,0,z,a),function(){var p=[],k,h=60+rnd()*30;for(k=0;k<=4;k++)p.push([0,k/4*h,0]);for(k=0;k<=6;k++)p.push([h*.2-cos(k/6*PI)*h*.2,h+sin(k/6*PI)*h*.2,0]);p.push([h*.4,h*.86,0]);
        for(k=1;k<p.length;k++)beam(m,p[k-1],p[k],h*.05,k%2?WHITE:hex('#e8274b'),.1);});}); /* candy canes */
    });
    s.add(function(m){within(m,rot(0,PI/2),function(){m.lathe([[18,0],[26,-10],[38,-12],[46,-2],[44,8],[34,12],[24,9],[18,0]].reverse(),26,hex('#e0a45e'),true);m.lathe([[17,1],[24,11],[34,14.4],[45,9.6],[47.4,0]].reverse(),26,hex('#ff8fc0'),true,.15);
        for(var i=0;i<44;i++){var a=i*2.4,r=24+i*7%18;within(m,put(cos(a)*r,13.4,sin(a)*r,a),function(){m.box(0,0,0,2.4,.8,.8,c[i%6],.3);});}});},spot(1.15,420,200,2.4),function(t){return mul(trans(0,sin(t*.5)*4,0),rot(2,t*.12));});
    s.add(function(m){m.lathe([[18,-6],[25,0],[25,12],[0,12]],14,function(j,k){return k%2?WHITE:hex('#ff6fa8');});blob(m,0,18,0,22,1,.75,1,hex('#fff0d8'),.1,14);blob(m,4,34,2,15,1,.8,1,hex('#ff9ec4'),.1,12);blob(m,4,47,2,5,1,1,1,hex('#e8274b'),.1,8);},null,circling(360,135,140,2.4,1.2,8)); /* a flying ice cream */
  }},
  city:{high:84,build:function(s){
    var rnd=s.rnd,far=s.spot!=='eiffelLit',c=['#2b3170','#373c86','#242a62','#443c86'].map(hex);
    s.add(function(m){ground(m,0,function(j,k){return hex(far?((j*5+k)%3?'#1c2a6a':'#223379'):'#262c66');});
      around(rnd,60,90,420,0,function(x,z,a,d,i){within(m,put(x,.7,z,0),function(){m.quad([-6,0,.8],[6,0,.8],[6,0,-.8],[-6,0,-.8],[1,.82,.5],.9);});});});
    s.add(function(m){around(rnd,44,far?390:250,560,0,function(x,z,a,d,i){var q=a>PI?a-2*PI:a;if(abs(q)<(far?.75:.5))return;tower(m,x,0,z,12+rnd()*13,44+rnd()*120,12+rnd()*13,c[i%4],true,rnd);});});
    s.add(function(m){around(rnd,40,620,820,0,function(x,z,a,d,i){tower(m,x,0,z,18+rnd()*20,50+rnd()*150,18+rnd()*20,c[(i+1)%4],true,rnd);});});
    stars(s,230,.1);moon(s,-.42,285,58,hex('#fff3cf'));shooting(s,.2,11,0);shooting(s,2.4,17,6);
    s.add(function(m){blob(m,0,0,0,1,46,15,15,hex('#e8edff'),.35,18);[-1,1].forEach(function(e){sheet(m,[-30,0,e*8],[-46,0,e*24],[-54,0,e*24],[-44,0,e*4],hex('#ff5c8a'),.4);sheet(m,[-30,e*8,0],[-46,e*22,0],[-54,e*22,0],[-44,e*4,0],hex('#ff5c8a'),.4);});m.box(4,-17,0,11,4,5,hex('#ff5c8a'),.4);for(var i=-2;i<3;i++)blob(m,i*13,0,14.6-abs(i),1.8,1,1,1,[1,.85,.4],1,6);},null,circling(430,165,130,-.5,1.1,6));
    skyOwl(s,'barn',circling(230,101,52,-1.2,1,7),2.6);}},
  dream:{high:74,build:function(s){ /* a terrace by the sea, and nothing quite as it should be */
    var rnd=s.rnd,stone=[hex('#c9c4ba'),hex('#d3cec4'),hex('#beb9b0')];
    s.add(function(m){ground(m,-9,function(j,k){return hex((j*7+k*3)%3?'#6fa3b8':'#7badbf');});m.lathe([[330,-1],[250,0],[180,0],[110,0],[50,0],[0,0]],36,function(j,k){return stone[(j*5+k)%3];});
      for(var k=0;k<36;k++)within(m,mul(rot(1,(k+.5)/36*2*PI),trans(0,0,-333)),function(){m.box(0,12,0,28.5,12,7,stone[k%3]);m.box(0,26,0,29.6,2.6,9.5,hex('#e2ddd3'));});
      around(rnd,34,380,780,0,function(x,z){within(m,put(x,-8.4,z,0),function(){m.quad([-14,0,1.2],[14,0,1.2],[10,0,-1.2],[-10,0,-1.2],hex('#cfe3ea'),.5);});});});
    s.add(function(m){around(rnd,24,620,1000,0,function(x,z,a,d,i){puffs(m,x,150+rnd()*230,z,8+rnd()*9,WHITE);});}); /* his kind of clouds */
    var men=[];around(rnd,15,300,560,0,function(x,z,a,d,i){men.push([x,z,105+(i*7%5)*24,a]);}); /* and his kind of rain */
    [0,1,2].forEach(function(g){s.add(function(m){men.forEach(function(q,i){if(i%3===g)within(m,mul(trans(q[0],q[2],q[1]),mul(rot(1,-q[3]),scaleM(30,30,30))),gent);});},null,function(t){return trans(0,7*sin(t*.35+g*2.1),0);});});
    s.add(leafOwls,spot(-.2,215,0,.8,.1));s.add(nightHouse,spot(.72,420,-6,1.25,.1));s.add(notABall,spot(-.52,235,0,.92,.12));s.add(openDoor,spot(.42,235,0,.86,-.2));
    s.add(function(m){puffs(m,0,0,0,1.5,WHITE);},spot(.42,235,0,.86,-.2),function(t){return trans(4+3*sin(t*.5),42+2*sin(t*.8),12*sin(t*.21));});
    s.add(skyBird,null,circling(330,150,60,-.9,1.1,10));
    s.add(pyrenees,null,function(t){return spot(-1.15,480,150+5*sin(t*.4),1.2);});
    s.add(function(m){apple(m,44,24);},spot(2.4,250,40,1));s.add(function(m){bowler(m,46,26);},spot(-2.3,260,2,1));}},
  space:{high:0,build:function(s){
    var rnd=s.rnd;stars(s,420,-1.3);
    s.add(function(m){ /* home */
      blob(m,0,0,0,90,1,1,1,function(j,k){var q=sin(k*.9+j*.5)+sin(j*1.3-k*.4);return j<2||j>13?WHITE:hex(q>.45?'#58b368':'#2f7fd6');},.25,26);},spot(-1.3,620,-60,1),function(t){return rot(1,t*.04);});
    s.add(function(m){m.ball(60,22,13,function(j,k){return hex(['#ff8f6a','#ffa57f','#f0785a'][(j*2+(k>>2))%3]);},.2);},spot(1.5,640,150,1.3));
    s.add(function(m){m.ball(50,20,12,function(j){return hex(['#7fe3d0','#9ff0dd','#66ccc0'][j%3]);},.25);},spot(2.8,560,60,1.5));
    moon(s,.75,-40,60,hex('#e6e2f2'));
    s.add(function(m){around(rnd,40,300,620,0,function(x,z,a,d,i){blob(m,x,-120+rnd()*90,z,5+rnd()*11,1,.75,.9,hex(i%2?'#8a7f9c':'#6f6685'),0,6);});});
    s.add(function(m){tube(m,0,-30,0,13,13,46,14,WHITE,.2);cone(m,0,16,0,13,26,14,hex('#ff4d6a'),.2);blob(m,0,2,12,6,1,1,.4,hex('#6fd3ff'),.7,10);for(var i=0;i<3;i++)within(m,rot(1,i*2.1),function(){sheet(m,[12,-30,0],[26,-40,0],[26,-26,0],[12,-6,0],hex('#ff4d6a'),.2);});cone(m,0,-34,0,.1,3,8,WHITE);within(m,mul(trans(0,-30,0),rot(0,PI)),function(){m.lathe([[9,0],[0,30]],8,hex('#ffc24a'),true,1);});},null,
      function(t){return mul(circling(300,70,46,1.5,1,40)(t),rot(2,-PI/2+.2));});
    shooting(s,-.3,8,0);shooting(s,2,13,4);}},
  reef:{high:74,build:function(s){
    var rnd=s.rnd,c=['#ff7a8a','#ffb04a','#c77af0','#ff94c2','#ffd84f'].map(hex);
    s.add(function(m){ground(m,0,function(j,k){return hex((j*3+k*5)%3?'#d8cf9a':'#e2d9a8');});around(rnd,18,260,700,0,function(x,z,a,d,i){hill(m,x,-4,z,50+rnd()*80,22+rnd()*70,hex(i%2?'#5a7fa8':'#6b6fa8'),10);});});
    s.add(function(m){around(rnd,34,110,360,0,function(x,z,a,d,i){coral(m,x,z,22+rnd()*34,c[i%5],rnd);});around(rnd,16,120,300,0,function(x,z,a,d,i){gumdrop(m,x,z,8+rnd()*9,c[(i+2)%5]);});});
    for(var q=0;q<4;q++)(function(q){s.add(function(m){around(rnd,8,230,340,0,function(x,z){var h=60+rnd()*62,k;for(k=0;k<3;k++)wire(m,[[x+k*5,0,z],[x+k*5+4,h*.35,z],[x+k*5-4,h*.7,z],[x+k*5+3,h,z]],1.3,hex(q%2?'#2f9e6a':'#5fbf5a'));});},null,function(t){return [1,0,0,0,.05*sin(t*.8+q*1.6),1,.04*cos(t*.7+q),0,0,0,1,0,0,0,0,1];});})(q);
    s.add(function(m){within(m,scaleM(.42,.42,.42),function(){castle(m);});},spot(-.85,250,0,1.1,.2)); /* the sort you get in fish tanks */
    s.add(function(m){m.box(0,8,0,16,8,10,hex('#a5703f'));within(m,mul(trans(0,16,-10),rot(0,-.9)),function(){m.box(0,4,10,16,4,10,hex('#b98048'));});for(var i=0;i<22;i++)blob(m,-12+i*7%25,17+i%3,-6+i*5%14,3,1,.4,1,GOLD,.4,7);},spot(.75,190,0,1.4,-.2));
    s.add(whale,null,circling(520,190,170,2.2,1.6,20));}}
};
function norm2(x,z){var l=sqrt(x*x+z*z)||1;return [x/l,z/l];}

export function landmark(s,name){
  var a=ART[name];
  if(a)s.add(function(m){a[0](m,a[5]);},spot(name.indexOf('golden')<0?.06:0,a[1],a[2],a[3],a[4]));
  if(EXTRA[name])EXTRA[name](s);
}
