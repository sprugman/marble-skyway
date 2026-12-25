/* tiny synth */
import {min} from './util.js';
import {save} from './save.js';

export var AC=null,roll=null,noiseB,master;
export function audio(){
  if(!AC){var K=window.AudioContext||window.webkitAudioContext;if(!K)return;try{AC=new K();}catch(e){return;}
    master=AC.createGain();master.gain.value=save.mute?0:1;master.connect(AC.destination);
    noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);var d=noiseB.getChannelData(0),i,b=0;for(i=0;i<d.length;i++){b=b*.85+(Math.random()*2-1)*.15;d[i]=b*3;}
    var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseB;s.loop=true;f.type='lowpass';f.frequency.value=200;g.gain.value=0;s.connect(f);f.connect(g);g.connect(master);s.start(0);roll={f:f,g:g};}
  if(AC.state!=='running'&&AC.resume)AC.resume();
}
export function tone(f,d,type,v,to,when){if(!AC||save.mute)return;var t=AC.currentTime+(when||0),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02);}
function puff(d,f,v){if(!AC||save.mute)return;var t=AC.currentTime,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseB;b.type='bandpass';b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(g);g.connect(master);s.start(t,Math.random()*.5);s.stop(t+d);}
var lastS={};function every(k,s){var n=Date.now();if(n-(lastS[k]||0)<s)return false;lastS[k]=n;return true;}
export var sfx={
  coin:function(n){var f=[523,587,659,784,880,1047,1175,1319,1568][min(n,8)];tone(f*1.5,.09,'triangle',.16);tone(f*2,.22,'triangle',.16,0,.05);},
  portal:function(){tone(180,.7,'sawtooth',.09,1500);tone(360,.8,'triangle',.2,1900);puff(.7,2400,.5);},
  gem:function(){[784,988,1175,1568].forEach(function(f,i){tone(f,.3,'triangle',.18,0,i*.06);});},
  thud:function(v){if(every('t',90))tone(150,.16,'sine',min(.5,v*.035),50),puff(.08,700,min(.4,v*.03));},
  boing:function(){if(every('b',90))tone(190,.28,'triangle',.34,620);},
  boost:function(){puff(.5,1400,.6);tone(220,.45,'sawtooth',.07,880);},
  creak:function(){if(every('k',70)){puff(.07,380+Math.random()*260,.5);if(Math.random()<.35)tone(120+Math.random()*50,.16,'sawtooth',.025,170+Math.random()*60);}},
  pebble:function(k){if(every('q',45))puff(.04,900+Math.random()*1100,.3*k);},
  tick:function(){puff(.08,2200,.4);},
  crate:function(){if(every('c',45)){puff(.13,500+Math.random()*500,.8);tone(210+Math.random()*90,.08,'square',.06,90);}},
  pin:function(){if(every('p',35)){tone(900+Math.random()*700,.1,'triangle',.24,400);puff(.06,2600,.5);}},
  meow:function(k){tone(520*k,.12,'triangle',.13,820*k);tone(820*k,.26,'triangle',.13,480*k,.1);},
  hoot:function(k){[0,.26,.42].forEach(function(d,i){tone((i?370:410)/k,i===1?.12:.24,'sine',.2,330/k,d);});},
  check:function(){[659,880].forEach(function(f,i){tone(f,.25,'triangle',.2,0,i*.1);});},
  fall:function(){tone(520,.6,'triangle',.24,110);},
  win:function(){[523,659,784,1047,784,1047].forEach(function(f,i){tone(f,.35,'triangle',.2,0,i*.11);});}
};
