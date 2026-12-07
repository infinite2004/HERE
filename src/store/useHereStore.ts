import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getOpportunityStatus, type Opportunity, type OpportunityDecision, type OpportunityScenario } from '../data/opportunities'
import { getGatheringState, getInvitationStatus, type Attendance, type Gathering, type GatheringFeedback } from '../data/gatherings'
import { initialOrbit, isSimulatedConsentDue, type OrbitConnection } from '../data/orbit'
import type { ResearchEvent, ResearchEventName } from '../data/research'
import type { Intent } from '../data/world'
import { defaultPulseTiming, getPulseStatus, isPulseTimingValid, makePulseEditDraft, type ActivePulse, type PulseAudience, type PulseEditDraft, type PulseTiming } from '../data/pulse'

type HereState = {
  worldView: 'spatial' | 'list'
  orbitView: 'spatial' | 'list'
  connections: Record<string, OrbitConnection>
  blockedPeople: string[]
  privateReports: { personId: string; reason: string }[]
  requestConnection: (gatheringId: string, personId: string) => void
  withdrawConnectionRequest: (personId: string) => void
  dismissConnectionSuggestion: (gatheringId: string, personId: string) => void
  reconcileConnections: (now: number) => void
  removeConnection: (personId: string, block?: boolean) => void
  savePrivateReport: (personId: string, reason: string) => void
  selectedPersonId: string | null
  draftIntent: Intent | null
  draftTiming: PulseTiming
  draftAudience: PulseAudience
  activePulse: ActivePulse | null
  editDraft: PulseEditDraft | null
  opportunityScenario: OpportunityScenario
  researchOffset: number
  researchConsentStartedAt: number | null
  researchEvents: ResearchEvent[]
  setResearchConsent: (enabled: boolean) => void
  recordResearchEvent: (name: ResearchEventName) => void
  setOpportunityScenario: (scenario: OpportunityScenario) => void
  startDemoOpportunity: () => void
  advanceDemoClock: (minutes: number) => void
  simulateParticipantGroup: (gatheringId: string, waiting: boolean) => void
  resetDemo: () => void
  opportunityDecisions: Record<string, OpportunityDecision>
  gatherings: Record<string, Gathering>
  toggleWorldView: () => void
  toggleOrbitView: () => void
  selectPerson: (id: string) => void
  saveDraftIntent: (intent: Intent) => void
  saveDraftTiming: (timing: PulseTiming) => void
  saveDraftAudience: (audience: PulseAudience) => void
  activatePulse: (preferredPerson?: string) => boolean
  reconcilePulse: (now: number) => void
  beginPulseEdit: () => boolean
  changePulseEdit: (changes: Partial<PulseEditDraft>) => void
  discardPulseEdit: () => void
  savePulseEdit: () => boolean
  togglePulsePaused: () => void
  endPulse: () => void
  decideOpportunity: (opportunity: Opportunity, decision: OpportunityDecision) => void
  saveFeedback: (gatheringId: string, feedback: GatheringFeedback) => void
  setAttendance: (gatheringId: string, attendance: Attendance, lateMinutes?: number) => void
  leaveGathering: (gatheringId: string) => void
  acknowledgePlanChange: (gatheringId: string) => void
  simulatePlanUpdate: (gatheringId: string, update: 'change' | 'cancel') => void
  createInvitation: (gatheringId: string) => void
  resolveInvitation: (gatheringId: string, inviteId: string, action: 'claim' | 'revoke') => void
}

