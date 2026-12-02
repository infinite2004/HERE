import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Intent } from '../data/world'

type HereState = {
  worldView: 'spatial' | 'list'
  selectedPersonId: string | null
  draftIntent: Intent | null
  toggleWorldView: () => void
  selectPerson: (id: string) => void
  saveDraftIntent: (intent: Intent) => void
}

export const useHereStore = create<HereState>()(persist(
  (set) => ({
    worldView: 'spatial',
    selectedPersonId: null,
    draftIntent: null,
    toggleWorldView: () => set((state) => ({
      worldView: state.worldView === 'spatial' ? 'list' : 'spatial',
    })),
    selectPerson: (id) => set((state) => ({
      selectedPersonId: state.selectedPersonId === id ? null : id,
    })),
    saveDraftIntent: (draftIntent) => set({ draftIntent }),
  }),
  {
    name: 'here-world-v1',
    partialize: ({ worldView, draftIntent }) => ({ worldView, draftIntent }),
  },
))
