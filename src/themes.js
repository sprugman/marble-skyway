/* The worlds: their colours, and by name what is in them. Scenery for them is in scenes.js and landmarks.js. */
import {hex} from './util.js';
import {norm} from './matrix.js';

/* top, mid, fog: the sky from overhead down to the horizon; far things fade into fog
   fade: what far-off track fades into, if not fog
   low: what deep things fade into, about the colour of the ground
   tracks: colours for the track, one set a level: a and b the pattern, rim, side, and ob for obstacles
   sun, amb: colour of the light and of the shade; glow: how strong the sun looks in the sky
   scene: which backdrop; spots: its landmarks, one a level; near: small things floating by the track, below and above it; clear: they shrink away with distance rather than fade */
var BALLOONS=['balloon0','balloon1','balloon2'];
export var WORLDS=[
 {name:'Sky islands',scene:'islands',spots:['eiffel','windmill','pyrenees'],top:'#1673dd',mid:'#5db4f5',fog:'#d3f0ff',low:'#e6f5ff',sun:[.6,.55,.46],amb:[.54,.58,.66],glow:1,near:{low:['cloud'],high:BALLOONS},
  tracks:[['#fff6e4','#ffbe55','#ff6a2b','#c8431a','#e8274b'],['#ffffff','#ff9ec4','#e0407f','#a82a5c','#6a35f0'],['#fffbe8','#ffd84f','#2b7bf0','#1c55b0','#e8274b']]},
 {name:'The big room',scene:'room',spots:['toys','bigApple','train'],top:'#fff3df',mid:'#fbe8d2',fog:'#f7e2cb',low:'#c99566',fade:'#e2bd93',sun:[.6,.54,.44],amb:[.58,.56,.58],glow:0,near:{clear:true,low:['plane','plane','cube0','cube1'],high:['party0','party1','party2']},
  tracks:[['#f4fbff','#69c3f5','#1c62c9','#153f8c','#f0385a'],['#ffffff','#9fdc7c','#2f9e54','#1f6f3a','#e8274b'],['#fdf6ff','#c39bf2','#6a35f0','#4822ad','#ff7a1a']]},
 {name:'The bay',scene:'bay',spots:['goldengate','liberty'],top:'#1478c4',mid:'#7cc9ea',fog:'#e6f6f3',low:'#58b9c6',sun:[.6,.56,.48],amb:[.53,.58,.64],glow:1,near:{low:['cloud'],high:BALLOONS},
  tracks:[['#ffffff','#ffd84f','#ff4f86','#c22762','#5b2fd0'],['#fffaf0','#ff9d76','#8a3fd1','#5d2794','#e8274b']]},
 {name:'Desert',scene:'desert',spots:['pyramids','arch'],top:'#d9466b',mid:'#ff8a5e',fog:'#ffdca6',low:'#eeb27a',sun:[.66,.5,.36],amb:[.52,.54,.62],glow:0,near:{low:['pinkcloud'],high:['kite0','kite1','kite2']},
  tracks:[['#fffdf5','#4fc9c0','#14877f','#0d5f5a','#d1335b'],['#f4fbff','#69a9f5','#1c4fc9','#153a8c','#f0385a']]},
 {name:'Candy land',scene:'candy',spots:['castle','cake'],top:'#ee6fae',mid:'#ffb3d6',fog:'#fff1e2',low:'#ffd3e2',sun:[.6,.54,.48],amb:[.54,.56,.62],glow:.8,near:{low:['pinkcloud'],high:['donut','lolly0','lolly1']},
  tracks:[['#ffffff','#8fe3cf','#119b86','#0b6a60','#e3245e'],['#fffdf2','#8fd0ff','#2f6fe0','#2150a8','#e3245e']]},
 {name:'City at night',scene:'city',spots:['eiffelLit','libertyLit','goldengateLit'],top:'#070d3a',mid:'#26307f',fog:'#8a7fd6',low:'#232a6b',sun:[.44,.48,.58],amb:[.52,.56,.72],glow:0,near:{low:['nightcloud'],high:['lantern0','lantern1','lantern0']},
  tracks:[['#e4efff','#86a8ff','#ffdf3d','#c08a10','#ff3f6c'],['#fff4fb','#ff9bd0','#35e0d0','#158f88','#ffb52e']]}
];
/* the places portals lead to */
export var BONUS=[
 {name:'Outer space',scene:'space',spots:['saturn'],top:'#05061c',mid:'#0d0a30',fog:'#2c1d63',low:'#0c0828',sun:[.62,.58,.56],amb:[.46,.46,.62],glow:0,near:{clear:true,low:['asteroid'],high:['ufo','moonlet','ufo']},
  tracks:[['#f2ecff','#b48bff','#32e0d0','#178f88','#ff3f6c']]},
 {name:'Under the sea',scene:'reef',spots:['goldfish'],top:'#9beef7',mid:'#4cc4e6',fog:'#2496cc',fade:'#4aa9cf',low:'#11649f',sun:[.5,.56,.56],amb:[.5,.6,.72],glow:0,near:{clear:true,low:['bubbles'],high:['fish0','fish1','fish2']},
  tracks:[['#fffbe6','#ffcf5c','#ff6a5a','#c23b3b','#e3245e']]},
 {name:'The daydream',scene:'dream',spots:['sonOfMan'],top:'#3f8fdc',mid:'#8cc6f2',fog:'#e4eef2',low:'#a9bcc4',sun:[.6,.56,.48],amb:[.54,.57,.62],glow:0,near:{low:['cloud'],high:['gent','apple','gent','hat']},
  tracks:[['#fffaf0','#8fc7ef','#d8322f','#9c2226','#5fae35'],['#fffaf0','#a8d672','#3a3d4d','#262833','#d8322f']]}
];
export var STAY=5; /* levels in each world before the next one */
WORLDS.concat(BONUS).forEach(function(w){
  w.fade=w.fade||w.fog;['top','mid','fog','low','fade'].forEach(function(k){w[k]=hex(w[k]);});
  w.tracks=w.tracks.map(function(t){return {a:hex(t[0]),b:hex(t[1]),rim:hex(t[2]),side:hex(t[3]),ob:hex(t[4])};});
});
/* a world as it is on the nth level spent there: with one of its track colours, and one landmark as spot */
function visit(w,n){
  var t={},k,c=w.tracks[n%w.tracks.length];for(k in w)t[k]=w[k];for(k in c)t[k]=c[k];
  t.spot=w.spots[n%w.spots.length];return t;
}
export function themeFor(num){var n=num-1,turn=Math.floor(n/STAY);return visit(WORLDS[turn%WORLDS.length],n%STAY+STAY*Math.floor(turn/WORLDS.length));}
export function bonusFor(num,i){return visit(BONUS[(Math.floor(num/3)+i)%BONUS.length],num);}

export var SUN=norm([-.45,.78,.42]),WHITE=[1,1,1],DARK=hex('#22335c'),GOLD=hex('#ffc21a');
export var WOOD=[hex('#d79a58'),hex('#c4833f'),hex('#e0aa6c')];
