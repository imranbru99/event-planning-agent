import Link from "next/link";
import { money, moneyWithCents, titleCase } from "@/lib/format";

const TONE: Record<string, string> = {
  booked: "ok",
  confirmed: "ok",
  done: "ok",
  wrapped: "ok",
  completed: "ok",
  closed: "ok",
  active: "ok",
  requested: "wine",
  planning: "wine",
  open: "wine",
  doing: "wine",
  pending: "wine",
  running: "wine",
  new: "wine",
  read: "muted",
  declined: "muted",
  cancelled: "muted",
  failed: "over",
  over: "over",
};

export function StatusPill({ value }: { value: string }) {
  return <span className={`pill ${TONE[value] || "muted"}`}>{titleCase(value)}</span>;
}

export function Flash({
  notice,
  error,
  warning,
}: {
  notice?: string;
  error?: string;
  warning?: string;
}) {
  if (!notice && !error && !warning) return null;
  return (
    <div className="grid gap-2">
      {error ? <p className="flash error">{error}</p> : null}
      {warning ? <p className="flash warning">{warning}</p> : null}
      {notice ? <p className="flash notice">{notice}</p> : null}
    </div>
  );
}

export function PageIntro({
  kicker,
  title,
  lede,
  actions,
}: {
  kicker?: string;
  title: string;
  lede?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker ? <p className="text-xs uppercase tracking-[0.22em] text-wine">{kicker}</p> : null}
        <h1 className="mt-1 font-serif text-5xl leading-none text-ink">{title}</h1>
        {lede ? <p className="mt-3 max-w-2xl text-muted">{lede}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function Crumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="mb-4 text-sm text-muted" aria-label="Breadcrumb">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`}>
          {index > 0 ? <span aria-hidden="true"> / </span> : null}
          {item.href ? <Link href={item.href}>{item.label}</Link> : <span>{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function EmptyState({
  title,
  body,
  href,
  label,
}: {
  title: string;
  body: string;
  href?: string;
  label?: string;
}) {
  return (
    <div className="paper">
      <h2 className="font-serif text-3xl">{title}</h2>
      <p className="mt-2 max-w-xl text-muted">{body}</p>
      {href && label ? (
        <Link className="btn mt-4" href={href}>
          {label}
        </Link>
      ) : null}
    </div>
  );
}

export function BudgetLedger({
  name,
  budgetCents,
  bookedCents,
  watchOn,
}: {
  name: string;
  budgetCents: number;
  bookedCents: number;
  watchOn?: boolean;
}) {
  const remaining = budgetCents - bookedCents;
  const over = bookedCents > budgetCents;
  const ratio = budgetCents <= 0 ? (bookedCents > 0 ? 1 : 0) : bookedCents / budgetCents;
  const width = Math.max(0, Math.min(100, Math.round(ratio * 100)));
  return (
    <section className={over ? "ledger over" : "ledger inside"} aria-label={`${name} budget`}>
      <div className="ledger-top">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">{name}</p>
          <strong className="mt-1 block font-serif text-3xl">{over ? "Over the budget" : "Inside the budget"}</strong>
        </div>
        <span className={over ? "stamp over" : "stamp inside"}>{over ? "Over" : "Inside"}</span>
      </div>
      <div className="ledger-track" aria-hidden="true">
        <span style={{ width: `${width}%` }} />
      </div>
      <dl className="ledger-figures">
        <div>
          <dt>Budget</dt>
          <dd>{moneyWithCents(budgetCents)}</dd>
        </div>
        <div>
          <dt>Booked</dt>
          <dd>{moneyWithCents(bookedCents)}</dd>
        </div>
        <div>
          <dt>{remaining < 0 ? "Past budget" : "Remaining"}</dt>
          <dd>{money(Math.abs(remaining))}</dd>
        </div>
      </dl>
      {watchOn === false ? (
        <p className="mt-3 px-3 text-sm text-muted">Budget watch is off, so the coordinator stays quiet. The booked sum is still live.</p>
      ) : null}
    </section>
  );
}

export function BarChart({ rows }: { rows: { label: string; value: number; hint: string }[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  if (!rows.length) return <p className="text-muted">Nothing to chart yet.</p>;
  return (
    <div className="bars">
      {rows.map((row) => (
        <div key={row.label} className="bar-row">
          <div className="bar-label">
            <span>{row.label}</span>
            <strong>{row.hint}</strong>
          </div>
          <div className="bar-track">
            <span style={{ width: `${Math.round((row.value / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SearchForm({ action, q, placeholder }: { action: string; q?: string; placeholder: string }) {
  return (
    <form action={action} method="get" className="mb-4 flex flex-wrap items-end gap-2">
      <label className="field min-w-60 flex-1">
        <span>Search</span>
        <input name="q" defaultValue={q || ""} placeholder={placeholder} />
      </label>
      <button className="btn small ghost" type="submit">
        Search
      </button>
    </form>
  );
}
