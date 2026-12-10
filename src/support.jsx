import { useState } from 'react'
import {
  CalendarDays, ChevronDown, CreditCard, FileText, Gift, Headphones, IdCard,
  Megaphone, MessagesSquare, Newspaper, ReceiptText, Search, Stamp, Store as StoreIcon, Ticket,
} from 'lucide-react'
import { dateOf, pushTime, timeOf } from './session'
import { getStore } from './stores'

const moreGroups = [
  ['혜택', [['스탬프', Stamp], ['쿠폰함', Ticket], ['모바일 상품권', CreditCard], ['제휴 멤버십', IdCard], ['이벤트', CalendarDays]]],
  ['주문', [['선물하기', Gift], ['MY매장', StoreIcon], ['주문내역', ReceiptText, 'history']]],
  ['컴포즈 간편 결제', [['카드 관리', CreditCard]]],
  ['고객지원', [['공지사항', Megaphone], ['새소식', Newspaper], ['서비스 문의', Headphones], ['자주 묻는 질문', MessagesSquare, 'faq'], ['약관 및 정책', FileText]]],
]

export function More({ go }) {
  return (
    <div className="main-content more">
      <div className="greeting"><strong>테스트님</strong><button type="button" className="outline" data-action="계정설정">계정설정</button></div>
      <p>컴포즈에 와주셔서 반가워요.</p>
      {moreGroups.map(([group, items]) => (
        <section key={group}>
          <h2>{group}</h2>
          <div className="more-grid">
            {items.map(([label, Icon, destination]) => (
              <button key={label} type="button" data-action={label} onClick={destination ? () => go(destination) : undefined}>
                <Icon aria-hidden="true" /><span>{label}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

const groups = ['전체', '회원', '매장정보', '스탬프', '컴포즈쿠폰', '모바일상품권', '제휴포인트', '주문/결제', '선물하기', '기타']
const faqs = [
  { group: '컴포즈쿠폰', question: '쿠폰 쓴 주문을 취소하면 쿠폰은 돌아오나요?' },
  {
    group: '주문/결제',
    question: '주문을 취소하고 싶어요.',
    answer: '매장이 주문을 접수하기 전까지만 주문내역에서 직접 취소할 수 있어요. 접수 후에는 제조가 시작되므로 매장에 직접 연락해 주세요.',
  },
  { group: '선물하기', question: '보낸 선물을 취소할 수 있나요?' },
  { group: '주문/결제', question: '픽업 시간은 어떻게 알 수 있나요?' },
  { group: '주문/결제', question: '저번에 주문했던 메뉴를 재주문 할 수 있나요?' },
]

export function Faq({ record }) {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('전체')
  const [open, setOpen] = useState(null)
  const search = query.trim()
  const items = faqs.filter(item => (group === '전체' || group === item.group) && item.question.includes(search))

  return (
    <div className="main-content faq">
      <label className="search-field">
        <Search aria-hidden="true" />
        <input
          aria-label="자주 묻는 질문 검색"
          placeholder="내용을 입력해 주세요."
          value={query}
          onChange={event => {
            const value = event.target.value
            setQuery(value)
            setOpen(null)
            record('faq_search_changed', { query_length: value.length, matched_cancel_term: ['취', '취소'].includes(value.trim()) })
          }}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur()
          }}
        />
      </label>
      <div className="faq-groups">
        {groups.map(name => (
          <button key={name} type="button" aria-pressed={group === name} data-action={name} onClick={() => { setGroup(name); setOpen(null) }}>{name}</button>
        ))}
      </div>
      {items.map(({ group, question, answer }) => (
        <div className="faq-item" key={question}>
          <button
            type="button"
            className="faq-question"
            data-action={question}
            aria-expanded={answer ? open === question : undefined}
            onClick={answer ? () => setOpen(open === question ? null : question) : undefined}
          >
            <span><strong>{group}</strong> {question}</span><ChevronDown aria-hidden="true" />
          </button>
          {open === question && answer && <div className="faq-answer"><b className="blue">답변</b><span>{answer}</span></div>}
        </div>
      ))}
    </div>
  )
}

const alertGroups = ['전체', '주문', '혜택', '선물', '실험실']

export function Alerts({ order, go, stampAt }) {
  const [group, setGroup] = useState('전체')
  const showMaking = !order?.alertsDismissed && order?.status === 'making' && ['전체', '주문'].includes(group)
  const showStamp = !order?.alertsDismissed && stampAt && ['전체', '혜택'].includes(group)

  return (
    <>
      <div className="alert-tabs">
        {alertGroups.map(name => <button key={name} type="button" aria-pressed={group === name} data-action={name} onClick={() => setGroup(name)}>{name}</button>)}
      </div>
      {showMaking && (
        <button className="alert-entry" type="button" data-action="제조 시작 알림 내역" onClick={() => go('detail')}>
          <span className="blue">주문</span>
          <b>고객님의 메뉴를 준비하고 있을게요.</b>
          <span>{pushTime(order)}에 {getStore(order.storeId).name}에서 만나요.</span>
          <time className="muted">{dateOf(order.makingAt)} {timeOf(order.makingAt)}</time>
        </button>
      )}
      {showStamp && (
        <article className="alert-entry">
          <span className="alert-benefit">혜택</span>
          <b>스탬프 1개 적립이 완료되었어요.</b>
          <span>쿠폰 발급까지 몇 개 남았는지 확인해 보세요.</span>
          <time className="muted">{dateOf(stampAt)} {timeOf(stampAt)}</time>
        </article>
      )}
    </>
  )
}
