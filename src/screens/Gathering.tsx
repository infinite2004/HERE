import { Link, useParams } from 'react-router-dom'
import { StatusChip } from '../components/ui/StatusChip'
import { useClock } from '../components/ui/useClock'
import { getGatheringState } from '../data/gatherings'
import { formatPulseTime } from '../data/pulse'
import { worldPeople } from '../data/world'
import { useHereStore } from '../store/useHereStore'

const titles = {
  waiting: 'Waiting for commitments',
  viable: 'The plan can happen',
  ready: 'The group reached its cutoff',
  expired: 'That plan didn’t lock',
}

export function GatheringScreen() {
  const { id = '' } = useParams()
  const gathering = useHereStore((state) => state.gatherings[id])
  const now = useClock()
  const state = gathering && getGatheringState(gathering, now)

  if (!gathering || !state) {
    return (
      <section className="dispatch-screen">
        <h1>Plan unavailable</h1>
        <Link to="/" className="button button--secondary">Back to World</Link>
      </section>
    )
  }

  const { participantIds, seed, status } = state
  const remaining = seed.capacity - participantIds.length
  const cutoff = formatPulseTime(gathering.opportunity.cutoffAt)
  return (
    <section className="dispatch-screen">
      <header>
        <StatusChip>Forming</StatusChip>
        <h1>{titles[status]}</h1>
        <p>{seed.minimum} minimum · {seed.capacity} maximum</p>
      </header>
      <article className="opportunity-card">
        <h2>{seed.title}</h2>
        <div className="participant-group">
          <svg aria-hidden="true" viewBox="0 0 320 96" preserveAspectRatio="none">
            <ellipse cx="160" cy="48" rx="145" ry="40" />
          </svg>
          <ul aria-label="Confirmed participants">
            {participantIds.map((id) => <li key={id}>{id === 'you' ? 'You' : worldPeople.find((person) => person.id === id)?.name}</li>)}
          </ul>
        </div>
        <p role="status">
          {participantIds.length} confirmed · {remaining} {remaining === 1 ? 'place' : 'places'} open
        </p>
        <p>{status === 'waiting' ? `At least ${seed.minimum} people must confirm by ${cutoff}.`
          : status === 'expired' ? 'The group stayed below its minimum. Your place was released.'
            : status === 'viable' ? `The minimum is reached. Optional spots can fill until ${cutoff}.`
              : 'The minimum was met.'}</p>
      </article>
      <Link to="/" className="button button--secondary">Back to World</Link>
    </section>
  )
}
