/* Values that more than one file changes. A file can read what it imports from another file but not
   assign to it, so anything written in several places lives on one of these objects. */
import {save} from './save.js';
import {themeFor} from './themes.js';

export var game={
  mode:'title', /* title, play, bowl (rolling at the pins), dead (falling), done */
  paused:false,
  looking:false, /* paused and looking around: see look.js */
  clock:0,
  extra:0, /* seconds spent looking around; scenery moves by clock+extra, the rest by clock */
  theme:themeFor(1), /* colours of the level's main path; theme() gives the ones where the ball is */
  face:1, /* 1 when the view looks towards the finish, -1 towards the start */
  mainFace:1, /* the same, kept from the main path while on a side path */
  spawnI:0, /* node to come back to after a fall */
  got:0, /* coins picked up in this level, not banked yet */
  combo:0,comboT:0,
  browse:save.skin, /* ball showing on the title screen */
  toastT:0,
  quality:1 /* share of full resolution being drawn */
};

export var cam={
  eye:[0,3,6],look:[0,0,0],dir:[0,0,-1],yaw:0,v:0,up:0,
  k:0, /* 0 at the title view, 1 at the playing view */
  frozen:false,
  rev:0, /* how far the view has pulled back because the ball is rolling at it */
  backT:0, /* seconds spent rolling backwards; the view turns round after one */
  swing:false, /* turning round now */
  loopK:0,loopC:[0,0,0,0,0], /* side view for loop-the-loops */
  mist:0,shake:0
};

/* The player's flicks and keys */
export var ctl={
  pushF:0,pushL:0, /* speed still to be handed to the ball by flicks: forward, sideways */
  flickDir:0, /* way the ball was going when this flick began */
  flickFace:1,keyFace:1, /* way the view faced when this flick or key press began */
  gesture:true, /* false until the next touch, after a jump to another path */
  touching:false,mouse:false,keys:{}
};
