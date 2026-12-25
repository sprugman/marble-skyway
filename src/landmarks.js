/* Famous and less famous things to spot. Each is built standing at the origin, facing +z, which is towards the player. */
import {sin,cos,PI,hex,abs,min,max} from './util.js';
import {trans,rot,mul,scaleM} from './matrix.js';
import {WHITE,GOLD} from './themes.js';
import {within,beam,wire,cone,tube,blob,mix,sheet,put} from './shapes.js';

/* where y falls in a table of [y,value,...] rows, straight lines between them */
function table(rows,y,c){var i=1;while(i<rows.length-1&&rows[i][0]<y)i++;var a=rows[i-1],b=rows[i];return a[c]+(b[c]-a[c])*max(0,min(1,(y-a[0])/(b[0]-a[0])));}

/* 440 long, 122 high; the water is at 0 */
export function goldenGate(m,lit){
  var red=lit?hex('#e8553a'):hex('#cf3f2a'),dark=mix(red,[0,0,0],.22),g=lit?.45:0,X=108,D=36,T=120,s,x,y,i,z;
  function cable(x){var u=x/X;return abs(x)<=X?41+(T-41)*u*u:D+3+(T-D-3)*Math.pow(max(0,(214-abs(x))/(214-X)),1.25);}
  for(s=-1;s<2;s+=2){
    m.box(s*X,2,0,9,5,15,hex('#b9b2a4'));
    [-7.5,7.5].forEach(function(z){[[5,48,3.4],[48,74,2.9],[74,99,2.4],[99,T,1.9]].forEach(function(q){m.box(s*X,(q[0]+q[1])/2,z,q[2],(q[1]-q[0])/2,q[2]*.8,red,g);});});
    [T-3,96,72,D+14].forEach(function(y,i){m.box(s*X,y,0,1.9,i===0?2.6:3,7.5,dark,g);});
    beam(m,[s*X,8,-7],[s*X,32,7],.9,dark,g);beam(m,[s*X,8,7],[s*X,32,-7],.9,dark,g);
  }
  m.box(0,D,0,216,1.5,8,red,g);m.box(0,D-3.6,0,216,.6,7,dark,g);
  for(x=-212;x<212;x+=8)[-7.6,7.6].forEach(function(z){beam(m,[x,D-3.6,z],[x+4,D-1,z],.4,dark,g);beam(m,[x+4,D-1,z],[x+8,D-3.6,z],.4,dark,g);});
  for(z=-7.5;z<8;z+=15){
    for(i=-26;i<26;i++)beam(m,[i*8.2,cable(i*8.2),z],[(i+1)*8.2,cable((i+1)*8.2),z],.85,red,g);
    for(x=-205;x<=205;x+=8.2)if(cable(x)>D+3)beam(m,[x,D,z],[x,cable(x),z],.26,red,g);
  }
  if(lit)for(x=-210;x<=210;x+=14)[-8,8].forEach(function(z){blob(m,x,D+3.4,z,1,1,1,1,[1,.9,.6],1,5);});
  if(lit)[-X,X].forEach(function(x){blob(m,x,T+4,0,1.8,1,1,1,[1,.3,.25],1,6);});
}

