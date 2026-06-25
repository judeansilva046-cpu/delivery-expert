/**
 * Service Worker for Delivery Expert PWA
 * Handles offline caching, background sync, and push notifications
 * Task #28: PWA Implementation
 */

declare const self: ServiceWorkerGlobalScope

const CACHE_VERSION = 'v1'
const CACHE_NAME = `delivery-expert-${CACHE_VERSION}`
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/favicon.ico',
  '/offline.html',
]

/**
 * Install event - cache static assets
 */
self.addEventListener('install', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[ServiceWorker] Caching static assets')
      return cache.addAll(STATIC_ASSETS)
    })
  )
  self.skipWaiting()
})

/**
 * Activate event - cleanup old caches
 */
self.addEventListener('activate', (event: ExtendableEvent) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name.startsWith('delivery-expert-') && name !== CACHE_NAME)
          .map((name) => {
            console.log('[ServiceWorker] Deleting old cache:', name)
            return caches.delete(name)
          })
      )
    })
  )
  self.clients.claim()
})

/**
 * Fetch event - network-first strategy with fallback
 */
self.addEventListener('fetch', (event: FetchEvent) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return
  }

  // Skip external requests and APIs
  if (!url.origin.includes(self.location.origin)) {
    return
  }

  // API calls - network-first with cache fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request))
    return
  }

  // Static assets - cache-first strategy
  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request))
    return
  }

  // HTML pages - network-first with offline fallback
  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(networkFirstWithFallback(request))
    return
  }

  // Default - network-first
  event.respondWith(networkFirst(request))
})

/**
 * Message event - handle messages from clients
 */
self.addEventListener('message', (event: ExtendableMessageEvent) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }

  if (event.data?.type === 'CLEAR_CACHE') {
    caches.delete(CACHE_NAME).then(() => {
      event.ports[0].postMessage({ success: true })
    })
  }

  if (event.data?.type === 'CACHE_URLS') {
    const urls = event.data.urls as string[]
    caches.open(CACHE_NAME).then((cache) => {
      cache.addAll(urls)
    })
  }
})

/**
 * Push notification event
 */
self.addEventListener('push', (event: PushEvent) => {
  const data = event.data?.json()
  const title = data?.title || 'Delivery Expert'
  const options = {
    body: data?.body,
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    tag: data?.tag || 'notification',
    requireInteraction: data?.requireInteraction || false,
    data: data?.data,
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

/**
 * Notification click event
 */
self.addEventListener('notificationclick', (event: NotificationEvent) => {
  const { notification, action } = event
  const data = notification.data

  notification.close()

  if (data?.url) {
    event.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
        // Check if window is already open
        for (const client of clients) {
          if (client.url === data.url && 'focus' in client) {
            return client.focus()
          }
        }
        // Open new window if not already open
        if (self.clients.openWindow) {
          return self.clients.openWindow(data.url)
        }
      })
    )
  }
})

/**
 * Background sync for failed requests
 */
self.addEventListener('sync', (event: any) => {
  if (event.tag === 'sync-requests') {
    event.waitUntil(syncFailedRequests())
  }
})

/**
 * Cache-first strategy: return from cache, fallback to network
 */
async function cacheFirst(request: Request): Promise<Response> {
  try {
    const cached = await caches.match(request)
    if (cached) {
      return cached
    }

    const response = await fetch(request)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    // Cache successful responses
    const cache = await caches.open(CACHE_NAME)
    cache.put(request, response.clone())

    return response
  } catch (error) {
    console.error('[ServiceWorker] Cache-first failed:', error)
    // Return offline page for failed requests
    const cached = await caches.match('/offline.html')
    if (cached) {
      return cached
    }
    return new Response('Offline - Application unavailable', { status: 503 })
  }
}

/**
 * Network-first strategy: try network, fallback to cache
 */
async function networkFirst(request: Request): Promise<Response> {
  try {
    const response = await fetch(request)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    // Cache successful responses
    const cache = await caches.open(CACHE_NAME)
    cache.put(request, response.clone())

    return response
  } catch (error) {
    console.error('[ServiceWorker] Network-first failed:', error)
    const cached = await caches.match(request)
    if (cached) {
      return cached
    }
    return new Response(JSON.stringify({ error: 'Network unavailable' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

/**
 * Network-first with offline fallback
 */
async function networkFirstWithFallback(request: Request): Promise<Response> {
  try {
    const response = await fetch(request)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    // Cache successful responses
    const cache = await caches.open(CACHE_NAME)
    cache.put(request, response.clone())

    return response
  } catch (error) {
    console.error('[ServiceWorker] Network-first with fallback failed:', error)
    const cached = await caches.match(request)
    if (cached) {
      return cached
    }
    const offlineResponse = await caches.match('/offline.html')
    if (offlineResponse) {
      return offlineResponse
    }
    return new Response('Offline', { status: 503 })
  }
}

/**
 * Sync failed requests (background sync)
 */
async function syncFailedRequests(): Promise<void> {
  try {
    const cache = await caches.open(CACHE_NAME)
    const requests = await cache.keys()

    for (const request of requests) {
      if (request.method === 'POST' || request.method === 'PUT') {
        try {
          const response = await fetch(request)
          if (response.ok) {
            // Remove from cache after successful sync
            cache.delete(request)
          }
        } catch (error) {
          console.error('[ServiceWorker] Sync failed:', error)
        }
      }
    }
  } catch (error) {
    console.error('[ServiceWorker] Background sync error:', error)
  }
}

/**
 * Check if URL is a static asset
 */
function isStaticAsset(pathname: string): boolean {
  return /\.(js|css|png|jpg|jpeg|svg|gif|webp|woff|woff2|ttf|eot)$/.test(pathname)
}
