/** Three classes on a timetable. The same drawing is the app icon (app/icon.svg). */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#11684D" />
      <rect x="7" y="7" width="8" height="11" rx="2" fill="#fff" />
      <rect x="17" y="7" width="8" height="6" rx="2" fill="#F2B33D" />
      <rect x="17" y="15" width="8" height="10" rx="2" fill="#fff" />
      <rect x="7" y="20" width="8" height="5" rx="2" fill="#8FD3B6" />
    </svg>
  )
}

export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 font-display text-xl font-bold">
      <LogoMark />
      UniMate
    </span>
  )
}
