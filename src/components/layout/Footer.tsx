import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-bw-gray2 bg-white px-8 py-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-bw-gray5">
          KI-Zentrum Schule — Wissenschaftsplattform für Lehrerfortbildner und Forscher
        </span>
        <div className="flex items-center gap-5 text-xs text-bw-gray4">
          <Link href="/impressum" className="hover:text-bw-black transition-colors">
            Impressum
          </Link>
          <Link href="/datenschutz" className="hover:text-bw-black transition-colors">
            Datenschutz
          </Link>
          <span className="text-bw-gray3">|</span>
          <span>© 2026 ZSL Baden-Württemberg</span>
        </div>
      </div>
    </footer>
  )
}
