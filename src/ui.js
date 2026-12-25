/* buttons, pause and the level list */
import {game,ctl} from './state.js';
import {$,max} from './util.js';
import {save,store} from './save.js';
import {cv} from './gl.js';
import {L} from './level.js';
import {audio,roll,master,AC} from './sound.js';
import {play,flip,start} from './flow.js';
import {resize} from './render.js';
import {startLook,endLook,dropLook} from './look.js';

export function tap(id,fn){$(id).addEventListener('click',function(){audio();fn();this.blur();});}
export function setPause(p){dropLook();$('peer').hidden=true;$('hud').hidden=false;game.paused=p;$('pause').hidden=!p;ctl.keys={};ctl.touching=ctl.mouse=false;if(roll)roll.g.gain.value=0;}
tap('play',play);tap('prev',function(){flip(-1);});tap('next',function(){flip(1);});
tap('go',function(){start(L.num+1);play();});tap('again',function(){start(L.num);play();});
tap('home',function(){setPause(true);});tap('resume',function(){setPause(false);});
/* pause to look around, with nothing in the way of the view */
export function peer(){
  if(game.mode!=='play'&&game.mode!=='bowl')return;
  if(!game.looking){setPause(true);$('pause').hidden=true;$('hud').hidden=true;$('peer').hidden=false;$('peerHint').hidden=false;}
  ctl.gesture=false;startLook();
}
export function unpeer(){endLook(function(){setPause(false);});}
tap('look',peer);tap('keep',unpeer);
export function bank(){save.coins+=game.got;game.got=0;store();}
tap('restart',function(){bank();setPause(false);start(L.num);play();});tap('quit',function(){bank();setPause(false);start(L.num);});
tap('mute',function(){save.mute=!save.mute;store();if(master)master.gain.value=save.mute?0:1;muteIcon();});
export function muteIcon(){$('waves').style.display=save.mute?'none':'';$('cross').style.display=save.mute?'':'none';}
tap('levels',function(){var h='',i,g,n=max(12,Math.ceil((save.max+1)/4)*4);for(i=1;i<=n;i++){g=save.gems[i]||0;g=(g&1)+(g>>1&1)+(g>>2&1);h+='<button data-n="'+i+'"'+(i>save.max?' disabled':'')+'>'+i+(i<=save.max?'<small>'+g+'/3 gems</small>':'')+'</button>';}$('grid').innerHTML=h;$('list').hidden=false;});
$('grid').addEventListener('click',function(e){var b=e.target;while(b&&b!==this&&!b.getAttribute('data-n'))b=b.parentNode;if(b&&b!==this&&!b.disabled){$('list').hidden=true;start(+b.getAttribute('data-n'));}});
tap('close',function(){$('list').hidden=true;});
document.addEventListener('visibilitychange',function(){if(document.hidden){if(game.mode==='play'||game.mode==='bowl')setPause(true);if(AC&&AC.suspend)AC.suspend();}});
window.addEventListener('resize',resize);window.addEventListener('orientationchange',function(){setTimeout(resize,300);});
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();});
cv.addEventListener('webglcontextrestored',function(){location.reload();});
