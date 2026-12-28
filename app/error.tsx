'use client'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-start justify-center gap-5 px-5">
      <h1 className="font-display text-4xl font-bold">This page stopped working</h1>
      <p className="text-lg text-muted">Your saved data is safe. Try loading the page again.</p>
      <button onClick={reset} className="btn btn-primary">Try again</button>
    </main>
  )
}
