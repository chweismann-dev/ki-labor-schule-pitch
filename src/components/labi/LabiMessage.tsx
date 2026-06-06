interface LabiMessageProps {
  role: 'user' | 'labi'
  text: string
}

export function LabiMessage({ role, text }: LabiMessageProps) {
  if (role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="bg-bw-black text-white text-sm rounded-2xl rounded-br-sm px-4 py-2.5 max-w-[80%]">
          {text}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-2.5">
      <div className="w-7 h-7 bg-bw-yellow rounded-full flex items-center justify-center font-black text-bw-black text-xs flex-shrink-0 mt-0.5">
        L
      </div>
      <div className="bg-bw-gray1 text-bw-gray6 text-sm rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[85%] leading-relaxed whitespace-pre-wrap">
        {text || <span className="animate-pulse text-bw-gray3">…</span>}
      </div>
    </div>
  )
}
