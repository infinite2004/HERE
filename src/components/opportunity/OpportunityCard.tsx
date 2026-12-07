import { formatPulseTime } from '../../data/pulse'
import { getOpportunitySeed, type Opportunity, type OpportunitySeed, type OpportunityDecision, type OpportunityStatus } from '../../data/opportunities'
import { worldPeople } from '../../data/world'
import { BottomSheet } from '../ui/BottomSheet'
import { Button } from '../ui/Button'
import { StatusChip } from '../ui/StatusChip'
import { TrustGraph } from './TrustGraph'

export function OpportunityCard({ opportunity, onReview }: {
  opportunity: Opportunity
  onReview: () => void
}) {
  const seed = getOpportunitySeed(opportunity)
  if (!seed) return null

  return (
    <article className="opportunity-card" aria-label="Opportunity">
      <div><StatusChip>Something is forming</StatusChip></div>
      <h2>{seed.title}</h2>
      <p>{seed.participantIds.map((id) => worldPeople.find((person) => person.id === id)?.name).join(' · ')}</p>
      <OpportunityFacts opportunity={opportunity} seed={seed} compact />
      <Button onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true })
        onReview()
      }} aria-haspopup="dialog">Review opportunity</Button>
    </article>
  )
}

const receipts = {
  accepted: { title: 'You’re in', detail: 'Your place is reserved while the group forms.' },
  declined: { title: 'Passed for now', detail: 'This decision is private. Your Pulse is still live.' },
  expired: { title: 'This Opportunity ended', detail: 'The response window closed. Your Pulse stays open until its scheduled end.' },
  full: { title: 'This group is full', detail: 'The plan reached its maximum group size.' },
  unavailable: { title: 'No longer available', detail: 'The group withdrew the activity or it no longer fits your Pulse.' },
}

export function OpportunityDetail({ opportunity, status, onDecide, onClose }: {
  opportunity: Opportunity
  status: OpportunityStatus
  onDecide: (decision: OpportunityDecision) => void
  onClose: () => void
}) {
  const seed = getOpportunitySeed(opportunity)
  if (!seed) return null

  if (status !== 'available') {
    const { title, detail } = receipts[status]
    return (
      <BottomSheet title={title} onClose={onClose}>
        <p className="sheet-intro">{detail}</p>
        <div className="opportunity-review">
          <h3>{seed.title}</h3>
          <OpportunityFacts opportunity={opportunity} seed={seed} full={status === 'full'} />
        </div>
        <Button variant="secondary" onClick={onClose}>Back to World</Button>
      </BottomSheet>
    )
  }

  return (
    <BottomSheet title={seed.title} onClose={onClose}>
      <p className="sheet-intro">{seed.description}</p>
      <div className="opportunity-review">
        <OpportunityFacts opportunity={opportunity} seed={seed} />
        <TrustGraph participantIds={seed.participantIds} />
        <p className="opportunity-deadline">
          Respond by {formatPulseTime(opportunity.respondBy)} · Group must reach its minimum by {formatPulseTime(opportunity.cutoffAt)}.
        </p>
      </div>
      <div className="pulse-actions">
        <Button variant="secondary" onClick={() => onDecide('declined')}>Not this one</Button>
        <Button onClick={() => onDecide('accepted')}>I’m in</Button>
      </div>
    </BottomSheet>
  )
}

function OpportunityFacts({ opportunity, seed, compact = false, full = false }: {
  opportunity: Opportunity
  seed: OpportunitySeed
  compact?: boolean
  full?: boolean
}) {
  return (
    <dl className="opportunity-facts">
      <div>
        <dt>Time</dt>
        <dd>{formatPulseTime(opportunity.startsAt)} · {(opportunity.endsAt - opportunity.startsAt) / 60_000} min</dd>
      </div>
      <div>
        <dt>{compact ? 'Area' : 'Public venue'}</dt>
        <dd>{compact ? seed.neighborhood : seed.venue}</dd>
      </div>
      <div><dt>Cost</dt><dd>{seed.cost}</dd></div>
      <div><dt>Capacity</dt><dd>{full ? seed.capacity : seed.participantIds.length} committed · {full ? 0 : seed.capacity - seed.participantIds.length} places left</dd></div>
    </dl>
  )
}
