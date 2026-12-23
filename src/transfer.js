/* Move progress */
import {game} from './state.js';
import {max,$} from './util.js';
import {save,store} from './save.js';
import {SKINS} from './skins.js';
import {sfx} from './sound.js';
import {start} from './flow.js';
import {tap} from './ui.js';

/* Move progress: the save as a short code, SKY1-level-coins-balls-ball-gems-check, to copy into another copy of the game.
   Adding a code keeps the better of the two saves for everything, so it can never take progress away. */
function check(t){var h=7,i;for(i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%1679616;return h.toString(36);}
function packSave(){
  var own=0,g='',i,t;save.own.forEach(function(k){own+=Math.pow(2,k);});for(i=1;i<=save.max;i++)g+=save.gems[i]||0;
  t=['sky1',save.max,save.coins,own.toString(36),save.skin,g.replace(/0+$/,'')||'0'].join('-');return (t+'-'+check(t)).toUpperCase();
}
/* returns the save in a pasted text, or a reason it can't be used */
function readSave(text){
  var t=text.toLowerCase().replace(/[\s\u200b]/g,'').replace(/[\u2010-\u2015\u2212]/g,'-'),m=/sky1-(\d{1,4})-(\d{1,8})-([0-9a-z]{1,8})-(\d{1,2})-([0-7]+)-([0-9a-z]{1,4})(?![0-9a-z-])/.exec(t),own,i,o;
  if(!m)return t.indexOf('sky1')<0?'That is not a progress code. Copy it from the other game first.':'Part of that code is missing. Copy it again.';
  if(check(m[0].slice(0,m[0].lastIndexOf('-')))!==m[6])return 'That code has a mistake in it. Copy it again.';
  own=parseInt(m[3],36);o={max:max(1,+m[1]),coins:+m[2],own:[],skin:+m[4],gems:{}};
  for(i=0;i<SKINS.length;i++)if(Math.floor(own/Math.pow(2,i))%2)o.own.push(i);
  for(i=0;i<m[5].length;i++)if(+m[5].charAt(i))o.gems[i+1]=+m[5].charAt(i);
  return o;
}
function addSave(o){
  var k;if(o.max>save.max){save.max=o.max;save.cur=o.max;}save.coins=max(save.coins,o.coins);
  o.own.forEach(function(i){if(save.own.indexOf(i)<0)save.own.push(i);});for(k in o.gems)save.gems[k]=(save.gems[k]||0)|o.gems[k];
  if(save.skin===0&&save.own.indexOf(o.skin)>=0)save.skin=o.skin;
  game.browse=save.skin;store();start(save.cur);
}
function haveText(){var g=0,k;for(k in save.gems)g+=(save.gems[k]&1)+(save.gems[k]>>1&1)+(save.gems[k]>>2&1);
  return 'level '+save.max+', '+save.coins+' coin'+(save.coins===1?'':'s')+' and '+g+' gem'+(g===1?'':'s');}
function moveSay(t){$('mSay').textContent=t||'Copy here, then open the other game and paste there.';$('mHave').textContent=haveText();}
function moveIn(t){var o=readSave(t);if(typeof o==='string'){moveSay(o);return;}addSave(o);$('mBox').value='';$('mBox').blur();sfx.win();moveSay('Done! This game now has '+haveText()+'.');}
tap('mOpen',function(){$('mBox').value='';moveSay('');$('move').hidden=false;});
tap('mClose',function(){$('mBox').blur();$('move').hidden=true;});
tap('mCopy',function(){
  var t=packSave(),ok='Copied! Now open the other game and tap Paste progress.';
  function byHand(){var b=$('mBox'),done=false;b.value=t;b.focus();b.setSelectionRange(0,t.length);try{done=document.execCommand('copy');}catch(e){}
    if(done){b.value='';b.blur();moveSay(ok);}else moveSay('Press and hold the code in the box, then tap Copy.');}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){moveSay(ok);},byHand);else byHand();
});
tap('mPaste',function(){
  function byHand(){$('mBox').value='';$('mBox').focus();moveSay('Press and hold in the box, then tap Paste.');}
  if(navigator.clipboard&&navigator.clipboard.readText)navigator.clipboard.readText().then(moveIn,byHand);else byHand();
});
$('mBox').addEventListener('input',function(){if(this.value.length>3&&this.value.toUpperCase()!==packSave())moveIn(this.value);});
