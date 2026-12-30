// TapScore：一度開いたら、電波がなくてもアプリを開き直せるようにする（サーバー不要・GitHub Pagesのまま）
// ページは「まず通信、だめなら保存してある控え」。通信できるときは常に最新版が出る。
const CACHE='tapscore-v54';
const FILES=['./','./index.html','./app.css','./app.js','./langs.js','./help.html','./en/','./en/index.html','./en/help.html','./en/og.jpg','./data/en/engine.js','./data/en/ui.js','./es/','./es/index.html','./es/help.html','./es/og.jpg','./data/es/engine.js','./data/es/ui.js','./favicon.svg','./apple-touch-icon.png','/shared/series.js','/shared/tokens.v1.css','/shared/storage.v1.js','/shared/datetime.v1.js','/shared/share.v1.js','/shared/qr.v1.js','/shared/popup.v1.js'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
// 同じ github.io を使うほかのアプリ（FormNoteなど）のキャッシュは消さない。TapScoreの古いものだけ
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tapscore-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith(
    fetch(req).then(res=>{
      if(res&&res.ok&&res.type==='basic'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}
      return res;
    // 通信できないときは、TapScore の控え（自分のキャッシュ）の中だけから探す。caches.match は同じドメインのほかのアプリのキャッシュも探すため使わない（§8）
    }).catch(()=>caches.open(CACHE).then(c=>c.match(req,{ignoreSearch:true}).then(r=>r||c.match('./index.html'))))
  );
});
