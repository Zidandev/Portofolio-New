// Cleanup worker: removes legacy cache & unregisters itself so iframe fetches never stall.
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .delete('zidane-jar-runtime-v1')
      .catch(() => {})
      .then(() => self.registration.unregister().catch(() => {}))
  );
});
