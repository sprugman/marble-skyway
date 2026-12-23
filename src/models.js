/* 3D models */
import {game} from './state.js';
import {PI,hex,shade,cos,sin} from './util.js';
import {gl} from './gl.js';
import {rot,mul,trans,scaleM} from './matrix.js';
import {Mesh} from './mesh.js';
import {GOLD,DARK,WHITE,WOOD} from './themes.js';

export var MD={}; /* name -> mesh */

/* build every model again in the colours of the current theme */
export function models(){
  for(var k in MD)gl.deleteBuffer(MD[k].b);
  MD={};
  [pickups,obstacles,platforms,bridge,portal,chests,flags,sky].forEach(function(group){group(add);});
}
function add(name,draw){var m=new Mesh();draw(m);MD[name]=m.done();}

function pickups(add){
  add('coin',function(m){
    m.m=rot(0,PI/2);
    m.lathe([[0,-.08],[.32,-.08],[.45,-.08],[.45,.08],[.32,.08],[0,.08]],14,function(j){return j===2?hex('#e08f00'):j===0||j===4?hex('#ffdf57'):GOLD;},false,.72);
  });
  add('gem',function(m){
    m.lathe([[0,-.62],[.5,.12],[.3,.42],[0,.42]],6,function(j,k){return j===1?hex('#ffb3d4'):k%2?hex('#ff2f87'):hex('#ff66a8');},false,.45);
  });
}

function obstacles(add){
  var ob=game.theme.ob;
  add('hammer',function(m){ /* hangs from the origin, with its head 5 below */
    m.rod(.13,-4.6,0,8,DARK);
    m.m=mul(trans(0,-5,0),rot(0,PI/2));
    m.lathe([[0,-1.1],[.8,-1.1],[.9,-.95],[.9,-.35],[.9,.35],[.9,.95],[.8,1.1],[0,1.1]],16,function(j){return j===3?WHITE:ob;});
  });
  add('post',function(m){m.lathe([[.62,0],[.62,.16],[.32,.3],[.32,.95],[0,1.05]],12,function(j){return j<2?DARK:ob;});});
  add('arm',function(m){ /* one unit long, along x */
    m.m=rot(2,-PI/2);
    for(var i=0;i<5;i++)m.rod(.3,i/5,(i+1)/5+(i===4?0:.001),10,i%2?WHITE:ob);
  });
  add('slider',function(m){
    m.box(0,.7,0,1.15,.7,.55,ob);
    m.box(0,.7,0,1.17,.17,.57,WHITE);
    m.box(0,1.42,0,1,.03,.4,shade(ob,1.25));
  });
  add('bumper',function(m){
    m.lathe([[.66,0],[.66,.2],[.5,.3],[.5,.75],[.62,.85],[.62,1.05],[.4,1.2],[0,1.24]],16,function(j){return j<2?DARK:j===3||j===2?WHITE:ob;});
  });
  add('crate',function(m){
    var edge=hex('#a8672b'),i,a,b;
    m.box(0,0,0,.44,.44,.44,hex('#d99a55'));
    for(i=0;i<4;i++){a=i&1?.41:-.41;b=i&2?.41:-.41;m.box(a,b,0,.08,.08,.49,edge);m.box(a,0,b,.08,.49,.08,edge);m.box(0,a,b,.49,.08,.08,edge);}
  });
  add('pin',function(m){
    m.lathe([[0,-.8],[.2,-.8],[.36,-.3],[.34,-.05],[.17,.32],[.15,.42],[.23,.62],[.16,.78],[0,.84]],12,function(j){return j===4?hex('#e8274b'):WHITE;},true);
  });
}

function platforms(add){
  add('plat',function(m){m.box(0,-.25,0,.5,.25,.5,game.theme.rim);m.box(0,.012,0,.45,.014,.45,game.theme.a);});
  add('tile',function(m){m.box(0,-.2,0,.5,.2,.5,game.theme.ob);m.box(0,.012,0,.42,.014,.42,WHITE);});
  add('log',function(m){
    var pf=[[0,-4.98]],j;for(j=0;j<=10;j++)pf.push([1.2,-4.98+j*.996]);pf.push([0,4.98]);
    m.m=rot(0,PI/2);
    m.lathe(pf,16,function(j,k){return j===0||j===11?hex('#f0c98e'):(k+j)%4<2?hex('#b8723a'):hex('#d99a55');});
  });
}

