import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { eventScope } from "@/lib/access";
import { budgetSnapshot } from "@/lib/budget";
import { isBudgetWatchEnabled } from "@/lib/settings";
import { longDate, money } from "@/lib/format";
import { Flash, PageIntro, StatusPill } from "@/components/ui";

export default async function DeskPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; warning?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const [events, openTasks, unread, watchOn] = await Promise.all([
    prisma.event.findMany({
      where: eventScope(user),
      include: { quotes: true },
      orderBy: { date: "asc" },
    }),
    prisma.task.count({ where: { event: eventScope(user), status: { not: "done" } } }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
    isBudgetWatchEnabled(),
  ]);
  const snaps = events.map((event) => ({ event, ...budgetSnapshot(event.budgetCents, event.quotes) }));
  const over = snaps.filter((row) => row.over).length;
  return (
    <div>
      <PageIntro
        kicker={`Good day, ${user.name.split(" ")[0]}`}
        title="Your desk"
        lede="Events you can touch, with booked quotes measured against each budget."
        actions={<Link className="btn" href="/desk/events/new">New event</Link>}
      />
      <Flash notice={query.notice} error={query.error} warning={query.warning} />
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          ["Events", String(events.length)],
          ["Over budget", String(over)],
          ["Open tasks", String(openTasks)],
        ].map(([label, value]) => (
          <section key={label} className="paper">
            <p className="text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
            <p className="font-serif text-5xl">{value}</p>
          </section>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">
        Budget watch is {watchOn ? "on" : "off"}. You have {unread} unread {unread === 1 ? "notice" : "notices"}.
      </p>
      <div className="mt-6 grid gap-3">
        {snaps.map(({ event, bookedCents, over: isOver }) => (
          <Link key={event.id} href={`/desk/events/${event.id}`} className="paper flex flex-wrap items-center justify-between gap-3 no-underline">
            <div>
              <h2 className="font-serif text-3xl">{event.name}</h2>
              <p className="text-sm text-muted">{longDate(event.date)} · {event.city || "City open"}</p>
            </div>
            <div className="text-right">
              <StatusPill value={isOver ? "over" : event.status} />
              <p className="mt-1 text-sm">{money(bookedCents)} booked of {money(event.budgetCents)}</p>
            </div>
          </Link>
        ))}
        {events.length === 0 ? <p>Create the first event and give it a budget in dollars. Hostwork stores the cents.</p> : null}
      </div>
    </div>
  );
}
