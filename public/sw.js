// Minimal service worker so the web app can be installed.
// It intentionally does not cache, which keeps updates instant.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