/* 150 high */
export function eiffel(m,lit){
  var col=lit?hex('#ffc14a'):hex('#8d6b4e'),col2=lit?hex('#ffdf8a'):hex('#a5825f'),g=lit?.85:0,S=.462,
    H=[[0,62.5],[57,34],[115,19.5],[150,13],[196,9],[276,5],[300,2.4]],W=[[0,25],[57,17],[115,12]],i;
  function hw(y){return table(H,y,1);}
  function bay(y0,y1,c){ /* one stage of a leg or of the shaft; c(y) gives its four corners */
    var a=c(y0),b=c(y1),k,n;for(k=0;k<4;k++){n=(k+1)%4;beam(m,a[k],b[k],1.7,col,g);beam(m,a[k],b[n],.8,col2,g);beam(m,a[n],b[k],.8,col2,g);beam(m,b[k],b[n],.9,col,g);}
  }
  function box4(x,z,y){var o=hw(y),q=o-table(W,y,1);return [[x*q,y,z*q],[x*o,y,z*q],[x*o,y,z*o],[x*q,y,z*o]];}
  within(m,scaleM(S,S,S),function(){
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){
      m.box(q[0]*50,2,q[1]*50,16,3,16,lit?hex('#6a5a8a'):hex('#c9bca4'));
      [0,14,28,42,57,71,86,100,115].forEach(function(y,i,a){if(i)bay(a[i-1],y,function(y){return box4(q[0],q[1],y);});});
    });
    [115,128,142,157,173,190,208,227,247,262,276].forEach(function(y,i,a){if(i)bay(a[i-1],y,function(y){var o=hw(y);return [[-o,y,-o],[o,y,-o],[o,y,o],[-o,y,o]];});});
    m.box(0,59,0,37.5,3.4,37.5,col,g);m.box(0,64,0,35,1.4,35,col2,g);m.box(0,117,0,22,2.6,22,col,g);m.box(0,121,0,20,1.2,20,col2,g);
    m.box(0,279,0,8.5,2.6,8.5,col,g);m.box(0,287,0,5.5,6,5.5,col2,g);tube(m,0,293,0,3.4,.5,34,6,col,g);
    for(i=0;i<4;i++)within(m,rot(1,i*PI/2),function(){ /* the arches under the first floor */
      var p=[],q=[],k,a;for(k=0;k<=14;k++){a=k/14*PI;p.push([cos(a)*37,12+sin(a)*41,0]);q.push([cos(a)*33,12+sin(a)*36,0]);}
      [p,q].forEach(function(l){l.forEach(function(v){v[2]=hw(v[1])-1;});wire(m,l,1.3,col,g);});
      for(k=0;k<=14;k++)beam(m,p[k],q[k],.8,col2,g);
    });
  });
}