/* Rope bridge: three kinds of slat, and ropes that dip and rise over four slats, with a post at each low number */
function bridge(add){
  var nail=hex('#5d3a1c'),rope=hex('#a9743f'),under=hex('#6a4526');
  function posts(m){[-1.42,1.42].forEach(function(x){m.m=trans(x,0,0);m.rod(.08,-.35,1.2,6,hex('#8a5a33'));m.m=null;});}
  [[0,1.5],[.05,1.44],[-.04,1.5]].forEach(function(s,i){add('slat'+i,function(m){
    m.box(s[0],-.075,0,s[1],.075,.4,WOOD[i]);
    m.box(-1.1,.008,0,.05,.012,.05,nail);m.box(1.1,.008,0,.05,.012,.05,nail);
  });});
  add('rpost',posts);
  [[1.05,.93],[.93,.81],[.81,.93],[.93,1.05]].forEach(function(h,i){add('rope'+i,function(m){
    var y0=h[0],y1=h[1];if(i===0)posts(m);
    [-1.42,1.42].forEach(function(x){
      var u=x*.78;
      m.quad([x,y0-.09,0],[x,y1-.09,-1],[x,y1,-1],[x,y0,0],rope);m.quad([x,y0,0],[x,y1,-1],[x,y1-.09,-1],[x,y0-.09,0],rope); /* both faces */
      m.quad([x-.05,y0,0],[x+.05,y0,0],[x+.05,y1,-1],[x-.05,y1,-1],rope);
      if(i)m.box(x,y0/2-.08,0,.025,y0/2+.05,.025,rope);
      m.quad([u-.05,-.13,0],[u+.05,-.13,0],[u+.05,-.13,-1],[u-.05,-.13,-1],under); /* the rope the slats lie on */
      m.quad([u,-.23,0],[u,-.23,-1],[u,-.13,-1],[u,-.13,0],under);m.quad([u,-.13,0],[u,-.13,-1],[u,-.23,-1],[u,-.23,0],under);
    });
  });});
}

function portal(add){
  add('ring',function(m){
    var pf=[],i;for(i=0;i<=10;i++)pf.push([1.08+.13*cos(i/10*2*PI),.13*sin(i/10*2*PI)]);
    m.m=rot(0,PI/2);m.lathe(pf,28,function(j,k){return k%4<2?hex('#6a35f0'):hex('#19d3ff');},true,.45);
  });
  add('swirl',function(m){ /* a flat disc of six rings, each twisted a little further, seen from both sides */
    var C=[hex('#6a35f0'),hex('#8d5cff'),hex('#19d3ff'),hex('#c9f7ff')],j,k,n,p,q,a,b,col,A,D,E,F;
    function on(r,t){return [r*cos(t),r*sin(t),0];}
    for(j=0;j<6;j++)for(k=0;k<24;k++){
      p=j/6;q=(j+1)/6;a=k/24*2*PI+p*1.2;b=(k+1)/24*2*PI+p*1.2;n=(k+j)%8;
      col=j===0?WHITE:C[n<3?0:n<5?1:n<7?2:3];
      A=on(p,a);D=on(p,b);E=on(q,a+.2);F=on(q,b+.2);
      m.quad(A,E,F,D,col,1,[0,0,1]);m.quad(A,D,F,E,col,1,[0,0,-1]);
    }
  });
}

/* chest0 is shut, chest1 open */
function chests(add){
  var wood=hex('#a4572a'),dark=hex('#7c3d1b');
  [0,1].forEach(function(open){add('chest'+open,function(m){
    function bands(y,h){for(var i=-1;i<2;i+=2)m.box(i*.62,y,0,.08,h,.53,GOLD,.3);}
    m.box(0,.36,0,.8,.36,.5,wood);m.box(0,.36,0,.83,.07,.53,GOLD,.4);bands(.36,.37);
    if(open)m.box(0,.73,0,.7,.05,.4,hex('#ffe27a'),.8); /* treasure */
    m.m=open?mul(trans(0,.74,-.5),mul(rot(0,-1.9),trans(0,0,.5))):trans(0,.74,0); /* lid */
    m.box(0,.14,0,.8,.14,.5,dark);m.box(0,.3,0,.8,.04,.34,dark);bands(.17,.18);
    if(!open)m.box(0,.02,.52,.14,.17,.06,GOLD,.6);
  });});
}

/* checkpoint flags: flag0 before you get there, flag1 after */
function flags(add){
  [WHITE,hex('#25c26e')].forEach(function(c,i){add('flag'+i,function(m){
    m.quad([0,0,0],[1.5,.45,0],[1.5,.45,0],[0,.9,0],c,.2);
    m.quad([0,.9,0],[1.5,.45,0],[1.5,.45,0],[0,0,0],c,.2);
  });});
}

function sky(add){
  add('cloud',function(m){
    [[0,0,0,3.4],[3,-.5,.6,2.5],[-3.1,-.4,.3,2.7],[1.2,.5,-1.6,2.6],[5,-.9,0,1.5],[-5.2,-.9,.5,1.6]].forEach(function(p){
      m.m=mul(trans(p[0],p[1],p[2]),scaleM(1,.72,1));m.ball(p[3],10,6,WHITE,.35);});
  });
  [['#ff4d5e','#ffffff'],['#ffc21a','#ff7a1a'],['#2fb7a4','#fff2c4']].forEach(function(s,q){add('balloon'+q,function(m){
    var A=hex(s[0]),B=hex(s[1]),i;
    m.lathe([[.7,-3.6],[1.9,-2],[2.9,-.3],[3.1,1],[2.6,2.3],[1.4,3.2],[0,3.5]],16,function(j,k){return (k>>1)%2?A:B;},true,.12);
    m.box(0,-5.1,0,.6,.45,.6,hex('#9a5f2c')); /* basket */
    for(i=0;i<4;i++)m.box(i&1?.52:-.52,-4.1,i&2?.52:-.52,.04,.65,.04,DARK);
  });});
}
