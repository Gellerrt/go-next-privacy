'use strict';
const prefix='litera-app-'+self.registration.scope+'-';
const version=prefix+'03';
const root=new URL('./',self.location.href);
const files=["hero.jpg","a5.jpg","a6.jpg","a7.jpg","a8.jpg","a9.jpg","a10.jpg","a11.jpg","books.js","manifest.webmanifest","litera-180.png","litera-192.png","litera-512.png","litera.js","index.html","style.css","music.js","three/index.html","three/score.js","three/edition.css","three/edition.js","three/story.js","three/p1.jpg","three/p2.jpg","three/p3.jpg","three/p4.jpg","three/p5.jpg","three/p6.jpg","three/p7.jpg","three/p8.jpg","three/p9.jpg","three/p10.jpg","three/p11.jpg","three/p12.jpg","three/p13.jpg","three/p14.jpg","three/p15.jpg","three/p16.jpg","three/p17.jpg","three/p18.jpg","three/p19.jpg","three/p20.jpg","three/p21.jpg","innsmouth/index.html","innsmouth/edition.js","innsmouth/story.js","innsmouth/edition.css","innsmouth/score.js","innsmouth/p1.jpg","innsmouth/p2.jpg","innsmouth/p3.jpg","innsmouth/p4.jpg","innsmouth/p5.jpg","innsmouth/p6.jpg","innsmouth/p7.jpg","innsmouth/p8.jpg","innsmouth/p9.jpg","innsmouth/p10.jpg","innsmouth/p11.jpg","innsmouth/p12.jpg","innsmouth/p13.jpg","innsmouth/p14.jpg","innsmouth/p15.jpg","innsmouth/p16.jpg","innsmouth/p17.jpg","innsmouth/p18.jpg","innsmouth/p19.jpg","innsmouth/p20.jpg","innsmouth/p21.jpg","innsmouth/p22.jpg","innsmouth/p23.jpg","innsmouth/p24.jpg","innsmouth/p25.jpg","innsmouth/p26.jpg","innsmouth/p27.jpg","innsmouth/p28.jpg","innsmouth/p29.jpg","innsmouth/p30.jpg","innsmouth/p31.jpg","innsmouth/p32.jpg"];
const urls=files.map(name=>new URL(name,root).href);
self.addEventListener('install',e=>{
 e.waitUntil((async()=>{
  const cache=await caches.open(version);
  await cache.addAll(urls.map(href=>new Request(href,{cache:'reload'})));
  await self.skipWaiting()
 })())
});
self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)));
  await self.clients.claim()
 })())
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return;
 url.hash='';url.search='';
 let href=url.href===root.href?new URL('index.html',root).href:url.href;
 if(href===root.href+'three/'||href===root.href+'innsmouth/')href+='index.html';
 if(!urls.includes(href))return;
 e.respondWith(caches.open(version).then(c=>c.match(href)).then(hit=>hit||fetch(e.request)).catch(()=>fetch(e.request)))
});
