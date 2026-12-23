/* Things that stand beside, under or over the track without moving. A piece of track asks for one with
   b.bake.push({i:node, k:'tree', ...}), and it is drawn here once, into the track's own mesh. */
import {game} from './state.js';
import {hex,PI,cos,sin} from './util.js';
import {mul,trans,rot,scaleM,at} from './matrix.js';
import {WHITE,DARK} from './themes.js';
import {hsh} from './skins.js';
import {TH} from './builder.js';
import {hue} from './bake.js';

/* m is the mesh to add to, o what was asked for, node where it stands */
export var SCENERY={
  tree:function(m,o,node){
    m.m=mul(node.M,mul(trans(o.x,0,0),scaleM(o.s,o.s,o.s)));
    m.rod(.17,-.1,.9,7,hex('#8a5a33'));
    m.lathe([[0,.7],[1,.75],[.55,1.6],[.8,1.6],[.38,2.4],[.55,2.4],[0,3.3]],9,function(j){return j<2?hex('#2f9e54'):j<4?hex('#3bb062'):hex('#4fc474');});
  },
  rock:function(m,o,node){ /* underside of a floating island */
    m.m=node.M;
    m.lathe([[0,-7],[1.2,-5.6],[2,-3.6],[3.9,-2],[4.9,-.5]],11,function(j,k){return (j+k)%2?hex('#9a6b43'):hex('#87592f');});
  },
  crystal:function(m,o,node){
    m.m=mul(node.M,trans(o.x,-.5,0));
    m.lathe([[.3,0],[.42,.7],[0,1.9]],5,function(j,k){return k%2?hex('#e6fbff'):hex('#8fdcf7');},false,.3);
    m.m=mul(node.M,mul(trans(o.x*1.05,-.4,-.5),rot(2,o.x>0?-.5:.5)));
    m.lathe([[.2,0],[.26,.4],[0,1.1]],5,hex('#bdeeff'),false,.3);
  },
  tower:function(m,o,node){
    var c=at(node.M,o.x,0,0),k;m.m=trans(c[0],node.y,c[2]);
    for(k=0;k<14;k++)m.lathe([[1.5,3-k*3.4-3.4],[1.5,3-k*3.4]],12,k%2?game.theme.rim:game.theme.a);
    m.lathe([[2.1,3],[2.1,3.5],[0,5.6]],12,function(j){return j===0?WHITE:game.theme.rim;});
  },
  pebbles:function(m,o,node){
    var C=[hex('#b9aa90'),hex('#9d9385'),hex('#d9cdb6'),hex('#a98f6c')],k,u,v,r;
    for(k=0;k<8;k++){
      u=hsh(o.i,k,1);v=hsh(o.i,k,2);r=.13+.15*hsh(o.i,k,3);
      m.m=mul(node.M,mul(trans(((k+u)/4-1)*(o.w-.35),0,-v),rot(1,u*6)));
      m.lathe([[r,-.02],[r*.8,r*.42],[0,r*.55]],6,C[k%4],true);
    }
  },
  drip:function(m,o,node){ /* honey running over both edges, and a blob on top */
    var r=.25+.3*o.s;
    [-1,1].forEach(function(q,j){
      var l=.35+hsh(o.i,j,4)*1.1,w=.13+.09*hsh(o.i,j,5);
      m.m=mul(node.M,trans(q*(o.w+.02),0,-.2-.6*hsh(o.i,j,6)));
      m.lathe([[0,-TH-l-.12],[w,-TH-l],[w*.55,-TH-l*.5],[w*.8,-.1],[w*1.1,.05],[0,.1]],7,hex('#e8930c'),true,.2);
    });
    m.m=mul(node.M,trans((o.s*2-1)*(o.w-.6),0,-.5));
    m.lathe([[r,0],[r*.7,.05],[0,.07]],10,hex('#ffc54a'),true,.3);
  },
  fringe:function(m,o,node){ /* carpet tassels */
    for(var k=0;k<13;k++){
      m.m=mul(node.M,trans((k/12*2-1)*(o.w-.06),-.05,o.q*.16));
      m.box(0,0,0,.045,.03,.17,k%2?hex('#fff3cf'):hex('#f6d27a'));
    }
  },
  hoop:function(m,o,node){
    var ring=[],k;for(k=0;k<=6;k++)ring.push([5.2+.2*cos(k/6*2*PI),.2*sin(k/6*2*PI)]);
    m.m=mul(node.M,mul(trans(0,.6,0),rot(0,PI/2)));
    m.lathe(ring,30,hue(o.n*.13),true,.4);
  },
  gantry:function(m,o,node){ /* what a hammer hangs from */
    var x=o.w+1.1;posts(m,o,node,6.2,x,DARK);
    m.box(0,6.2,0,x+.4,.24,.28,game.theme.rim);
  },
  finish:function(m,o,node){
    var x=o.w+.35,k,j;posts(m,o,node,5.2,x,WHITE);
    for(k=0;k<14;k++)for(j=0;j<3;j++)m.box(-x+(k+.5)*x/7,5.2-.95+j*.48,0,x/14,.24,.12,(k+j)%2?hex('#1c2233'):WHITE,.15);
  }
};
/* a post on each side, h high and x from the middle, on brackets fixed to the track */
function posts(m,o,node,h,x,col){
  m.m=node.M;
  [-1,1].forEach(function(q){m.box(q*x,h/2-.4,0,.2,h/2+.4,.2,col);m.box(q*(x+o.w)/2,-.55,0,(x-o.w)/2+.3,.2,.3,DARK);});
}
