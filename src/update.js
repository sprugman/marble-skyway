/* new versions: picked up on their own when the game opens, or with the Update button */
import {VERSION} from './version.js';
import {game} from './state.js';
import {$} from './util.js';
import {audio} from './sound.js';
import {wallet} from './hud.js';
import {bank} from './ui.js';

var B0=document.querySelectorAll('.upd'),web=window.fetch&&location.protocol.indexOf('http')===0;
function label(t){[].forEach.call(B0,function(b){b.textContent=t;});}
/* the version number on the site; how is the way to get past the device's saved copy */
function newest(how){
  return fetch(location.href.split('#')[0],{cache:how}).then(function(q){if(!q.ok)throw 0;return q.text();}).then(function(t){
    var m=/var VERSION=(\d+)/.exec(t);if(!m)throw 0;return +m[1];});
}

/* The button says how it went. */
var updating=false;
function update(){
  function say(t){label(t);setTimeout(function(){updating=false;label('Update');},2200);}
  if(updating)return;updating=true;bank();wallet();label('Checking');
  if(!web){location.reload();return;}
  newest('reload').then(function(v){if(v>VERSION){label('Updating');location.reload();}else say('Up to date');}).catch(function(){say('Try again later');});
}
[].forEach.call(B0,function(b){b.addEventListener('click',function(){audio();update();});});

/* On its own: a quiet look when the game opens, and when it is brought back after an hour or more. It changes over only
   on the bare title screen, never in a level or an open box, and tries each version once per visit so it cannot go round
   in circles. No connection, no fuss. */
var KEY='marble-skyway-tried',HOUR=36e5,looked=0,found=0;
function look(){
  if(!web||Date.now()-looked<HOUR)return;looked=Date.now();
  newest('no-cache').then(function(v){if(v>VERSION){found=v;change();}}).catch(function(){looked=0;});
}
function change(){
  if(!found||updating)return;
  if(game.mode!=='title'||!$('list').hidden||!$('test').hidden||!$('move').hidden){setTimeout(change,700);return;}
  try{if(+sessionStorage.getItem(KEY)>=found)return;sessionStorage.setItem(KEY,found);}catch(e){return;} /* nowhere to note it: leave it to the button */
  updating=true;label('Updating');location.reload();
}
look();
document.addEventListener('visibilitychange',function(){if(!document.hidden)look();});
