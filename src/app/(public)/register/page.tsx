import type { Metadata } from "next";
import Link from "next/link";
import { register } from "@/server/auth-actions";
import { Flash } from "@/components/ui";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  return (
    <article className="mx-auto w-[min(520px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">New desk</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">Open a planner account.</h1>
      <p className="mt-3 text-muted">You will own the events you create. Staff and administrator tools stay with the studio.</p>
      <div className="mt-4 grid gap-4">
        <Flash error={query.error} />
        <form action={register} className="paper grid gap-4">
          <label className="field">
            <span>Name</span>
            <input name="name" required minLength={2} maxLength={80} />
          </label>
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label className="field">
            <span>Password</span>
            <input name="password" type="password" autoComplete="new-password" required />
          </label>
          <label className="field">
            <span>Confirm password</span>
            <input name="confirm" type="password" autoComplete="new-password" required />
          </label>
          <button className="btn" type="submit">Create the desk</button>
        </form>
        <p>
          Already on the list? <Link href="/login">Sign in</Link>.
        </p>
      </div>
    </article>
  );
}
