import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link, useParams } from 'react-router-dom'
import { BottomSheet } from '../components/ui/BottomSheet'
import { Button } from '../components/ui/Button'
import { StatusChip } from '../components/ui/StatusChip'
import { useClock } from '../components/ui/useClock'
import { getGatheringState, getInvitationStatus, getParticipantName } from '../data/gatherings'
import { formatPulseTime } from '../data/pulse'
import { useHereStore } from '../store/useHereStore'

const titles = {
  waiting: 'Waiting for commitments',
  viable: 'The plan can happen',
  locked: 'It’s happening',
  expired: 'That plan didn’t lock',
}

export function GatheringScreen() {
  const { id = '' } = useParams()
  const gathering = useHereStore((state) => state.gatherings[id])
  const now = useClock()
  const reduceMotion = useReducedMotion()
  const createInvitation = useHereStore((state) => state.createInvitation)
  const resolveInvitation = useHereStore((state) => state.resolveInvitation)
  const [shareOpen, setShareOpen] = useState(false)
  const [copied, setCopied] = useState('')
  const state = gathering && getGatheringState(gathering, now)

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
  const cutoff = formatPulseTime(gathering.opportunity.cutoffAt)
  return (
    <section className="dispatch-screen">
      <header>
        <StatusChip tone={status === 'locked' ? 'available' : undefined}>{status === 'locked' ? 'Locked · Simulated' : 'Simulated plan'}</StatusChip>
        <h1>{titles[status]}</h1>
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
          {participantIds.length} confirmed{status !== 'locked' && ` · ${remaining} ${remaining === 1 ? 'place' : 'places'} open`}
        </p>
        <p>{status === 'waiting' ? `At least ${seed.minimum} people must confirm by ${cutoff}.`
          : status === 'expired' ? 'The group stayed below its minimum. Your place was released.'
            : status === 'viable' ? `The minimum is reached. Optional spots can fill until ${cutoff}.`
              : 'Everyone shown has confirmed.'}</p>
      </motion.article>
      {status === 'locked' && (
        <article className="opportunity-card">
          <h2>Meet here</h2>
          <p>{formatPulseTime(gathering.opportunity.startsAt)} · {seed.venue}</p>
          <p>{seed.address}<br />{seed.meetingPoint}</p>
        </article>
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
      <Link to="/" className="button button--secondary">Back to World</Link>
    </section>
  )
}
