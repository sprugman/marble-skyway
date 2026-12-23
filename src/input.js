/* touch first, then mouse and keys */
import {game,ctl} from './state.js';
import {abs,clamp,sqrt,max,$} from './util.js';
import {save} from './save.js';
import {cv} from './gl.js';
import {B,MAXL} from './physics.js';
import {audio} from './sound.js';
import {play,flip} from './flow.js';
import {setPause} from './ui.js';

var tid=null,lx=0,ly=0,lt=0,gx=0,gy=0;
export function down(x,y){audio();if(game.mode==='title'){if(save.own.indexOf(game.browse)<0)return;play();}lx=x;ly=y;lt=Date.now();gx=gy=0;ctl.flickFace=game.face;ctl.gesture=true;aim();}
/* remember which way the ball was going when this flick began */
export function aim(){ctl.flickDir=abs(B.vf)>5?(B.vf>0?1:-1):0;}
/* The push depends on how far and how fast the finger moves; a resting finger does nothing. */
export function move(x,y){
  if(game.mode!=='play'&&game.mode!=='bowl'||!ctl.gesture)return;
  var now=Date.now(),dx=x-lx,dy=y-ly,ref=clamp(sqrt(innerWidth*innerHeight)*1.38,480,1150),sp=sqrt(dx*dx+dy*dy)/max(8,now-lt),w=clamp(sp/.45,.55,1);
  if(dy*gy<0&&abs(dy)>3){ctl.flickFace=game.face;aim();}
  lx=x;ly=y;lt=now;gx=gx*.7+dx;gy=gy*.7+dy;
  if(abs(gx)<abs(gy)*.35)dx*=.3;else if(abs(gy)<abs(gx)*.5)dy*=.3; /* thumbs swipe in arcs */
  ctl.pushF=clamp(ctl.pushF-dy*w*52/ref*ctl.flickFace,-16,16);ctl.pushL=clamp(ctl.pushL+dx*w*36/ref*ctl.flickFace,-MAXL,MAXL);
}
var np={passive:false};
cv.addEventListener('touchstart',function(e){e.preventDefault();if(ctl.touching&&e.touches.length>e.changedTouches.length)return;var t=e.changedTouches[0];tid=t.identifier;ctl.touching=true;down(t.clientX,t.clientY);},np);
cv.addEventListener('touchmove',function(e){e.preventDefault();for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===tid)move(e.changedTouches[i].clientX,e.changedTouches[i].clientY);},np);
function tend(e){audio();for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===tid)ctl.touching=false;}
cv.addEventListener('touchend',tend);cv.addEventListener('touchcancel',tend);
document.addEventListener('touchmove',function(e){var n=e.target;while(n&&n!==document){if(n.className==='card hit')return;n=n.parentNode;}e.preventDefault();},np);
document.addEventListener('gesturestart',function(e){e.preventDefault();});
cv.addEventListener('mousedown',function(e){ctl.mouse=true;down(e.clientX,e.clientY);});
window.addEventListener('mousemove',function(e){if(ctl.mouse)move(e.clientX,e.clientY);});
window.addEventListener('mouseup',function(){ctl.mouse=false;});
window.addEventListener('keydown',function(e){var k=e.keyCode;if(e.target.tagName==='INPUT')return;
  if(k===27||k===80){if(game.mode==='play'||game.mode==='bowl')setPause(!game.paused);return;}
  if([32,37,38,39,40,65,68,83,87].indexOf(k)<0)return;if(e.target.tagName==='BUTTON'&&k===32)return;e.preventDefault();
  if(game.mode==='title'&&!e.repeat&&$('list').hidden&&$('test').hidden&&$('move').hidden){if(k===37||k===65)return flip(-1);if(k===39||k===68)return flip(1);play();}ctl.keys[k]=true;});
window.addEventListener('keyup',function(e){ctl.keys[e.keyCode]=false;});
