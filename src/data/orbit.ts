import { getGatheringState, type Gathering } from './gatherings'

export type OrbitConnection = {
  personId: string
  status: 'mutual' | 'pending'
  sharedMoments: number
  gatheringId?: string
  requestedAt?: number
}

export const initialOrbit: Record<string, OrbitConnection> = {
  maya: { personId: 'maya', status: 'mutual', sharedMoments: 12 },
  sam: { personId: 'sam', status: 'mutual', sharedMoments: 8 },
}

export function formatSharedMoments(count: number) {
  return `${count} shared ${count === 1 ? 'moment' : 'moments'}`
}

export function isSimulatedConsentDue(connection: OrbitConnection, now: number) {
  return connection.status === 'pending' && connection.requestedAt !== undefined
    && ['jonah', 'eli'].includes(connection.personId) && now >= connection.requestedAt + 60_000
}

export function getSharedHistory(connection: OrbitConnection, gatherings: Record<string, Gathering>, now: number) {
  const history = Object.values(gatherings).flatMap((gathering) => {
    if (gathering.feedback?.status !== 'saved' || gathering.feedback.attended !== true) return []
    const state = getGatheringState(gathering, now)
    if (state?.status !== 'completed' || !state.participantIds.includes(connection.personId)) return []

    return [{ id: gathering.opportunity.id, title: state.seed.title, startsAt: gathering.opportunity.startsAt }]
  }).sort((first, second) => second.startsAt - first.startsAt)
  const count = connection.sharedMoments + history.filter(({ id }) => id !== connection.gatheringId).length
  return { count, history }
}
