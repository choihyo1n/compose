import { useRef, useState } from 'react'
import { ChevronLeft, LocateFixed, MapPin, Search, Star } from 'lucide-react'
import { IconButton, logo } from './chrome'
import { nearbyStores } from './stores'

const sheetStops = ['compact', 'default', 'expanded']

function StoreMap() {
  return (
    <div className="store-map" aria-label="영통역 주변 예시 지도">
      <span className="store-map-location" aria-hidden="true" />
      {nearbyStores.filter(store => store.map).map(store => (
        <span className="store-pin" key={store.id} style={{ left: `${store.map.x}%`, top: `${store.map.y}%` }} aria-hidden="true">
          <img src={logo} alt="" />
          {store.name}
        </span>
      ))}
    </div>
  )
}

function StoreRow({ store, choose }) {
  return (
    <li className="nearby-store-item">
      <button type="button" className="nearby-store-option" data-action={`매장 선택 · ${store.name}`} onClick={() => choose(store)}>
        <img src={`/assets/stores/${store.id}.webp`} alt="" />
        <span className="nearby-store-copy">
          <span><strong>{store.name}</strong> <b>{store.distance}</b></span>
          <span>{store.address}</span>
          <span>{store.hours}</span>
        </span>
      </button>
      <button type="button" className="nearby-favorite" aria-label={`${store.name} 즐겨찾기`} data-action={`즐겨찾기 · ${store.name}`} aria-disabled="true">
        <Star aria-hidden="true" />
      </button>
    </li>
  )
}

export function StorePicker({ close, choose }) {
  const [query, setQuery] = useState('')
  const [position, setPosition] = useState('default')
  const [dragHeight, setDragHeight] = useState(null)
  const movement = useRef(null)
  const dragged = useRef(false)
  const panel = useRef(null)
  const list = useRef(null)
  const term = query.trim().replaceAll(' ', '')
  const stores = nearbyStores.filter(store => store.name.replaceAll(' ', '').includes(term))
  const expanded = position === 'expanded'

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return
    const height = panel.current.getBoundingClientRect().height
    const screen = panel.current.parentElement.getBoundingClientRect().height
    movement.current = { y: event.clientY, height, screen }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event) {
    const drag = movement.current
    if (drag && Math.abs(drag.y - event.clientY) >= 30) {
      setDragHeight(Math.min(drag.screen - 74, Math.max(76, drag.height + drag.y - event.clientY)))
    }
  }

  function endDrag(event) {
    const drag = movement.current
    movement.current = null
    setDragHeight(null)
    if (!drag || event.type === 'pointercancel') return
    const delta = drag.y - event.clientY
    if (Math.abs(delta) < 30) return
    dragged.current = true
    const index = sheetStops.indexOf(position)
    const direction = Math.sign(delta)
    const count = Math.abs(delta) > drag.screen * .48 ? 2 : 1
    setPosition(sheetStops[Math.max(0, Math.min(sheetStops.length - 1, index + direction * count))])
  }

  function resetLocation() {
    setQuery('')
    setPosition('default')
    list.current?.scrollTo({ top: 0 })
  }

  return (
    <div className="store-picker-layer">
      <section
        className="store-picker"
        aria-label="매장 선택"
        onPointerDownCapture={() => { dragged.current = false }}
        onClickCapture={event => {
          if (!dragged.current || event.detail === 0) return
          dragged.current = false
          event.preventDefault()
          event.stopPropagation()
        }}
      >
        <StoreMap />
        <div className="store-picker-controls">
          <IconButton label="매장 선택 닫기" icon={ChevronLeft} onClick={close} />
          <label className="search-field">
            <Search aria-hidden="true" />
            <input
              aria-label="매장 이름으로 검색"
              placeholder="매장 이름으로 검색해요."
              value={query}
              onChange={event => {
                setQuery(event.target.value)
                setPosition('expanded')
                list.current?.scrollTo({ top: 0 })
              }}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur()
              }}
            />
          </label>
        </div>
        <button className="store-picker-location" type="button" data-action="내 위치" onClick={resetLocation}>
          <LocateFixed aria-hidden="true" /> 내 위치
        </button>
        <a className="store-map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
        <div ref={panel} className="nearby-sheet" data-position={position} style={dragHeight === null ? undefined : { height: dragHeight, transition: 'none' }}>
          <button
            className="nearby-sheet-handle"
            type="button"
            aria-label={expanded ? '매장 목록 접기' : '매장 목록 펼치기'}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClick={() => setPosition(expanded ? 'default' : 'expanded')}
          ><span aria-hidden="true" /></button>
          <div className="nearby-sheet-tabs">
            <button type="button" aria-pressed="true" onClick={() => { if (position === 'compact') setPosition('default') }}>
              <MapPin aria-hidden="true" /> 가까운매장
            </button>
            <button type="button" aria-disabled="true" data-action="MY매장"><Star aria-hidden="true" /> MY매장</button>
          </div>
          <ul className="nearby-store-list" ref={list} inert={position === 'compact' || undefined}>
            {stores.map(store => <StoreRow key={store.id} store={store} choose={choose} />)}
          </ul>
        </div>
      </section>
    </div>
  )
}
