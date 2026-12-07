import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BottomSheet } from '../components/ui/BottomSheet'
import { Button } from '../components/ui/Button'
import { StatusChip } from '../components/ui/StatusChip'
import { useClock } from '../components/ui/useClock'
import { getGatheringState } from '../data/gatherings'
import { downloadResearchEvents, getResearchTiming } from '../data/research'
import type { OpportunityScenario } from '../data/opportunities'
import { useHereStore } from '../store/useHereStore'

const scenarios: Record<OpportunityScenario, string> = {
  normal: 'Ready to form',
  waiting: 'Below minimum at cutoff',
  staggered: 'Participants join and leave',
  full: 'Full opportunity',
  withdrawn: 'Withdrawn opportunity',
}

export function Researcher() {
  const now = useClock()
  const {
    opportunityScenario, setOpportunityScenario, startDemoOpportunity, advanceDemoClock,
    simulateParticipantGroup, simulatePlanUpdate, resetDemo, gatherings, researchEvents, researchConsentStartedAt,
  } = useHereStore()
  const { pulseSeconds, decisionSeconds } = getResearchTiming(researchEvents)
  const [resetOpen, setResetOpen] = useState(false)

  return (
    <section className="dispatch-screen research-screen">
      <header>
        <StatusChip>Simulation controls</StatusChip>
        <h1>Researcher</h1>
        <p>These controls change the prototype on this device. Participants and responses are fictional.</p>
      </header>
      <section className="opportunity-card">
        <h2>Opportunity scenario</h2>
        <label htmlFor="demo-scenario">Scenario</label>
        <select
          className="form-select" id="demo-scenario" value={opportunityScenario}
          onChange={(event) => setOpportunityScenario(event.currentTarget.value as OpportunityScenario)}
        >
          {Object.entries(scenarios).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <Button onClick={startDemoOpportunity}>Trigger test opportunity</Button>
        <Link to="/" className="relationship-back">Open participant World</Link>
      </section>
      <section className="opportunity-card">
        <h2>Simulated time</h2>
        <p role="status">{new Date(now).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
        <div className="relationship-controls">
          {[1, 15, 120].map((minutes) => (
            <Button variant="secondary" key={minutes} onClick={() => advanceDemoClock(minutes)}>+{minutes} min</Button>
          ))}
        </div>
      </section>
      <section className="opportunity-card">
        <h2>Simulated plans</h2>
        {!Object.keys(gatherings).length && <p>Accept a test opportunity to enable plan controls.</p>}
        {Object.entries(gatherings).map(([id, gathering]) => {
          const plan = getGatheringState(gathering, now)
          if (!plan) return null
          return (
            <div className="plan-list" key={id}>
              <Link className="relationship-back" to={`/plans/${encodeURIComponent(id)}`}>{plan.seed.title} · {plan.status}</Link>
              {(plan.status === 'waiting' || plan.status === 'viable') && (
                <div className="relationship-controls">
                  <Button variant="secondary" onClick={() => simulateParticipantGroup(id, false)}>Confirm fictional group</Button>
                  <Button variant="secondary" onClick={() => simulateParticipantGroup(id, true)}>Withdraw fictional group</Button>
                </div>
              )}
              {plan.status === 'locked' && (
                <div className="relationship-controls">
                  <Button variant="secondary" onClick={() => simulatePlanUpdate(id, 'change')}>Change meeting instructions</Button>
                  <Button variant="secondary" onClick={() => simulatePlanUpdate(id, 'cancel')}>Simulate group cancellation</Button>
                </div>
              )}
            </div>
          )
        })}
      </section>
      <section className="opportunity-card">
        <h2>Usability test</h2>
        <p>Start with the Friday evening prompt in the product spec. Observe first, then ask about availability, trust, Need One, Locked, and what keeping someone in Orbit means.</p>
        <p>Participant consent is {researchConsentStartedAt === null ? 'off' : 'on'}. {researchEvents.length} anonymous events saved.</p>
        {(pulseSeconds !== undefined || decisionSeconds !== undefined) && (
          <dl className="opportunity-facts">
            {pulseSeconds !== undefined && <div><dt>Last Pulse setup</dt><dd>{pulseSeconds} sec</dd></div>}
            {decisionSeconds !== undefined && <div><dt>Last Opportunity decision</dt><dd>{decisionSeconds} sec</dd></div>}
          </dl>
        )}
        <Button variant="secondary" disabled={!researchEvents.length} onClick={() => downloadResearchEvents(researchEvents)}>
          Download anonymous events
        </Button>
      </section>
      <Button variant="secondary" aria-haspopup="dialog" onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true })
        setResetOpen(true)
      }}>Reset local session</Button>
      {resetOpen && (
        <BottomSheet title="Reset this test session?" onClose={() => setResetOpen(false)}>
          <p className="sheet-intro">This clears the drafts, plans, feedback, and changes saved on this device.</p>
          <div className="pulse-actions pulse-actions--confirmation">
            <Button variant="secondary" onClick={() => setResetOpen(false)}>Keep session</Button>
            <Button onClick={() => {
              resetDemo()
              setResetOpen(false)
            }}>Reset session</Button>
          </div>
        </BottomSheet>
      )}
    </section>
  )
}
