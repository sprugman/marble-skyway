/* An installed copy must find the new version, by itself or with the Update button, and keep the save */
var lib=require('./lib.js'),build=require('../build.js');
(async function(){
  var now=build.page(),v=+/var VERSION=(\d+)/.exec(now)[1],old=now.replace('var VERSION='+v,'var VERSION='+(v-1)).replace('var VERSION = '+v,'var VERSION = '+(v-1)),b=await lib.browser(),
    page=old,site=old,opened=0, /* page: what opening the game gets; site: what a check for a new version gets */
    s=await lib.serve(function(q){if(q.headers['sec-fetch-dest']==='document'){opened++;return page;}return site;}),p;
  function until(t,ms){return p.waitForFunction(function(t){return document.querySelector('#menu .ver').textContent.indexOf(t)>=0;},t,{timeout:ms||6000}).then(function(){return true;},function(){return false;});}
  async function visit(){var c=await b.newContext();p=lib.watch(await c.newPage());await p.goto(s.url);
    await p.evaluate(function(){localStorage.setItem('marble-skyway-1',JSON.stringify({max:5,cur:5,coins:40,own:[0,11],skin:11,gems:{2:7},mute:true}));});await p.goto('about:blank');await p.goto(s.url);}
  async function kept(){return await p.textContent('#coins')==='40'&&await p.textContent('#levels')==='Level 5'&&await p.textContent('#skin')==='Ada';}

  await visit();lib.ok(await until('Version '+(v-1)),'starts on the older version');
  await p.click('#menu .upd');lib.ok(await until('Up to date'),'the button says so when there is nothing newer');

  await p.goto('about:blank');site=now;await p.goto(s.url);
  /* the page itself is still the old one here, as when the site has only half caught up */
  await p.waitForTimeout(3000);opened=0;await p.waitForTimeout(2500);
  lib.ok(opened===0&&await until('Version '+(v-1)),'does not reload over and over if the old page keeps coming back');
  page=now;await p.click('#menu .upd');lib.ok(await until('Version '+v),'the button brings in the new version');lib.ok(await kept(),'the save is kept');

  page=site=old;await visit();await until('Version '+(v-1));await p.goto('about:blank');page=site=now;await p.goto(s.url); /* the device's saved copy opens first */
  lib.ok(await until('Version '+v),'opening the game brings in the new version by itself');lib.ok(await kept(),'the save is kept that way too');

  page=site=old;await visit();await until('Version '+(v-1));
  await p.click('#play');page=site=now;opened=0;
  await p.evaluate(function(){var t=Date.now;Date.now=function(){return t()+4e6;};document.dispatchEvent(new Event('visibilitychange'));}); /* brought back an hour later */
  await p.waitForTimeout(2500);lib.ok(opened===0&&await p.isVisible('#home'),'a new version found in the middle of a level waits');
  await p.click('#home');await p.waitForTimeout(1200);lib.ok(opened===0,'and while paused');
  await p.click('#quit');lib.ok(await until('Version '+v),'and comes in back on the title screen');

  page=site=null;await p.click('#menu .upd');lib.ok(await until('Try again later'),'the button says so when the site cannot be reached');
  page=old;await visit();await p.waitForTimeout(1000);lib.ok(await until('Version '+(v-1))&&await p.isVisible('#play')&&await p.textContent('#menu .upd')==='Update','opens as normal when the check fails');
  await b.close();s.close();
})();
