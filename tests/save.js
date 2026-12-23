/* Move progress: her save must survive every way of copying and pasting it */
var lib=require('./lib.js'),build=require('../build.js'),KEY='marble-skyway-1',ok=lib.ok;
var OLD={max:9,cur:3,coins:347,own:[0,1,6,11],skin:11,gems:{1:7,2:5,4:3,8:7},mute:false},SOME={max:4,cur:4,coins:900,own:[0,2],skin:2,gems:{1:1,3:6},mute:true};
/* a code made by version 10: codes she has kept in Notes must keep working */
var KEPT='SKY1-9-347-1MR-11-75030007-Z2V1';
(async function(){
  var html=build.page(),s=await lib.serve(function(){return html;}),b=await lib.browser(),a,n,f,g,code,before,t,bad;
  async function game(save,clip){
    var c=await b.newContext({viewport:{width:480,height:640},hasTouch:true,permissions:clip?['clipboard-read','clipboard-write']:[]}),p=lib.watch(await c.newPage());
    if(!clip)await p.addInitScript(function(){Object.defineProperty(navigator,'clipboard',{value:undefined});});
    await p.goto(s.url);if(save){await p.evaluate(function(q){localStorage.setItem(q[0],JSON.stringify(q[1]));},[KEY,save]);await p.reload();}
    await p.tap('#mOpen');return p;}
  async function saved(p){return p.evaluate(function(k){var s=JSON.parse(localStorage.getItem(k)||'{}');return JSON.stringify([s.max,s.coins,(s.own||[]).slice().sort(function(a,b){return a-b;}),s.skin,s.gems]);},KEY);}
  function say(p){return p.textContent('#mSay');}
  async function paste(p,t){await p.evaluate(function(t){return navigator.clipboard.writeText(t);},t);await p.tap('#mPaste');await p.waitForFunction(function(){return !/^Copy here/.test(document.getElementById('mSay').textContent);});}
  var full='[9,347,[0,1,6,11],11,{"1":7,"2":5,"4":3,"8":7}]';

  a=await game(OLD,true);await a.tap('#mCopy');await a.waitForFunction(function(){return /^Copied/.test(document.getElementById('mSay').textContent);});
  code=await a.evaluate(function(){return navigator.clipboard.readText();});ok(code===KEPT,'the code has not changed since version 10: '+code);
  n=await game(null,true);await paste(n,code);ok(await saved(n)===full,'everything arrives in a new game');
  ok(/level 9, 347 coins and 10 gems/.test(await say(n)),'it says what arrived');
  await paste(n,code);ok(await saved(n)===full,'pasting twice changes nothing');await n.reload();ok(await saved(n)===full,'still there after a reload');
  f=await game(null,true);await f.tap('#mCopy');await f.waitForFunction(function(){return /^Copied/.test(document.getElementById('mSay').textContent);});
  t=await f.evaluate(function(){return navigator.clipboard.readText();});before=await saved(a);await paste(a,t);ok(await saved(a)===before,'pasting an empty game into a full one loses nothing');

  g=await game(SOME,false);await g.tap('#mPaste');ok(/Press and hold/.test(await say(g)),'without the clipboard it asks for a paste by hand');before=await saved(g);
  bad=await g.evaluate(function(q){ /* one character wrong, and cut short, at every place */
    var c=q[0],x=document.getElementById('mBox'),was=localStorage.getItem(q[1]),bad=[],i;
    for(i=0;i<c.length;i++)[c.slice(0,i)+(c[i]==='7'?'3':c[i]==='-'?'':'7')+c.slice(i+1),c.slice(0,i)].forEach(function(t){x.value=t;x.dispatchEvent(new Event('input'));if(localStorage.getItem(q[1])!==was)bad.push(t);});
    return bad.join(' ');},[code,KEY]);if(bad)console.log('        accepted '+bad);
  ok(!bad&&await saved(g)===before,'every damaged code is refused and changes nothing');
  await g.fill('#mBox','my code: '+code.toLowerCase()+' ');ok(await saved(g)==='[9,900,[0,1,2,6,11],2,{"1":7,"2":5,"3":6,"4":3,"8":7}]','two saves join into the best of both');
  await g.focus('#mBox');await g.keyboard.type('was d');ok(await g.inputValue('#mBox')==='was d','the game keys can be typed in the box');
  await b.close();s.close();
})();
