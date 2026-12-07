import type { Intent } from './world'

export const pulseDurations = [30, 60, 90, 120, 180] as const
export type PulseDuration = typeof pulseDurations[number]
export type PulseStart = 'now' | 'later' | 'tomorrow'

export type PulseTiming = {
  start: PulseStart
  scheduledAt: number | null
  duration: PulseDuration
}

export const defaultPulseTiming: PulseTiming = { start: 'now', scheduledAt: null, duration: 90 }
const minute = 60_000

export function getPresetStart(start: PulseStart, now: number): number | null {
  if (start === 'now') return null
  const date = new Date(now)
  if (start === 'later') return Math.min(now + 60 * minute, date.setHours(23, 59, 59, 999))

  // Prefer one hour later when it falls tomorrow, otherwise use local midnight.
  date.setHours(24, 0, 0, 0)
  return Math.max(now + 60 * minute, date.getTime())
}

export function isPulseTimingValid(timing: PulseTiming, now: number) {
  if (!pulseDurations.includes(timing.duration)) return false
  if (timing.start === 'now') return true
  if (timing.scheduledAt === null || timing.scheduledAt <= now || timing.scheduledAt - now > 24 * 60 * minute) return false
  const day = new Date(now)
  if (timing.start === 'tomorrow') day.setDate(day.getDate() + 1)
  return new Date(timing.scheduledAt).toDateString() === day.toDateString()
}

export const formatPulseTime = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format

export type PulseAudience = 'friends' | 'friends-of-friends'

export const pulseAudienceLabels: Record<PulseAudience, string> = {
  friends: 'Friends',
  'friends-of-friends': 'Friends and friends of friends',
}

export type ActivePulse = {
  intent: Intent
  audience: PulseAudience
  startsAt: number
  endsAt: number
  paused?: boolean
  preferredPerson?: string
}

export function getPulseStatus(pulse: ActivePulse | null, now: number) {
  if (!pulse || pulse.endsAt <= now) return 'idle'
  if (pulse.startsAt > now) return 'scheduled'
  return pulse.paused ? 'paused' : 'live'
}

export function getPulseMinutesRemaining(pulse: ActivePulse, now: number) {
  return Math.max(0, Math.ceil((pulse.endsAt - now) / minute))
}

export type PulseEditDraft = {
  intent: Intent
  timing: PulseTiming
  audience: PulseAudience
}

export function makePulseEditDraft(pulse: ActivePulse, now: number): PulseEditDraft {
  const scheduled = pulse.startsAt > now
  const sameDay = new Date(pulse.startsAt).toDateString() === new Date(now).toDateString()
  return {
    intent: pulse.intent,
    timing: {
      start: scheduled ? (sameDay ? 'later' : 'tomorrow') : 'now',
      scheduledAt: scheduled ? pulse.startsAt : null,
      duration: (pulse.endsAt - pulse.startsAt) / minute as PulseDuration,
    },
    audience: pulse.audience,
  }
}
