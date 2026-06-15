interface StepIndicatorProps {
  currentStep: 1 | 2 | 3
}

const STEPS = [
  { n: 1 as const, label: 'Thema & Module' },
  { n: 2 as const, label: 'Ergebnisse' },
  { n: 3 as const, label: 'Dokument' },
]

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {STEPS.map((step, i) => (
        <div key={step.n} className="flex items-center">
          <div className={`flex items-center gap-2 ${currentStep === step.n ? 'opacity-100' : 'opacity-40'}`}>
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                currentStep >= step.n ? 'bg-bw-black text-white' : 'bg-bw-gray2 text-bw-gray5'
              }`}
            >
              {step.n}
            </div>
            <span className="hidden sm:inline text-sm font-medium text-bw-gray6">{step.label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`w-4 sm:w-12 h-px mx-2 sm:mx-3 ${currentStep > step.n ? 'bg-bw-black' : 'bg-bw-gray2'}`} />
          )}
        </div>
      ))}
    </div>
  )
}
