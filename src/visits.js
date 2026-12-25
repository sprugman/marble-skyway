/* What a visiting pet gets up to: sitting, popping up and hiding again, drifting by on balloons, or riding something. */
import {sin,cos,PI,hex,abs,max,min,calm} from './util.js';
import {trans,rot,mul,scaleM} from './matrix.js';
import {WHITE} from './themes.js';
import {within,blob,wire,sheet,hill,isle,tower,mix,put,label} from './shapes.js';
import {spot,circling,puffs,whale,boat} from './scenes.js';
import {PETS} from './pets.js';
import {gentleman,gent} from './magritte.js';

/* seconds into a visit that keeps moving: starts out of sight, so that they arrive */
function smooth(q){q=max(0,min(1,q));return q*q*(3-2*q);}
function still(M){return function(){return M;};}

var SEATS={ /* what they sit on, with the top at height y */
  islands:{y:50,add:function(m){isle(m,46,64,hex('#7bcf52'),hex('#9a7352'),Math.random);}},
  candy:{y:15,add:function(m){m.lathe([[38,-15],[46,-10],[47,-4],[40,0],[0,0]],22,function(j,k){return j>2?hex('#fff3f8'):k%2?hex('#ff8fc0'):hex('#ffd1e4');},true,.25);}},
  bay:{y:9,add:function(m){hill(m,0,-13,0,74,14,hex('#f0dba4'),16);}},
  desert:{y:16,add:function(m){hill(m,0,-20,0,110,21,hex('#f2c383'),16);}}
};
var HIDES={ /* what they hide behind; the ground hides the rest */
  islands:function(m){puffs(m,-14,8,34,7,WHITE);puffs(m,24,5,42,6,WHITE);},
  bay:function(m){m.lathe([[62,.6],[54,.7]],24,WHITE,false,.6);m.lathe([[46,.7],[40,.8]],24,WHITE,false,.6);},
  desert:function(m){hill(m,0,-3,52,74,40,hex('#f0bb7c'),14);},
  candy:function(m){hill(m,0,-3,52,70,42,hex('#a8efd2'),14);},
  city:function(m){var r=function(){return .2+.79*Math.random();};tower(m,-24,0,46,23,42,14,hex('#373c86'),true,r);tower(m,24,0,44,20,54,14,hex('#2b3170'),true,r);},
  room:function(m){ /* a cardboard box, naturally */
    var c=hex('#cf9d63'),d=hex('#b98650');m.box(0,28,46,48,28,1.5,c);m.box(0,28,-46,48,28,1.5,d);[-1,1].forEach(function(e){m.box(e*48,28,0,1.5,28,46,d);
      sheet(m,[e*48,56,46],[e*48,56,-46],[e*76,44,-46],[e*76,44,46],mix(c,WHITE,.15));});sheet(m,[-48,56,46],[48,56,46],[48,38,68],[-48,38,68],mix(c,WHITE,.25));}
};
var RIDES={ /* the thing, how high the seat is, their size on it, and its way round: distance, height, seconds */
  islands:[whale,14,.42,250,108,48],
  bay:[function(m){within(m,scaleM(2.6,2.6,2.6),function(){boat(m,hex('#e8574a'),hex('#ffd23a'));});},12,.42,215,0,54,-14],
  desert:[carpet,3,.62,240,50,40],candy:[donut,11,.55,240,52,44],city:[carpet,3,.62,240,68,40],space:[saucer,12,.6,240,-14,36],
  room:[function(m){m.lathe([[0,1],[40,1],[42,4],[42,13],[38,16],[0,16.5]],28,function(j,k){return j===2?hex('#4a5060'):hex('#eceff5');},false,.1);blob(m,30,16,0,3,1,.5,1,hex('#3fd07a'),1,8);m.lathe([[30,16.8],[28,17]],24,hex('#b9c0cf'));},16,.95,250,0,38] /* robot vacuum */
};
function carpet(m){
  var a=hex('#c8315a'),b=hex('#ffc84a'),i,x,w;function y(x){return 3*sin(x*.09);}
  for(i=0;i<12;i++){x=-54+i*9;w=9;[[-34,-27,b],[-27,27,i%4===1?hex('#4a5bd0'):i%2?mix(a,WHITE,.18):a],[27,34,b]].forEach(function(s){sheet(m,[x,y(x),s[1]],[x+w,y(x+w),s[1]],[x+w,y(x+w),s[0]],[x,y(x),s[0]],i===0||i===11?b:s[2],.25);});}
  [-1,1].forEach(function(e){for(i=-4;i<5;i++)wire(m,[[e*54,y(e*54),i*7.6],[e*62,y(e*54)-2,i*7.6]],.8,b,.3);});
}
function donut(m){m.lathe([[12,0],[18,10],[32,14],[46,8],[50,-2],[44,-11],[30,-14],[17,-9],[12,0]].reverse(),26,function(j){return j>4?hex('#ff8fc0'):hex('#e0a45e');},true,.2);
  for(var i=0;i<40;i++){var a=i*2.4,r=24+i*7%18;within(m,put(cos(a)*r,13.4,sin(a)*r,a),function(){m.box(0,0,0,2.6,.8,.9,hex(['#ffffff','#ffe04a','#6fd3ff','#8b5cf0'][i%4]),.4);});}}
