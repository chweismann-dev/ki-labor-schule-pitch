'use client'

import { useLabStore } from '@/store/useLabStore'
import { StepIndicator } from './StepIndicator'
import { Step1Thema } from './Step1Thema'
import { Step2Ergebnisse } from './Step2Ergebnisse'
import { Step3Dokument } from './Step3Dokument'
import type { ContentItem } from '@/db/schema'

interface LaborClientProps {
  allItems: ContentItem[]
}

export function LaborClient({ allItems }: LaborClientProps) {
  const { step } = useLabStore()

  return (
    <div className="px-4 py-6 md:px-12 md:py-10 max-w-7xl mx-auto">
      <div className="mb-2 text-xs font-bold text-bw-gray4 uppercase tracking-wider">
        KI-Labor · Schritt {step} von 3
      </div>
      <h1 className="text-2xl font-black text-bw-black mb-6">Wissenschaftliche Recherche</h1>
      <StepIndicator currentStep={step} />

      {step === 1 && <Step1Thema />}
      {step === 2 && <Step2Ergebnisse allItems={allItems} />}
      {step === 3 && <Step3Dokument allItems={allItems} />}
    </div>
  )
}
