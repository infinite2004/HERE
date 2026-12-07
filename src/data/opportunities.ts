import { getPulseStatus, type ActivePulse } from './pulse'
import { worldPeople, type Intent } from './world'

const minute = 60_000

export type OpportunitySeed = {
  id: string
  title: string
  description: string
  intent: Exclude<Intent, 'Anything'>
  participantIds: readonly string[]
  neighborhood: string
  venue: string
  address: string
  meetingPoint: string
  cost: string
  durationMinutes: number
  minimum: number
  capacity: number
}

export const opportunitySeeds: readonly OpportunitySeed[] = [
  {
    id: 'hardware-coffee', title: 'Hardware + Coffee', intent: 'Make',
    description: 'A low-key build session with people connected through Maya.',
    participantIds: ['maya', 'jonah'], neighborhood: 'East Village', venue: 'Café Reggio',
    address: '119 MacDougal St', meetingPoint: 'Meet inside by the front window.',
    cost: 'About $8', durationMinutes: 90, minimum: 3, capacity: 5,
  },
  {
    id: 'coffee-break', title: 'Coffee Break', intent: 'Chill',
    description: 'Catch up with Maya over something warm.',
    participantIds: ['maya'], neighborhood: 'Greenwich Village', venue: 'The Corner Café',
    address: '12 Example Walk', meetingPoint: 'Meet at the table just inside the door.',
    cost: 'About $6', durationMinutes: 45, minimum: 2, capacity: 3,
  },
  {
    id: 'night-walk', title: 'Night Walk', intent: 'Wander',
    description: 'Take an evening walk with Sam.',
    participantIds: ['sam'], neighborhood: 'Washington Square', venue: 'Washington Square Arch',
    address: 'Washington Square North', meetingPoint: 'Meet on the park side of the arch.',
    cost: 'Free', durationMinutes: 45, minimum: 2, capacity: 4,
  },
  {
    id: 'small-show', title: 'Small Show', intent: 'Go out',
    description: 'Join Sam for a short set.',
    participantIds: ['sam'], neighborhood: 'East Village', venue: 'The Listening Room',
    address: '22 Example Lane', meetingPoint: 'Meet by the ticket desk inside.',
    cost: 'About $12', durationMinutes: 60, minimum: 2, capacity: 4,
  },
]

export type Opportunity = {
  id: string
  seedId: string
  startsAt: number
  endsAt: number
  respondBy: number
  cutoffAt: number
}

export function findOpportunity(pulse: ActivePulse | null, now: number, blockedPeople: readonly string[] = []): Opportunity | null {
  if (!pulse || getPulseStatus(pulse, now) !== 'live') return null

  const startsAt = pulse.startsAt + 15 * minute
  const respondBy = pulse.startsAt + 11 * minute
  if (now >= respondBy) return null

  const seeds = pulse.preferredPerson ? [...opportunitySeeds].sort((first, second) =>
    Number(second.participantIds.includes(pulse.preferredPerson ?? '')) - Number(first.participantIds.includes(pulse.preferredPerson ?? '')),
  ) : opportunitySeeds
  for (const seed of seeds) {
    if (seed.participantIds.some((id) => blockedPeople.includes(id))) continue
    if (pulse.intent !== 'Anything' && pulse.intent !== seed.intent) continue
    const people = seed.participantIds.map((id) => worldPeople.find((person) => person.id === id))
    if (!people.every((person) => person?.matchingIntents.includes(seed.intent)
      && (person.circle === 'friend' || pulse.audience === 'friends-of-friends'))) continue

    const availableUntil = Math.min(pulse.endsAt, ...people.map((person) => pulse.startsAt + (person?.simulatedOpenFor ?? 0) * minute))
    const endsAt = Math.min(startsAt + seed.durationMinutes * minute, availableUntil)
    if (endsAt - startsAt < 30 * minute) continue

    return {
      id: `${pulse.startsAt}:${seed.id}`, seedId: seed.id,
      startsAt, endsAt, respondBy, cutoffAt: pulse.startsAt + 13 * minute,
    }
  }

  return null
}

export function getOpportunitySeed(opportunity: Opportunity) {
  return opportunitySeeds.find((seed) => seed.id === opportunity.seedId)
}

export type OpportunityScenario = 'normal' | 'full' | 'withdrawn' | 'waiting' | 'staggered'
export type OpportunityDecision = 'accepted' | 'declined'
export type OpportunityStatus = 'available' | OpportunityDecision | 'expired' | 'full' | 'unavailable'

export function getOpportunityStatus(
  opportunity: Opportunity,
  pulse: ActivePulse | null,
  now: number,
  scenario: OpportunityScenario,
  decision?: OpportunityDecision,
  blockedPeople: readonly string[] = [],
): OpportunityStatus {
  if (decision) return decision
  if (opportunity.respondBy <= now) return 'expired'
  if (scenario === 'withdrawn' || findOpportunity(pulse, now, blockedPeople)?.id !== opportunity.id) return 'unavailable'
  if (scenario === 'full') return 'full'
  return 'available'
}
