import Image from 'next/image'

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
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, borderRadius: '50%', background: '#F4F3F3', flexShrink: 0, marginTop: '2px' }}>
        <Image src="/labi.png" alt="LAbbI" width={20} height={20} style={{ objectFit: 'contain' }} />
      </span>
      <div className="bg-bw-gray1 text-bw-gray6 text-sm rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[85%] leading-relaxed whitespace-pre-wrap">
        {text || <span className="animate-pulse text-bw-gray3">…</span>}
      </div>
    </div>
  )
}