/* 122 high to the flame, on its island; the water is at 0 */
export function liberty(m,lit){
  var green=lit?hex('#7fd0b4'):hex('#74b8a0'),deep=mix(green,[0,.1,.15],.28),stone=hex('#d8c9ab'),shade=hex('#b7a688'),g=lit?.4:.05,k,a,i;
  m.lathe([[62,-3],[58,2.5],[0,3]],18,lit?hex('#2d5a55'):hex('#7fae5c'));
  for(k=0;k<22;k++){a=k/22*2*PI;var b=(k+1)/22*2*PI,r=k%2?30:40,q=k%2?40:30,p0=[cos(a)*r,0,sin(a)*r],p1=[cos(b)*q,0,sin(b)*q]; /* star-shaped fort */
    m.quad([p1[0],2,p1[2]],[p0[0],2,p0[2]],[p0[0],11,p0[2]],[p1[0],11,p1[2]],k%2?stone:shade,g);
    m.quad([0,11,0],[p1[0],11,p1[2]],[p0[0],11,p0[2]],[0,11,0],hex('#cdbf9f'),g);}
  [[11,17,19,18],[17,20,15.5,15.5],[20,42,13.5,11],[42,45,13.5,13.5],[45,55,10.5,9.5],[55,57.5,12,12]].forEach(function(s,i){
    within(m,rot(1,PI/4),function(){m.lathe([[0,s[0]],[s[2]*1.41,s[0]],[s[3]*1.41,s[1]],[0,s[1]]],4,i%2?stone:shade,false,g);});});
  for(k=-1;k<2;k++)m.box(k*5,31,12.6,1.3,7,.6,hex('#8d7d62'),g);
  within(m,put(0,57.5,0,0,1.12),function(){
    var R=[[0,8.2,7.4],[5,7.6,6.8],[12,6.8,6.1],[20,6.2,5.4],[26,6.3,5],[31,6.6,4.7],[34.5,5.4,4],[36.5,2.3,2.1]],n=26,j;
    function pt(j,k){var a=k/n*2*PI,f=1+.09*(k%2?1:-1)*max(0,1-j/6);return [cos(a)*R[j][1]*f,R[j][0],sin(a)*R[j][2]*f];}
    for(j=0;j<R.length-1;j++)for(k=0;k<n;k++)m.quad(pt(j,k+1),pt(j,k),pt(j+1,k),pt(j+1,k+1),k%2?green:deep,g);
    wire(m,[[-6,33,3.6],[-1,27,5.6],[4,19,6.2],[6.5,10,6]],1.1,green,g);wire(m,[[-5,30,4],[0,22,6],[5,13,6.6]],.8,deep,g); /* the fold across her robe */
    tube(m,0,35.5,0,1.9,1.7,4,8,green,g);
    blob(m,0,42,.4,3.3,.92,1.18,1,green,g,12);blob(m,0,42.6,-1,3.5,1.02,1.1,1,deep,g,10); /* face and hair */
    m.box(-1.2,42.6,3.6,.45,.28,.2,deep,g);m.box(1.2,42.6,3.6,.45,.28,.2,deep,g);m.box(0,41.6,3.8,.3,.8,.35,green,g);m.box(0,40,3.5,.8,.2,.2,deep,g);
    within(m,mul(trans(0,44.6,0),rot(0,.1)),function(){
      m.lathe([[3.7,0],[4.1,.3],[4.1,1.5],[3.7,1.8]],16,green,false,g);
      for(i=0;i<7;i++){a=PI/2+(i-3)*.44;within(m,mul(rot(1,PI/2-a),mul(trans(0,1.2,3.6),rot(0,PI/2-.55))),function(){m.lathe([[.62,0],[0,6.4]],4,lit?hex('#d5ffe9'):green,false,g);});}
    });
    wire(m,[[-5.4,33.5,0],[-7.6,40,1],[-7.2,49,1.6]],1.75,green,g);wire(m,[[-5.4,33.5,-.6],[-7.4,37,0]],2.3,deep,g); /* raised arm */
    tube(m,-7.2,48,1.6,.7,.9,4,6,deep,g);within(m,trans(-7.2,52,1.6),function(){m.lathe([[.9,0],[2.3,1.2],[2.3,2],[1.2,2.1]],10,green,false,g);m.lathe([[1.3,2],[1.7,3.4],[1,5.2],[0,7]],8,GOLD,true,lit?1:.7);});
    wire(m,[[5.4,33,0],[7.6,26.5,1.5],[5.4,24.5,5]],1.6,green,g); /* the arm with the tablet */
    within(m,mul(trans(6.2,27.5,5),mul(rot(1,.5),rot(2,-.2))),function(){m.box(0,0,0,2.7,4.4,.6,deep,g);m.box(0,.4,.65,1.9,.25,.08,green,g);m.box(0,1.8,.65,1.9,.25,.08,green,g);m.box(0,-1,.65,1.9,.25,.08,green,g);});
  });
}

/* tower without its sails, 60 high; the hub is at [0,46,13] */
export function windmill(m){
  m.lathe([[15,0],[10.5,42],[0,42.5]],10,function(j,k){return k%2?WHITE:hex('#f3eadb');});
  m.lathe([[12,41],[12.4,44],[8,52],[0,58]],10,hex('#d8432f'),true);
  m.box(0,7,14,3.4,7,1.6,hex('#7c4a2b'));[[0,24,12.6],[0,34,11.8]].forEach(function(w){m.box(w[0],w[1],w[2],1.9,2.6,.7,hex('#5aa7d8'));});
  m.box(0,46,10,1.2,1.2,5,hex('#6a4526'));
}
export function sails(m){
  for(var i=0;i<4;i++)within(m,rot(2,i*PI/2),function(){m.box(0,15,0,.6,15,.4,hex('#6a4526'));sheet(m,[.6,5,0],[6.4,5,0],[6.4,29,0],[.6,29,0],hex('#fff6e0'));for(var k=0;k<5;k++)m.box(3.4,5+k*6,.1,3.2,.3,.3,hex('#6a4526'));});
}
export function lighthouse(m){
  m.lathe([[9,0],[8,10],[7.2,20],[6.4,30],[5.8,40],[0,40]],14,function(j){return j%2?hex('#e23b32'):WHITE;});
  m.lathe([[7.6,40],[7.6,41.6],[4.2,41.6]],14,hex('#33415f'));m.lathe([[3.8,41.6],[3.8,47]],10,hex('#ffe89a'),false,1);m.lathe([[5.2,47],[0,52.5]],12,hex('#e23b32'));
}