function saucer(m){m.lathe([[0,-9],[20,-9],[52,1],[26,11],[0,12]],28,hex('#c9d2ee'),false,.2);for(var i=0;i<12;i++)blob(m,cos(i*PI/6)*40,-4,sin(i*PI/6)*40,3.4,1,1,1,hex(i%2?'#ffe04a':'#ff6fa8'),1,7);}

var ACTS={
  sit:function(s,where,g,pet){
    var seat=SEATS[where],room=where==='room',a=room?g.side*.17-.02:g.side*.36,y=seat?seat.y:0,k=room?1.27:1.05,M=spot(a,room?300:285,y,1,-a*.5);
    if(seat)s.add(seat.add,M);pet(still(mul(M,scaleM(k,k,k))),room);
  },
  /* up for a look, then down again */
  peek:function(s,where,g,pet){
    var a=g.side*(where==='room'?.24:.34),M=spot(a,270,0,1.12,-a*.4);s.add(HIDES[where],M);
    pet(function(t){var q=(t+g.wait)%9.5,up=calm?1:smooth((q-1.6)/.7)-smooth((q-8)/.6);return up<.01?null:mul(M,mul(trans(0,-122+up*(where==='room'||where==='bay'?92:112),-2),rot(2,.1*sin(t*1.6))));});
  },
  /* the gentleman only: a skyful of him */
  rain:function(s,where,g,pet,high){
    [0,1,2].forEach(function(q){s.add(function(m){for(var i=q;i<18;i+=3)within(m,spot((i%6-2.5)*.27+(i>5&&i<12?.13:0),250+(i*5%7)*26,high-26+Math.floor(i/6)*34+(i*3%4)*5,26),gent);},null,function(t){return trans(0,6*sin(t*.4+q*2.1),0);});});
  },
  balloon:function(s,where,g,pet,high){
    function at(t){return mul(spot(g.side*(.36+.2*cos(t*.13+g.wait*.2)),225,high-34+9*sin(t*.55+g.wait),.55),rot(2,.1*sin(t*.9)));}
    pet(at);
    s.add(function(m){[[-34,176,-4,'#ff4d6a'],[2,206,-10,'#ffc21a'],[36,172,2,'#4f8fe0'],[-8,166,12,'#6fd08a']].forEach(function(b){
      within(m,trans(b[0],b[1],b[2]),function(){m.lathe([[0,-27],[6,-24],[20,-8],[24,8],[20,22],[10,30],[0,32]],18,hex(b[3]),true,.25);blob(m,-9,15,17,4,1,1.5,.6,WHITE,.9,7);m.lathe([[5,-31],[0,-26]],8,hex(b[3]));});
      wire(m,[[b[0],b[1]-28,b[2]],[b[0]*.4,b[1]*.62+20,b[2]-6],[0,62,-12]],.7,WHITE,.6);});},null,at);
  },
  ride:function(s,where,g,pet){
    var r=RIDES[where],go=circling(r[3],r[4],r[5],(-.7-g.wait*.25)*g.side,1,where==='room'?0:5);
    function at(t){var M=go(g.side>0?t:-t);return mul(M,rot(2,.05*sin(t*1.3)));}
    if(g.side<0)s.add(function(m){within(m,rot(1,PI),r[0]);},null,at);else s.add(r[0],null,at);
    pet(function(t){return mul(at(t),mul(trans(r[6]||0,r[1],0),scaleM(r[2],r[2],r[2])));});
  }
};
/* add a guest from guests() to the scene s of the world called where */
export function visit(s,where,g){
  ACTS[g.act](s,where,g,function(at,bowl){(PETS[g.who]||gentleman)(s,at,g.wait,bowl,g.hidden);},s.high);
}
