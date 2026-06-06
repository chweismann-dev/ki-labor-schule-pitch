import Link from 'next/link'

export function Nav() {
  return (
    <nav className="sticky top-0 z-40 bg-white border-b-2 border-bw-black flex items-center px-8 h-[60px]">
      <Link href="/" className="flex items-center gap-2.5 no-underline flex-shrink-0">
        <div className="h-[34px] w-[34px] bg-bw-yellow flex items-center justify-center font-black text-bw-black text-sm">
          KI
        </div>
        <span className="text-[11px] font-bold tracking-wide text-bw-black uppercase leading-tight max-w-[120px]">
          KI-Zentrum<br />Schule
        </span>
      </Link>

      <div className="flex-1 flex justify-center gap-0">
        <Link
          href="/"
          className="px-5 h-[60px] flex items-center text-sm font-medium text-bw-gray6 hover:text-bw-black border-b-2 border-transparent hover:border-bw-yellow transition-colors relative top-0.5"
        >
          Startseite
        </Link>
        <Link
          href="/labor"
          className="px-5 h-[60px] flex items-center text-sm font-medium text-bw-gray6 hover:text-bw-black border-b-2 border-transparent hover:border-bw-yellow transition-colors relative top-0.5"
        >
          KI-Labor
        </Link>
      </div>

      <div className="flex-shrink-0 flex items-center gap-3">
        <Link
          href="/labor"
          className="bg-bw-black text-white rounded-sm px-4 py-2 text-sm font-semibold hover:opacity-85 transition-opacity"
        >
          Neue Recherche
        </Link>
      </div>
    </nav>
  )
}
