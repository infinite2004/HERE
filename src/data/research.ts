export type ResearchEventName =
  | 'pulse_opened'
  | 'pulse_activated'
  | 'pulse_scheduled'
  | 'opportunity_reviewed'
  | 'opportunity_accepted'
  | 'opportunity_declined'
  | 'invite_created'
  | 'invite_claimed'
  | 'attendance_updated'
  | 'plan_left'
  | 'locked_plan_seen'
  | 'feedback_completed'
  | 'connection_requested'
  | 'connection_withdrawn'

export type ResearchEvent = { name: ResearchEventName; elapsedSeconds: number }

export function getResearchTiming(events: ResearchEvent[]) {
  let pulseOpened: number | undefined
  let opportunityReviewed: number | undefined
  let pulseSeconds: number | undefined
  let decisionSeconds: number | undefined
  for (const { name, elapsedSeconds } of events) {
    if (name === 'pulse_opened') pulseOpened = elapsedSeconds
    if (name === 'opportunity_reviewed') opportunityReviewed = elapsedSeconds
    if ((name === 'pulse_activated' || name === 'pulse_scheduled') && pulseOpened !== undefined) {
      pulseSeconds = elapsedSeconds - pulseOpened
      pulseOpened = undefined
    }
    if ((name === 'opportunity_accepted' || name === 'opportunity_declined') && opportunityReviewed !== undefined) {
      decisionSeconds = elapsedSeconds - opportunityReviewed
      opportunityReviewed = undefined
    }
  }
  return { pulseSeconds, decisionSeconds }
}

export function downloadResearchEvents(events: ResearchEvent[]) {
  const file = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'here-anonymous-events.json'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
