import { Link } from 'react-router-dom'
import { useHereStore } from '../store/useHereStore'
import { formatSharedMoments, getSharedHistory } from '../data/orbit'
import { getParticipantName } from '../data/gatherings'
import { Button } from '../components/ui/Button'
import { useClock } from '../components/ui/useClock'
import { StatusChip } from '../components/ui/StatusChip'

export function Orbit() {
  const { orbitView, toggleOrbitView, connections, gatherings, withdrawConnectionRequest } = useHereStore()
  const now = useClock()
  const mutual = Object.values(connections).filter(({ status }) => status === 'mutual').map((connection) => ({
    ...connection,
    sharedMoments: getSharedHistory(connection, gatherings, now).count,
  }))
  const pending = Object.values(connections).filter(({ status }) => status === 'pending')
  const nodes = mutual.map((connection, index) => {
    const angle = (2 * Math.PI * index) / mutual.length - Math.PI / 2
    return { ...connection, x: 50 + 34 * Math.cos(angle), y: 50 + 34 * Math.sin(angle) }
  })

  return (
    <section className="dispatch-screen">
      <header>
        <StatusChip tone="relationship">Shared moments</StatusChip>
        <h1>Orbit</h1>
        <p>Connections appear here when both people agree.</p>
      </header>
      {!mutual.length ? <p>Your Orbit is quiet. Mutual connections will appear here.</p> : (
        <>
          <button className="view-toggle" type="button" onClick={toggleOrbitView}>
            {orbitView === 'spatial' ? 'View as list' : 'View constellation'}
          </button>
          {orbitView === 'spatial' ? (
            <div className="orbit-map" role="group" aria-label="Mutual connections">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <ellipse cx="50" cy="50" rx="34" ry="34" />
                {nodes.map(({ personId, x, y }) => <line key={personId} x1="50" y1="50" x2={x} y2={y} />)}
              </svg>
              <span className="orbit-self">You</span>
              {nodes.map(({ personId, sharedMoments, x, y }) => (
                <Link
                  to={`/orbit/${encodeURIComponent(personId)}`}
                  className="orbit-person"
                  key={personId}
                  style={{ left: `${x}%`, top: `${y}%` }}
                >{getParticipantName(personId)}<span className="sr-only"> · {formatSharedMoments(sharedMoments)}</span></Link>
              ))}
            </div>
          ) : (
            <ul className="plan-list" aria-label="Mutual connections">
              {mutual.map(({ personId, sharedMoments }) => (
                <li key={personId}>
                  <Link className="opportunity-card" to={`/orbit/${encodeURIComponent(personId)}`}>
                    <h3>{getParticipantName(personId)}</h3>
                    <p>{formatSharedMoments(sharedMoments)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {pending.length > 0 && (
        <section className="plan-list" aria-label="Pending connection requests">
          <h2>Pending requests</h2>
          <ul className="plan-list">
            {pending.map(({ personId }) => (
              <li className="opportunity-card" key={personId}>
                <h3>{getParticipantName(personId)}</h3>
                <p>Waiting for simulated consent.</p>
                <Button variant="secondary" onClick={() => withdrawConnectionRequest(personId)}>
                  Withdraw request for {getParticipantName(personId)}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  )
}
