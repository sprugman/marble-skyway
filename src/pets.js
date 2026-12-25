/* Pickles, Ruby and Lego: giant, sitting, facing +z. About 120 high. Heads, tails and one waving paw move by themselves.
   at(seconds) says where they are, or null when they are out of sight. */
import {sin,cos,PI,hex,max,abs} from './util.js';
import {trans,rot,mul,scaleM} from './matrix.js';
import {WHITE} from './themes.js';
import {disguise} from './magritte.js';
import {within,beam,wire,blob,mix,put,label} from './shapes.js';

/* a rounded shape; col may be a function of where on it you are, each way from -1 to 1 */
function fur(m,x,y,z,rx,ry,rz,col,n){
  var R=Math.round;n=n||14;var h=R(n*.7);
  blob(m,x,y,z,1,rx,ry,rz,typeof col!=='function'?col:function(j,k){var a=(k+.5)/n*2*PI,b=PI*(j+.5)/h;return col(cos(a)*sin(b),-cos(b),sin(a)*sin(b));},.14,n,h);
}
function turned(x,y,z,ax,a){return mul(trans(x,y,z),rot(ax,a));}
/* now and then: 0 most of the time, rising to 1 and back for the last `on` seconds of every `each` */
function sometimes(t,each,on){var q=t%each-(each-on);return q<0?0:sin(q/on*PI);}

/* everything added through this goes along with the pet, with a happy little hop every so often */
function following(s,at,phase){return {add:function(fn,M,move){s.add(fn,null,function(t){
  var g=at(t),w,h;if(!g)return null;w=move?move(t):null;if(move&&!w)return null;
  h=sometimes(t+phase*1.7,7,1.3)>0?abs(sin(((t+phase*1.7)%7-5.7)/1.3*2*PI))*9:0;
  g=mul(g,mul(trans(0,h,0),rot(2,.035*sin(t*2.1+phase))));return w?mul(g,w):g;});}};}
/* closed, smiling eyes, now and then for a second or so; and an ordinary quick blink */
function smiling(t,phase){return sometimes(t+phase,6.5,1.7)>0;}
function blinking(t,phase){return smiling(t,phase)||(t+phase)%4.7<.17;}
function smileArc(m,x,y,z,w,col){wire(m,[[x-w,y-1.8,z-1.2],[x-w*.62,y+.8,z],[x,y+1.9,z+.5],[x+w*.62,y+.8,z],[x+w,y-1.8,z-1.2]],.62,col);}

