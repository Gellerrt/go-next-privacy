'use strict';
const prefix='litera-app-'+self.registration.scope+'-';
const version=prefix+'02';
const root=new URL('./',self.location.href);
const files=["hero.jpg","a5.jpg","a6.jpg","a7.jpg","a8.jpg","a9.jpg","a10.jpg","a11.jpg","books.js","manifest.webmanifest","litera-180.png","litera-192.png","litera-512.png","litera.js","index.html","style.css","music.js","three/index.html","three/score.js","three/edition.css","three/edition.js","three/story.js","three/p1.jpg","three/p2.jpg","three/p3.jpg","three/p4.jpg","three/p5.jpg","three/p6.jpg","three/p7.jpg","three/p8.jpg","three/p9.jpg","three/p10.jpg","three/p11.jpg","three/p12.jpg","three/p13.jpg","three/p14.jpg","three/p15.jpg","three/p16.jpg","three/p17.jpg","three/p18.jpg","three/p19.jpg","three/p20.jpg","three/p21.jpg"];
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
 if(href===root.href+'three/')href+='index.html';
 if(!urls.includes(href))return;
 e.respondWith(caches.open(version).then(c=>c.match(href)).then(hit=>hit||fetch(e.request)).catch(()=>fetch(e.request)))
});
