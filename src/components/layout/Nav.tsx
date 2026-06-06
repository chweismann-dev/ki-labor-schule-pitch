import Link from 'next/link'
import Image from 'next/image'

export function Nav() {
  return (
    <nav className="sticky top-0 z-40 flex h-[60px] items-center border-b-2 border-bw-black bg-white px-8">
      <Link href="/" className="flex flex-shrink-0 items-center gap-2.5 no-underline">
        <Image src="/logo.png" alt="KI-Zentrum Schule" height={34} width={120} style={{ height: '34px', width: 'auto' }} />
        <span className="max-w-[120px] text-[11px] font-bold uppercase leading-tight tracking-wide text-bw-black">
          KI-Zentrum<br />Schule
        </span>
      </Link>

      <div className="flex flex-1 justify-center gap-0">
        <Link
          href="/"
          className="relative top-0.5 flex h-[60px] items-center border-b-2 border-transparent px-5 text-sm font-medium text-bw-gray6 transition-colors hover:border-bw-yellow hover:text-bw-black"
        >
          Startseite
        </Link>
        <Link
          href="/labor"
          className="relative top-0.5 flex h-[60px] items-center border-b-2 border-transparent px-5 text-sm font-medium text-bw-gray6 transition-colors hover:border-bw-yellow hover:text-bw-black"
        >
          KI-Labor
        </Link>
      </div>

      <div className="flex flex-shrink-0 items-center gap-3">
        <Link
          href="/labor"
          className="rounded-sm bg-bw-black px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-85"
        >
          Neue Recherche
        </Link>
      </div>
    </nav>
  )
}