var CATS={
  pickles:{fur:'#969a9e',dark:'#63676d',pale:'#ece6da',ear:'#e3bfc0',nose:'#bd7f7c',eye:'#b9bd6a',rim:'#4b4e53',whisker:'#ffffff',bowl:'#3fae5a',name:'PICKLES',tag:'#ffc21a',collar:'#3fae5a',tabby:true},
  ruby:{fur:'#2c2b35',dark:'#24232c',pale:'#34333f',ear:'#7d6670',nose:'#15141a',eye:'#bfe0c4',rim:'#121117',whisker:'#c9c9d4',bowl:'#e0304a',name:'RUBY',tag:'#ff4d6a',collar:'#e0304a'}
};
function cat(scene,at,k,phase,fed,hidden){
  var s=following(scene,at,phase),M=null;
  var c={},q;for(q in CATS[k])c[q]=CATS[k][q].charAt&&CATS[k][q].charAt(0)==='#'?hex(CATS[k][q]):CATS[k][q];
  /* tabby stripes run round the body and legs */
  function coat(x,y,z){return c.tabby&&(z<.55&&abs(sin(y*9+x*1.5))>.72)?c.dark:c.fur;}
  function front(x,y,z){return z>.5&&abs(x)<.62?c.pale:coat(x,y,z);}
  function leg(m){
    m.lathe([[6.6,-39],[5.4,-28],[6,-12],[7.5,0],[0,6]],10,function(j,i){return c.tabby&&j===1?c.dark:c.fur;},true);
    fur(m,0,-39,4,7.4,5.2,9.5,c.tabby?mix(c.fur,c.pale,.6):c.fur,10);[-3,0,3].forEach(function(x){m.box(x,-39,13,.35,2.2,.5,c.rim);});
  }
  s.add(function(m){
    fur(m,0,32,-6,24,33,26,coat,18);fur(m,-16,17,-2,13,17,21,coat,14);fur(m,16,17,-2,13,17,21,coat,14);fur(m,0,47,7,17,25,15,front,16);
    fur(m,-17,4,18,7,5,10,c.tabby?mix(c.fur,c.pale,.4):c.fur,10);fur(m,17,4,18,7,5,10,c.tabby?mix(c.fur,c.pale,.4):c.fur,10);
    within(m,turned(0,67,6,0,.25),function(){m.lathe([[14.4,-3],[15.4,-2.4],[15.4,2],[14,2.6]],18,c.collar);});
    fur(m,0,61,21,4.2,4.2,1.4,c.tag,12);
    within(m,trans(9,44,17),leg);if(!c.tabby)within(m,trans(-9,44,17),leg);
  },M);
  if(c.tabby)s.add(leg,M,function(t){var w=sometimes(t+phase,6.5,3);return mul(turned(-9,44,17,0,-w*(1.75+.3*sin(t*9))),rot(2,-w*.25));}); /* waves */
  s.add(function(m){ /* tail, curling at the tip */
    var p=[],i,a;for(i=0;i<=26;i++){a=i/26;p.push([sin(a*2.6)*34,3+a*a*46,-a*16-cos(a*2.6)*4]);}
    p.forEach(function(v,i){fur(m,v[0],v[1],v[2],5.4-i*.08,5.6-i*.08,5.4-i*.08,c.tabby&&(i>>1)%3===0||i>23?c.dark:c.fur,8);});
  },M,function(t){return mul(turned(12,4,-24,1,.32*sin(t*1.9+phase)),rot(2,.14*sin(t*2.3+phase)));});
  function look(t){return mul(turned(0,68,8,1,.24*sin(t*.5+phase)+.1*sin(t*1.3)),mul(rot(0,.1+.07*sin(t*.7+phase)),rot(2,.13*sin(t*.55+phase*2))));}
  s.add(function(m){
    fur(m,0,15,1,23.5,20,20,function(x,y,z){
      if(!c.tabby)return c.fur;
      if(y>.25&&z>-.2)return abs(sin(Math.atan2(x,y+.35)*8.5))>.6?c.dark:c.fur; /* the M on a tabby's forehead */
      return abs(x)>.7&&abs(sin(y*11))>.75?c.dark:c.fur;},26);
    fur(m,-6,7,17,8.6,7,8,c.pale,12);fur(m,6,7,17,8.6,7,8,c.pale,12);fur(m,0,-1.6,14.5,7,5,7,c.pale,10);fur(m,0,3.8,20.4,5.2,4.4,4.4,hex('#7a2436'),12);fur(m,0,1.4,22,3.5,2.3,3.1,hex('#ff8f9e'),10); /* laughing */
    if(c.tabby)[-1,1].forEach(function(e){fur(m,e*14.6,9.6,13.4,3.6,2.4,3,hex('#e9b3b0'),8);});
    fur(m,0,14.5,18.5,4.6,6,5.4,c.tabby?mix(c.fur,c.pale,.35):c.fur,10);fur(m,0,11.6,24,3,2.1,1.8,c.nose,8);
    [-1,1].forEach(function(e){wire(m,[[0,10,25],[0,7.4,24.9],[e*3,5.3,25],[e*6.6,5.4,25.2],[e*9.8,7.6,24.6],[e*12,10.8,23]],.5,c.rim);});
    [-1,1].forEach(function(e){
      if(c.tabby)fur(m,e*9.6,17.4,15.6,7.6,7,4,c.pale,12);
      fur(m,e*9.6,17.4,16.6,6.6,6.2,4,c.rim,14);
      blob(m,e*9.6,17.4,17.5,1,5.8,5.5,4,c.eye,.55,14);blob(m,e*9.3,17.4,19.9,1,3.7,4.3,1.9,[.05,.05,.08],.2,12);blob(m,e*9.3-1.5,19.7,21.2,1,1.5,1.6,.9,WHITE,1,7);blob(m,e*9.3+1.5,15.7,21.4,1,.7,.7,.5,WHITE,1,5);
      within(m,mul(turned(e*13.5,27,-1,2,-e*.32),rot(1,e*.25)),function(){
        within(m,scaleM(1,1,.5),function(){m.lathe([[10.8,-3],[9.6,6],[6,16],[1.6,24],[0,25]],12,c.fur,true);});
        within(m,mul(trans(0,-.5,2.7),scaleM(1,1,.32)),function(){m.lathe([[8,-1],[7,6],[4.2,14],[0,21]],10,c.ear,true);});
      });
      [-.16,.02,.2].forEach(function(a){beam(m,[e*10,7,21],[e*36,7+a*34,17],.22,c.whisker,.6);});
    });
  },M,look);
  s.add(function(m){[-1,1].forEach(function(e){fur(m,e*9.6,17.4,17.6,7,6.7,6.2,c.fur,14);smileArc(m,e*9.6,17.2,23.8,5,c.tabby?c.rim:c.whisker);});},M,function(t){return blinking(t,phase)?look(t):null;});
  if(hidden)disguise(s,look,phase,12,30.5,11,37);
  if(fed)bowl(scene,at,c.bowl,c.name);
}

