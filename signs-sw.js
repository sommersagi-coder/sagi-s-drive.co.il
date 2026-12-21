// עמוד התמרורים לתלמידים – שומר את העמוד כדי שייפתח גם בלי אינטרנט.
// קובץ הקודים (signs-keys.json) לא נשמר אף פעם, כדי שניתוק תלמיד ייכנס לתוקף מיד כשיש חיבור.
const CACHE='signs-v2';
const IMGS='signs-img-v1'; // תמונות שאלות התאוריה – נשמרות אחרי הצפייה הראשונה
const BASE=self.registration.scope.replace(/signs$/,'');
const PAGE=BASE+'signs.html',LOGO=BASE+'logo.png';

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll([PAGE,LOGO])).catch(()=>{}));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('signs-')&&k!==CACHE&&k!==IMGS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  if(u.pathname.endsWith('/signs.html')||u.pathname.endsWith('/signs')){
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(PAGE,cp));}return r;})
      .catch(()=>caches.match(PAGE)));
    return;
  }
  if(u.pathname.includes('/tq-img/')){
    e.respondWith(caches.open(IMGS).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;}))));
    return;
  }
  if(u.pathname.endsWith('/logo.png')){
    e.respondWith(caches.match(LOGO).then(m=>m||fetch(e.request)));
  }
});
