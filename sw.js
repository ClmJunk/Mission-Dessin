/* Réseau d'abord, mémoire ensuite : une nouvelle version mise en ligne s'affiche sans changer de numéro ici. */
const PREFIX='mission-dessin-',CACHE=PREFIX+'v4';
const FILES=['./','index.html','style.css','data.js','app.js','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
/* On ne supprime que nos anciennes versions : les autres applications du même site gardent les leurs. */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PREFIX)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)cache.put(e.request,r.clone());return r});
    net.catch(()=>{});
    const saved=()=>cache.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?cache.match('index.html'):undefined));
    try{return await Promise.race([net,new Promise((_,no)=>setTimeout(()=>no(new Error('lent')),3000))])}
    catch(_){return (await saved())||net}
  })());
});
