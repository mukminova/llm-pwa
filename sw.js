const CACHE_NAME = 'llm-pwa-v1';

const PRECACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-192.png',
  '/icons/icon-maskable-512.png',
  '/src/styles/tokens.css',
  '/src/styles/global.css',
  '/src/styles/components.css',
  '/src/app.js',
  '/src/components.js',
  '/src/lib/utils.js',
  '/src/lib/db.js',
  '/src/lib/progress.js',
  '/src/lib/markdown.js',
  '/src/lib/course.js',
  '/src/lib/art.js',
  '/src/views/course.js',
  '/src/views/module.js',
  '/src/views/lesson.js',
  '/src/views/test.js',
  '/src/views/lab.js',
  '/src/views/misc.js',
  '/content/course.json',
  '/content/modules/01/module.json',
  '/content/modules/01/lessons/lesson-01-01.json',
  '/content/modules/01/lessons/lesson-01-01.md',
  '/content/modules/01/lessons/lesson-01-02.json',
  '/content/modules/01/lessons/lesson-01-02.md',
  '/content/modules/01/lessons/lesson-01-03.json',
  '/content/modules/01/lessons/lesson-01-03.md',
  '/content/modules/01/test/test.json',
  '/content/modules/01/lab/lab.json',
  '/content/modules/01/lab/lab.md',
  '/content/modules/01/lab/README.md',
  '/content/modules/01/lab/sample.jsonl',
  '/content/modules/01/lab/starter/ingest.py',
  '/content/modules/01/lab/starter/test_ingest.py',
  '/content/modules/01/lab/reference/ingest.py',
  '/content/modules/01/lab/reference/test_ingest.py',
  '/content/modules/01/lab/reference/reference.md',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/index.html'))),
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request)),
  );
});

