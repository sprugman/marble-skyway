/* which pieces each level gets */
import {min} from './util.js';
import {rng} from './builder.js';

export var PLAN=[null,
 'flat curve hill islands bumpers CHECK jump hourglass crates curve',
 'flat snake sweep curve bridge CHECK jump dip bumpers curve crates big',
 'flat hammer curve helix CHECK split big sweep snake honey jump crates',
 'curve slide pipe hill bounce CHECK islands carpet hammer CHECK helix ferry big crates',
 'flat stairs crumble curve sweep big CHECK side pipe split hammer CHECK bridge ice helix narrow crates',
 'dip bumpers loop curve ferry CHECK stairs hammer hourglass pebbles loop CHECK crumble sweep snake slide jump'];
/* First level each newer kind of track may appear in; that level always shows it off. */
var INTRO={islands:1,hourglass:1,snake:2,bridge:2,helix:3,honey:3,pipe:4,carpet:4,stairs:5,ice:5,loop:6,pebbles:6,coaster:7,hoops:8,log:10,luge:11,plank:12};
/* When the bigger ideas appear. Neither is in every level, and some later levels have both. */
function hasSide(n){return n===5||n>=7&&n%3===1||n>=12&&n%4===0;}
function hasPortal(n){return n>=8&&n%3===2||n>=12&&n%4===0;}
export function planFor(n){
  if(PLAN[n])return PLAN[n].split(' ');
  var r=rng(n*31+7),hard=['sweep','hammer','slide','narrow','split','big','bounce','ferry','crumble','bumpers','jump'],soft=['curve','curve','hill','dip','flat','crates'],
    fun=[],out=['flat'],i,t,recent=[],N=min(10+Math.floor((n-6)/2),15);
  for(t in INTRO)if(INTRO[t]<=n)fun.push(t);
  for(i=0;i<N;i++){var from=i%3===0?hard:i%3===1||r()<.35?fun:soft;do t=from[Math.floor(r()*from.length)];while(recent.indexOf(t)>=0);
    if(i===1)for(var z in INTRO)if(INTRO[z]===n)t=z;
    recent.push(t);if(recent.length>4)recent.shift();out.push(t);if(i%4===3&&i<N-1)out.push('CHECK');}
  t=out.indexOf('CHECK');if(hasPortal(n))out.splice(t+1,0,'portal');
  if(hasSide(n))out.splice(out.indexOf('CHECK',t+1)+1,0,'side');
  return out;
}
