import { useState } from 'react'
import { ChevronRight, Clipboard, MapPin, Search } from 'lucide-react'
import { ProductImage, Progress } from './home'
import { dateOf, ORDER_NUMBER, pickupTime, PRICE, PRODUCT, timeOf } from './session'
import { getStore } from './stores'

const catalogs = {
  '추천메뉴': [['뱅쇼', '3,800원'], ['토피넛라떼', '3,500원'], ['토피넛카페라떼', '4,000원'], ['고구마무스케이크스무디', '4,500원'], ['카페라떼+레이어티라미수', '6,900원']],
  '커피': [[PRODUCT, PRICE]],
  '우리의 디카페인': [],
  '논커피/과일라떼': [],
}

const yeongtongRecommendations = [
  ['뱅쇼', '3,800원', 'vin-chaud'],
  ['토피넛라떼', '3,500원', 'toffee-latte'],
  ['토피넛카페라떼', '4,000원', 'toffee-cafe-latte'],
  ['고구마무스케이크스무디', '4,500원', 'sweet-potato-smoothie'],
  ['스노우민트초코프라페', '4,500원', 'mint-choco-frappe'],
]

export function Catalog({ go, search = false, tab, setTab, store }) {
  const [query, setQuery] = useState('')
  const menu = store.id === 'yeongtong-station'
    ? { ...catalogs, 추천메뉴: yeongtongRecommendations }
    : catalogs
  const products = search
    ? Object.values(menu).flat().filter(([name]) => name.replaceAll(' ', '').includes(query.replaceAll(' ', '')))
    : menu[tab]

  return (
    <>
      {search ? (
        <label className="search-field catalog-search">
          <Search /><input aria-label="상품 검색" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      ) : (
        <div className="catalog-tabs" aria-label="상품 분류">
          {Object.keys(catalogs).map(name => (
            <button key={name} type="button" aria-pressed={name === tab} data-action={name} onClick={() => setTab(name)}>{name}</button>
          ))}
        </div>
      )}
      <div className="main-content catalog">
        {!search && <h2>{tab}</h2>}
        {products.map(([name, price, photo]) => (
          <button key={name} type="button" className="product-row catalog-row" data-action={name}
            onClick={name === PRODUCT ? () => go('product') : undefined}>
            {name === PRODUCT ? <ProductImage /> : photo
              ? <img className="catalog-image" src={`/assets/menu/${photo}.webp`} alt="" />
              : <span className="catalog-image" aria-hidden="true" />}
            <span><span>{name}</span><strong>{price}</strong></span>
          </button>
        ))}
      </div>
    </>
  )
}

export function CatalogFooter({ store, changeStore }) {
  return (
    <div className="catalog-footer">
      <span>{store.name} <small>테이크아웃</small><span className="distance">{store.distance}</span></span>
      <button type="button" className="outline" data-action="매장 변경" onClick={changeStore}>매장 변경</button>
    </div>
  )
}

export function Product({ go, addToBag }) {
  return (
    <>
      <ProductImage className="product-image-large" />
      <div className="main-content">
        <h2>{PRODUCT}</h2><strong>{PRICE}</strong>
        <section><h2>옵션</h2><label className="option"><input type="radio" name="option" defaultChecked /> 기본</label></section>
        <section className="product-actions">
          <button type="button" className="outline" data-action="장바구니 담기" onClick={() => { addToBag(); go('bag') }}>장바구니 담기</button>
          <button type="button" className="primary" data-action="주문하기" onClick={() => go('checkout')}>주문하기</button>
        </section>
      </div>
    </>
  )
}

function Item() {
  return (
    <div className="product-row product-line">
      <ProductImage />
      <div><b>{PRODUCT}</b><span className="muted">기본</span><b>1개</b></div>
      <strong>{PRICE}</strong>
    </div>
  )
}

export function Bag({ hasItem, go, store }) {
  return (
    <div className="main-content">
      <div className="bordered store-text">{store.name}</div>
      {hasItem && (
        <section>
          <Item />
          <button type="button" className="primary" data-action="장바구니 주문하기" onClick={() => go('checkout')}>주문하기</button>
        </section>
      )}
    </div>
  )
}

