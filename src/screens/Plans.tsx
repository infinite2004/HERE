import { Link } from 'react-router-dom'
import { StatusChip } from '../components/ui/StatusChip'
import { useClock } from '../components/ui/useClock'
import { getGatheringState } from '../data/gatherings'
import { formatPulseTime } from '../data/pulse'
import { useHereStore } from '../store/useHereStore'

const stageLabels = {
  waiting: 'Forming', viable: 'Minimum reached', locked: 'Locked',
  expired: 'Didn’t lock', cancelled: 'Cancelled', completed: 'Complete',
}
const groups = [
  { title: 'Confirmed', statuses: ['locked'] },
  { title: 'Forming', statuses: ['waiting', 'viable'] },
  { title: 'Recent', statuses: ['completed', 'expired', 'cancelled'] },
]

export function Plans() {
  const gatherings = useHereStore((state) => state.gatherings)
  const now = useClock()
  const plans = Object.values(gatherings).flatMap((gathering) => {
    const state = getGatheringState(gathering, now)
    return state ? [{ ...state, opportunity: gathering.opportunity }] : []
  }).sort((first, second) => second.opportunity.startsAt - first.opportunity.startsAt)

  return (
    <section className="dispatch-screen">
      <header><h1>Plans</h1></header>
      {plans.length === 0 && <>
        <p>Plans you join will appear here.</p>
        <Link to="/" className="button button--secondary">Back to World</Link>
      </>}
      {groups.map(({ title, statuses }) => {
        const group = plans.filter(({ status }) => statuses.includes(status))
        if (group.length === 0) return null
        return (
          <section className="plan-list" key={title}>
            <h2>{title}</h2>
            {group.map(({ opportunity, seed, status, participantIds }) => (
              <Link className="opportunity-card" key={opportunity.id} to={`/plans/${encodeURIComponent(opportunity.id)}`}>
                <h3>{seed.title}</h3>
                <p>{formatPulseTime(opportunity.startsAt)} · {participantIds.length} confirmed</p>
                <StatusChip tone={status === 'locked' ? 'available' : undefined}>{stageLabels[status]}</StatusChip>
              </Link>
            ))}
          </section>
        )
      })}
    </section>
  )
}
