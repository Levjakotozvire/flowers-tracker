// Service Worker — checks flower reminder on activation and periodically
const STORAGE_KEY = 'flowerTracker_v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

// Called from the page via postMessage
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'CHECK_REMINDER') {
    checkAndNotify(e.data.payload);
  }
});

// Periodic background sync (Chrome only, requires HTTPS or localhost)
self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'flower-reminder') {
    e.waitUntil(checkFromStorage());
  }
});

async function checkFromStorage() {
  // Read data passed by the page via cache (SW can't access localStorage)
  const cache = await caches.open('flower-data-v1');
  const res = await cache.match('/flower-data');
  if (!res) return;
  const payload = await res.json();
  checkAndNotify(payload);
}

function checkAndNotify({ daysAgo, interval, remindDaysBefore, lastFlowerType }) {
  const daysUntil = interval - daysAgo;

  if (daysUntil <= remindDaysBefore && daysUntil > 0) {
    self.registration.showNotification('🌸 Time to buy flowers!', {
      body: `Only ${daysUntil} day${daysUntil !== 1 ? 's' : ''} left — your GF deserves them!`,
      icon: '/flowers-tracker/icon.png',
      badge: '/flowers-tracker/icon.png',
      tag: 'flower-reminder',
      renotify: false,
    });
  } else if (daysUntil <= 0) {
    self.registration.showNotification('🌹 Overdue! Buy flowers today!', {
      body: `It's been ${daysAgo} day${daysAgo !== 1 ? 's' : ''} since you last bought flowers.`,
      tag: 'flower-reminder',
      renotify: false,
    });
  }
}