export function Checkout({ method, setMethod, store }) {
  return (
    <div className="main-content checkout">
      <div className="bordered store-text">{store.name}</div>
      <section><h2>상품 정보</h2><Item /></section>
      <section><h2>매장 요청사항</h2><div className="bordered store-text muted">요청사항이 없어요.</div></section>
      <section><h2>쿠폰 / 상품권</h2><div className="bordered store-text">쿠폰 <ChevronRight /></div></section>
      <section><h2>결제 정보</h2><div className="bordered money-row"><b>최종 결제 금액</b><b className="blue">{PRICE}</b></div></section>
      <section>
        <h2>결제 수단</h2>
        {['컴포즈 간편 결제', '간편 결제', '카드 결제'].map(option => (
          <label className="option" key={option}>
            <input type="radio" name="payment" checked={method === option} onChange={() => setMethod(option)} />
            {option}
          </label>
        ))}
      </section>
    </div>
  )
}

export function History({ order, go, cancel }) {
  return (
    <div className="main-content">
      <button className="bordered search-period" type="button" data-action="검색기간">
        <span><span className="muted">검색기간</span> <b>최근 1개월</b></span><ChevronRight />
      </button>
      {order && (
        <>
          <div className="product-row history-item">
            <ProductImage />
            <div>
              <b>{PRODUCT}</b>
              <span><span className={order.status === 'pending' ? 'muted' : 'blue'}>{order.status === 'pending' ? '접수대기' : '제조중'}</span>　|　{getStore(order.storeId).name}　|　{PRICE}</span>
              <time className="muted">{dateOf(order.paidAt)} {timeOf(order.paidAt)}</time>
            </div>
          </div>
          <div className="history-actions">
            <button type="button" className="outline" data-action="상세보기" onClick={() => go('detail')}>상세보기</button>
            {order.status === 'pending' && <button type="button" className="outline" data-action="주문취소" onClick={cancel}>주문취소</button>}
          </div>
        </>
      )}
    </div>
  )
}

function MoneyRow({ label, price, muted = false }) {
  return (
    <div className={`money-row ${muted ? 'money-muted' : ''}`}>
      <span>{label}</span>
      <span className={muted ? '' : 'blue'}>{price}</span>
    </div>
  )
}

export function Detail({ order, cancel }) {
  if (!order) return null
  const pending = order.status === 'pending'
  const store = getStore(order.storeId)
  return (
    <div className="main-content order-detail">
      <div className="order-meta"><span>테이크아웃</span><time>{dateOf(order.paidAt)} {timeOf(order.paidAt)}</time></div>
      <strong className="order-number blue">주문번호 {ORDER_NUMBER}</strong>
      <p className="status-line">{pending ? '매장에서 주문을 확인하고 있어요.' : '상품을 준비하고 있어요.'}</p>
      <p className="muted">{pending ? '접수되면 알려드릴게요.' : `${pickupTime(order)}에 메뉴가 준비될 것 같아요.`}</p>
      <Progress order={order} />
      {pending && <button type="button" className="outline cancel" data-action="주문취소" onClick={cancel}>주문취소</button>}
      <button type="button" className="bordered store-detail" data-action="주문 상세 매장 카드">
        <MapPin /><span><b>{store.name}</b><span>{store.address}</span></span>
      </button>
      <section><h2>상품 정보</h2><Item /></section>
      <section>
        <h2>결제 정보</h2>
        <div className="bordered"><MoneyRow label="주문 금액" price={PRICE} /></div>
        <div className="bordered amount-card">
          <MoneyRow label="결제 금액" price={PRICE} />
          <MoneyRow label={order.method} price={order.method === '간편 결제' ? '카카오페이' : PRICE} muted />
        </div>
        <button type="button" className="outline receipt blue" data-action="전자 영수증 확인"><Clipboard />전자 영수증 확인</button>
      </section>
      <section className="reward"><h2>혜택 정보</h2><strong>스탬프 1개가 적립되었어요.</strong><p>주문 시에 자동으로 스탬프가 적립돼요.</p></section>
    </div>
  )
}
