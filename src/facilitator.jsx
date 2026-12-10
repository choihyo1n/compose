import { useState } from 'react'
import { enablePush, sendPush } from './push'
import { readEvents } from './session'

export function Facilitator({ session, begin, finish, leave }) {
  const [participant, setParticipant] = useState(session.participant)
  const [idError, setIdError] = useState(false)
  const [task, setTask] = useState(session.task)
  const [consent, setConsent] = useState(session.consent)
  const [pushStatus, setPushStatus] = useState('')
  const [busy, setBusy] = useState(false)

  function startTask(event) {
    event.preventDefault()
    const id = participant.normalize('NFKC').trim()
    if (!/^[A-Za-z0-9_-]{1,16}$/.test(id)) {
      setIdError(true)
      return
    }
    begin({ participant: id, task, consent })
  }

  async function tryPush(setup) {
    setBusy(true)
    setPushStatus('')
    try {
      if (setup) {
        await enablePush()
        setPushStatus('알림을 허용했어요. 기기에서 테스트 알림으로 확인해 주세요.')
      } else {
        const result = await sendPush('accepted')
        setPushStatus(result === 'sent' ? '발송 요청을 보냈어요. 아이폰에 표시됐는지 확인해 주세요.' : '검수 주소의 푸시 설정과 이 기기의 알림 허용을 확인해 주세요.')
      }
    } catch (error) {
      setPushStatus(error.message)
    } finally {
      setBusy(false)
    }
  }

  function exportEvents() {
    const data = new Blob([JSON.stringify(readEvents(), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(data)
    const link = document.createElement('a')
    link.href = url
    link.download = 'compose-study-events.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
  }

  return (
    <div className="main-content facilitator">
      <h2>참가자와 과제</h2>
      <p>현재 {session.participant} · 과제 {session.task}</p>
      <form noValidate onSubmit={startTask}>
        <div className="participant-field">
          <label>참가자 ID<input
            value={participant}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={idError}
            aria-describedby="participant-id-hint"
            onChange={event => {
              setParticipant(event.target.value)
              setIdError(false)
            }}
          /></label>
          <p id="participant-id-hint" role={idError ? 'alert' : undefined}>
            {idError
              ? '참가자 ID를 영문, 숫자, 밑줄(_), 하이픈(-)으로 1~16자 입력해 주세요.'
              : '예시 QA01, P01'}
          </p>
        </div>
        <label>과제<select aria-label="과제" value={task} onChange={event => setTask(Number(event.target.value))}>
          <option value="1">1. 주문 접수 확인</option>
          <option value="2">2. 잘못 주문한 상황</option>
        </select></label>
        <label className="consent"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} /> 행동 기록 동의 확인</label>
        <button className="primary" type="submit">과제 시작</button>
      </form>
      <button className="outline" type="button" onClick={leave}>참가자 화면으로 돌아가기</button>
      <button className="outline" type="button" onClick={finish}>현재 테스트 종료</button>
      <section>
        <h2>기기 확인</h2>
        <button className="outline" type="button" disabled={busy} onClick={() => tryPush(true)}>알림 허용</button>
        <button className="outline" type="button" disabled={busy} onClick={() => tryPush(false)}>테스트 알림 보내기</button>
        {pushStatus && <p role="status">{pushStatus}</p>}
      </section>
      <section>
        <h2>행동 기록</h2>
        <p>이 기기에 저장된 이벤트 {readEvents().length}개</p>
        <button className="outline" type="button" onClick={exportEvents}>기록 내보내기</button>
      </section>
    </div>
  )
}
