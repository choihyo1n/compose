export const ORDER_NUMBER = '555429076번'
export const STORE = '화성반월점'
export const PRODUCT = '아이스 아메리카노'
export const PRICE = '1,800원'
export const ACCEPT_AFTER = 60_000
export const PUSH_LEAD = 1_000
export const TOAST_DURATION = 4_000

const SESSION_KEY = 'compose-study-session-v1'
const EVENTS_KEY = 'compose-study-events-v1'
const token = import.meta.env.VITE_MIXPANEL_TOKEN
const analyticsHost = import.meta.env.VITE_MIXPANEL_HOST || 'https://api-js.mixpanel.com'

const analytics = token ? import('mixpanel-browser').then(({ default: mixpanel }) => {
  mixpanel.init(token, {
    api_host: analyticsHost,
    autocapture: false,
    track_pageview: false,
    disable_persistence: true,
    ip: false,
    record_sessions_percent: 0,
  })
  return mixpanel
}).catch(() => null) : null

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function newSession({ participant = 'P01', task = 1, consent = false } = {}) {
  return {
    participant,
    task,
    consent,
    runId: crypto.randomUUID(),
    studySessionId: crypto.randomUUID(),
    order: null,
    startedAt: Date.now(),
  }
}

export function restoreSession() {
  return read(SESSION_KEY, null) ?? newSession()
}

export function saveSession(session) {
  return write(SESSION_KEY, session)
}

export function readEvents() {
  return read(EVENTS_KEY, [])
}

export function record(session, name, details = {}) {
  if (!session.consent) return
  const event = {
    ...details,
    name,
    $insert_id: crypto.randomUUID(),
    distinct_id: session.participant,
    run_id: session.runId,
    study_session_id: session.studySessionId,
    task: session.task,
    at: new Date().toISOString(),
    build: import.meta.env.VITE_BUILD_ID || '0.1.0',
  }
  const entries = readEvents()
  entries.push(event)
  write(EVENTS_KEY, entries.slice(-2_000))
  void analytics?.then(client => client?.track(name, event)).catch(() => {})
}

export function timeOf(timestamp) {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(timestamp)
}

export function dateOf(timestamp) {
  const date = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(timestamp)
  const parts = Object.fromEntries(date.map(({ type, value }) => [type, value]))
  return `${parts.year}.${parts.month}.${parts.day}`
}

export function pickupTime(order) {
  return timeOf(order.paidAt + 5 * 60_000)
}

export function pushTime(order) {
  const [hour, minute] = pickupTime(order).split(':')
  return `${Number(hour)}시 ${minute}분`
}
