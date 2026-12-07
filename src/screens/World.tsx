import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { WorldConstellation } from '../components/constellation/WorldConstellation'
import { OpportunityCard, OpportunityDetail } from '../components/opportunity/OpportunityCard'
import { PulseSheet } from '../components/pulse/PulseSheet'
import { usePulseClock } from '../components/pulse/usePulseClock'
import { formatPulseTime, getPulseMinutesRemaining, getPulseStatus, pulseAudienceLabels } from '../data/pulse'
import { BottomSheet } from '../components/ui/BottomSheet'
import { Button } from '../components/ui/Button'
import { StatusChip } from '../components/ui/StatusChip'
import { findOpportunity, getOpportunityStatus, type Opportunity } from '../data/opportunities'
import { worldPeople } from '../data/world'
import { useHereStore } from '../store/useHereStore'

export function World() {
  const navigate = useNavigate()
  const { state: routeState } = useLocation()
  const preferred = typeof routeState?.preferredPerson === 'string' ? routeState.preferredPerson : undefined
  const { worldView, selectedPersonId, toggleWorldView, selectPerson, beginPulseEdit, togglePulsePaused, endPulse } = useHereStore()
  const { opportunityScenario, opportunityDecisions, decideOpportunity, blockedPeople, recordResearchEvent } = useHereStore()
  const { pulse, now } = usePulseClock()
  const pulseStatus = getPulseStatus(pulse, now)
  const isLive = pulseStatus === 'live'
  const match = findOpportunity(pulse, now, blockedPeople)
  const opportunity = match && !opportunityDecisions[match.id] ? match : null
  const [review, setReview] = useState<Opportunity | null>(null)
  const pulseLabels = { idle: 'Your Pulse is off.', live: 'Pulse live', scheduled: 'Pulse scheduled', paused: 'Pulse paused' }
  const pulseLabel = pulseLabels[pulseStatus]
  const [dialog, setDialog] = useState<'create' | 'edit' | 'end' | null>(() => preferred && pulseStatus === 'idle' ? 'create' : null)
  const closeDialog = () => {
    setDialog(null)
    if (preferred) navigate('/', { replace: true })
  }
  const visiblePeople = worldPeople.filter((person) => !blockedPeople.includes(person.id))
  const selected = visiblePeople.find((person) => person.id === selectedPersonId)

  return (
    <section className="world">
      <div className="world-scroll">
        <div className="world-content">
          <div className="world-tools">
            <div className="world-eyebrow">
              <span aria-hidden="true">+</span>
              <span>World dispatch</span>
            </div>
            <button className="view-toggle" type="button" onClick={toggleWorldView}>
              {worldView === 'spatial' ? 'View as list' : 'View constellation'}
            </button>
          </div>

          <div className="world-object">
            <header className="world-header">
              <span className="world-mark" aria-hidden="true">+</span>
              <div>
                <h1>HERE</h1>
                <p>Friday · 6:42 PM</p>
              </div>
              <StatusChip>Simulation</StatusChip>
            </header>
            <p className="world-legend">
              Filled = open · outline = forming · peach = shared intent. Rings show trust, never distance.
            </p>
            <WorldConstellation
              view={worldView}
              people={visiblePeople}
              selectedId={selectedPersonId}
              onSelect={selectPerson}
              selfStatus={isLive && pulse ? `Live · ${pulse.intent}` : pulseStatus === 'scheduled' ? 'Scheduled' : pulseStatus === 'paused' ? 'Paused' : 'Not open'}
              live={isLive}
              showForming={pulseStatus === 'idle' || Boolean(opportunity)}
            />
            <div className="world-headline">
              {pulse && pulseStatus !== 'idle' ? (
                <>
                  <h2>{pulseLabel}</h2>
                  <p>{pulse.intent} · {pulseStatus !== 'scheduled' ? `${getPulseMinutesRemaining(pulse, now)} min left` : `Starts at ${formatPulseTime(pulse.startsAt)}`} · {pulseAudienceLabels[pulse.audience]}</p>
                </>
              ) : (
                <>
                  <h2>Open a door</h2>
                  <p>{visiblePeople.length} people are open · 1 quiet opportunity forming</p>
                </>
              )}
            </div>
          </div>

          <div className="world-context" aria-live="polite">
            {selected ? (
              <>
                <h2>{selected.name} is open</h2>
                <p>{selected.activity} · {selected.availability}<br />{selected.relationship}</p>
              </>
            ) : (
              <>
                <h2>{isLive && !opportunity ? 'Nothing has lined up yet' : 'Your people, in motion.'}</h2>
                <p>{isLive ? 'Your Pulse stays open until the end of your window.'
                  : 'You choose who can see your Pulse. Your exact location stays private.'}</p>
              </>
            )}
          </div>
          {opportunity && <OpportunityCard opportunity={opportunity} onReview={() => {
            recordResearchEvent('opportunity_reviewed')
            setReview(opportunity)
          }} />}
          <Link to="/research-privacy" className="research-privacy">Research privacy</Link>
        </div>
      </div>
      {review && (
        <OpportunityDetail
          opportunity={review}
          status={getOpportunityStatus(review, pulse, now, opportunityScenario, opportunityDecisions[review.id], blockedPeople)}
          onDecide={(decision) => {
            decideOpportunity(review, decision)
            if (decision === 'accepted' && useHereStore.getState().gatherings[review.id]) {
              navigate(`/plans/${encodeURIComponent(review.id)}`)
            }
          }}
          onClose={() => setReview(null)}
        />
      )}
      <p className="sr-only" role="status">{pulseLabel}</p>
      {pulseStatus === 'idle' ? <Button
        className="world-action"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true })
          recordResearchEvent('pulse_opened')
          setDialog('create')
        }}
      >
        I'm open
      </Button> : (
        <div className="world-pulse-actions">
          <Button
            variant="secondary"
            aria-haspopup="dialog"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true })
              if (beginPulseEdit()) setDialog('edit')
            }}
          >
            {pulseStatus === 'scheduled' ? 'Edit schedule' : 'Edit Pulse'}
          </Button>
          {pulseStatus !== 'scheduled' && (
            <Button variant="secondary" onClick={togglePulsePaused}>{isLive ? 'Pause' : 'Resume'}</Button>
          )}
          <Button variant="secondary" aria-haspopup="dialog" onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true })
            setDialog('end')
          }}>{pulseStatus === 'scheduled' ? 'Cancel scheduled Pulse' : 'End'}</Button>
        </div>
      )}
      {dialog === 'create' && pulseStatus === 'idle' && <PulseSheet preferredPerson={preferred} onClose={closeDialog} />}
      {dialog === 'edit' && pulseStatus !== 'idle' && (
        <PulseSheet editing originalStart={pulse?.startsAt} onClose={closeDialog} />
      )}
      {dialog === 'end' && pulseStatus !== 'idle' && (
        <BottomSheet title={pulseStatus === 'scheduled' ? 'Cancel your scheduled Pulse?' : 'End your Pulse?'} onClose={closeDialog}>
          <p className="sheet-intro">
            {pulseStatus === 'scheduled'
              ? 'This Pulse will no longer start at the scheduled time.'
              : 'People will stop seeing your availability. Existing commitments stay in place.'}
          </p>
          <div className="pulse-actions pulse-actions--confirmation">
            <Button variant="secondary" onClick={closeDialog}>Keep Pulse</Button>
            <Button onClick={() => {
              endPulse()
              closeDialog()
            }}>{pulseStatus === 'scheduled' ? 'Cancel Pulse' : 'End Pulse'}</Button>
          </div>
        </BottomSheet>
      )}
    </section>
  )
}
