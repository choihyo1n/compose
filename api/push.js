import webpush from 'web-push'

const pushHosts = new Set(['web.push.apple.com', 'fcm.googleapis.com', 'updates.push.services.mozilla.com'])
const store = '화성반월점'

function validatedSubscription(subscription) {
  if (typeof subscription?.endpoint !== 'string' || subscription.endpoint.length > 2_048) return null
  const { p256dh, auth } = subscription.keys ?? {}
  if (typeof p256dh !== 'string' || !/^[\w-]{87}$/.test(p256dh)) return null
  if (typeof auth !== 'string' || !/^[\w-]{22}$/.test(auth)) return null

  try {
    const endpoint = new URL(subscription.endpoint)
    if (endpoint.protocol !== 'https:' || !pushHosts.has(endpoint.host)
        || endpoint.username || endpoint.password || endpoint.hash) return null
    return { endpoint: endpoint.href, keys: { p256dh, auth } }
  } catch {
    return null
  }
}

function content(kind, pickup) {
  if (kind === 'accepted') {
    return { kind, title: '주문이 접수되었어요.', body: `${store}에서 주문을 확인하고 있어요.` }
  }
  if (kind === 'making' && typeof pickup === 'string' && /^([01]?\d|2[0-3])시 [0-5]\d분$/.test(pickup)) {
    return { kind, title: '고객님의 메뉴를 준비하고 있을게요.', body: `${pickup}에 ${store}에서 만나요.` }
  }
  return null
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const { VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, VAPID_SUBJECT: subject } = process.env
  if (!publicKey || !privateKey || !subject) return res.status(503).json({ error: 'push_unconfigured' })
  if (req.method === 'GET') return res.status(200).json({ publicKey })
  if (req.method !== 'POST') return res.status(405).end()
  if (req.headers.origin !== `https://${req.headers.host}`) return res.status(403).end()
  if (!req.headers['content-type']?.startsWith('application/json')) return res.status(415).end()

  const { subscription, kind, pickup } = req.body ?? {}
  const receiver = validatedSubscription(subscription)
  const message = content(kind, pickup)
  if (!receiver || !message) return res.status(400).end()

  try {
    await webpush.sendNotification(receiver, JSON.stringify(message), {
      vapidDetails: { subject, publicKey, privateKey },
      TTL: 15,
      urgency: 'high',
      timeout: 5_000,
    })
    return res.status(204).end()
  } catch {
    return res.status(502).json({ error: 'push_delivery_failed' })
  }
}
