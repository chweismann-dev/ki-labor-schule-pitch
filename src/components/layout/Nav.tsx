import Link from 'next/link'
import Image from 'next/image'

export function Nav() {
  return (
    <nav className="sticky top-0 z-40 flex h-[60px] items-center border-b-2 border-bw-black bg-white px-4 sm:px-8">
      <Link href="/" className="flex flex-shrink-0 items-center no-underline">
        <Image src="/logo.png" alt="KI-Zentrum Schule" height={34} width={120} className="h-[34px] w-auto" />
      </Link>

      <div className="flex flex-1 justify-center gap-0">
        <Link
          href="/"
          className="relative top-0.5 flex h-[60px] items-center border-b-2 border-transparent px-2 sm:px-5 text-xs sm:text-sm font-medium text-bw-gray6 transition-colors hover:border-bw-yellow hover:text-bw-black"
        >
          <span className="sm:hidden">Start</span>
          <span className="hidden sm:inline">Startseite</span>
        </Link>
        <Link
          href="/labor"
          className="relative top-0.5 flex h-[60px] items-center border-b-2 border-transparent px-2 sm:px-5 text-xs sm:text-sm font-medium text-bw-gray6 transition-colors hover:border-bw-yellow hover:text-bw-black"
        >
          KI-Labor
        </Link>
        <Link
          href="/fortbildner"
          className="relative top-0.5 flex h-[60px] items-center border-b-2 border-transparent px-2 sm:px-5 text-xs sm:text-sm font-medium text-bw-gray6 transition-colors hover:border-bw-yellow hover:text-bw-black"
        >
          <span className="sm:hidden">Tools</span>
          <span className="hidden sm:inline">Fortbildungstools</span>
        </Link>
      </div>

    </nav>
  )
}
