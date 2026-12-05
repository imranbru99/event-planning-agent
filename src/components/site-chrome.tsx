import Link from "next/link";
import { logout } from "@/server/auth-actions";
import { setTheme } from "@/server/account-actions";
import type { SessionUser } from "@/lib/access";

const LINKS = [
  ["/method", "Method"],
  ["/services", "Services"],
  ["/stories", "Stories"],
  ["/pricing", "Pricing"],
  ["/blog", "Journal"],
  ["/about", "About"],
  ["/contact", "Contact"],
];

export function SiteHeader({ user, path }: { user: SessionUser | null; path: string }) {
  return (
    <header className="bg-charcoal text-blush">
      <div className="mx-auto flex w-[min(1120px,calc(100%-1.5rem))] flex-wrap items-center justify-between gap-4 py-4">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <span className="seal" aria-hidden="true">
            H
          </span>
          <span>
            <strong className="block font-serif text-3xl leading-none tracking-wide">Hostwork</strong>
            <small className="text-[0.68rem] uppercase tracking-[0.22em] text-blush/80">Planner&apos;s desk</small>
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm" aria-label="Primary">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="no-underline hover:underline">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-wrap items-center gap-2">
          <form action={setTheme}>
            <input type="hidden" name="returnTo" value={path || "/"} />
            <input type="hidden" name="theme" value="blush" />
            <button className="btn small ghost !border-blush/40 !text-blush" type="submit">
              Blush
            </button>
          </form>
          <form action={setTheme}>
            <input type="hidden" name="returnTo" value={path || "/"} />
            <input type="hidden" name="theme" value="cellar" />
            <button className="btn small ghost !border-blush/40 !text-blush" type="submit">
              Cellar
            </button>
          </form>
          {user ? (
            <>
              <Link className="btn small" href="/desk">
                Open the desk
              </Link>
              <form action={logout}>
                <button className="btn small ghost !border-blush/40 !text-blush" type="submit">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link className="btn small ghost !border-blush/40 !text-blush" href="/login">
                Sign in
              </Link>
              <Link className="btn small" href="/register">
                Open a desk
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line/80">
      <div className="mx-auto grid w-[min(1120px,calc(100%-1.5rem))] gap-6 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-serif text-3xl">Hostwork</p>
          <p className="mt-2 max-w-sm text-sm text-muted">
            Planners keep the event, the vendors, the tasks, and the budget in cents on one desk. Quotes stay quotes.
          </p>
        </div>
        <div className="text-sm">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Visit</p>
          <ul className="mt-2 grid gap-1">
            <li><Link href="/features">Features</Link></li>
            <li><Link href="/faq">Questions</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/terms">Terms</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Studio</p>
          <p className="mt-2">Imran Ahmed</p>
          <p><a href="mailto:me@imrandev.bd">me@imrandev.bd</a></p>
          <p><a href="https://github.com/imranbru99">github.com/imranbru99</a></p>
        </div>
      </div>
    </footer>
  );
}
