import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Search, ShoppingBag, Trash2 } from 'lucide-react'
import { BottomNav, Header } from './chrome'
import { Home, OrderCard, OrderToast } from './home'
import { Bag, Catalog, CatalogFooter, Checkout, Detail, History, Product } from './order-screens'
import { Alerts, Faq, More } from './support'
import { Facilitator } from './facilitator'
import { preparePush, sendPush } from './push'
import { StorePicker } from './store-picker'
import { getStore, studyStore } from './stores'
import {
  ACCEPT_AFTER, newSession, PRICE, PUSH_LEAD, pushTime, record,
  restoreSession, saveSession, TOAST_DURATION,
} from './session'
import './styles.css'

const titles = {
  home: '홈',
  more: '더보기',
  stores: '매장 선택',
  menu: '상품리스트',
  catalogSearch: '상품 검색',
  product: '상품 상세',
  bag: '장바구니',
  checkout: '결제',
  history: '주문내역',
  detail: '주문내역 상세',
  faq: '자주 묻는 질문',
  alerts: '알림',
  facilitator: '진행자',
}

function readRoute() {
  const fragment = window.location.hash.slice(2)
  return Object.hasOwn(titles, fragment) ? fragment : 'home'
}

function urlFor(route) {
  return route === 'home' ? window.location.href.split('#')[0] : `#/${route}`
}

