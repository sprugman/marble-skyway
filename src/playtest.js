/* secret level jumper */
import {$,clamp} from './util.js';
import {planFor} from './plan.js';
import {L} from './level.js';
import {start} from './flow.js';
import {tap} from './ui.js';

/* Secret level jumper for playtesting. Levels opened this way do not change saved progress. */
var taps=[],testN=1;
$('logo').addEventListener('click',function(){var t=Date.now();taps=taps.filter(function(x){return t-x<2500;});taps.push(t);if(taps.length>=5){taps=[];testN=L.num;testShow();$('test').hidden=false;}});
var NAMES={flat:'straight',curve:'curve',hill:'hill',dip:'dip',bumpers:'bumpers',sweep:'spinning bar',hammer:'hammers',slide:'sliding blocks',narrow:'narrow beam',split:'split path',jump:'jump',big:'big jump',bounce:'trampoline',ferry:'moving platforms',crumble:'falling tiles',crates:'crates',hourglass:'hourglass',snake:'snake',helix:'corkscrew tower',loop:'loop-the-loop',pipe:'half-pipe',luge:'luge run',coaster:'rail coaster',islands:'floating islands',bridge:'rickety bridge',plank:'zigzag planks',ice:'slippery ice',pebbles:'pebbles',honey:'sticky honey',carpet:'flying carpet',stairs:'floating steps',log:'rolling logs',hoops:'rainbow road',side:'SIDE QUEST',portal:'PORTAL'};
function testShow(){$('tNum').textContent='Level '+testN;var seen={};
  $('tInfo').textContent=planFor(testN).filter(function(p){if(p==='CHECK'||p==='flat'||p==='curve'||seen[p])return false;return seen[p]=true;}).map(function(p){return NAMES[p];}).join(', ');}
$('tStep').addEventListener('click',function(e){var d=+e.target.getAttribute('data-d');if(d){testN=clamp(testN+d,1,999);testShow();}});
tap('tGo',function(){$('test').hidden=true;start(testN);});tap('tClose',function(){$('test').hidden=true;});
