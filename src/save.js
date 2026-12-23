/* saved progress */

export var KEY='marble-skyway-1',save={max:1,cur:1,coins:0,own:[0],skin:0,gems:{},mute:false};
try{var old=JSON.parse(localStorage.getItem(KEY));if(old)for(var k0 in save)if(old[k0]!==undefined)save[k0]=old[k0];}catch(e){}
export function store(){try{localStorage.setItem(KEY,JSON.stringify(save));}catch(e){}}
