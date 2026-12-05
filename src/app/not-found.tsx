import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto w-[min(640px,calc(100%-1.5rem))] py-24">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Missing card</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">That page is not on the seating chart.</h1>
      <p className="mt-4 text-muted">The address does not match a public page, a desk, or the back office.</p>
      <div className="mt-6 flex gap-3">
        <Link className="btn" href="/">Home</Link>
        <Link className="btn ghost" href="/desk">Desk</Link>
      </div>
    </main>
  );
}
