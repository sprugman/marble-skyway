/* the version number */

/* Shown on the title and pause screens. Raise it with every update: the Update button only reloads for a higher number. */
export var VERSION=17;
[].forEach.call(document.querySelectorAll('.ver'),function(e){e.innerHTML='<span>Version '+VERSION+'</span><button class="pill upd">Update</button>';});
