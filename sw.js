// לוח תרחישים לנהיגה – שומר את הלוח בטאבלט כדי שייפתח גם בלי אינטרנט
const CACHE='driving-board-v1';
const PAGE=new URL('board.html',self.registration.scope.replace(/board$/,'')).href;
const THREE='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.add(PAGE)).catch(()=>{}));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('driving-board-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  // הלוח עצמו: קודם מהאינטרנט (כדי לקבל עדכונים), ואם אין חיבור – מהעותק השמור
  if(u.origin===location.origin&&u.pathname.endsWith('/board.html')){
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(PAGE,cp));}return r;})
      .catch(()=>caches.match(PAGE)));
    return;
  }
  // ספריית מבט הנהג: מהעותק השמור, ואם אין – מהאינטרנט ושומרים
  if(e.request.url===THREE){
    e.respondWith(caches.match(THREE).then(m=>m||fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(THREE,cp));return r;})));
  }
});
