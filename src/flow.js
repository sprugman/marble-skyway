/* game flow: start, play, fall, finish */
import {ctl,cam,game} from './state.js';
import {PI,sin,cos,$,max,abs,hex,calm,min,lerp,clamp,sqrt} from './util.js';
import {save,store} from './save.js';
import {at} from './matrix.js';
import {GOLD,WHITE} from './themes.js';
import {SKINS} from './skins.js';
import {R} from './builder.js';
import {mi,portals,deckBelow} from './paths.js';
import {L,makeLevel} from './level.js';
import {B,physics,spin,FEEL} from './physics.js';
import {audio,tone,sfx,roll} from './sound.js';
import {dp,burst,confetti,dust} from './particles.js';
import {toast,drawGems,wallet,gemRow} from './hud.js';
import {camSnap,camera} from './camera.js';

export var deadT=0,bowlT=0,gemBits=0,treasure=0,curCheck=0,shown=-1;
export function place(i){
  var n=L.nodes[i],p=at(n.M,0,R,0);B.x=p[0];B.y=p[1];B.z=p[2];B.vx=B.vy=B.vz=0;B.i=i;B.w=[0,0,0];B.ground=0;B.stun=B.boost=B.bump=0;ctl.pushF=ctl.pushL=ctl.flickDir=0;B.vf=B.vl=0;cam.rev=0;cam.frozen=false;
  L.objs.forEach(function(o){if(o.reset)o.reset();o.upd(game.clock,0);});cam.up=B.y;cam.mist=B.y-4.5;cam.loopK=0;cam.backT=0;cam.v=0;cam.swing=false;cam.yaw=n.yaw+(game.face<0?PI:0);cam.dir=[sin(cam.yaw),0,-cos(cam.yaw)];
}
export function start(num){makeLevel(num);if(num<=save.max){save.cur=num;store();}game.got=0;gemBits=0;curCheck=0;game.face=game.mainFace=1;treasure=0;dp.length=0;game.spawnI=L.checks[0].i;place(game.spawnI);B.q=[0,0,0,1];cam.mist=B.y-4;cam.k=0;setMode('title');}
function setMode(m){
  game.mode=m;$('fade').style.opacity=0;$('menu').hidden=m!=='title';$('prog').hidden=m==='title';$('home').hidden=m==='title'||m==='done';$('done').hidden=m!=='done';
  if(m==='title'){$('levels').textContent='Level '+L.num;showSkin();toast('');}
  drawGems();wallet();
}
var HOW='Flick any direction to roll that way';
function showSkin(){var s=SKINS[game.browse],own=save.own.indexOf(game.browse)>=0,p=$('play');
  $('skin').textContent=s.n;
  if(own){p.textContent='Play';p.style.opacity=1;}else{p.innerHTML='<span class="coin"></span>Unlock for '+s.c;p.style.opacity=save.coins>=s.c?1:.65;}
  $('hint').textContent=own?HOW:save.coins>=s.c?'You have enough coins':'Collect '+(s.c-save.coins)+' more coins to unlock';}
