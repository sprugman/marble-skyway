/* Pausing to look around, on the real page with real touches: the view moves, nothing that matters does, and play goes on as it was */
var lib=require('./lib.js'),build=require('../build.js'),path=require('path');
(async function(){
  var a='requestAnimationFrame(frame);\n})();',html=build.page().replace(a,'window.T={B:B,game:game,cam:cam,ctl:ctl,get L(){return L;}};'+a),b=await lib.browser(),s=await lib.serve(function(){return html;}),said=[];
  if(html.indexOf('window.T=')<0)throw new Error('could not open up the page for testing');
  await Promise.all([['iPad',1080,810],['phone',393,740],['phone sideways',740,360]].map(async function(size){
    var W=size[1],H=size[2],c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true}),p=lib.watch(await c.newPage()),t=await c.newCDPSession(p),was,is,k;
    function ok(good,text){said.push([good,size[0]+': '+text]);}
    function send(type,pts){return t.send('Input.dispatchTouchEvent',{type:type,touchPoints:pts.map(function(q,i){return {x:q[0],y:q[1],id:q[2]===undefined?i:q[2]};})});}
    /* fingers go in a straight line from the first places to the second */
    async function drag(A,Z){await send('touchStart',A);for(var i=1;i<9;i++){await send('touchMove',A.map(function(q,j){return [q[0]+(Z[j][0]-q[0])*i/8,q[1]+(Z[j][1]-q[1])*i/8];}));await p.waitForTimeout(16);}await send('touchEnd',[]);await p.waitForTimeout(900);}
    function state(){return p.evaluate(function(){var T=window.T,c=T.cam,x=c.look[0]-c.eye[0],y=c.look[1]-c.eye[1],z=c.look[2]-c.eye[2],q=T.B;
      return {looking:T.game.looking,paused:T.game.paused,clock:T.game.clock,extra:T.game.extra,yaw:Math.atan2(x,-z),pitch:Math.atan2(y,Math.sqrt(x*x+z*z)),far:Math.sqrt(Math.pow(c.eye[0]-q.x,2)+Math.pow(c.eye[1]-q.y,2)+Math.pow(c.eye[2]-q.z,2)),eye:c.eye.join(),
        ball:[q.x,q.y,q.z,q.vx,q.vy,q.vz].join(),objs:JSON.stringify(T.L.objs.map(function(o){return o.M;})),push:T.ctl.pushF,card:!document.getElementById('pause').hidden,hud:!document.getElementById('hud').hidden};});}
    var m=W/2,h=H*.55,d=Math.min(W,H)*.25;
    await p.goto(s.url);await p.evaluate(function(){localStorage.setItem('marble-skyway-1',JSON.stringify({max:12,cur:12,coins:0,own:[0,11],skin:0,gems:{},mute:true}));});await p.reload();
    await p.tap('#play');await p.waitForTimeout(1200);

    /* one thumb rests while the other flicks: that is only play */
    await send('touchStart',[[W*.15,h]]);await p.waitForTimeout(320);await send('touchStart',[[W*.15,h],[W*.8,h]]);for(k=1;k<6;k++){await send('touchMove',[[W*.15+k*4,h],[W*.8,h-k*8]]);await p.waitForTimeout(16);}await send('touchEnd',[]);
    ok(!(await state()).looking,'two thumbs do not start it');

    await drag([[m-30,h],[m+30,h]],[[m-30+d,h],[m+30+d,h]]);was=await state();
    ok(was.looking&&was.paused&&!was.card&&!was.hud,'two fingers pause the game and clear the screen');
    await p.waitForTimeout(500);is=await state();
    ok(is.clock===was.clock&&is.ball===was.ball&&is.objs===was.objs&&is.extra>was.extra,'the ball and obstacles wait while the world goes on');
    await drag([[m-30,h]],[[m-30+d,h]]);k=await state();ok(k.yaw<is.yaw-.25||k.yaw>is.yaw+5,'then one finger turns the view ('+(k.yaw-is.yaw).toFixed(2)+')');
    await drag([[m,h]],[[m,h+d]]);is=await state();ok(is.pitch>k.pitch+.25,'and tilts it up to the sky ('+(is.pitch-k.pitch).toFixed(2)+')');
    if(size[0]==='iPad')await p.screenshot({path:path.join(lib.OUT,'look.png')});
    await drag([[m-25,h],[m+25,h]],[[m-75,h],[m+75,h]]);k=await state();ok(k.far<is.far-1,'pinching out moves closer ('+is.far.toFixed(1)+' to '+k.far.toFixed(1)+')');
    ok(k.ball===was.ball&&k.push===was.push,'none of it pushes the ball');
    ok(await p.evaluate(function(){var r=document.getElementById('keep').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>=44;}),'the button to go on is in reach');

    await p.evaluate(function(){var g=T.game,f=0;Object.defineProperty(g,'paused',{get:function(){return f;},set:function(v){if(!v&&!window.back)window.back=T.cam.eye.join()+' '+g.clock;f=v;},configurable:true});f=true;});
    await p.tap('#keep');await p.waitForTimeout(1500);is=await state();
    ok(!is.looking&&!is.paused&&is.hud&&is.clock>was.clock,'Keep rolling goes on with the game');
    ok(await p.evaluate(function(){return window.back;}).then(function(v){return +v.split(' ')[1]===was.clock;}),'from the very moment it stopped');

    await p.tap('#home');await p.waitForTimeout(100);was=await state();await drag([[m,H*.04+2]],[[m+d,H*.04+30]]);ok((await state()).push===was.push,'a swipe on the pause screen does not push the ball');
    ok(await p.evaluate(function(){var c=document.querySelector('#pause .card');return c.scrollHeight<=c.clientHeight+1;}),'the pause screen fits');
    await p.tap('#look');await p.waitForTimeout(700);ok((await state()).looking&&!(await state()).card,'the pause screen has a button for it');
    await drag([[m,h]],[[m-d,h]]);
    await p.evaluate(function(){Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});await p.waitForTimeout(200);is=await state();
    ok(!is.looking&&is.paused&&is.card&&is.eye===was.eye,'leaving the app goes back to the pause screen and the usual view');
    await c.close();}));
  said.sort(function(x,y){return x[1].split(':')[0]<y[1].split(':')[0]?-1:x[1].split(':')[0]>y[1].split(':')[0]?1:0;}).forEach(function(q){lib.ok(q[0],q[1]);});
  await b.close();s.close();
})();