export const useHereStore = create<HereState>()(persist(
  (set, get, api): HereState => ({
    worldView: 'spatial',
    orbitView: 'spatial',
    connections: initialOrbit,
    blockedPeople: [],
    privateReports: [],
    requestConnection: (gatheringId, personId) => {
      const { blockedPeople, connections, gatherings } = get()
      const gathering = gatherings[gatheringId]
      const now = prototypeNow()
      if (!gathering || blockedPeople.includes(personId) || connections[personId] || gathering.dismissedConnections?.includes(personId)) return
      if (getGatheringState(gathering, now)?.status !== 'completed') return
      if (gathering.feedback?.status !== 'saved' || !gathering.feedback.reconnectWith.includes(personId)) return
      set({
        connections: { ...connections, [personId]: {
          personId, gatheringId, status: 'pending', sharedMoments: 1, requestedAt: now,
        } },
      })
      get().recordResearchEvent('connection_requested')
    },
    withdrawConnectionRequest: (personId) => {
      const { connections } = get()
      const connection = connections[personId]
      if (connection?.status !== 'pending') return
      if (isSimulatedConsentDue(connection, prototypeNow())) {
        get().reconcileConnections(prototypeNow())
        return
      }

      const next = { ...connections }
      delete next[personId]
      set({ connections: next })
      get().recordResearchEvent('connection_withdrawn')
    },
    dismissConnectionSuggestion: (gatheringId, personId) => {
      const { gatherings } = get()
      const gathering = gatherings[gatheringId]
      if (!gathering || gathering.dismissedConnections?.includes(personId)) return
      set({ gatherings: { ...gatherings, [gatheringId]: {
        ...gathering, dismissedConnections: [...(gathering.dismissedConnections ?? []), personId],
      } } })
    },
    reconcileConnections: (now) => {
      const { connections } = get()
      const due = Object.values(connections).filter((connection) => isSimulatedConsentDue(connection, now))
      if (due.length === 0) return
      const next = { ...connections }
      for (const connection of due) {
        next[connection.personId] = { ...connection, status: 'mutual' }
      }
      set({ connections: next })
    },
    removeConnection: (personId, block) => {
      const { connections, blockedPeople } = get()
      if (!connections[personId]) return
      const next = { ...connections }
      delete next[personId]
      set({ connections: next, ...(block && { blockedPeople: [...new Set([...blockedPeople, personId])] }) })
    },
    savePrivateReport: (personId, reason) => {
      const { connections, privateReports } = get()
      if (connections[personId]) set({ privateReports: [...privateReports, { personId, reason }] })
    },
    selectedPersonId: null,
    draftIntent: null,
    draftTiming: defaultPulseTiming,
    draftAudience: 'friends',
    activePulse: null,
    editDraft: null,
    opportunityScenario: 'normal',
    researchOffset: 0,
    researchConsentStartedAt: null,
    researchEvents: [],
    setResearchConsent: (enabled) => set((state) => ({
      researchConsentStartedAt: enabled ? state.researchConsentStartedAt ?? Date.now() : null,
      researchEvents: enabled ? state.researchEvents : [],
    })),
    recordResearchEvent: (name) => {
      const { researchConsentStartedAt, researchEvents } = get()
      if (researchConsentStartedAt === null) return
      const elapsedSeconds = Math.max(0, Math.floor((Date.now() - researchConsentStartedAt) / 1000))
      set({ researchEvents: [...researchEvents.slice(-499), { name, elapsedSeconds }] })
    },
    setOpportunityScenario: (opportunityScenario) => set({ opportunityScenario }),
    startDemoOpportunity: () => {
      const startsAt = prototypeNow()
      set({
        activePulse: { intent: 'Make', audience: 'friends-of-friends', startsAt, endsAt: startsAt + 90 * 60_000 },
        editDraft: null,
      })
    },
    advanceDemoClock: (minutes) => set(({ researchOffset }) => ({ researchOffset: researchOffset + minutes * 60_000 })),
    simulateParticipantGroup: (gatheringId, waiting) => {
      const { gatherings } = get()
      const gathering = gatherings[gatheringId]
      if (!gathering) return
      const now = prototypeNow()
      const status = getGatheringState(gathering, now)?.status
      if (status === 'waiting' || status === 'viable') {
        set({ gatherings: { ...gatherings, [gatheringId]: {
          ...gathering, participantOverrides: [...(gathering.participantOverrides ?? []), { at: now, waiting }],
        } } })
      }
    },
    resetDemo: () => set(api.getInitialState()),
    opportunityDecisions: {},
    gatherings: {},
    toggleWorldView: () => set((state) => ({
      worldView: state.worldView === 'spatial' ? 'list' : 'spatial',
    })),
    toggleOrbitView: () => set((state) => ({ orbitView: state.orbitView === 'spatial' ? 'list' : 'spatial' })),
    selectPerson: (id) => set((state) => ({
      selectedPersonId: state.selectedPersonId === id ? null : id,
    })),
    saveDraftIntent: (draftIntent) => set({ draftIntent }),
    saveDraftTiming: (draftTiming) => set({ draftTiming }),
    saveDraftAudience: (draftAudience) => set({ draftAudience }),
    activatePulse: (preferredPerson) => {
      const { draftIntent, draftTiming, draftAudience, activePulse } = get()
      const now = prototypeNow()
      if (!draftIntent || !isPulseTimingValid(draftTiming, now) || getPulseStatus(activePulse, now) !== 'idle') return false

      const startsAt = draftTiming.start === 'now' ? now : (draftTiming.scheduledAt ?? now)
      set({
        activePulse: { intent: draftIntent, audience: draftAudience, preferredPerson, startsAt, endsAt: startsAt + draftTiming.duration * 60_000 },
        draftTiming: { ...draftTiming, start: 'now', scheduledAt: null },
      })
      get().recordResearchEvent(draftTiming.start === 'now' ? 'pulse_activated' : 'pulse_scheduled')
      return true
    },
    reconcilePulse: (now) => {
      const { activePulse, editDraft } = get()
      if (!activePulse || getPulseStatus(activePulse, now) !== 'idle') return
      set({
        activePulse: null,
        editDraft: null,
        ...(editDraft && {
          draftIntent: editDraft.intent,
          draftTiming: isPulseTimingValid(editDraft.timing, now)
            ? editDraft.timing
            : { ...editDraft.timing, start: 'now', scheduledAt: null },
          draftAudience: editDraft.audience,
        }),
      })
    },
    beginPulseEdit: () => {
      const { activePulse, editDraft } = get()
      const now = prototypeNow()
      if (!activePulse || getPulseStatus(activePulse, now) === 'idle') return false
      if (!editDraft) set({ editDraft: makePulseEditDraft(activePulse, now) })
      return true
    },
    changePulseEdit: (changes) => {
      const { editDraft } = get()
      if (editDraft) set({ editDraft: { ...editDraft, ...changes } })
    },
    discardPulseEdit: () => set({ editDraft: null }),
    savePulseEdit: () => {
      const { activePulse, editDraft } = get()
      const now = prototypeNow()
      if (!activePulse || !editDraft || getPulseStatus(activePulse, now) === 'idle') return false
      const { intent, timing, audience } = editDraft
      if (!isPulseTimingValid(timing, now)) return false
      const startsAt = timing.start === 'now' ? Math.min(activePulse.startsAt, now) : (timing.scheduledAt ?? now)
      const endsAt = startsAt + timing.duration * 60_000
      if (endsAt <= now) return false
      set({
        activePulse: { ...activePulse, intent, audience, startsAt, endsAt, paused: startsAt <= now && activePulse.paused },
        editDraft: null,
        draftIntent: intent,
        draftTiming: { ...timing, start: 'now', scheduledAt: null },
        draftAudience: audience,
      })
      return true
    },
    togglePulsePaused: () => {
      const { activePulse } = get()
      const status = getPulseStatus(activePulse, prototypeNow())
      if (activePulse && (status === 'live' || status === 'paused')) {
        set({ activePulse: { ...activePulse, paused: status === 'live' } })
      }
    },
    endPulse: () => set({ activePulse: null, editDraft: null }),
    decideOpportunity: (opportunity, decision) => {
      const { activePulse, opportunityDecisions, opportunityScenario, gatherings, blockedPeople } = get()
      const now = prototypeNow()
      const status = getOpportunityStatus(opportunity, activePulse, now, opportunityScenario, opportunityDecisions[opportunity.id], blockedPeople)
      if (status !== 'available') return
      set({
        opportunityDecisions: { ...opportunityDecisions, [opportunity.id]: decision },
        ...(decision === 'accepted' && {
          gatherings: {
            ...gatherings,
            [opportunity.id]: {
              opportunity, acceptedAt: now,
              waitsForParticipants: opportunityScenario === 'waiting',
              staggeredParticipants: opportunityScenario === 'staggered',
            },
          },
        }),
      })
      get().recordResearchEvent(decision === 'accepted' ? 'opportunity_accepted' : 'opportunity_declined')
    },
    saveFeedback: (gatheringId, feedback) => {
      const { gatherings } = get()
      const gathering = gatherings[gatheringId]
      if (!gathering || gathering.feedback) return
      const state = getGatheringState(gathering, prototypeNow())
      if (state?.status !== 'completed') return
      const privateFeedback: GatheringFeedback = feedback.status === 'saved'
        ? {
          ...feedback,
          again: feedback.attended === false ? undefined : feedback.again,
          reconnectWith: feedback.attended === true
            ? [...new Set(feedback.reconnectWith)].filter((id) => id !== 'you' && state.participantIds.includes(id))
            : [],
        }
        : feedback
      set({ gatherings: { ...gatherings, [gatheringId]: { ...gathering, feedback: privateFeedback } } })
      get().recordResearchEvent('feedback_completed')
    },
    setAttendance: (gatheringId, attendance, lateMinutes) => {
      const { gatherings } = get()
      const gathering = gatherings[gatheringId]
      if (!gathering || getGatheringState(gathering, prototypeNow())?.status !== 'locked') return
      if (gathering.attendance === 'arrived') return
      const eta = attendance === 'late' ? lateMinutes : undefined
      if (eta !== undefined && ![5, 10, 15].includes(eta)) return
      if (gathering.attendance === attendance && gathering.lateMinutes === eta) return
      set({ gatherings: { ...gatherings, [gatheringId]: { ...gathering, attendance, lateMinutes: eta } } })
      get().recordResearchEvent('attendance_updated')
    },
    leaveGathering: (gatheringId) => {
      const { gatherings } = get()
      const gathering = gatherings[gatheringId]
      if (!gathering) return
      const status = getGatheringState(gathering, prototypeNow())?.status
      if (status !== 'waiting' && status !== 'viable' && status !== 'locked') return
      const now = prototypeNow()
      const invitations = gathering.invitations?.map((invite) =>
        getInvitationStatus(invite, now) === 'open' ? { ...invite, revokedAt: now } : invite)
      set({ gatherings: { ...gatherings, [gatheringId]: { ...gathering, cancellation: 'left', invitations } } })
      get().recordResearchEvent('plan_left')
    },
    acknowledgePlanChange: (gatheringId) => {
      const { gatherings } = get()
      const gathering = gatherings[gatheringId]
      if (!gathering?.changedAt) return
      set({ gatherings: { ...gatherings, [gatheringId]: { ...gathering, acknowledgedChange: gathering.changedAt } } })
    },
    simulatePlanUpdate: (gatheringId, update) => {
      const { gatherings } = get()
      const gathering = gatherings[gatheringId]
      if (!gathering) return
      const now = prototypeNow()
      const status = getGatheringState(gathering, now)?.status
      if (status !== 'locked') return
      const changes = update === 'cancel' ? { cancellation: 'group' as const } : { changedAt: now }
      set({ gatherings: { ...gatherings, [gatheringId]: { ...gathering, ...changes } } })
    },
    createInvitation: (gatheringId) => {
      const { gatherings } = get()
      const gathering = gatherings[gatheringId]
      if (!gathering) return
      const now = prototypeNow()
      const state = getGatheringState(gathering, now)
      if (state?.status !== 'viable' || state.participantIds.length >= state.seed.capacity) return
      const existing = gathering.invitations ?? []
      if (existing.some((invite) => ['open', 'claimed'].includes(getInvitationStatus(invite, now)))) return
      const expiresAt = Math.min(gathering.opportunity.cutoffAt, now + 3 * 60_000)
      const invitations = [...existing, { id: `${now}-${existing.length}`, expiresAt }]
      set({ gatherings: { ...gatherings, [gatheringId]: { ...gathering, invitations } } })
      get().recordResearchEvent('invite_created')
    },
    resolveInvitation: (gatheringId, inviteId, action) => {
      const { gatherings } = get()
      const gathering = gatherings[gatheringId]
      const invite = gathering?.invitations?.find(({ id }) => id === inviteId)
      const now = prototypeNow()
      if (!invite || getInvitationStatus(invite, now) !== 'open') return
      const state = getGatheringState(gathering, now)
      if (action === 'claim' && (state?.status !== 'viable' || state.participantIds.length >= state.seed.capacity)) return
      const updated = { ...invite, ...(action === 'claim' ? { claimedAt: now } : { revokedAt: now }) }
      const invitations = gathering.invitations?.map((entry) => entry.id === inviteId ? updated : entry)
      set({ gatherings: { ...gatherings, [gatheringId]: { ...gathering, invitations } } })
      if (action === 'claim') get().recordResearchEvent('invite_claimed')
    },
  }),
  {
    name: 'here-world-v1',
    partialize: ({
      worldView, orbitView, connections, blockedPeople, privateReports, draftIntent, draftTiming, draftAudience, activePulse, editDraft,
      opportunityScenario, opportunityDecisions, gatherings, researchOffset,
      researchConsentStartedAt, researchEvents,
    }) => ({
      worldView, orbitView, connections, blockedPeople, privateReports, draftIntent, draftTiming, draftAudience, activePulse, editDraft,
      opportunityScenario, opportunityDecisions, gatherings, researchOffset,
      researchConsentStartedAt, researchEvents,
    }),
  },
))

export function prototypeNow() {
  return Date.now() + useHereStore.getState().researchOffset
}
