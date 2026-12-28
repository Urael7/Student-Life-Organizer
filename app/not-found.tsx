import Link from 'next/link'
import Logo from './components/Logo'

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-start justify-center gap-5 px-5">
      <Logo />
      <h1 className="font-display text-4xl font-bold">This page does not exist</h1>
      <p className="text-lg text-muted">The address may be mistyped, or the page may have moved.</p>
      <Link href="/dashboard" className="btn btn-primary">Go to your overview</Link>
    </main>
  )
}
