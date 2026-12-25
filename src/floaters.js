/* small things that hang in the air beside the track */
import {hex,PI,cos,sin} from './util.js';
import {mul,trans,scaleM,rot} from './matrix.js';
import {WHITE,DARK} from './themes.js';
import {within,sheet,wire,blob,mix,tube} from './shapes.js';
import {fish,tail} from './scenes.js';
import {gent,apple,bowler} from './magritte.js';

export function floaters(add){
  function cloud(name,col,glow){add(name,function(m){
    [[0,0,0,3.4],[3,-.5,.6,2.5],[-3.1,-.4,.3,2.7],[1.2,.5,-1.6,2.6],[5,-.9,0,1.5],[-5.2,-.9,.5,1.6]].forEach(function(p){
      m.m=mul(trans(p[0],p[1],p[2]),scaleM(1,.72,1));m.ball(p[3],10,6,col,glow);});});}
  cloud('cloud',WHITE,.35);cloud('pinkcloud',hex('#ffe3ea'),.4);cloud('nightcloud',hex('#5a62b8'),.3);
  [['#ff4d5e','#ffffff'],['#ffc21a','#ff7a1a'],['#2fb7a4','#fff2c4']].forEach(function(s,q){add('balloon'+q,function(m){
    var A=hex(s[0]),B=hex(s[1]),i;
    m.lathe([[.7,-3.6],[1.9,-2],[2.9,-.3],[3.1,1],[2.6,2.3],[1.4,3.2],[0,3.5]],16,function(j,k){return (k>>1)%2?A:B;},true,.12);
    m.box(0,-5.1,0,.6,.45,.6,hex('#9a5f2c')); /* basket */
    for(i=0;i<4;i++)m.box(i&1?.52:-.52,-4.1,i&2?.52:-.52,.04,.65,.04,DARK);
  });});
  ['#ff4d6a','#4f8fe0','#ffc21a'].forEach(function(c,q){add('party'+q,function(m){ /* a party balloon on a string */
    m.lathe([[0,-2.5],[.5,-2.2],[1.7,-.6],[2.1,.8],[1.7,2.2],[.8,2.9],[0,3.1]],16,hex(c),true,.15);m.lathe([[.5,-3],[0,-2.4]],8,hex(c));blob(m,-.8,1.6,1.4,.4,1,1.5,.6,WHITE,.8,6);
    wire(m,[[0,-3,0],[.3,-4.6,0],[-.3,-6.2,.2],[.2,-8,0]],.05,WHITE,.5);});
    add('kite'+q,function(m){
      var a=hex(c),b=mix(a,WHITE,.6);sheet(m,[0,-3.4,0],[2.3,.8,0],[0,.8,.4],[0,.8,.4],a,.2);sheet(m,[-2.3,.8,0],[0,-3.4,0],[0,.8,.4],[0,.8,.4],b,.2);sheet(m,[0,.8,.4],[2.3,.8,0],[0,3,0],[0,3,0],b,.2);sheet(m,[-2.3,.8,0],[0,.8,.4],[0,3,0],[0,3,0],a,.2);
      wire(m,[[0,-3.4,0],[.7,-4.8,0],[-.4,-6.2,0],[.6,-7.6,0]],.06,WHITE,.4);[[.7,-4.8],[-.4,-6.2],[.6,-7.6]].forEach(function(p){[-.7,.7].forEach(function(e){sheet(m,[p[0],p[1],0],[p[0]+e,p[1]-.4,0],[p[0]+e,p[1]+.4,0],[p[0],p[1],0],e>0?a:b,.3);});});});});
  add('plane',function(m){ /* paper aeroplane */
    sheet(m,[0,0,-4],[0,0,2.6],[-2.6,.9,2.6],[-2.6,.9,2.6],WHITE,.3);sheet(m,[0,0,2.6],[0,0,-4],[2.6,.9,2.6],[2.6,.9,2.6],hex('#f1f5ff'),.3);sheet(m,[0,0,-4],[0,-1.3,2.6],[0,0,2.6],[0,0,2.6],hex('#c9d6ee'),.2);});
  ['#ff8f5a','#5fb3f0'].forEach(function(c,q){add('cube'+q,function(m){var a=hex(c);m.box(0,0,0,1.7,1.7,1.7,a);for(var i=0;i<4;i++)within(m,rot(1,i*PI/2),function(){m.box(0,0,1.72,1.25,1.25,.05,hex('#fff4dc'));blob(m,0,0,1.8,.7,1,1,.15,a,0,8);});m.box(0,1.72,0,1.25,.05,1.25,hex('#fff4dc'));});});
  add('donut',function(m){m.m=rot(0,.9);m.lathe([[1.2,0],[1.8,1],[2.7,1.2],[3.5,.6],[3.7,-.2],[3.2,-1],[2.2,-1.2],[1.4,-.8],[1.2,0]].reverse(),18,function(j){return j>4?hex('#ff8fc0'):hex('#e0a45e');},true,.1);
    for(var i=0;i<16;i++)blob(m,cos(i*2.4)*2.5,1.25,sin(i*2.4)*2.5,.16,2,1,1,hex(['#ffffff','#ffe04a','#6fd3ff'][i%3]),.4,5);});
  ['#ff5c9e','#6a8cff'].forEach(function(c,q){add('lolly'+q,function(m){tube(m,0,-6,0,.17,.17,5,6,WHITE);m.m=rot(0,PI/2);m.lathe([[0,-.6],[2.2,-.6],[2.5,0],[2.2,.6],[1.1,.65],[0,.65]],16,function(j,k){return (k+j)%4<2?hex(c):WHITE;},false,.2);});});
  ['#ff9a3a','#ff5c7a'].forEach(function(c,q){add('lantern'+q,function(m){m.lathe([[0,-1.8],[1.1,-1.8],[1.7,-.4],[1.8,.8],[1.2,1.9],[0,2.1]],10,function(j,k){return mix(hex(c),[1,.9,.5],j<2?.55:.1);},true,.85);});});
  add('gent',function(m){m.m=mul(trans(0,-3.4,0),scaleM(6.6,6.6,6.6));gent(m);});add('apple',function(m){apple(m,2.1);});add('hat',function(m){bowler(m,1.9);});
  add('asteroid',function(m){for(var i=0;i<3;i++)blob(m,[0,1.9,-1.7][i],[0,.6,-.5][i],[0,-.8,.9][i],[2.7,1.7,1.5][i],1,.85,1,hex(['#8a7fa0','#9b8fb2','#786d8e'][i]),.05,7);blob(m,.4,1.3,2,.8,1,1,.4,hex('#5f5575'),0,7);});
  add('moonlet',function(m){m.ball(2.6,14,9,function(j,k){return hex((j+(k>>2))%2?'#bfa6ff':'#d2bfff');},.3);m.m=rot(2,.4);m.lathe([[4.6,0],[3.4,0]],24,hex('#8ff0e2'),false,.7);m.lathe([[3.4,-.05],[4.6,-.05]],24,hex('#8ff0e2'),false,.7);});
  add('ufo',function(m){m.lathe([[0,-.9],[1.6,-.9],[3.7,0],[1.7,.8],[0,.8]],20,hex('#c9d2ee'),false,.15);blob(m,0,.8,0,1.6,1,.95,1,hex('#8ff7c9'),.6,12);for(var i=0;i<8;i++)blob(m,cos(i*PI/4)*2.9,-.45,sin(i*PI/4)*2.9,.3,1,1,1,hex(i%2?'#ffe04a':'#ff6fa8'),1,6);
    blob(m,0,1.3,.9,.75,1,1,.8,hex('#4fbf6a'),.3,9);blob(m,-.28,1.5,1.45,.17,1,1.4,1,DARK,0,6);blob(m,.28,1.5,1.45,.17,1,1.4,1,DARK,0,6);});
  add('bubbles',function(m){[[0,0,0,1.5],[2.2,1.8,.4,.8],[-1.5,2.4,-.3,1],[.8,3.9,.2,.55],[-.5,-2.2,.6,.6]].forEach(function(p){blob(m,p[0],p[1],p[2],p[3],1,1,1,hex('#a9ecff'),.7,10);blob(m,p[0]-p[3]*.35,p[1]+p[3]*.4,p[2]+p[3]*.75,p[3]*.22,1,1,1,WHITE,1,5);});});
  [['#ff8a3a','#fff0d8'],['#ffd23a','#fff8d0'],['#7a6cf0','#d8d2ff']].forEach(function(c,q){add('fish'+q,function(m){m.m=scaleM(.1,.1,.1);fish(m,hex(c[0]),hex(c[1]));within(m,trans(-31,0,0),function(){tail(m,hex(c[0]));});});});
}
