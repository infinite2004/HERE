import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link, useParams } from 'react-router-dom'
import { ConnectionSuggestions } from '../components/gathering/ConnectionSuggestions'
import { FeedbackSheet } from '../components/gathering/FeedbackSheet'
import { BottomSheet } from '../components/ui/BottomSheet'
import { Button } from '../components/ui/Button'
import { StatusChip } from '../components/ui/StatusChip'
import { useClock } from '../components/ui/useClock'
import { getGatheringState, getInvitationStatus, getParticipantName, getSimulatedArrival } from '../data/gatherings'
import { formatPulseTime } from '../data/pulse'
import { useHereStore } from '../store/useHereStore'

const titles = {
  waiting: 'Waiting for commitments',
  viable: 'The plan can happen',
  locked: 'It’s happening',
  completed: 'Gathering complete',
  cancelled: 'Plan cancelled',
  expired: 'That plan didn’t lock',
}

export function GatheringScreen() {
  const { id = '' } = useParams()
  const gathering = useHereStore((state) => state.gatherings[id])
  const now = useClock()
  const recordResearchEvent = useHereStore((state) => state.recordResearchEvent)
  const seenLocked = useRef(false)
  const reduceMotion = useReducedMotion()
  const setAttendance = useHereStore((state) => state.setAttendance)
  const leaveGathering = useHereStore((state) => state.leaveGathering)
  const acknowledgeChange = useHereStore((state) => state.acknowledgePlanChange)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const createInvitation = useHereStore((state) => state.createInvitation)
  const resolveInvitation = useHereStore((state) => state.resolveInvitation)
  const [etaOpen, setEtaOpen] = useState(false)
  const [eta, setEta] = useState(5)
  const [directionsOpen, setDirectionsOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [copied, setCopied] = useState('')
  const state = gathering && getGatheringState(gathering, now)

  useEffect(() => {
    if (state?.status === 'locked' && !seenLocked.current) {
      recordResearchEvent('locked_plan_seen')
      seenLocked.current = true
    }
  }, [state?.status, recordResearchEvent])

  if (!gathering || !state) {
    return (
      <section className="dispatch-screen">
        <h1>Plan unavailable</h1>
        <Link to="/" className="button button--secondary">Back to World</Link>
      </section>
    )
  }

  const { participantIds, seed, status } = state
  const remaining = seed.capacity - participantIds.length
  const invite = gathering.invitations?.[gathering.invitations.length - 1]
  const inviteStatus = invite && getInvitationStatus(invite, now)
  const invitePath = invite ? `/invite/${encodeURIComponent(id)}/${encodeURIComponent(invite.id)}` : ''
  const inviteLink = invite ? new URL(import.meta.env.BASE_URL.replace(/\/$/, '') + invitePath, window.location.origin).href : ''
  const canLeave = status === 'viable' || status === 'waiting' || status === 'locked'
  const changed = status === 'locked' && gathering.changedAt !== gathering.acknowledgedChange
  const heading = status === 'cancelled' && gathering.cancellation === 'left' ? 'You left the plan'
    : status === 'locked' && gathering.attendance && gathering.attendance !== 'did-not-attend' ? 'See you there' : titles[status]
  const cutoff = formatPulseTime(gathering.opportunity.cutoffAt)
  return (
    <section className="dispatch-screen">
      <header>
        <StatusChip tone={status === 'locked' ? 'available' : undefined}>{status === 'locked' ? 'Locked · Simulated' : 'Simulated plan'}</StatusChip>
        <h1>{heading}</h1>
        <p>{seed.minimum} minimum · {seed.capacity} maximum</p>
      </header>
      <motion.article
        key={status === 'locked' ? 'locked' : 'forming'}
        className={status === 'locked' ? 'opportunity-card locked-card' : 'opportunity-card'}
        initial={status === 'locked' ? { opacity: 0, scale: reduceMotion ? 1 : 0.96 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduceMotion ? 0.06 : 0.36, ease: [0.16, 1, 0.3, 1] }}
      >
        <h2>{seed.title}</h2>
        <div className="participant-group">
          <svg aria-hidden="true" viewBox="0 0 320 96" preserveAspectRatio="none">
            <ellipse cx="160" cy="48" rx="145" ry="40" />
          </svg>
          <ul aria-label="Confirmed participants">
            {participantIds.map((id) => <li key={id}>{getParticipantName(id)}</li>)}
          </ul>
        </div>
        <p role="status">
          {participantIds.length} confirmed{canLeave && status !== 'locked' && ` · ${remaining} ${remaining === 1 ? 'place' : 'places'} open`}
        </p>
        <p>{status === 'waiting' ? `At least ${seed.minimum} people must confirm by ${cutoff}.`
          : status === 'expired' ? 'The group stayed below its minimum. Your place was released.'
            : status === 'viable' ? `The minimum is reached. Optional spots can fill until ${cutoff}.`
              : status === 'cancelled' ? 'The confirmed meeting details are closed.'
                : status === 'completed' ? 'The scheduled gathering window has ended.'
                  : 'Everyone shown has confirmed.'}</p>
      </motion.article>
      {status === 'locked' && (
        <>
          {changed && <article className="opportunity-card">
            <h2>Plan changed</h2>
            <p>The meeting instructions changed. The venue and time stayed the same.</p>
            <Button variant="secondary" onClick={() => acknowledgeChange(id)}>Got it</Button>
          </article>}
          <article className="opportunity-card">
            <h2>Meet here</h2>
            <p>{formatPulseTime(gathering.opportunity.startsAt)} · {seed.venue}</p>
            <p>{seed.address}<br />{state.meetingPoint}</p>
            <Button variant="secondary" aria-expanded={directionsOpen} onClick={() => setDirectionsOpen(!directionsOpen)}>
              {directionsOpen ? 'Hide directions' : 'Open directions'}
            </Button>
            {directionsOpen && <p>Simulated directions to {seed.venue}. Use the address above to find the public meeting point.</p>}
          </article>
          {gathering.attendance ? (
            <article className="opportunity-card">
              <h2>Attendance</h2>
              <p role="status">
                {{ 'heading-out': 'On the way', late: 'Running late', arrived: 'Arrived', 'did-not-attend': 'Unable to attend' }[gathering.attendance]}
                {gathering.attendance === 'late' && gathering.lateMinutes && ` · ${gathering.lateMinutes} min`}
              </p>
              <ul className="attendance-list" aria-label="Simulated arrival status">
                {participantIds.filter((id) => id !== 'you').map((id, index) => (
                  <li key={id}>{getParticipantName(id)} · {getSimulatedArrival(index, gathering.opportunity.startsAt, now)}</li>
                ))}
              </ul>
              <div className="pulse-actions">
                <Button variant="secondary" disabled={gathering.attendance === 'arrived'} aria-haspopup="dialog" onClick={() => setEtaOpen(true)}>Running late</Button>
                <Button disabled={gathering.attendance === 'arrived'} onClick={() => setAttendance(id, 'arrived')}>I’m here</Button>
              </div>
            </article>
          ) : <Button onClick={() => setAttendance(id, 'heading-out')}>I’m heading out</Button>}
        </>
      )}
      {etaOpen && status === 'locked' && (
        <BottomSheet title="How late will you be?" onClose={() => setEtaOpen(false)}>
          <p className="sheet-intro">Choose an estimate for this simulated group.</p>
          <label className="invite-link" htmlFor="arrival-estimate">Estimated delay</label>
          <select className="form-select" id="arrival-estimate" value={eta} onChange={(event) => setEta(Number(event.currentTarget.value))}>
            {[5, 10, 15].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
          </select>
          <Button onClick={() => {
            setAttendance(id, 'late', eta)
            setEtaOpen(false)
          }}>Save estimate</Button>
        </BottomSheet>
      )}
      {status === 'viable' && (remaining > 0 || invite) && (
        <Button variant="secondary" aria-haspopup="dialog" onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true })
          setShareOpen(true)
        }}>{invite ? 'View optional invite' : 'Open one optional spot'}</Button>
      )}
      {shareOpen && (
        <BottomSheet title="One optional spot" onClose={() => setShareOpen(false)}>
          <p className="sheet-intro">Friends of friends only. The group can go ahead without this spot. Invite previews show the activity, time, cost, and public venue area.</p>
          <div className="opportunity-review">
            {inviteStatus === 'open' && status === 'viable' && invite && <>
              <p>Link active until {formatPulseTime(invite.expiresAt)}. Claims are simulated on this device.</p>
              <label className="invite-link">Invite link <input readOnly value={inviteLink} onFocus={(event) => event.currentTarget.select()} /></label>
              <Button onClick={async () => {
                try {
                  await navigator.clipboard.writeText(inviteLink)
                  setCopied('Link copied.')
                } catch {
                  setCopied('Select and copy the link above.')
                }
              }}>Copy invite link</Button>
              <p role="status">{copied}</p>
              <Link to={invitePath} className="button button--secondary">Preview as Eli</Link>
              <Button variant="secondary" onClick={() => resolveInvitation(id, invite.id, 'revoke')}>Revoke invite</Button>
            </>}
            {inviteStatus === 'open' && status !== 'viable' && <p role="status">This spot is unavailable while the group is closed or below its minimum.</p>}
            {inviteStatus === 'claimed' && <p role="status">The spot was claimed by Eli through {getParticipantName(seed.participantIds[0])}.</p>}
            {inviteStatus === 'expired' && <p role="status">This invitation expired.</p>}
            {inviteStatus === 'revoked' && <p role="status">This invitation was revoked.</p>}
            {status === 'viable' && remaining > 0 && inviteStatus !== 'open' && inviteStatus !== 'claimed' && (
              <Button onClick={() => {
                setCopied('')
                createInvitation(id)
              }}>Create invite link</Button>
            )}
          </div>
        </BottomSheet>
      )}
      {status === 'completed' && (gathering.feedback
        ? <p role="status">{gathering.feedback.status === 'skipped' ? 'You skipped the check-in.' : 'Your check-in was saved privately.'}</p>
        : <Button aria-haspopup="dialog" onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true })
          setFeedbackOpen(true)
        }}>Leave private feedback</Button>)}
      {status === 'completed' && gathering.feedback?.status === 'saved' && (
        <ConnectionSuggestions gatheringId={id} gathering={gathering} />
      )}
      {feedbackOpen && status === 'completed' && !gathering.feedback && (
        <FeedbackSheet gatheringId={id} participantIds={participantIds} onClose={() => setFeedbackOpen(false)} />
      )}
      {canLeave && <Button variant="secondary" aria-haspopup="dialog" onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true })
        setLeaveOpen(true)
      }}>{status === 'locked' ? 'Unable to attend' : 'Leave before lock'}</Button>}
      {leaveOpen && canLeave && (
        <BottomSheet title="Leave this plan?" onClose={() => setLeaveOpen(false)}>
          <p className="sheet-intro">Your place will be released and the confirmed meeting details will close.</p>
          <div className="pulse-actions pulse-actions--confirmation">
            <Button variant="secondary" onClick={() => setLeaveOpen(false)}>Keep plan</Button>
            <Button onClick={() => {
              leaveGathering(id)
              setLeaveOpen(false)
            }}>Leave plan</Button>
          </div>
        </BottomSheet>
      )}
      <Link to="/plans" className="button button--secondary">Back to Plans</Link>
    </section>
  )
}
