/* the Update button */
import {VERSION} from './version.js';
import {audio} from './sound.js';
import {wallet} from './hud.js';
import {bank} from './ui.js';

/* Update: fetch the page past the device's saved copy, and reload if it is a newer version. */
var updating=false;
function update(){
  var B0=document.querySelectorAll('.upd'),url=location.href.split('#')[0];
  function say(t,done){[].forEach.call(B0,function(b){b.textContent=t;});if(done)setTimeout(function(){updating=false;say('Update');},2200);}
  if(updating)return;updating=true;bank();wallet();say('Checking');
  if(!window.fetch||location.protocol.indexOf('http')){location.reload();return;}
  fetch(url,{cache:'reload'}).then(function(q){if(!q.ok)throw 0;return q.text();}).then(function(t){
    var m=/var VERSION=(\d+)/.exec(t);if(!m)throw 0;
    if(+m[1]>VERSION){say('Updating');location.reload();}else say('Up to date',true);
  }).catch(function(){say('Try again later',true);});
}
[].forEach.call(document.querySelectorAll('.upd'),function(b){b.addEventListener('click',function(){audio();update();});});
