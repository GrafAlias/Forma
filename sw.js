const V='forma-v10';
const CORE=['./','index.html','app.js','products.js','anim.js','zxing.min.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Свої файли: спершу мережа (щоб оновлення приходили одразу), без інтернету — з кешу.
// Шрифти: з кешу, оновлюються у фоні.
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  const font=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(u.origin!==location.origin&&!font)return;
  if(font){
    e.respondWith(caches.open(V).then(async c=>{
      const hit=await c.match(r);
      const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>null);
      if(hit){e.waitUntil(net);return hit}
      return (await net)||new Response('',{status:504});
    }));
    return;
  }
  const nav=r.mode==='navigate';
  const ck=nav?'index.html':u.pathname.split('/').pop()||'index.html';
  e.respondWith(caches.open(V).then(async c=>{
    const net=fetch(u.origin+u.pathname,{cache:'no-cache'}).then(res=>{if(res&&res.ok)c.put(ck,res.clone());return res});
    const slow=new Promise(res=>setTimeout(res,3500,null));
    try{const res=await Promise.race([net,slow]);if(res&&res.ok)return res}catch(err){}
    const hit=await c.match(ck);
    if(hit){net.catch(()=>{});return hit}
    try{return await net}catch(err){return new Response('',{status:504})}
  }));
});
