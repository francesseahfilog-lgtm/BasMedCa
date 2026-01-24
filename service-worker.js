// Add this function to your existing service worker
self.addEventListener('notificationclick', event => {
  event.notification.close();
  
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(windowClients => {
      // Check if there's already a window open
      for (let client of windowClients) {
        if (client.url === self.location.origin + '/BasMedCa/' && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Open a new window if none exists
      if (clients.openWindow) {
        return clients.openWindow('/BasMedCa/');
      }
    })
  );
});
