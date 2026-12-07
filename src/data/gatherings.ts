import { getOpportunitySeed, type Opportunity } from './opportunities'
import { worldPeople } from './world'

export type Gathering = {
  opportunity: Opportunity
  acceptedAt: number
  waitsForParticipants?: boolean
  staggeredParticipants?: boolean
  invitations?: NeedOneInvitation[]
}

export type NeedOneInvitation = {
  id: string
  expiresAt: number
  claimedAt?: number
  revokedAt?: number
}

export function getInvitationStatus(invite: NeedOneInvitation, now: number) {
  if (invite.claimedAt !== undefined) return 'claimed'
  if (invite.revokedAt !== undefined) return 'revoked'
  return now >= invite.expiresAt ? 'expired' : 'open'
}

export function getGatheringState(gathering: Gathering, now: number) {
  const seed = getOpportunitySeed(gathering.opportunity)
  if (!seed) return null

  const participantIds = ['you']
  const elapsed = Math.min(now, gathering.opportunity.cutoffAt) - gathering.acceptedAt
  if (!gathering.waitsForParticipants) {
    const confirmed = gathering.staggeredParticipants
      ? seed.participantIds.filter((_, index) => elapsed >= (index + 1) * 30_000)
      : seed.participantIds
    participantIds.push(...confirmed)
  }
  if (gathering.staggeredParticipants && elapsed >= 90_000 && elapsed < 150_000 && participantIds.length + 1 < seed.capacity) {
    participantIds.push('nia')
  }
  if (gathering.invitations?.some((invite) => invite.claimedAt !== undefined)) participantIds.push('eli')
  const viable = participantIds.length >= seed.minimum
  const cutoffReached = now >= gathering.opportunity.cutoffAt
  const status: 'waiting' | 'viable' | 'ready' | 'expired' = cutoffReached ? (viable ? 'ready' : 'expired') : (viable ? 'viable' : 'waiting')
  return { seed, participantIds, status }
}

export function getParticipantName(id: string) {
  if (id === 'you') return 'You'
  if (id === 'nia') return 'Nia'
  if (id === 'eli') return 'Eli'
  return worldPeople.find((person) => person.id === id)?.name ?? 'Simulated participant'
}
