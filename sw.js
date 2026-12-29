const cacheName='tosty-static-v1'
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll([
 '/','/ui/motion.css','/ui/motion.js','/ui/style.css','/ui/drill.css','/ui/grading.css',
 '/ui/tosty.css','/ui/tosty.svg','/ui/pretendard.woff2','/ui/previous-lessons.js','/ui/lessons.js',
 '/ui/glyphs.js','/ui/sessions.js','/ui/grading.js','/ui/drill.js','/ui/growth.js','/ui/app.js',
 '/content/practice/questions.js','/ui/camera.svg'
]))))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin||req.headers.has('Range')||
    !(/^\/(ui|content)\//.test(url.pathname)||url.pathname==='/'))return
 const key=url.pathname
 event.respondWith(fetch(req).then(async r=>{
  if(r.ok&&!url.search&&!key.endsWith('.mp3'))await caches.open(cacheName).then(c=>c.put(key,r.clone())).catch(()=>{})
  return r
 }).catch(()=>caches.match(key)))
})
