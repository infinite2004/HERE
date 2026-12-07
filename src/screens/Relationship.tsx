import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BottomSheet } from '../components/ui/BottomSheet'
import { Button } from '../components/ui/Button'
import { StatusChip } from '../components/ui/StatusChip'
import { getParticipantName } from '../data/gatherings'
import { getPulseStatus } from '../data/pulse'
import { formatSharedMoments, getSharedHistory } from '../data/orbit'
import { worldPeople } from '../data/world'
import { useClock } from '../components/ui/useClock'
import { useHereStore } from '../store/useHereStore'

export function Relationship() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const now = useClock()
  const { connections, gatherings, removeConnection, savePrivateReport, activePulse } = useHereStore()
  const [action, setAction] = useState<'remove' | 'block' | 'report' | null>(null)
  const [reason, setReason] = useState('Uncomfortable interaction')
  const [reported, setReported] = useState(false)
  const connection = connections[id]
  const { count, history } = connection ? getSharedHistory(connection, gatherings, now) : { count: 0, history: [] }
  const person = worldPeople.find((entry) => entry.id === id)
  const name = getParticipantName(id)

  return (
    <section className="dispatch-screen">
      <Link className="relationship-back" to="/orbit">Back to Orbit</Link>
      {connection?.status === 'mutual' ? (
        <>
          <header>
            <StatusChip tone="relationship">Mutual connection</StatusChip>
            <h1>{name} × You</h1>
            <p>A private record of moments you shared.</p>
          </header>
          <article className="opportunity-card">
            <h2>{formatSharedMoments(count)}</h2>
            <p>{person?.relationship ?? 'Connected through a shared gathering'}</p>
            {history.length > 0 && (
              <ul className="attendance-list" aria-label="Recent shared gatherings">
                {history.map((moment) => <li key={moment.id}>{moment.title} · {new Date(moment.startsAt).toLocaleDateString()}</li>)}
              </ul>
            )}
          </article>
          {getPulseStatus(activePulse, now) === 'idle'
            ? <Link to="/" state={{ preferredPerson: id }} className="button button--primary">Do something</Link>
            : <p>A Pulse is already set. Manage it in <Link to="/" className="relationship-back">World</Link>.</p>}
          <div className="relationship-controls">
            {([
              ['remove', 'Disconnect quietly'],
              ['block', 'Block'],
              ['report', 'Report a concern'],
            ] as const).map(([value, label]) => (
              <Button variant="secondary" key={value} aria-haspopup="dialog" onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true })
                setAction(value)
              }}>{label}</Button>
            ))}
          </div>
          {reported && <p role="status">Your concern was saved privately on this device.</p>}
          {action && (
            <BottomSheet title={action === 'remove' ? `Disconnect from ${name}?` : action === 'block' ? `Block ${name}?` : 'Report a concern'} onClose={() => setAction(null)}>
              <p className="sheet-intro">{{
                remove: 'This removes the shared connection from Orbit.',
                block: 'This removes the connection and hides this person in World and future matches.',
                report: 'This prototype records your concern privately on this device.',
              }[action]}</p>
              {action === 'report' && (
                <div className="invite-link">
                  <label htmlFor="report-reason">Reason</label>
                  <select id="report-reason" className="form-select" value={reason} onChange={(event) => setReason(event.currentTarget.value)}>
                    <option>Uncomfortable interaction</option>
                    <option>Safety concern</option>
                    <option>Other concern</option>
                  </select>
                </div>
              )}
              <div className="pulse-actions pulse-actions--confirmation">
                <Button variant="secondary" onClick={() => setAction(null)}>Back</Button>
                <Button onClick={() => {
                  if (action === 'report') {
                    savePrivateReport(id, reason)
                    setReported(true)
                    setAction(null)
                  } else {
                    removeConnection(id, action === 'block')
                    navigate('/orbit', { replace: true })
                  }
                }}>{action === 'remove' ? 'Disconnect' : action === 'block' ? 'Block person' : 'Save concern'}</Button>
              </div>
            </BottomSheet>
          )}
        </>
      ) : <h1>Connection unavailable</h1>}
    </section>
  )
}
