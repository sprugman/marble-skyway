/* colour worlds */
import {hex} from './util.js';
import {norm} from './matrix.js';

export var THEMES=[
 {top:'#1673dd',fog:'#c4ecff',a:'#fff6e4',b:'#ffbe55',rim:'#ff6a2b',side:'#c8431a',ob:'#e8274b',sun:[.6,.55,.46],amb:[.54,.58,.66]},
 {top:'#0b98a8',fog:'#dcfbea',a:'#ffffff',b:'#ffd84f',rim:'#ff4f86',side:'#c22762',ob:'#5b2fd0',sun:[.6,.56,.48],amb:[.53,.58,.64]},
 {top:'#ee5a4e',fog:'#ffdca6',a:'#f4fbff',b:'#69c3f5',rim:'#1c62c9',side:'#153f8c',ob:'#f0385a',sun:[.66,.5,.36],amb:[.52,.56,.64]},
 {top:'#f27db4',fog:'#fff1d8',a:'#ffffff',b:'#8fe3cf',rim:'#119b86',side:'#0b6a60',ob:'#e3245e',sun:[.6,.54,.48],amb:[.54,.56,.62]},
 {top:'#0a1550',fog:'#5f86e0',a:'#e4efff',b:'#86a8ff',rim:'#ffdf3d',side:'#c08a10',ob:'#ff3f6c',sun:[.44,.48,.58],amb:[.52,.56,.72]}
];
THEMES.forEach(function(t){['top','fog','a','b','rim','side','ob'].forEach(function(k){t[k]=hex(t[k]);});});
export var SUN=norm([-.45,.78,.42]),WHITE=[1,1,1],DARK=hex('#22335c'),GOLD=hex('#ffc21a');
export var WOOD=[hex('#d79a58'),hex('#c4833f'),hex('#e0aa6c')];