function dog(scene,at,phase,fed,hidden){
  var s=following(scene,at,phase),M=null;
  var tan=hex('#e8c493'),cream=hex('#faeed9'),white=hex('#fbf5ea'),gold=hex('#dfa663'),dark=hex('#6b574b'),black=hex('#1d1a1e'),orange=hex('#f07a2a'),red=hex('#d8452e');
  function woolly(x,y,z){return mix(cream,tan,.4+.2*sin(y*11+x*7)*cos(z*9));}
  s.add(function(m){
    fur(m,0,31,-8,25,32,27,woolly,18);fur(m,-17,17,-3,14,17,21,woolly,14);fur(m,17,17,-3,14,17,21,woolly,14);fur(m,0,46,8,19,25,16,cream,16);
    [-1,1].forEach(function(e){
      within(m,trans(e*10,44,18),function(){m.lathe([[8.4,-38],[7.6,-26],[7.6,-10],[8.6,0],[0,6]],10,cream,true,.14);});
      fur(m,e*10,5,23,9.4,6.4,11,white,12);fur(m,e*19,5,17,8.4,6,11,white,10);
      [-3,0,3].forEach(function(x){m.box(e*10+x,4,33.6,.35,2.2,.5,dark);});
    });
    /* the scarf, with autumn colours, and a blue tag */
    within(m,turned(0,66,7,0,.25),function(){m.lathe([[16.4,-5],[18.2,-3.6],[18.2,2.6],[16,4]],22,function(j,k){return (j*5+k*3)%7<2?orange:(j+k)%6===0?red:white;},false,.3);});
    within(m,turned(-7,60,25,2,-.12),function(){
      for(var i=0;i<6;i++)for(var j=0;j<3;j++)m.box(j*3-3,-i*4.4,-i*.35,1.55,2.25,.8,(i*2+j*3)%5<2?orange:(i+j)%4===0?red:white,.3);});
    fur(m,5,54,27,4.6,5.6,1.4,hex('#1f9fe0'),14);
  },M);
  s.add(function(m){ /* a golden plume of a tail */
    [[0,4,-2,6],[1,14,-7,8],[2,25,-9,9.5],[1,36,-6,10],[-2,45,1,9],[-3,50,8,7]].forEach(function(p,i){fur(m,p[0],p[1],p[2],p[3]*.8,p[3],p[3],i%2?gold:mix(gold,cream,.3),10);});
  },M,function(t){return mul(turned(0,10,-33,2,.55*sin(t*8)),rot(0,-.3));});
  function look(t){var tilt=sometimes(t+phase,8,3.5);return mul(turned(0,68,9,1,.3*sin(t*.5+phase)),mul(rot(0,.06),rot(2,.34*tilt+.04*sin(t*1.1))));}
  s.add(function(m){
    fur(m,0,17,0,24,20.5,20,function(x,y,z){return z>.2&&abs(x)<.2&&y>-.2?white:y>.78?cream:tan;},22);
    [-10,-5,0,5,10].forEach(function(x,i){fur(m,x,33+(i%2)*2-abs(x)*.25,3,6,6,8,i%2?white:cream,8);}); /* tufty top */
    fur(m,0,6,15,14.5,10.5,12.5,white,16);fur(m,-9,4,15,8,8.5,9,white,10);fur(m,9,4,15,8,8.5,9,white,10);fur(m,0,-5,13,9.5,6,9,white,10);fur(m,0,-.4,21.6,7.6,5.2,5,hex('#7a2436'),12); /* a big open grin */
    fur(m,1,-4.6,25.4,4,5.6,2,hex('#ff8f9e'),10);fur(m,0,14,16,5.4,7,7,white,10);
    fur(m,0,11.4,26.6,5,4,3.4,black,12);blob(m,-1.6,13.6,29,1,1.4,.9,.8,WHITE,.7,6);
    [-1,1].forEach(function(e){wire(m,[[0,8,28],[0,4.2,28],[e*4,1.6,27.4],[e*8.4,2,25.8],[e*12.4,5.2,24.2],[e*15,9.4,21.4]],.7,black);});
    [-1,1].forEach(function(e){
      fur(m,e*10,18.6,15.4,5.9,5.7,4.2,dark,12);fur(m,e*10,18.6,16.6,5,4.9,4,hex('#2c1a14'),12);blob(m,e*10-1.5,20.6,20,1,1.6,1.7,.9,WHITE,1,7);blob(m,e*10+1.6,16.8,20.2,1,.8,.8,.5,WHITE,1,5);
      fur(m,e*18,9,9,8,10,9,cream,10);fur(m,e*15,2,11,7,7,8,white,10); /* whiskery cheeks */
      within(m,turned(e*22,24,-1,2,e*.16),function(){fur(m,0,-11,0,6.6,17,12.5,function(x,y,z){return y<-.5?mix(tan,dark,.55):y>.4?gold:tan;},14);
        [[-6,-23,-3],[0,-26,3],[5,-22,8]].forEach(function(q,i){fur(m,0,q[1],q[0]+1,4.6,9+i%2*2,5.4,i%2?dark:mix(tan,dark,.7),8);}); /* long wispy ends */});
    });
  },M,look);
  s.add(function(m){[-1,1].forEach(function(e){fur(m,e*10,18.6,17,5.8,5.8,6,tan,14);smileArc(m,e*10,18.2,22.9,4.6,dark);});},M,function(t){return blinking(t,phase)?look(t):null;});
  if(hidden)disguise(s,look,phase,14,36,10,42);
  if(fed)bowl(scene,at,hex('#2f86e0'),'LEGO');
}

/* food bowl, with whose it is written on it */
function bowl(s,at,col,name){
  s.add(function(m){
    within(m,trans(-66,0,24),function(){
      m.lathe([[26,0],[31,2],[27.5,22],[26,23.5],[23.5,22],[21,12],[0,12]],26,col,true);m.lathe([[21.5,13],[14,18.5],[0,20]],14,hex('#8a5a35'),true);
      label(m,name,0,5.6,30,1.9-max(0,name.length-5)*.16,WHITE,28.5);
    });
  },null,at);
}

export var PETS={ /* scene, at, where in their moves to start, whether to bring the bowl, and whether to hide behind an apple */
  pickles:function(s,at,phase,fed,hidden){cat(s,at,'pickles',phase,fed,hidden);},
  ruby:function(s,at,phase,fed,hidden){cat(s,at,'ruby',phase,fed,hidden);},
  lego:dog
};
