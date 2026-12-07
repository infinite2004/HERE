export type OrbitConnection = {
  personId: string
  status: 'mutual'
  sharedMoments: number
  gatheringId?: string
}

export const initialOrbit: Record<string, OrbitConnection> = {
  maya: { personId: 'maya', status: 'mutual', sharedMoments: 12 },
  sam: { personId: 'sam', status: 'mutual', sharedMoments: 8 },
}

export function formatSharedMoments(count: number) {
  return `${count} shared ${count === 1 ? 'moment' : 'moments'}`
}
