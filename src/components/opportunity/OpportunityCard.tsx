import { formatPulseTime } from '../../data/pulse'
import { getOpportunitySeed, type Opportunity, type OpportunitySeed } from '../../data/opportunities'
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

export function OpportunityDetail({ opportunity, onClose }: {
  opportunity: Opportunity
  onClose: () => void
}) {
  const seed = getOpportunitySeed(opportunity)
  if (!seed) return null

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
      <Button variant="secondary" onClick={onClose}>Back to World</Button>
    </BottomSheet>
  )
}

function OpportunityFacts({ opportunity, seed, compact = false }: {
  opportunity: Opportunity
  seed: OpportunitySeed
  compact?: boolean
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
      <div><dt>Capacity</dt><dd>{seed.participantIds.length} committed · {seed.capacity - seed.participantIds.length} places left</dd></div>
    </dl>
  )
}
