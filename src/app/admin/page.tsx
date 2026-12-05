import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { budgetSnapshot } from "@/lib/budget";
import { isBudgetWatchEnabled } from "@/lib/settings";
import { money, titleCase } from "@/lib/format";
import { BarChart, PageIntro } from "@/components/ui";

export default async function AdminHome() {
  const [events, quotes, tasks, users, jobs] = await Promise.all([
    prisma.event.findMany({ include: { quotes: { include: { vendor: true } } } }),
    prisma.vendorQuote.findMany({ include: { vendor: true } }),
    prisma.task.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.user.count(),
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const snaps = events.map((event) => budgetSnapshot(event.budgetCents, event.quotes));
  const over = snaps.filter((snap) => snap.over).length;
  const within = snaps.length - over;
  const watchOn = await isBudgetWatchEnabled();
  const byCategory = new Map<string, number>();
  for (const quote of quotes) {
    if (quote.status !== "booked") continue;
    byCategory.set(quote.vendor.category, (byCategory.get(quote.vendor.category) || 0) + quote.amountCents);
  }
  const categoryRows = [...byCategory.entries()].map(([label, value]) => ({
    label: titleCase(label),
    value,
    hint: money(value),
  }));
  const statusRows = ["requested", "booked", "declined"].map((status) => {
    const value = quotes.filter((quote) => quote.status === status).length;
    return { label: titleCase(status), value, hint: String(value) };
  });
  return (
    <div>
      <PageIntro
        kicker="Back office"
        title="Studio board"
        lede={watchOn ? "Budget watch is on. Charts use the live booked sums." : "Budget watch is off. Charts still use the live booked sums."}
        actions={<Link className="btn" href="/admin/jobs">Run a check</Link>}
      />
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          ["Events", String(events.length)],
          ["Over budget", String(over)],
          ["Inside budget", String(within)],
          ["People", String(users)],
        ].map(([label, value]) => (
          <section key={label} className="paper">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">{label}</p>
            <p className="font-serif text-5xl">{value}</p>
          </section>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="paper">
          <h2 className="font-serif text-3xl">Booked cents by vendor kind</h2>
          <div className="mt-4">
            <BarChart rows={categoryRows} />
          </div>
        </section>
        <section className="paper">
          <h2 className="font-serif text-3xl">Quote statuses</h2>
          <div className="mt-4">
            <BarChart rows={statusRows} />
          </div>
        </section>
        <section className="paper">
          <h2 className="font-serif text-3xl">Tasks</h2>
          <div className="mt-4">
            <BarChart
              rows={tasks.map((row) => ({
                label: titleCase(row.status),
                value: row._count._all,
                hint: String(row._count._all),
              }))}
            />
          </div>
        </section>
        <section className="paper">
          <h2 className="font-serif text-3xl">Recent jobs</h2>
          <ul className="mt-3 grid gap-2">
            {jobs.map((job) => (
              <li key={job.id}>
                <Link href="/admin/jobs">{job.type}</Link> · {job.status}
              </li>
            ))}
            {jobs.length === 0 ? <li>No jobs yet.</li> : null}
          </ul>
        </section>
      </div>
    </div>
  );
}
