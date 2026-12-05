import type { Metadata } from "next";
import Link from "next/link";
import { login } from "@/server/auth-actions";
import { Flash } from "@/components/ui";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; next?: string }>;
}) {
  const query = await searchParams;
  const next = query.next || "/desk";
  return (
    <article className="mx-auto w-[min(480px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Desk</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">Sign in.</h1>
      <p className="mt-3 text-muted">Use the studio account you were given, or open a planner desk.</p>
      <div className="mt-4 grid gap-4">
        <Flash notice={query.notice} error={query.error} />
        <form action={login} className="paper grid gap-4">
          <input type="hidden" name="next" value={next} />
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label className="field">
            <span>Password</span>
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <button className="btn" type="submit">Enter the desk</button>
        </form>
        <p>
          New here? <Link href="/register">Create a planner account</Link>.
        </p>
      </div>
    </article>
  );
}
