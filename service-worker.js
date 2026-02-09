const CACHE = 'readify-v3';
const ASSETS = [
  '/', 'index.html','explorer.html','tracker.html','recommender.html','flow.html','feedback.html',
  'styles.css','script.js','data.js','manifest.json','favicon.svg',
  'audio/rain.mp3', 'audio/forest.mp3', 'audio/fireplace.mp3', 'audio/ocean.mp3', 'audio/cafe.mp3'
];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e=>{
  e.waitUntil(clients.claim());
});

self.addEventListener('fetch', e=>{
  e.respondWith(caches.match(e.request).then(r=> r || fetch(e.request)));
});
