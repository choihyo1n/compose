let registration

export function canUsePush() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

function registerWorker() {
  registration ??= navigator.serviceWorker.register('/sw.js')
    .then(() => navigator.serviceWorker.ready)
    .catch(error => {
      registration = null
      throw error
    })
  return registration
}

export function preparePush() {
  if (canUsePush()) registerWorker().catch(() => {})
}

export async function enablePush() {
  if (!canUsePush()) {
    throw new Error('아이폰 홈 화면에 앱을 추가한 뒤 그 아이콘에서 열어 주세요.')
  }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    throw new Error('기기의 알림 허용이 필요해요.')
  }

  const worker = await registerWorker()
  const current = await worker.pushManager.getSubscription()
  if (current) return

  const response = await fetch('/api/push', { cache: 'no-store' })
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('검수용 배포 주소에 웹 푸시 설정이 필요해요.')
  }
  const { publicKey } = await response.json()
  await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey })
}

export async function sendPush(kind, pickup, storeId) {
  if (!canUsePush() || Notification.permission !== 'granted') return 'unavailable'
  try {
    const worker = await registerWorker()
    const subscription = await worker.pushManager.getSubscription()
    if (!subscription) return 'unavailable'
    const response = await fetch('/api/push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, pickup, storeId, subscription }),
      keepalive: true,
    })
    return response.ok ? 'sent' : 'failed'
  } catch {
    return 'failed'
  }
}
