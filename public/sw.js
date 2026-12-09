self.addEventListener('push', event => {
  if (!event.data) return
  const { title, body, kind } = event.data.json()
  event.waitUntil(self.registration.showNotification(title, {
    body,
    icon: '/assets/compose-icon-192.png',
    tag: `compose-study-${kind}`,
  }))
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
})
