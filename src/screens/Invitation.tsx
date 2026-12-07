import { Link, useParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { StatusChip } from '../components/ui/StatusChip'
import { useClock } from '../components/ui/useClock'
import { getGatheringState, getInvitationStatus, getParticipantName } from '../data/gatherings'
import { formatPulseTime } from '../data/pulse'
import { useHereStore } from '../store/useHereStore'

export function InvitationScreen() {
  const { gatheringId = '', inviteId = '' } = useParams()
  const gathering = useHereStore((state) => state.gatherings[gatheringId])
  const resolveInvitation = useHereStore((state) => state.resolveInvitation)
  const now = useClock()
  const state = gathering && getGatheringState(gathering, now)
  const invite = gathering?.invitations?.find(({ id }) => id === inviteId)
  const status = state?.status === 'cancelled' ? 'closed' : invite ? getInvitationStatus(invite, now) : 'missing'
  const canClaim = status === 'open' && state?.status === 'viable'
    && state.participantIds.length < state.seed.capacity
  const heading = {
    open: canClaim ? 'One spot opened' : 'This spot is unavailable',
    claimed: 'The spot was claimed',
    missing: 'Invitation unavailable',
    expired: 'This invitation expired',
    revoked: 'This invitation was revoked',
    closed: 'The plan was cancelled',
  }[status]

  return (
    <section className="dispatch-screen">
      <header>
        <StatusChip>Simulated invitation</StatusChip>
        <h1>{heading}</h1>
        {status === 'missing' && <p>This prototype can only open invitation links stored on this device.</p>}
      </header>
      {status !== 'closed' && state && invite && gathering && (
        <article className="opportunity-card">
          <h2>{state.seed.title}</h2>
          <p>{formatPulseTime(gathering.opportunity.startsAt)} · {state.seed.neighborhood} · {state.seed.cost}</p>
          <p>{state.seed.minimum}–{state.seed.capacity} people · Invite expires {formatPulseTime(invite.expiresAt)}</p>
          <p>{getParticipantName(state.seed.participantIds[0])} connects Eli to the group through a confirmed friendship.</p>
          {canClaim && <Button onClick={() => resolveInvitation(gatheringId, inviteId, 'claim')}>Take the spot as Eli</Button>}
        </article>
      )}
      <Link to={state && invite ? `/plans/${encodeURIComponent(gatheringId)}` : '/'} className="button button--secondary">
        {state && invite ? 'Back to plan' : 'Back to World'}
      </Link>
    </section>
  )
}