function App() {
  const [route, setRoute] = useState(readRoute)
  const routeRef = useRef(route)
  const [session, setSession] = useState(restoreSession)
  const sessionRef = useRef(session)
  const [toast, setToast] = useState(false)
  const [homeScroll, setHomeScroll] = useState(0)
  const [method, setMethod] = useState('간편 결제')
  const [hasItem, setHasItem] = useState(false)
  const [catalogTab, setCatalogTab] = useState('추천메뉴')
  const scrollRef = useRef(null)
  const positions = useRef({})
  const loggedRoute = useRef(null)
  const backCause = useRef(null)

  const order = session.order
  const orderId = order?.id
  const deadline = order?.deadline
  const status = order?.status
  const stampAt = session.task === 1 ? order?.paidAt : undefined
  const hasAlert = Boolean(stampAt || status === 'making')
  const unread = hasAlert && !order.alertRead && !order.alertsDismissed
  const pickingStore = route === 'stores'
  const view = pickingStore ? history.state?.pickerOrigin ?? 'home' : route
  const hasTabs = view === 'home' || view === 'more'
  const catalogStore = getStore(history.state?.storeId)

  function log(name, details = {}) {
    const current = sessionRef.current
    record(current, name, {
      route: routeRef.current,
      order_state: current.order?.status ?? 'none',
      ...details,
    })
  }

  function update(next) {
    sessionRef.current = next
    saveSession(next)
    setSession(next)
  }

  function setScreen(next, cause) {
    if (routeRef.current === next) return
    if (scrollRef.current && routeRef.current !== 'stores') positions.current[routeRef.current] = scrollRef.current.scrollTop
    log('screen_navigation', { target: next, cause })
    routeRef.current = next
    setRoute(next)
  }

  function go(next, { replace = false, cause = 'app', storeId = history.state?.storeId } = {}) {
    const screen = next === 'detail' && !sessionRef.current.order ? 'history' : next
    if (screen === routeRef.current) return
    const index = history.state?.studyIndex ?? 0
    const nextHistory = { studyIndex: replace ? index : index + 1, storeId }
    if (screen === 'stores') nextHistory.pickerOrigin = routeRef.current
    history[replace ? 'replaceState' : 'pushState'](nextHistory, '', urlFor(screen))
    setScreen(screen, cause)
  }

  function closeStorePicker() {
    if (history.state?.pickerOrigin === 'menu') go('menu', { replace: true })
    else back()
  }

  function selectStore(store) {
    setCatalogTab('추천메뉴')
    go('menu', { replace: true, cause: 'store-selected', storeId: store.id })
  }

  function back() {
    if ((history.state?.studyIndex ?? 0) > 0) {
      backCause.current = 'app-back'
      history.back()
    } else {
      go('home', { replace: true, cause: 'app-back' })
    }
  }

  function openControls() {
    go('facilitator', { cause: 'facilitator' })
  }

  useEffect(() => {
    if (history.state?.studyIndex === undefined) history.replaceState({ studyIndex: 0 }, '')
    function onPop() {
      const screen = readRoute()
      const cause = backCause.current ?? 'browser-history'
      backCause.current = null
      setScreen(screen === 'detail' && !sessionRef.current.order ? 'history' : screen, cause)
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', onPop)
    preparePush()
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('hashchange', onPop)
    }
  }, [])

  useLayoutEffect(() => {
    scrollRef.current.scrollTop = positions.current[view] ?? 0
    if (view === 'home') setHomeScroll(scrollRef.current.scrollTop)
  }, [route])

  useEffect(() => {
    const key = `${session.runId}:${route}`
    if (loggedRoute.current !== key) {
      loggedRoute.current = key
      log('screen_view')
    }
    if (route === 'alerts' && unread) {
      const current = sessionRef.current
      update({ ...current, order: { ...current.order, alertRead: true } })
    }
  }, [route, session.runId, unread])

  useEffect(() => {
    if (!toast) return
    const run = sessionRef.current
    if (route === 'home') log('order_toast_shown')
    const hide = window.setTimeout(() => {
      setToast(false)
      record(run, 'order_toast_expired')
    }, TOAST_DURATION)
    return () => window.clearTimeout(hide)
  }, [toast])

  function dispatchPush(kind, run) {
    record(run, 'push_requested', { kind, route: routeRef.current })
    void sendPush(kind, pushTime(run.order), run.order.storeId).then(result => record(run, 'push_request_result', { kind, result }))
  }

  useEffect(() => {
    if (!deadline || status !== 'pending') return

    function announce() {
      const current = sessionRef.current
      if (current.order?.id !== orderId || current.order.status !== 'pending' || current.order.pushRequestedAt) return
      const next = { ...current, order: { ...current.order, pushRequestedAt: Date.now() } }
      update(next)
      dispatchPush('making', next)
    }

    function advance() {
      const current = sessionRef.current
      if (current.order?.id !== orderId || current.order.status !== 'pending') return
      const now = Date.now()
      if (now < deadline) return
      if (!current.order.pushRequestedAt && now - deadline <= 15_000) announce()
      const latest = sessionRef.current
      update({
        ...latest,
        order: { ...latest.order, status: 'making', makingAt: deadline, alertRead: routeRef.current === 'alerts' },
      })
      log('order_state_changed', { previous: 'pending', next: 'making', transition_lag_ms: now - deadline })
    }

    function reconcile() {
      const now = Date.now()
      if (now >= deadline) advance()
      else if (now >= deadline - PUSH_LEAD) announce()
    }

    const alertTimer = window.setTimeout(reconcile, Math.max(0, deadline - PUSH_LEAD - Date.now()))
    const stateTimer = window.setTimeout(reconcile, Math.max(0, deadline - Date.now()))
    document.addEventListener('visibilitychange', reconcile)
    window.addEventListener('pageshow', reconcile)
    return () => {
      window.clearTimeout(alertTimer)
      window.clearTimeout(stateTimer)
      document.removeEventListener('visibilitychange', reconcile)
      window.removeEventListener('pageshow', reconcile)
    }
  }, [orderId, deadline, status])

  function pay() {
    const current = sessionRef.current
    if (current.order) {
      go('home', { replace: true })
      return
    }
    const paidAt = Date.now()
    const next = {
      ...current,
      order: {
        id: crypto.randomUUID(),
        status: 'pending',
        paidAt,
        deadline: current.task === 2 ? paidAt + ACCEPT_AFTER : null,
        method,
        storeId: catalogStore.id,
      },
    }
    update(next)
    log('mock_payment_completed', { status: 'pending' })
    setHasItem(false)
    positions.current.home = 0
    go('home', { replace: true, cause: 'payment' })
    setToast(true)
    dispatchPush('accepted', next)
  }

  function begin(options) {
    const previous = sessionRef.current
    record(previous, 'task_ended', { reason: 'new_task' })
    const next = newSession(options)
    if (previous.participant === next.participant && previous.task === 1 && next.task === 2 && previous.studySessionId) {
      next.studySessionId = previous.studySessionId
    }
    update(next)
    record(next, 'task_started')
    positions.current = {}
    setToast(false)
    setHomeScroll(0)
    setHasItem(false)
    setCatalogTab('추천메뉴')
    setMethod('간편 결제')
    history.replaceState({ studyIndex: 0, storeId: studyStore.id }, '', urlFor('checkout'))
    setScreen('checkout', 'facilitator-start')
  }

  function finish() {
    const current = sessionRef.current
    log('task_ended', { reason: 'test_end' })
    log('test_ended')
    update({ ...current, consent: false, order: null })
    setToast(false)
  }

  function dismissAlerts() {
    if (!hasAlert) return
    const current = sessionRef.current
    update({ ...current, order: { ...current.order, alertsDismissed: true } })
  }

  function cancel() {
    log('cancel_button_pressed', { order_preserved: true })
  }

  function logClick(event) {
    const control = event.target.closest('button[data-action]')
    if (control && routeRef.current !== 'facilitator') log('ui_clicked', { target: control.dataset.action })
  }

  const screen = {
    home: <Home order={order} go={go} toast={toast && session.task === 2} />,
    more: <More go={go} />,
    menu: <Catalog go={go} tab={catalogTab} setTab={setCatalogTab} store={catalogStore} />,
    catalogSearch: <Catalog go={go} search store={catalogStore} />,
    product: <Product go={go} addToBag={() => setHasItem(true)} />,
    bag: <Bag go={go} hasItem={hasItem} store={catalogStore} />,
    checkout: <Checkout method={method} setMethod={setMethod} store={catalogStore} />,
    history: <History order={order} go={go} cancel={cancel} />,
    detail: <Detail order={order} cancel={cancel} />,
    faq: <Faq record={log} />,
    alerts: <Alerts order={order} go={go} stampAt={stampAt} />,
    facilitator: <Facilitator session={session} begin={begin} finish={finish} leave={back} />,
  }[view]
  const actions = {
    menu: [
      { label: '검색', icon: Search, onClick: () => go('catalogSearch') },
      { label: '장바구니', icon: ShoppingBag, onClick: () => go('bag') },
    ],
    alerts: [{ label: '전체 삭제', icon: Trash2, onClick: dismissAlerts }],
  }

  return (
    <div className="app" onClickCapture={logClick}>
      <div className="app-view" inert={pickingStore || undefined}>
        <Header route={view} back={back} go={go} openControls={openControls} unread={unread} details={{ title: titles[view], actions: actions[view] }} />
        <main ref={scrollRef} onScroll={view === 'home' ? event => setHomeScroll(event.currentTarget.scrollTop) : undefined}>
          {screen}
        </main>
        {route === 'home' && toast && session.task === 1 && <OrderToast />}
        {view === 'home' && order && homeScroll > 440 && (
          <div className="compact-home-order"><OrderCard order={order} compact onOpen={() => go('detail')} /></div>
        )}
        {hasTabs && <BottomNav go={go} route={view} />}
        {view === 'menu' && <CatalogFooter store={catalogStore} changeStore={() => go('stores', { replace: true })} />}
        {view === 'checkout' && <div className="payment-footer"><button className="primary" type="button" data-action="결제하기" onClick={pay}>{PRICE} 결제하기</button></div>}
      </div>
      {pickingStore && <StorePicker close={closeStorePicker} choose={selectStore} />}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
