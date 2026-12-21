const C='home-2',F=['./','config.js','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='share').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function share(r){
  const d=await r.formData(),c=await caches.open('share');for(const k of await c.keys())await c.delete(k);
  const f=d.getAll('img').filter(x=>x&&x.size).slice(0,6),t=['text','url'].map(k=>d.get(k)).filter(Boolean).join('\n');
  for(let i=0;i<f.length;i++)await c.put('shared/'+i,new Response(f[i]));
  if(t)await c.put('shared/text',new Response(t));
  return Response.redirect('./#share',303);
}
// מציגים מיד מהטלפון ומעדכנים ברקע לפתיחה הבאה
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),own=u.origin===location.origin,cdn=u.hostname==='cdn.jsdelivr.net';
  if(own&&e.request.method==='POST'&&u.pathname.endsWith('/share')){e.respondWith(share(e.request));return}
  if(e.request.method!=='GET'||!(own||cdn||/^fonts\./.test(u.hostname)))return;
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:own});
    if(hit&&cdn)return hit;
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
