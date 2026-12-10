import { useRef } from 'react'
import {
  Bell, ChevronLeft, CupSoda, FlaskConical, Gift, House, Menu,
  ScanBarcode, Settings, ShoppingBag,
} from 'lucide-react'

export const logo = '/assets/compose-logo.webp'

export function IconButton({ label, icon: Icon, onClick, unread }) {
  return (
    <button className="icon-button" type="button" aria-label={label} data-action={label} onClick={onClick}>
      <Icon aria-hidden="true" />
      {unread && <span className="unread-dot" aria-hidden="true" />}
    </button>
  )
}

export function Header({ route, back, go, openControls, details, unread }) {
  const hold = useRef(null)
  const stopHold = () => window.clearTimeout(hold.current)
  const brand = route === 'home'
  const more = route === 'more'
  const orderActions = route === 'history' || route === 'detail'

  return (
    <header className="app-header">
      {!brand && !more && <IconButton label="뒤로가기" icon={ChevronLeft} onClick={back} />}
      {brand ? (
        <span
          className="brand"
          onPointerDown={() => { hold.current = window.setTimeout(openControls, 1_200) }}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onPointerLeave={stopHold}
          onContextMenu={event => event.preventDefault()}
        >
          COMPOSE <img src={logo} alt="" /> COFFEE
        </span>
      ) : <h1>{details.title}</h1>}
      <div className="header-actions">
        {(brand || more) && <IconButton label="바코드" icon={ScanBarcode} />}
        {details.actions?.map(props => <IconButton key={props.label} {...props} />)}
        {(brand || orderActions) && <IconButton label="장바구니" icon={ShoppingBag} onClick={() => go('bag')} />}
        {(brand || more || orderActions) && <IconButton label="알림" icon={Bell} onClick={() => go('alerts')} unread={unread} />}
        {(more || route === 'alerts') && <IconButton label="설정" icon={Settings} />}
      </div>
    </header>
  )
}

const tabs = [
  ['home', '홈', House],
  ['lab', '실험실', FlaskConical],
  ['stores', '주문', CupSoda],
  ['gifts', '선물하기', Gift],
  ['more', '더보기', Menu],
]

export function BottomNav({ go, route }) {
  return (
    <nav className="bottom-nav" aria-label="하단 메뉴">
      {tabs.map(([target, label, Icon]) => (
        <button
          key={target}
          type="button"
          className={target === 'stores' ? 'order-tab' : undefined}
          aria-current={route === target ? 'page' : undefined}
          data-action={label}
          onClick={target === 'lab' || target === 'gifts' ? undefined : () => go(target)}
        >
          <span className="tab-icon">
            <Icon aria-hidden="true" />
            {target === 'lab' && <small>준비중</small>}
          </span>
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
