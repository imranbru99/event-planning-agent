import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Forbidden" };

export default function ForbiddenPage() {
  return (
    <article className="mx-auto w-[min(640px,calc(100%-1.5rem))] py-20">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">403</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">That door stays shut.</h1>
      <p className="mt-4 text-muted">
        Your role can use the desk. This room is kept for a permission you do not hold. Staff, for example, can work the studio and still cannot edit roles or delete users.
      </p>
      <div className="mt-6 flex gap-3">
        <Link className="btn" href="/desk">Back to the desk</Link>
        <Link className="btn ghost" href="/">Home</Link>
      </div>
    </article>
  );
}
