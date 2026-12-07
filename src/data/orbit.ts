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
