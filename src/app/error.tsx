"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto w-[min(640px,calc(100%-1.5rem))] py-24">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Desk pause</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">That request stopped short.</h1>
      <p className="mt-4 text-muted">The page could not finish. Events and quotes already saved are still on the desk.</p>
      <button className="btn mt-6" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
