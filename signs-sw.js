// עמוד התמרורים לתלמידים – שומר את העמוד כדי שייפתח גם בלי אינטרנט.
// קובץ הקודים (signs-keys.json) לא נשמר אף פעם, כדי שניתוק תלמיד ייכנס לתוקף מיד כשיש חיבור.
const CACHE='signs-v2';
const IMGS='signs-img-v1'; // תמונות שאלות התאוריה – כולן יורדות כבר בכניסה הראשונה
const TQ_IMG=["0012","0018","0046","0079","0081","0082","0084","0085","0094","0101","0102","0103","0105","0106","0108","0110","0111","0112","0113","0114","0115","0116","0132","0138","0139","0142","0144","0147","0148","0154","0155","0158","0160","0162","0172","0176","0179","0180","0182","0183","0185","0187","0188","0190","0193","0196","0197","0205","0207","0208","0210","0211","0214","0225","0227","0231","0242","0280"];
const BASE=self.registration.scope.replace(/signs$/,'');
const PAGE=BASE+'signs.html',LOGO=BASE+'logo.png';

self.addEventListener('install',e=>{
  e.waitUntil(Promise.all([
    caches.open(CACHE).then(c=>c.addAll([PAGE,LOGO])).catch(()=>{}),
    caches.open(IMGS).then(c=>Promise.all(TQ_IMG.map(i=>{const u=BASE+'tq-img/'+i+'.webp';
      return c.match(u).then(m=>m||fetch(u).then(r=>{if(r.ok)return c.put(u,r);}).catch(()=>{}));})))
  ]));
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
