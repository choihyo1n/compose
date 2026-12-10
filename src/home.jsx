import { ChevronRight, CreditCard, MapPin, RefreshCw, Star, Ticket } from 'lucide-react'
import { logo } from './chrome'
import { ORDER_NUMBER, PRODUCT, pickupTime, timeOf } from './session'
import { getStore, studyStore } from './stores'

export function ProductImage({ className = '' }) {
  return <span className={`product-image ${className}`} aria-hidden="true" />
}

export function OrderToast() {
  return <div className="order-toast" role="status">컴포즈 오더 주문이 완료되었어요.</div>
}

export function Progress({ order }) {
  const making = order.status === 'making'
  const stages = [
    ['접수대기', timeOf(order.paidAt), true, !making],
    ['제조중', making ? timeOf(order.makingAt) : '', making, making],
    ['제조완료', '', false, false],
  ]
  return (
    <span className="progress" role="list" aria-label="주문 진행 상태">
      {stages.map(([label, time, reached, current]) => (
        <span key={label} role="listitem" className={reached ? 'progress-step reached' : 'progress-step'} aria-current={current ? 'step' : undefined}>
          <span className="progress-bar" />
          <span>{label}</span>
          <time>{time}</time>
        </span>
      ))}
    </span>
  )
}

export function OrderCard({ order, onOpen, toast, compact = false }) {
  const making = order.status === 'making'
  const store = getStore(order.storeId)
  return (
    <div className={`order-group ${compact ? 'order-group-compact' : ''}`}>
      <button type="button" className="order-card" data-action="홈 주문 카드" onClick={onOpen}>
        <span className="product-row">
          <ProductImage />
          <span className="order-copy">
            <b className="blue">주문번호 {ORDER_NUMBER}</b>
            <b>{store.name} <span className="service-type">테이크 아웃</span></b>
            <span>{making ? `주문이 접수되어 ${pickupTime(order)}에 준비될 예정이에요.` : '주문을 확인하고 있어요.'}</span>
            {!compact && <span className="muted">{PRODUCT}</span>}
          </span>
        </span>
        {!compact && <Progress order={order} />}
      </button>
      {toast && !compact && <OrderToast />}
    </div>
  )
}

function Hero() {
  return (
    <section className="hero" aria-label="홈 배너">
      <img className="hero-photo" src="/assets/deep-latte.webp" alt="치즈 딥라떼와 클래식 딥라떼" />
      <h2>테스트님</h2>
      <span className="hero-page">3/3</span>
      <div className="benefits">
        <button data-action="스탬프" type="button"><span className="stamp-meter" /><span>스탬프 <b>6</b> /10</span></button>
        <button data-action="쿠폰함" type="button"><Ticket />쿠폰함 <b>0</b></button>
        <button data-action="모바일 상품권" type="button"><CreditCard />모바일 상품권 <b>0</b></button>
      </div>
    </section>
  )
}

function Nearby({ go }) {
  const open = () => go('menu', { storeId: studyStore.id })
  return (
    <section>
      <div className="section-heading">
        <h2>근처 매장을 찾았어요.</h2>
        <button type="button" className="muted" aria-label="근처 매장 더보기" data-action="근처 매장 더보기" onClick={open}>더보기 <ChevronRight /></button>
      </div>
      <div className="nearby-card">
        <button type="button" className="nearby-summary" data-action="근처 매장 카드" onClick={open}>
          <span className="nearby-logo"><img src={logo} alt="" /></span>
          <span className="nearby-details">
            <span className="nearby-name"><b className="blue">{studyStore.name}</b> <span>{studyStore.distance}</span></span>
            <span className="nearby-address"><MapPin />{studyStore.address}</span>
            <span>{studyStore.hours}</span>
          </span>
        </button>
        <button type="button" className="nearby-favorite" aria-label="즐겨찾기" data-action="즐겨찾기"><Star /></button>
        <button type="button" className="nearby-refresh" data-action="근처 매장 새로고침"><RefreshCw /> 새로고침</button>
        <button type="button" className="outline nearby-takeout" data-action="테이크 아웃" onClick={open}>테이크 아웃</button>
      </div>
      <div className="nearby-page" aria-hidden="true"><i /><i /><i /></div>
    </section>
  )
}

function Campaign() {
  return (
    <div className="loyalty-ad">
      <div className="loyalty-message"><span>OK캐쉬백, 엘포인트</span><strong>포인트 적립 찬스!</strong></div>
      <small className="loyalty-label">AD</small>
      <div className="loyalty-art" aria-hidden="true"><span className="coin coin-back" /><span className="coin coin-front">P</span><i /><i /></div>
    </div>
  )
}

export function Home({ order, go, toast }) {
  return (
    <>
      <Hero />
      <div className="main-content home-content">
        {order && <OrderCard order={order} toast={toast} onOpen={() => go('detail')} />}
        <section>
          <h2>빠른 재주문</h2>
          <p className="muted">최근 주문한 메뉴를 빠르게 주문해요</p>
          <button type="button" className="product-row reorder-card" data-action="빠른 재주문" onClick={() => go('product', { storeId: studyStore.id })}>
            <ProductImage />
            <span><span className="blue">{studyStore.name}</span><b>{PRODUCT}</b></span>
          </button>
        </section>
        <Nearby go={go} />
        <Campaign />
        <section><h2>주요 이벤트</h2><img className="home-publicity" src="/assets/autumn-event.webp" alt="주요 이벤트 2,700원" /></section>
        <section><h2>컴포즈 새소식</h2><img className="home-publicity" src="/assets/compose-news.webp" alt="개인정보 처리방침 및 멤버십 서비스 이용약관 등 개정 안내" /></section>
      </div>
    </>
  )
}
