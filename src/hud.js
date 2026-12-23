/* coins, gems and messages on screen */
import {game} from './state.js';
import {$} from './util.js';
import {save} from './save.js';
import {gemBits} from './flow.js';

export function wallet(){$('coins').textContent=save.coins+game.got;}
var GEM='<svg class="gem Q" viewBox="0 0 26 24"><path d="M6 2h14l5 7-12 14L1 9z"/><path d="M6 2h14l5 7H1z"/></svg>';
export function gemRow(bits){return [1,2,4].map(function(b){return GEM.replace('Q',bits&b?'on':'');}).join('');}
export function drawGems(){$('gems').innerHTML=gemRow(gemBits);}
export function toast(s,t){if(s)$('toast').textContent=s;$('toast').style.opacity=s?1:0;game.toastT=t||1.1;}
