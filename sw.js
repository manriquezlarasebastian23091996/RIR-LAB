// RIR LAB · abre rápido, muestra "sin conexión" y recibe las notificaciones con el logo
var V='rirlab-v2', ARCH=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
var BADGE='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAAe0lEQVR42u3SsQ0AMAgEMT7770xWIBVSZNdAc1QBAAAAAAAAAADAT/Iy3N09OprE/szxg7sEEEAABBAAAQRAAAEQQAAEEAABBEAAARBAAAQQAAEEQAABEEAABBAAAQRAAAEQQAAEEAABBEAAARBAAAAAAAAAAAAAANhzAdblFFpokZVPAAAAAElFTkSuQmCC';
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(ARCH)}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==V&&n!=='rirlab-cfg'}).map(function(n){return caches.delete(n)}))}));self.clients.claim()});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url); if(u.origin!==location.origin||e.request.method!=='GET')return; // la app de Google no se toca
  e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(V).then(function(x){x.put(e.request,c)});return r})
    .catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||caches.match('index.html')})}));
});
// Notificación: el aviso llega vacío (más seguro) y el texto se pide a la app con la clave de este celular
self.addEventListener('push',function(e){
  var t={title:'RIR LAB',body:'Tienes una novedad en tu app.',tag:'rirlab',u:''};
  e.waitUntil(caches.open('rirlab-cfg').then(function(c){return c.match('cfg')}).then(function(r){return r&&r.json()}).then(function(cfg){
    if(!cfg||!cfg.key)return null;
    return Promise.race([fetch(cfg.url+'?novedad='+encodeURIComponent(cfg.key),{cache:'no-store'}).then(function(r){return r.json()}),new Promise(function(ok){setTimeout(function(){ok(null)},9000)})]);
  }).catch(function(){return null}).then(function(j){
    if(j&&j.title)t=j;
    return self.registration.showNotification(t.title,{body:t.body,icon:'icon-192.png',badge:BADGE,tag:t.tag||'rirlab',renotify:true,data:{u:t.u||''}});
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close(); var u=(e.notification.data&&e.notification.data.u)||'';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){ if('focus' in cs[i]){ cs[i].postMessage({rir:'abrir',u:u}); return cs[i].focus(); } }
    return self.clients.openWindow('./'+(u?'#'+u:''));
  }));
});
