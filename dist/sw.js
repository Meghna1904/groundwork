const cachePrefix = 'groundwork-course-';
// Bump the version whenever a cached course file changes.
const cacheName = `${cachePrefix}v4`;
const scope = self.registration.scope;
const scopePath = new URL(scope).pathname;
const coursePage = new URL('index.html', scope).href;
const coursePath = new URL(coursePage).pathname;
const manifestUrl = new URL('manifest.webmanifest', scope).href;
const labsMediaUrl = new URL('labs/snip-offline-media.json', scope).href;

async function downloadCourse() {
  const [page, manifest, labsMedia] = await Promise.all([
    fetch(coursePage, { cache: 'reload' }),
    fetch(manifestUrl, { cache: 'reload' }),
    fetch(labsMediaUrl, { cache: 'reload' }),
  ]);
  if (!page.ok || !manifest.ok || !labsMedia.ok) throw new Error('Could not download Groundwork');

  const html = await page.clone().text();
  const { icons } = await manifest.clone().json();
  const assets = new Set([
    ...Array.from(html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g), ([, url]) => url),
    ...icons.map(({ src }) => src),
    ...await labsMedia.clone().json(),
  ].map((url) => new URL(url, scope).href));
  assets.delete(manifestUrl);

  const cache = await caches.open(cacheName);
  await cache.addAll(Array.from(assets, (url) => new Request(url, { cache: 'reload' })));
  await cache.put(manifestUrl, manifest);
  await cache.put(labsMediaUrl, labsMedia);
  await cache.put(coursePage, page);
}

self.addEventListener('install', (event) => {
  event.waitUntil(downloadCourse());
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

  // Anchor and query links still open the single-page course in airplane mode.
  const key = request.mode === 'navigate' && (url.pathname === scopePath || url.pathname === coursePath)
    ? coursePage
    : request;
  event.respondWith((async () => {
    const cached = await caches.match(key, { cacheName });
    return cached || fetch(request);
  })());
});
