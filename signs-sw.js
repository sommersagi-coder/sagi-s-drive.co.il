// עמוד התמרורים לתלמידים – שומר את העמוד כדי שייפתח גם בלי אינטרנט.
// קובץ הקודים (signs-keys.json) לא נשמר אף פעם, כדי שניתוק תלמיד ייכנס לתוקף מיד כשיש חיבור.
const CACHE='signs-v2';
const IMGS='signs-img-v1'; // תמונות שאלות התאוריה – כולן יורדות כבר בכניסה הראשונה
const TQ_IMG=["0012","0018","0046","0079","0081","0082","0084","0085","0094","0101","0102","0103","0105","0106","0108","0110","0111","0112","0113","0114","0115","0116","0132","0138","0139","0142","0144","0147","0148","0154","0155","0158","0160","0162","0172","0176","0179","0180","0182","0183","0185","0187","0188","0190","0193","0196","0197","0205","0207","0208","0210","0211","0214","0225","0227","0231","0242","0280","0348","0389","0447","0478","0548","0557","0651","0652","0653","0657","0658","0681","0697","0698","0699","0701","0702","0703","0704","0705","0706","0707","0708","0709","0710","0711","0712","0714","0715","0716","0717","0718","0719","0720","0721","0724","0725","0726","0727","0729","0730","0745","0746","0769","0770","0773","0774","0776","0784","0794","0796","0815","0826","0832","0834","0839","0842","0878","0879","0880","0881","0882","0884","0885","0887","0888","0889","0890","0892","0895","0896","0898","0899","0900","0901","0902","0904","0905","0906","0908","0909","0910","0911","0912","0913","0914","0915","0916","0917","0918","0919","0920","0921","0922","0923","0924","0925","0926","0928","0929","0931","0932","0933","0934","0936","0937","0938","0940","0942","0943","0944","0946","0947","0948","0949","0952","0953","0954","0955","0956","0958","0963","0967","0968","0969","0970","0971","0972","0973","0975","0977","0978","0979","0980","0981","0982","0984","0985","0986","1501","1517","1688","1708","1723","1727","1769"];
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
