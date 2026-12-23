/* The real page with its real loop, on an iPad and a phone: buttons work, and flicks go where they should */
var lib=require('./lib.js'),build=require('../build.js');
(async function(){
  var html=build.page().replace('requestAnimationFrame(frame);\n})();','window.T={B:B,game:game};requestAnimationFrame(frame);\n})();'),b=await lib.browser(),s=await lib.serve(function(){return html;}),size,c,p,t,v;
  if(html.indexOf('window.T=')<0)throw new Error('could not open up the page for testing');
  for(size of [['iPad',1080,810],['phone',393,740],['phone sideways',740,360]]){
    c=await b.newContext({viewport:{width:size[1],height:size[2]},hasTouch:true,isMobile:true});p=lib.watch(await c.newPage());t=await c.newCDPSession(p);await p.goto(s.url);
    async function flick(dx,dy){var x=size[1]/2,y=size[2]*.6,i;await t.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x,y:y}]});
      for(i=1;i<6;i++){await t.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/5,y:y+dy*i/5}]});await p.waitForTimeout(14);}
      await t.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(250);}
    lib.ok(await p.evaluate(function(){ /* nothing on the title screen may cover anything else */
      var e=['levels','skin','play','hint','mOpen','mute'].map(function(i){return document.getElementById(i);}).concat(document.querySelector('#menu .ver')).map(function(x){return x.getBoundingClientRect();}),i,j;
      for(i=0;i<e.length;i++)for(j=0;j<i;j++)if(e[i].left<e[j].right-1&&e[j].left<e[i].right-1&&e[i].top<e[j].bottom-1&&e[j].top<e[i].bottom-1)return false;return true;}),size[0]+': title screen has no overlaps');
    await p.tap('#play');await flick(0,-size[2]*.2);await flick(0,-size[2]*.2);v=await p.evaluate(function(){return T.B.vf;});lib.ok(v>2,size[0]+': flicking up rolls forward ('+v.toFixed(1)+')');
    v=await p.evaluate(function(){return T.B.lat;});await flick(60,0);v=await p.evaluate(function(){return T.B.lat;})-v;lib.ok(v>.15,size[0]+': flicking right goes right ('+v.toFixed(2)+')');
    await p.tap('#home');lib.ok(await p.evaluate(function(){return T.game.paused;}),size[0]+': pauses');await p.tap('#quit');lib.ok(await p.isVisible('#play'),size[0]+': Menu goes back to the title');
    for(v=0;v<5;v++)await p.tap('#logo');await p.tap('#tStep [data-d="10"]');await p.tap('#tGo');
    lib.ok(await p.textContent('#levels')==='Level 11'&&await p.evaluate(function(){return (JSON.parse(localStorage.getItem('marble-skyway-1'))||{max:1}).max===1;}),size[0]+': the secret level jumper works and leaves the save alone');
    await c.close();}
  await b.close();s.close();
})();
