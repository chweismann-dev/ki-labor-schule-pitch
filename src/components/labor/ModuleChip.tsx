import { MODULES } from '@/lib/modules'

interface ModuleChipProps {
  moduleId: string
  selected: boolean
  onClick: () => void
}

export function ModuleChip({ moduleId, selected, onClick }: ModuleChipProps) {
  const mod = MODULES.find((m) => m.id === moduleId)
  if (!mod) return null

  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 rounded-lg text-sm font-semibold border-2 transition-all ${
        selected ? 'text-white border-transparent' : 'bg-white text-bw-gray6 border-bw-gray2 hover:border-bw-gray4'
      }`}
      style={selected ? { backgroundColor: mod.color, borderColor: mod.color } : {}}
    >
      <span className="font-black mr-1">{mod.id}</span>
      {mod.name}
    </button>
  )
}
