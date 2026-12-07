import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Intent } from '../data/world'

import { defaultPulseTiming, getPulseStatus, isPulseTimingValid, type ActivePulse, type PulseAudience, type PulseTiming } from '../data/pulse'

type HereState = {
  worldView: 'spatial' | 'list'
  selectedPersonId: string | null
  draftIntent: Intent | null
  draftTiming: PulseTiming
  draftAudience: PulseAudience
  activePulse: ActivePulse | null
  toggleWorldView: () => void
  selectPerson: (id: string) => void
  saveDraftIntent: (intent: Intent) => void
  saveDraftTiming: (timing: PulseTiming) => void
  saveDraftAudience: (audience: PulseAudience) => void
  activatePulse: () => boolean
  reconcilePulse: (now: number) => void
}

export const useHereStore = create<HereState>()(persist(
  (set, get) => ({
    worldView: 'spatial',
    selectedPersonId: null,
    draftIntent: null,
    draftTiming: defaultPulseTiming,
    draftAudience: 'friends',
    activePulse: null,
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
      const { activePulse } = get()
      if (activePulse && getPulseStatus(activePulse, now) === 'idle') set({ activePulse: null })
    },
  }),
  {
    name: 'here-world-v1',
    partialize: ({ worldView, draftIntent, draftTiming, draftAudience, activePulse }) => ({ worldView, draftIntent, draftTiming, draftAudience, activePulse }),
  },
))
