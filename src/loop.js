/* main loop: drops resolution when an older GPU falls behind */
import {game} from './state.js';
import {lerp,min} from './util.js';
import {save} from './save.js';
import {step,start} from './flow.js';
import {camSnap} from './camera.js';
import {lookStep} from './look.js';
import {resize,render} from './render.js';
import {muteIcon} from './ui.js';

var last=0,fN=0,fT=0,sm=1/60;
/* step the game and draw it, every frame */
export function frame(now){
  requestAnimationFrame(frame);
  var dt=(now-last)/1000;last=now;if(!(dt>0)||dt>.5)return;
  if(!game.paused&&game.mode==='play'){fN++;fT+=dt;if(fN>=50){if(fT/fN>.0215&&game.quality>.65){game.quality*=.82;resize();}fN=fT=0;}}
  sm=lerp(sm,min(dt,.05),.35);
  if(game.looking)lookStep(sm);else if(!game.paused)step(sm);
  render();
}
var ft=document.createElement('link');ft.rel='stylesheet';ft.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@600&display=swap';if(!/iPad|iPhone|Mac/.test(navigator.userAgent))document.head.appendChild(ft);
export function boot(){muteIcon();resize();start(save.cur);camSnap();}
