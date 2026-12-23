/* starts the game */
import './version.js';
/* these files set up their own buttons and listeners, so nothing else needs to import them */
import './input.js';
import './ui.js';
import './update.js';
import './transfer.js';
import './playtest.js';
import {boot,frame} from './loop.js';

boot();
requestAnimationFrame(frame);
