/* small helpers */

export function $(id){return document.getElementById(id);}
export var PI=Math.PI,sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt,abs=Math.abs,min=Math.min,max=Math.max;
export function clamp(x,a,b){return x<a?a:x>b?b:x;}
export function lerp(a,b,t){return a+(b-a)*t;}
export function toward(x,t,d){return x<t?min(x+d,t):max(x-d,t);}
export function hex(h){var n=parseInt(h.slice(1),16);return [(n>>16)/255,(n>>8&255)/255,(n&255)/255];}
export function shade(c,k){return [c[0]*k,c[1]*k,c[2]*k];}
export var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