export function pyramids(m){
  var c=[hex('#e2b06a'),hex('#d79f58'),hex('#ecbf7c')],i;
  function one(x,z,h,a){within(m,put(x,0,z,a),function(){for(var k=0;k<14;k++){var y=k/14,w=(1-y)*h*.78;m.lathe([[w*1.41,y*h],[(w-h*.05)*1.41,y*h+h/14]],4,k>11?hex('#f7e3b8'):c[k%3]);}});}
  one(-20,-20,92,.5);one(78,-74,70,.6);one(-112,-66,54,.42);
  within(m,put(62,0,48,-.45,1.15),function(){ /* the sphinx */
    var s=hex('#cf9850'),d=hex('#b57f3e');m.box(0,8,-14,10,8,22,s);m.box(-7,3.6,18,3,3.6,14,s);m.box(7,3.6,18,3,3.6,14,s);m.box(0,16,8,9,8,7,d);
    m.lathe([[10.5,16],[11.5,24],[8,33],[0,35]],8,d);blob(m,0,27,13,6.6,.9,1.15,.9,s,0,10);m.box(-2.3,28.6,19,1,.6,.5,hex('#5d3d1c'));m.box(2.3,28.6,19,1,.6,.5,hex('#5d3d1c'));m.box(0,24.4,18.8,2,.4,.5,hex('#5d3d1c'));
  });
  for(i=0;i<3;i++)within(m,put(-62+i*17,0,62-i*3,1.2,1.15),function(){ /* camels */
    var s=hex('#9a6636');blob(m,0,9,0,4,.8,.8,1.5,s,0,8);blob(m,0,12.4,0,2.4,.8,1.1,1,s,0,7);[[-1.8,-4],[1.8,-4],[-1.8,4],[1.8,4]].forEach(function(l){beam(m,[l[0],0,l[1]],[l[0],8,l[1]],.6,s);});
    wire(m,[[0,9,5],[0,10,8],[0,15.5,10]],.9,s);blob(m,0,16,11.4,1.4,.8,.8,1.5,s,0,6);m.box(0,12.4,0,2.3,1.6,1.6,hex('#c62a55'));});
}
/* a red rock arch and its towers */
export function arch(m){
  var c=['#c4562f','#d87542','#b84a2b','#e08a52'].map(hex),p=[],k,a;
  for(k=0;k<=16;k++){a=k/16*PI;p.push([cos(a)*62,sin(a)*74,sin(a*3)*5,10+6*abs(cos(a))+2*sin(k*2.7)]);}
  for(k=0;k<16;k++){var q=p[k],r=p[k+1],w=(q[3]+r[3])/2;beam(m,[q[0]*1.02,q[1]-1,q[2]],[r[0]*1.02,r[1]+(k<8?1:-1),r[2]],w,c[k%4]);}
  [[-118,-20,88,15],[122,-50,104,18],[150,10,60,13]].forEach(function(t,i){rock(m,t[0],t[1],t[3],t[2],i);});
}
/* a banded column of red rock */
export function rock(m,x,z,r,h,seed){
  var c=['#c4562f','#dd7f4b','#b84a2b','#e79a62','#cc6236'].map(hex),pf=[[r*1.7,0]],n=7,k;
  for(k=0;k<n;k++)pf.push([r*(1.12-.18*k/n+.1*sin(k*2.3+seed)),h*(.16+.84*k/n)]);pf.push([r*.8,h]);pf.push([0,h*1.005]);
  within(m,mul(trans(x,0,z),rot(1,seed)),function(){m.lathe(pf,9,function(j,k){return j===0?hex('#d98a55'):c[(j+(k%3===0?1:0))%5];});});
}

