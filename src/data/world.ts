export const intents = [
  { label: 'Chill', description: 'low-key', icon: 'Coffee' },
  { label: 'Eat', description: 'a good bite', icon: 'Soup' },
  { label: 'Wander', description: 'walk around', icon: 'Footprints' },
  { label: 'Make', description: 'build session', icon: 'Hammer' },
  { label: 'Go out', description: 'music + energy', icon: 'Music2' },
  { label: 'Work', description: 'quiet focus', icon: 'Laptop' },
  { label: 'Anything', description: '', icon: 'Dices' },
] as const

export type Intent = typeof intents[number]['label']

type WorldPerson = {
  id: string
  name: string
  activity: string
  availability: string
  relationship: string
  circle: 'friend' | 'friend-of-friend'
  matchingIntents: readonly Intent[]
  simulatedOpenFor: number
  tone: 'available' | 'shared' | 'connected'
  position: { x: number; y: number }
  diameter: number
}

export const worldPeople: WorldPerson[] = [
  {
    id: 'maya', name: 'Maya', activity: 'Coffee', availability: 'open until 8:15',
    relationship: 'Friend', circle: 'friend', matchingIntents: ['Chill', 'Make'], simulatedOpenFor: 120, tone: 'available', position: { x: 99, y: 49 }, diameter: 42,
  },
  {
    id: 'sam', name: 'Sam', activity: 'Go out', availability: '42 min left',
    relationship: 'Friend', circle: 'friend', matchingIntents: ['Go out', 'Wander'], simulatedOpenFor: 90, tone: 'shared', position: { x: 273, y: 95 }, diameter: 38,
  },
  {
    id: 'jonah', name: 'Jonah', activity: 'Making', availability: '60 min left',
    relationship: 'Friend of a friend via Maya', circle: 'friend-of-friend', matchingIntents: ['Make'], simulatedOpenFor: 105, tone: 'connected', position: { x: 91, y: 213 }, diameter: 38,
  },
]

export type { WorldPerson }
