import { Link } from 'react-router-dom'
import { getParticipantName, type Gathering } from '../../data/gatherings'
import { useHereStore } from '../../store/useHereStore'
import { Button } from '../ui/Button'
import { StatusChip } from '../ui/StatusChip'

export function ConnectionSuggestions({ gatheringId, gathering }: { gatheringId: string; gathering: Gathering }) {
  const { connections, blockedPeople, requestConnection, dismissConnectionSuggestion } = useHereStore()
  const candidates = gathering.feedback?.status === 'saved'
    ? gathering.feedback.reconnectWith.filter((id) =>
      !blockedPeople.includes(id) && !gathering.dismissedConnections?.includes(id)
      && (!connections[id] || connections[id].gatheringId === gatheringId))
    : []
  if (candidates.length === 0) return null

  return (
    <section className="plan-list" aria-label="Orbit invitations">
      <h2>Keep in touch</h2>
      {candidates.map((id) => {
        const name = getParticipantName(id)
        const status = connections[id]?.status
        return (
          <article className="opportunity-card" key={id}>
            <h3>{name}</h3>
            {status === 'mutual' ? (
              <Link to={`/orbit/${encodeURIComponent(id)}`} className="relationship-back">View mutual connection</Link>
            ) : status === 'pending' ? (
              <StatusChip tone="relationship">Pending simulated consent</StatusChip>
            ) : (
              <>
                <p>A connection appears only after you both agree. It doesn’t change Pulse visibility.</p>
                <Button onClick={() => requestConnection(gatheringId, id)}>Request connection with {name}</Button>
                <Button variant="secondary" onClick={() => dismissConnectionSuggestion(gatheringId, id)}>Maybe later</Button>
              </>
            )}
          </article>
        )
      })}
    </section>
  )
}