export function flip(d){game.browse=(game.browse+d+SKINS.length)%SKINS.length;if(save.own.indexOf(game.browse)>=0){save.skin=game.browse;store();}B.q=[0,0,0,1];showSkin();audio();tone(520,.08,'triangle',.14,760);}
export function play(){
  if(game.mode!=='title')return;
  if(save.own.indexOf(game.browse)<0){if(save.coins<SKINS[game.browse].c){tone(200,.15,'triangle',.2,140);return;}
    save.coins-=SKINS[game.browse].c;save.own.push(game.browse);save.skin=game.browse;store();showSkin();wallet();sfx.gem();burst(B.x,B.y+.6,B.z,40,GOLD,5,1);return;}
  audio();setMode('play');toast(L.num===1?'Flick up to roll':'Level '+L.num,L.num===1?2.2:1.3);
}
function die(){if(game.mode!=='play')return;game.mode='dead';deadT=.75;sfx.fall();}
function finish(){
  var p=L.pins.down,bonus=p*3+(p===10?20:0);setMode('done');
  $('dTitle').textContent=p===10?'Strike!':'Level '+L.num+' done';$('dPins').textContent=p+' of 10 pins, +'+bonus+' coins'+(L.chests.length?'. '+treasure+' of '+L.chests.length+(L.chests.length>1?' treasures':' treasure')+' found':'');
  $('dGems').innerHTML=gemRow(gemBits);$('got').innerHTML='<span class="coin"></span>'+(game.got+bonus);
  save.coins+=game.got+bonus;game.got=0;save.gems[L.num]=(save.gems[L.num]||0)|gemBits;if(L.num<=save.max)save.max=max(save.max,L.num+1);store();wallet();sfx.win();
  confetti(L.pins.M[12],L.pins.M[13]+1,L.pins.M[14]);
}
export function step(dt){
  var i,c,d,N=L.nodes;
  if(game.mode==='play'||game.mode==='bowl'||game.mode==='dead'||game.mode==='done'){
    var kx=(ctl.keys[39]||ctl.keys[68]?1:0)-(ctl.keys[37]||ctl.keys[65]?1:0),ky=(ctl.keys[38]||ctl.keys[87]||ctl.keys[32]?1:0)-(ctl.keys[40]||ctl.keys[83]?1:0);
    if(!kx&&!ky)ctl.keyFace=game.face;else{ctl.pushL+=kx*dt*24*ctl.keyFace;ctl.pushF+=ky*dt*20*ctl.keyFace;}
    if(ky)ctl.flickDir=0;
    var n=max(1,Math.ceil(dt*110)),h=dt/n;for(i=0;i<n;i++)physics(h);
  }else{game.clock+=dt;for(i=0;i<L.objs.length;i++)if(mi(L.objs[i].i)<110)L.objs[i].upd(game.clock,dt);spin(0,dt*.5*cos(game.clock*.7),0);}
  if(game.comboT>0&&(game.comboT-=dt)<=0)game.combo=0;
  if(game.mode==='play'||game.mode==='bowl'){
    for(i=0;i<L.coins.length;i++){c=L.coins[i];if(!c.on||abs(mi(c.i)-mi(B.i))>5)continue;d=Math.pow(c.x-B.x,2)+Math.pow(c.y-B.y,2)+Math.pow(c.z-B.z,2);
      if(d<1.1){c.on=false;game.got++;sfx.coin(game.combo++);game.comboT=.9;burst(c.x,c.y,c.z,6,GOLD,3,1);wallet();}}
    if(game.mode==='play')portals();
    for(i=0;i<L.chests.length;i++){c=L.chests[i];if(!c.on||mi(c.i)!==mi(B.i)||Math.pow(c.M[12]-B.x,2)+Math.pow(c.M[13]-B.y,2)+Math.pow(c.M[14]-B.z,2)>2.6)continue;
      c.on=false;game.got+=25;treasure++;sfx.win();burst(c.M[12],c.M[13]+.7,c.M[14],45,GOLD,6,1);wallet();toast('Treasure! +25',1.4);}
    for(i=0;i<3;i++){c=L.gems[i];if(!c.on||abs(mi(c.i)-mi(B.i))>5)continue;d=Math.pow(c.x-B.x,2)+Math.pow(c.y-B.y,2)+Math.pow(c.z-B.z,2);
      if(d<1.7){c.on=false;gemBits|=1<<i;game.got+=5;sfx.gem();burst(c.x,c.y,c.z,18,hex('#ff66a8'),5,1);drawGems();wallet();toast('Gem!',.7);}}
    for(i=0;i<L.checks.length;i++){c=L.checks[i];if(i===curCheck||abs(B.i-c.i)>2||B.ground<=0)continue;curCheck=i;game.spawnI=c.i;
      if(!c.on){c.on=true;sfx.check();toast('Checkpoint',.8);burst(B.x,B.y+1,B.z,20,hex('#25c26e'),5,0);}}
    if(B.boost>.2&&!calm&&Math.random()<dt*50)dust(B.x+(Math.random()-.5)*.6,B.y-.2,B.z+(Math.random()-.5)*.6,0,1,0,.45,.26,hex('#9ff0ff'),1,0);
    if(game.mode==='play'&&mi(B.i)>=L.fin){game.mode='bowl';bowlT=0;toast('Aim for the pins!',1.2);}
  }
  var low=1e9;for(i=max(N[B.i].a,B.i-7);i<=min(N[B.i].b,B.i+7);i++)low=min(low,N[i].y);
  var safe=game.mode==='play'&&B.y<low-.9&&deckBelow();
  if(game.mode==='play'&&B.y<low-3.5&&!safe)die();
  if(game.mode==='dead'){deadT-=dt;if(deadT<.24)$('fade').style.opacity=1;if(deadT<=0){if(L.nodes[B.i].a)game.face=game.mainFace;place(game.spawnI);game.mode='play';camSnap();$('fade').style.opacity=0;}}
  if(game.mode==='bowl'){bowlT+=dt;if(B.i>=L.pins.i-3)cam.frozen=true;if(!L.t2&&(B.i>=L.end-1||B.y<low-2||bowlT>6))L.t2=bowlT;if(L.t2&&bowlT>L.t2+.9)finish();}
  if(game.toastT>0&&(game.toastT-=dt)<=0)toast('');
  for(i=dp.length-1;i>=0;i--){d=dp[i];d.t-=dt;if(d.t<=0){dp.splice(i,1);continue;}d.vy-=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(!d.r){d.vx*=1-dt;d.vz*=1-dt;d.vy=max(d.vy,-3.5);}}
  camera(dt,low);
  cam.mist=lerp(cam.mist,min(low,B.i>=0?N[B.i].y:0)-4,min(1,dt*1.5));
  var p=clamp(mi(B.i)/L.fin,0,1);if(abs(p-shown)>.004){shown=p;var s='scaleX('+p+')';$('fill').style.webkitTransform=s;$('fill').style.transform=s;}
  if(roll){var v=sqrt(B.vx*B.vx+B.vy*B.vy+B.vz*B.vz),on=B.ground>0&&(game.mode==='play'||game.mode==='bowl');var fe=L.seg[B.i]&&FEEL[L.seg[B.i].mat];
    roll.g.gain.value=lerp(roll.g.gain.value,on?min(.34,v*.02)*(fe?fe.vol:1):0,.2);roll.f.frequency.value=(160+v*38)*(fe?fe.pitch:1);}
  if(!calm&&game.mode==='play'&&B.ground>0&&L.seg[B.i]&&abs(B.vf)>3){i=L.seg[B.i].mat;
    if(i==='ice'&&Math.random()<dt*22)dust(B.x+(Math.random()-.5)*.5,B.y-.4,B.z+(Math.random()-.5)*.5,(Math.random()-.5)*2,1.2,(Math.random()-.5)*2,.4,.13,WHITE,1,4);
    if(i==='honey'&&Math.random()<dt*16)dust(B.x+(Math.random()-.5)*.7,B.y-.35,B.z+(Math.random()-.5)*.7,(Math.random()-.5)*1.5,2,(Math.random()-.5)*1.5,.4,.2,hex('#ffb300'),1,9);}
}
