/* Runs every test, a few at once: npm test, or npm test -- save update for some of them */
var cp=require('child_process'),path=require('path'),os=require('os');
var ALL=['check','touch','look','save','update','surfaces','bends','sidequests','worlds','pets 1','pets 2','owls','levels 1 20 4','levels 2 20 4','levels 3 20 4','levels 4 20 4','pieces 1/3','pieces 2/3','pieces 3/3'];
var want=process.argv.slice(2),jobs=ALL.filter(function(j){return !want.length||want.indexOf(j.split(' ')[0])>=0;}),bad=[],t0=Date.now(),left=jobs.length,i;
function next(){
  var j=jobs.shift(),out='';if(!j)return;
  var a=j.split(' '),t1=Date.now(),p=cp.spawn(process.execPath,[path.join(__dirname,a[0]+'.js')].concat(a.slice(1)));
  p.stdout.on('data',function(d){out+=d;});p.stderr.on('data',function(d){out+=d;});
  p.on('close',function(code){console.log((code?'FAILED ':'passed ')+j+' ('+Math.round((Date.now()-t1)/1000)+'s)\n'+out);if(code)bad.push(j);
    if(!--left){console.log((bad.length?'FAILED: '+bad.join(', '):'All passed')+' in '+Math.round((Date.now()-t0)/1000)+'s');process.exit(bad.length?1:0);}next();});
}
if(!left){console.log('No such test. There are: '+ALL.join(', '));process.exit(1);}
for(i=0;i<Math.max(1,Math.min(4,os.cpus().length-1));i++)next();
