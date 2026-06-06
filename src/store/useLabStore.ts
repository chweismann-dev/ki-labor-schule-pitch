import { create } from 'zustand'

export type Step = 1 | 2 | 3
export type ModuleId = 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7' | 'M8'

interface LabStore {
  step: Step
  thema: string
  selectedModules: ModuleId[]
  sessionId: string | null
  isLabiOpen: boolean
  setStep: (step: Step) => void
  setThema: (thema: string) => void
  toggleModule: (module: ModuleId) => void
  setSessionId: (id: string) => void
  toggleLabi: () => void
  reset: () => void
}

export const useLabStore = create<LabStore>((set) => ({
  step: 1,
  thema: '',
  selectedModules: [],
  sessionId: null,
  isLabiOpen: false,
  setStep: (step) => set({ step }),
  setThema: (thema) => set({ thema }),
  toggleModule: (module) =>
    set((state) => ({
      selectedModules: state.selectedModules.includes(module)
        ? state.selectedModules.filter((m) => m !== module)
        : [...state.selectedModules, module],
    })),
  setSessionId: (sessionId) => set({ sessionId }),
  toggleLabi: () => set((state) => ({ isLabiOpen: !state.isLabiOpen })),
  reset: () => set({ step: 1, thema: '', selectedModules: [], sessionId: null }),
}))
