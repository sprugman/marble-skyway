/* touch first, then mouse and keys */
import {game,ctl} from './state.js';
import {abs,clamp,sqrt,max,$} from './util.js';
import {save} from './save.js';
import {cv} from './gl.js';
import {B,MAXL} from './physics.js';
import {audio} from './sound.js';
import {play,flip} from './flow.js';
import {setPause,peer,unpeer} from './ui.js';
import {turnLook,zoomLook} from './look.js';

var tid=null,lx=0,ly=0,lt=0,gx=0,gy=0;
export function down(x,y){audio();if(game.mode==='title'){if(save.own.indexOf(game.browse)<0)return;play();}lx=x;ly=y;lt=Date.now();gx=gy=0;ctl.flickFace=game.face;ctl.gesture=true;aim();}
/* remember which way the ball was going when this flick began */
export function aim(){ctl.flickDir=abs(B.vf)>5?(B.vf>0?1:-1):0;}
/* The push depends on how far and how fast the finger moves; a resting finger does nothing. */
export function move(x,y){
  if(game.paused||game.mode!=='play'&&game.mode!=='bowl'||!ctl.gesture)return;
  var now=Date.now(),dx=x-lx,dy=y-ly,ref=clamp(sqrt(innerWidth*innerHeight)*1.38,480,1150),sp=sqrt(dx*dx+dy*dy)/max(8,now-lt),w=clamp(sp/.45,.55,1);
  if(dy*gy<0&&abs(dy)>3){ctl.flickFace=game.face;aim();}
  lx=x;ly=y;lt=now;gx=gx*.7+dx;gy=gy*.7+dy;
  if(abs(gx)<abs(gy)*.35)dx*=.3;else if(abs(gy)<abs(gx)*.5)dy*=.3; /* thumbs swipe in arcs */
  ctl.pushF=clamp(ctl.pushF-dy*w*52/ref*ctl.flickFace,-16,16);ctl.pushL=clamp(ctl.pushL+dx*w*36/ref*ctl.flickFace,-MAXL,MAXL);
}
var np={passive:false};

/* Two fingers that land together and both move look around instead. Two thumbs taking turns to flick do not. */
var pair=null,first=0,push=[0,0],hold=null;
function find(list,id){for(var i=0;i<list.length;i++)if(list[i].identifier===id)return list[i];return null;}
function moved(e,p){var t=find(e.targetTouches,p.id);return t&&sqrt(Math.pow(t.clientX-p.x,2)+Math.pow(t.clientY-p.y,2))>14;}
/* the middle of the fingers, and how far apart the first two are */
function grip(t){var x=0,y=0,i,n=t.length;for(i=0;i<n;i++){x+=t[i].clientX/n;y+=t[i].clientY/n;}return n?{n:n,x:x,y:y,d:n>1?max(20,sqrt(Math.pow(t[0].clientX-t[1].clientX,2)+Math.pow(t[0].clientY-t[1].clientY,2))):0}:null;}
function drag(x,y){if(abs(x)+abs(y)>2)$('peerHint').hidden=true;turnLook(x,y);}
cv.addEventListener('touchstart',function(e){
  e.preventDefault();var t=e.targetTouches,c=e.changedTouches[0];
  if(game.looking){hold=grip(t);return;}
  if(t.length===e.changedTouches.length){first=Date.now();push=[ctl.pushF,ctl.pushL];}
  pair=t.length>1&&(game.paused||Date.now()-first<250)?[t[0],t[1]].map(function(q){return {id:q.identifier,x:q.clientX,y:q.clientY};}):null;
  if(ctl.touching&&e.touches.length>e.changedTouches.length)return;
  tid=c.identifier;ctl.touching=true;down(c.clientX,c.clientY);
},np);
cv.addEventListener('touchmove',function(e){
  e.preventDefault();var t=find(e.changedTouches,tid),g;
  if(!game.looking&&pair&&moved(e,pair[0])&&moved(e,pair[1])){pair=null;if(!game.paused){ctl.pushF=push[0];ctl.pushL=push[1];}peer();hold=grip(e.targetTouches);}
  if(game.looking){g=grip(e.targetTouches);if(hold&&g&&g.n===hold.n){drag(g.x-hold.x,g.y-hold.y);if(g.d)zoomLook(hold.d/g.d);}hold=g;return;}
  if(t)move(t.clientX,t.clientY);
},np);
function tend(e){audio();pair=null;hold=grip(e.targetTouches);if(find(e.changedTouches,tid))ctl.touching=false;}
cv.addEventListener('touchend',tend);cv.addEventListener('touchcancel',tend);
document.addEventListener('touchmove',function(e){var n=e.target;while(n&&n!==document){if(n.className==='card hit')return;n=n.parentNode;}e.preventDefault();},np);
document.addEventListener('gesturestart',function(e){e.preventDefault();});
/* with a mouse, drag with the right button to start looking around, and use the wheel to zoom */
cv.addEventListener('mousedown',function(e){if(e.button===2)peer();ctl.mouse=true;if(game.looking){lx=e.clientX;ly=e.clientY;}else down(e.clientX,e.clientY);});
window.addEventListener('mousemove',function(e){if(!ctl.mouse)return;if(game.looking){drag(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY;}else move(e.clientX,e.clientY);});
cv.addEventListener('contextmenu',function(e){e.preventDefault();});
cv.addEventListener('wheel',function(e){if(game.looking){e.preventDefault();zoomLook(Math.exp(clamp(e.deltaY,-60,60)*.004));}},np);
window.addEventListener('mouseup',function(){ctl.mouse=false;});
window.addEventListener('keydown',function(e){var k=e.keyCode;if(e.target.tagName==='INPUT')return;
  if(k===27||k===80){if(game.looking)unpeer();else if(game.mode==='play'||game.mode==='bowl')setPause(!game.paused);return;}
  if([32,37,38,39,40,65,68,83,87].indexOf(k)<0)return;if(e.target.tagName==='BUTTON'&&k===32)return;e.preventDefault();
  if(game.mode==='title'&&!e.repeat&&$('list').hidden&&$('test').hidden&&$('move').hidden){if(k===37||k===65)return flip(-1);if(k===39||k===68)return flip(1);play();}ctl.keys[k]=true;});
window.addEventListener('keyup',function(e){ctl.keys[e.keyCode]=false;});
