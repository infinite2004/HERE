import { getOpportunitySeed, type Opportunity } from './opportunities'
import { worldPeople } from './world'

export type Gathering = {
  opportunity: Opportunity
  acceptedAt: number
  waitsForParticipants?: boolean
  staggeredParticipants?: boolean
  invitations?: NeedOneInvitation[]
  attendance?: Attendance
  cancellation?: 'left' | 'group'
  changedAt?: number
  acknowledgedChange?: number
  feedback?: GatheringFeedback
  dismissedConnections?: string[]
}

export type Attendance = 'heading-out' | 'late' | 'arrived' | 'did-not-attend'

export type GatherAgain = 'no' | 'maybe' | 'yes' | 'definitely'
export type GatheringFeedback =
  | { status: 'skipped' }
  | { status: 'saved'; attended: boolean | null; again?: GatherAgain; reconnectWith: string[] }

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

  const cutoff = gathering.opportunity.cutoffAt
  const claimedAt = gathering.invitations?.find((invite) => invite.claimedAt !== undefined)?.claimedAt
  const checkpoints = [gathering.acceptedAt]
  if (gathering.staggeredParticipants) {
    checkpoints.push(...seed.participantIds.map((_, index) => gathering.acceptedAt + (index + 1) * 30_000))
    checkpoints.push(gathering.acceptedAt + 90_000)
  }
  if (claimedAt !== undefined) checkpoints.push(claimedAt)
  const filledAt = checkpoints.sort((first, second) => first - second)
    .find((time) => time <= Math.min(now, cutoff)
      && participantsAt(gathering, seed.participantIds, seed.capacity, claimedAt, time).length === seed.capacity)
  const participantIds = participantsAt(gathering, seed.participantIds, seed.capacity, claimedAt, filledAt ?? Math.min(now, cutoff))
  const viable = participantIds.length >= seed.minimum
  const windowStatus: 'waiting' | 'viable' | 'locked' | 'expired' = filledAt !== undefined || now >= cutoff
    ? (viable ? 'locked' : 'expired')
    : (viable ? 'viable' : 'waiting')
  const status: typeof windowStatus | 'cancelled' | 'completed' = gathering.cancellation ? 'cancelled'
    : windowStatus === 'locked' && now >= gathering.opportunity.endsAt ? 'completed' : windowStatus
  const meetingPoint = gathering.changedAt !== undefined ? 'Meet just inside the main entrance.' : seed.meetingPoint
  return { seed, participantIds, status, meetingPoint }
}

function participantsAt(
  gathering: Gathering, seededIds: readonly string[], capacity: number,
  claimedAt: number | undefined, time: number,
) {
  const participantIds = ['you']
  const elapsed = time - gathering.acceptedAt
  if (!gathering.waitsForParticipants) {
    const confirmed = gathering.staggeredParticipants
      ? seededIds.filter((_, index) => elapsed >= (index + 1) * 30_000)
      : seededIds
    participantIds.push(...confirmed)
  }
  if (claimedAt !== undefined && claimedAt <= time) participantIds.push('eli')
  if (gathering.staggeredParticipants && elapsed >= 90_000 && elapsed < 150_000 && participantIds.length < capacity) {
    participantIds.push('nia')
  }
  return participantIds
}

export function getParticipantName(id: string) {
  if (id === 'you') return 'You'
  if (id === 'nia') return 'Nia'
  if (id === 'eli') return 'Eli'
  return worldPeople.find((person) => person.id === id)?.name ?? 'Simulated participant'
}
