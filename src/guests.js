/* Surprise visits from the pets. Chosen afresh every time a level is loaded, so nobody knows who will turn up, or how. */
import {WORLDS,STAY} from './themes.js';
import {rng} from './builder.js';

var WHO=['pickles','ruby','lego'],last='';
export var cast={force:null}; /* tests put a list here to say exactly who comes; hop is how many cats on the track, solid whether they are in the way, owls how many owls */

function shuffled(list,r){var a=list.slice(),i,j,t;for(i=a.length-1;i>0;i--){j=Math.floor(r()*(i+1));t=a[i];a[i]=a[j];a[j]=t;}return a;}
/* Each time round all the worlds, only two of them (besides the pets' own room) get visits. */
export function visited(num){
  var turn=Math.floor((num-1)/STAY),trip=Math.floor(turn/WORLDS.length),others=WORLDS.map(function(w,i){return i;}).filter(function(i){return WORLDS[i].scene!=='room';});
  return shuffled(others,rng(trip*7+1)).slice(0,2).indexOf(turn%WORLDS.length)>=0;
}
/* who is in the world T on this level: a list of {who, act, side, wait, hidden}; hidden is in a bowler hat, behind an apple */
export function guests(num,T){
  var acts=T.scene==='space'?['balloon','ride']:T.scene==='reef'||T.scene==='dream'?[]:['sit','peek','balloon','ride'];
  if(cast.force)return cast.force.filter(function(g){return acts.indexOf(g.act)>=0||g.act==='rain'&&acts.length===4;});
  var r=Math.random,q=r(),n=T.scene==='room'?(q<.68?1:q<.92?2:3):T.scene==='space'?(q<.3?1:0):!acts.length?0:visited(num)&&q<.6?1:0,
    who=shuffled(WHO,r),side=r()<.5?-1:1;
  if(!n&&acts.length===4&&r()<.13)return [{who:'gentleman',act:['sit','peek','rain'][Math.floor(r()*3)],side:side,wait:Math.floor(r()*5)}]; /* a rare stranger with an apple */
  acts=shuffled(acts,r);
  if(n&&who[0]===last)who.push(who.shift()); /* not the same one twice running */
  if(n)last=who[0];
  return who.slice(0,n).map(function(w,i){return {who:w,act:acts[i%acts.length],side:i%2?-side:side,wait:Math.floor(r()*5),hidden:r()<.15};});
}
