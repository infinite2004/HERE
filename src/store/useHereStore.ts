import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Intent } from '../data/world'

import { defaultPulseTiming, type PulseTiming } from '../data/pulse'

type HereState = {
  worldView: 'spatial' | 'list'
  selectedPersonId: string | null
  draftIntent: Intent | null
  draftTiming: PulseTiming
  toggleWorldView: () => void
  selectPerson: (id: string) => void
  saveDraftIntent: (intent: Intent) => void
  saveDraftTiming: (timing: PulseTiming) => void
}

export const useHereStore = create<HereState>()(persist(
  (set) => ({
    worldView: 'spatial',
    selectedPersonId: null,
    draftIntent: null,
    draftTiming: defaultPulseTiming,
    toggleWorldView: () => set((state) => ({
      worldView: state.worldView === 'spatial' ? 'list' : 'spatial',
    })),
    selectPerson: (id) => set((state) => ({
      selectedPersonId: state.selectedPersonId === id ? null : id,
    })),
    saveDraftIntent: (draftIntent) => set({ draftIntent }),
    saveDraftTiming: (draftTiming) => set({ draftTiming }),
  }),
  {
    name: 'here-world-v1',
    partialize: ({ worldView, draftIntent, draftTiming }) => ({ worldView, draftIntent, draftTiming }),
  },
))
