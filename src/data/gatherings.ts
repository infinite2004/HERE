import { getOpportunitySeed, type Opportunity } from './opportunities'

export type Gathering = {
  opportunity: Opportunity
  acceptedAt: number
  waitsForParticipants?: boolean
}

export function getGatheringState(gathering: Gathering, now: number) {
  const seed = getOpportunitySeed(gathering.opportunity)
  if (!seed) return null

  const participantIds = gathering.waitsForParticipants ? ['you'] : ['you', ...seed.participantIds]
  const viable = participantIds.length >= seed.minimum
  const cutoffReached = now >= gathering.opportunity.cutoffAt
  const status: 'waiting' | 'viable' | 'ready' | 'expired' = cutoffReached ? (viable ? 'ready' : 'expired') : (viable ? 'viable' : 'waiting')
  return { seed, participantIds, status }
}
