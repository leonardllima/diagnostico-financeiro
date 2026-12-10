/* Diagnóstico Financeiro - funciona sem internet.
   Os dados ficam no aparelho (localStorage); aqui só guardamos os arquivos do app. */
const VERSAO='diag-v1';
const ARQS=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSAO).then(c=>c.addAll(ARQS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSAO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  /* login e Google Drive: sempre pela internet, nunca do cache */
  if(/(^|\.)googleapis\.com$|accounts\.google\.com$/.test(u.hostname)&&!/^fonts\./.test(u.hostname))return;
  /* fontes: usa a cópia guardada e atualiza quando der */
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(VERSAO+'-fontes').then(c=>c.match(r).then(m=>{const f=fetch(r).then(n=>{if(n.ok||n.type==='opaque')c.put(r,n.clone());return n}).catch(()=>m);return m||f})));return}
  if(u.origin!==location.origin)return;
  /* página do app: tenta a versão nova na internet; sem internet, usa a guardada */
  if(r.mode==='navigate'||/index\.html$|\/$/.test(u.pathname)){e.respondWith(fetch(r).then(n=>{const c=n.clone();caches.open(VERSAO).then(x=>x.put('index.html',c));return n}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r)));
});
