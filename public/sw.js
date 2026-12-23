// Only the public fallback and its icon belong in this cache.
const prefix = 'teachermarks-offline-'
const version = prefix + '1'
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(['/offline.html', '/icon-192.png'])))
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version).map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      url.pathname.startsWith('/api/') || request.headers.has('authorization')) return
  const navigation = request.mode === 'navigate'
  if (!navigation && url.pathname !== '/icon-192.png') return
  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(version)
    return (await cache.match(navigation ? '/offline.html' : '/icon-192.png')) || Response.error()
  }))
})
