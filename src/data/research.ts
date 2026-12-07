export type ResearchEventName =
  | 'pulse_opened'
  | 'pulse_activated'
  | 'pulse_scheduled'
  | 'opportunity_reviewed'
  | 'opportunity_accepted'
  | 'opportunity_declined'
  | 'invite_created'
  | 'locked_plan_seen'
  | 'feedback_completed'
  | 'connection_requested'

export type ResearchEvent = { name: ResearchEventName; elapsedSeconds: number }

export function downloadResearchEvents(events: ResearchEvent[]) {
  const file = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'here-anonymous-events.json'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
