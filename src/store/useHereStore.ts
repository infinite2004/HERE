import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getOpportunityStatus, type Opportunity, type OpportunityDecision, type OpportunityScenario } from '../data/opportunities'
import type { Gathering } from '../data/gatherings'
import type { Intent } from '../data/world'
import { defaultPulseTiming, getPulseStatus, isPulseTimingValid, makePulseEditDraft, type ActivePulse, type PulseAudience, type PulseEditDraft, type PulseTiming } from '../data/pulse'

type HereState = {
  worldView: 'spatial' | 'list'
  selectedPersonId: string | null
  draftIntent: Intent | null
  draftTiming: PulseTiming
  draftAudience: PulseAudience
  activePulse: ActivePulse | null
  editDraft: PulseEditDraft | null
  opportunityScenario: OpportunityScenario
  opportunityDecisions: Record<string, OpportunityDecision>
  gatherings: Record<string, Gathering>
  toggleWorldView: () => void
  selectPerson: (id: string) => void
  saveDraftIntent: (intent: Intent) => void
  saveDraftTiming: (timing: PulseTiming) => void
  saveDraftAudience: (audience: PulseAudience) => void
  activatePulse: () => boolean
  reconcilePulse: (now: number) => void
  beginPulseEdit: () => boolean
  changePulseEdit: (changes: Partial<PulseEditDraft>) => void
  discardPulseEdit: () => void
  savePulseEdit: () => boolean
  togglePulsePaused: () => void
  endPulse: () => void
  decideOpportunity: (opportunity: Opportunity, decision: OpportunityDecision) => void
}

export const useHereStore = create<HereState>()(persist(
  (set, get) => ({
    worldView: 'spatial',
    selectedPersonId: null,
    draftIntent: null,
    draftTiming: defaultPulseTiming,
    draftAudience: 'friends',
    activePulse: null,
    editDraft: null,
    opportunityScenario: 'normal',
    opportunityDecisions: {},
    gatherings: {},
    toggleWorldView: () => set((state) => ({
      worldView: state.worldView === 'spatial' ? 'list' : 'spatial',
    })),
    selectPerson: (id) => set((state) => ({
      selectedPersonId: state.selectedPersonId === id ? null : id,
    })),
    saveDraftIntent: (draftIntent) => set({ draftIntent }),
    saveDraftTiming: (draftTiming) => set({ draftTiming }),
    saveDraftAudience: (draftAudience) => set({ draftAudience }),
    activatePulse: () => {
      const { draftIntent, draftTiming, draftAudience, activePulse } = get()
      const now = Date.now()
      if (!draftIntent || !isPulseTimingValid(draftTiming, now) || getPulseStatus(activePulse, now) !== 'idle') return false

      const startsAt = draftTiming.start === 'now' ? now : (draftTiming.scheduledAt ?? now)
      set({
        activePulse: { intent: draftIntent, audience: draftAudience, startsAt, endsAt: startsAt + draftTiming.duration * 60_000 },
        draftTiming: { ...draftTiming, start: 'now', scheduledAt: null },
      })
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
      const now = Date.now()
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
      const now = Date.now()
      if (!activePulse || !editDraft || getPulseStatus(activePulse, now) === 'idle') return false
      const { intent, timing, audience } = editDraft
      if (!isPulseTimingValid(timing, now)) return false
      const startsAt = timing.start === 'now' ? Math.min(activePulse.startsAt, now) : (timing.scheduledAt ?? now)
      const endsAt = startsAt + timing.duration * 60_000
      if (endsAt <= now) return false
      set({
        activePulse: { intent, audience, startsAt, endsAt, paused: startsAt <= now && activePulse.paused },
        editDraft: null,
        draftIntent: intent,
        draftTiming: { ...timing, start: 'now', scheduledAt: null },
        draftAudience: audience,
      })
      return true
    },
    togglePulsePaused: () => {
      const { activePulse } = get()
      const status = getPulseStatus(activePulse, Date.now())
      if (activePulse && (status === 'live' || status === 'paused')) {
        set({ activePulse: { ...activePulse, paused: status === 'live' } })
      }
    },
    endPulse: () => set({ activePulse: null, editDraft: null }),
    decideOpportunity: (opportunity, decision) => {
      const { activePulse, opportunityDecisions, opportunityScenario, gatherings } = get()
      const now = Date.now()
      const status = getOpportunityStatus(opportunity, activePulse, now, opportunityScenario, opportunityDecisions[opportunity.id])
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
    },
  }),
  {
    name: 'here-world-v1',
    partialize: ({
      worldView, draftIntent, draftTiming, draftAudience, activePulse, editDraft,
      opportunityScenario, opportunityDecisions, gatherings,
    }) => ({
      worldView, draftIntent, draftTiming, draftAudience, activePulse, editDraft,
      opportunityScenario, opportunityDecisions, gatherings,
    }),
  },
))
