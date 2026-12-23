const cachePrefix = 'groundwork-course-';
// Bump the version whenever a cached course file changes.
const cacheName = `${cachePrefix}v9`;
const scope = self.registration.scope;
const scopePath = new URL(scope).pathname;
const coursePage = new URL('index.html', scope).href;
const coursePath = new URL(coursePage).pathname;
const manifestUrl = new URL('manifest.webmanifest', scope).href;
const labsMediaUrl = new URL('labs/offline-media.json',scope).href;

async function downloadCourse() {
  const [page, manifest, labsMedia] = await Promise.all([
    fetch(coursePage, { cache: 'reload' }),
    fetch(manifestUrl, { cache: 'reload' }),
    fetch(labsMediaUrl,{cache:'reload'}),
  ]);
  if (!page.ok || !manifest.ok || !labsMedia.ok) throw new Error('Could not download Groundwork');

  const html = await page.clone().text();
  const { icons } = await manifest.clone().json();
  const assets = new Set([
    ...Array.from(html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g), ([, url]) => url),
    ...icons.map(({ src }) => src),
    ...await labsMedia.json(),
  ].map((url) => new URL(url, scope).href));
  assets.delete(manifestUrl);

  const cache = await caches.open(cacheName);
  const requests = Array.from(assets, (url) => new Request(url, { cache: 'reload' }));
  for (let offset = 0; offset < requests.length; offset += 12) {
    await cache.addAll(requests.slice(offset, offset + 12));
  }
  await cache.put(manifestUrl, manifest);
  await cache.put(coursePage, page);
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    await downloadCourse();
    // Versions 4 and 5 shipped without a control for activating a waiting worker.
    if (self.registration.active) {
      const cachesOnDevice = await caches.keys();
      if (cachesOnDevice.includes(cachePrefix+'v4') || cachesOnDevice.includes(cachePrefix+'v5')) {
        await self.skipWaiting();
      }
    }
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith(scopePath+'api/')) return;

  // Anchor and query links still open the single-page course in airplane mode.
  const key = request.mode === 'navigate' && (url.pathname === scopePath || url.pathname === coursePath)
    ? coursePage
    : request;
  event.respondWith((async () => {
    const cached = await caches.match(key, { cacheName });
    return cached || fetch(request);
  })());
});
