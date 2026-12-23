/* The Update button: an installed copy must find the new version and keep the save */
var lib=require('./lib.js'),build=require('../build.js');
(async function(){
  var now=build.page(),v=+/var VERSION=(\d+)/.exec(now)[1],old=now.replace('var VERSION='+v,'var VERSION='+(v-1)).replace('var VERSION = '+v,'var VERSION = '+(v-1)),page=old,b=await lib.browser(),s=await lib.serve(function(){return page;}),p=lib.watch(await b.newPage({viewport:{width:480,height:640}}));
  function until(t){return p.waitForFunction(function(t){return document.querySelector('#menu .ver').textContent.indexOf(t)>=0;},t,{timeout:6000}).then(function(){return true;},function(){return false;});}
  await p.goto(s.url);await p.evaluate(function(){localStorage.setItem('marble-skyway-1',JSON.stringify({max:5,cur:5,coins:40,own:[0,11],skin:11,gems:{2:7},mute:true}));});
  await p.goto('about:blank');await p.goto(s.url);
  lib.ok(await until('Version '+(v-1)),'starts on the older version');
  await p.click('#menu .upd');lib.ok(await until('Up to date'),'says so when there is nothing newer');await until('Update');await p.waitForTimeout(2300);
  page=now;await p.goto('about:blank');await p.goto(s.url);lib.ok(await until('Version '+(v-1)),'the device still shows its saved copy');
  await p.click('#menu .upd');lib.ok(await until('Version '+v),'Update brings in the new version');
  lib.ok(await p.textContent('#coins')==='40'&&await p.textContent('#levels')==='Level 5'&&await p.textContent('#skin')==='Ada','the save is kept');
  page=null;await p.click('#menu .upd');lib.ok(await until('Try again later'),'says so when the site cannot be reached');
  await b.close();s.close();
})();
