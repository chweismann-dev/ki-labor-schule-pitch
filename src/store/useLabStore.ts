import { create } from 'zustand'

export type Step = 1 | 2 | 3
export type ModuleId = 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7' | 'M8'
export type SortBy = 'sterne' | 'modul' | 'materialform' | 'quelle'

interface LabStore {
  step: Step
  thema: string
  selectedModules: ModuleId[]
  sessionId: string | null
  isLabiOpen: boolean
  // Step 2 selection
  selectedItemIds: string[]
  sortBy: SortBy
  filterKategorie: string
  filterMaterialform: string
  filterMinSterne: number
  // Actions
  setStep: (step: Step) => void
  setThema: (thema: string) => void
  toggleModule: (module: ModuleId) => void
  selectAllModules: () => void
  clearModules: () => void
  setSessionId: (id: string) => void
  toggleLabi: () => void
  toggleItem: (id: string) => void
  selectAllItems: (ids: string[]) => void
  clearItems: () => void
  setSortBy: (sort: SortBy) => void
  setFilterKategorie: (v: string) => void
  setFilterMaterialform: (v: string) => void
  setFilterMinSterne: (v: number) => void
  reset: () => void
}

const ALL_MODULES: ModuleId[] = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8']

export const useLabStore = create<LabStore>((set) => ({
  step: 1,
  thema: '',
  selectedModules: [],
  sessionId: null,
  isLabiOpen: false,
  selectedItemIds: [],
  sortBy: 'sterne',
  filterKategorie: '',
  filterMaterialform: '',
  filterMinSterne: 0,

  setStep: (step) => set({ step }),
  setThema: (thema) => set({ thema }),
  toggleModule: (module) =>
    set((state) => ({
      selectedModules: state.selectedModules.includes(module)
        ? state.selectedModules.filter((m) => m !== module)
        : [...state.selectedModules, module],
    })),
  selectAllModules: () => set({ selectedModules: ALL_MODULES }),
  clearModules: () => set({ selectedModules: [] }),
  setSessionId: (sessionId) => set({ sessionId }),
  toggleLabi: () => set((state) => ({ isLabiOpen: !state.isLabiOpen })),
  toggleItem: (id) =>
    set((state) => ({
      selectedItemIds: state.selectedItemIds.includes(id)
        ? state.selectedItemIds.filter((i) => i !== id)
        : [...state.selectedItemIds, id],
    })),
  selectAllItems: (ids) => set({ selectedItemIds: ids }),
  clearItems: () => set({ selectedItemIds: [] }),
  setSortBy: (sortBy) => set({ sortBy }),
  setFilterKategorie: (filterKategorie) => set({ filterKategorie }),
  setFilterMaterialform: (filterMaterialform) => set({ filterMaterialform }),
  setFilterMinSterne: (filterMinSterne) => set({ filterMinSterne }),
  reset: () =>
    set({
      step: 1,
      thema: '',
      selectedModules: [],
      sessionId: null,
      selectedItemIds: [],
      sortBy: 'sterne',
      filterKategorie: '',
      filterMaterialform: '',
      filterMinSterne: 0,
    }),
}))