export function castle(m){
  var wall=hex('#fff4fa'),pink=hex('#ff8fc0'),roof=['#a06bff','#ff5c9e','#4fc3e8'].map(hex),door=hex('#8a4a2f'),n=0;
  function spire(x,z,r,h,c){
    tube(m,x,0,z,r,r*.94,h,12,function(j,k){return k%2?wall:hex('#ffe3f0');},.3);
    within(m,trans(x,h,z),function(){m.lathe([[r*.94,-2],[r*1.35,0],[r*1.35,2.4],[r,2.4]],12,pink);m.lathe([[r*1.42,2.4],[r*.75,r*2],[0,r*4.2]],12,roof[c],true);
      beam(m,[0,r*4,0],[0,r*4+7,0],.35,GOLD,.4);sheet(m,[0,r*4+3,0],[6,r*4+5,0],[6,r*4+5,0],[0,r*4+7,0],GOLD,.4);});
    for(var y=h*.45;y<h-6;y+=13)m.box(x,y,z+r*.97,1.1,2.4,.5,hex('#7a4fd0'));
  }
  m.box(0,17,0,44,17,20,wall,.3);for(n=-5;n<6;n++)m.box(n*8,36,19,2.4,2.6,1.6,wall,.3);
  m.box(0,34,-4,24,24,14,hex('#ffe9f3'),.3);for(n=-3;n<4;n++)m.box(n*7,60,9,2,2.4,1.4,wall,.3);
  m.box(0,11,20.6,7.4,11,.8,door);within(m,mul(trans(0,22,20),rot(0,PI/2)),function(){m.lathe([[0,0],[7.4,0],[7.4,1.5],[0,1.5]],14,door);});
  [-22,22].forEach(function(x){m.box(x,19,20.4,2.6,5,.5,hex('#7a4fd0'));});
  spire(-44,18,8,48,0);spire(44,18,8,48,0);spire(-46,-18,7,58,2);spire(46,-18,7,58,2);spire(-24,6,6.4,70,1);spire(24,6,6.4,70,1);spire(0,-6,10,84,0);spire(-12,-14,5,96,2);spire(13,-16,5,90,1);
}
export function cake(m){
  var ice=hex('#fff6ee'),g=.45,s=[['#ff8fc0',58,0,30],['#8fe3cf',42,30,26],['#ffe08a',27,56,22]],k,i,a;
  m.lathe([[74,-1],[74,2],[0,2]],24,hex('#dfe9ff'),false,.3);
  s.forEach(function(t){var c=hex(t[0]),r=t[1],y=t[2],h=t[3];
    tube(m,0,y+1,0,r,r,h,26,function(j,k){return j===1?(k%2?c:mix(c,WHITE,.3)):ice;},.15);
    m.lathe([[r,y+h-3],[r+2.4,y+h-1],[r+1.6,y+h+2],[r-3,y+h+2.4],[0,y+h+2.4]],26,ice,true,g);
    for(k=0;k<14;k++){a=k/14*2*PI;blob(m,cos(a)*(r+1),y+h-5-(k%3)*3,sin(a)*(r+1),3.4,1,1.7,.7,ice,g,7);blob(m,cos(a)*(r+1.6),y+3,sin(a)*(r+1.6),2.8,1,1,1,hex('#ff5c9e'),0,6);}
  });
  for(i=0;i<5;i++){a=i/5*2*PI+PI/2;tube(m,cos(a)*17,80,sin(a)*17,1.7,1.7,16,8,function(j,k){return k%2?hex('#ff5c9e'):WHITE;});}
  blob(m,0,85,0,7,1,1,1,hex('#e8274b'),.1,12);wire(m,[[0,90,0],[2,97,0],[6,102,0]],.5,hex('#4a8a3a'));
}
export function flames(m){for(var i=0;i<5;i++){var a=i/5*2*PI+PI/2;within(m,trans(cos(a)*17,96.5,sin(a)*17),function(){m.lathe([[0,0],[1.8,2.2],[1.2,5],[0,8]],7,hex('#ffb52e'),true,1);});}}
