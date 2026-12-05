import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { eventScope } from "@/lib/access";
import { budgetSnapshot } from "@/lib/budget";
import { longDate, money } from "@/lib/format";
import { Flash, PageIntro, SearchForm, StatusPill } from "@/components/ui";

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; q?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const q = (query.q || "").trim();
  const events = await prisma.event.findMany({
    where: {
      AND: [
        eventScope(user),
        q ? { OR: [{ name: { contains: q } }, { city: { contains: q } }] } : {},
      ],
    },
    include: { quotes: true, owner: true },
    orderBy: { date: "asc" },
  });
  return (
    <div>
      <PageIntro
        kicker="Events"
        title="The calendar of evenings"
        lede="Each row carries the live booked sum."
        actions={
          <>
            <Link className="btn" href="/desk/events/new">New event</Link>
            <a className="btn ghost" href="/desk/export/events">Download CSV</a>
          </>
        }
      />
      <Flash notice={query.notice} error={query.error} />
      <SearchForm action="/desk/events" q={q} placeholder="Search by name or city" />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Date</th>
              <th>Budget</th>
              <th>Booked</th>
              <th>Fit</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => {
              const snap = budgetSnapshot(event.budgetCents, event.quotes);
              return (
                <tr key={event.id}>
                  <td>
                    <Link href={`/desk/events/${event.id}`}>{event.name}</Link>
                    <div className="text-sm text-muted">{event.city || "City open"} · {event.owner.name}</div>
                  </td>
                  <td>{longDate(event.date)}</td>
                  <td>{money(event.budgetCents)}</td>
                  <td>{money(snap.bookedCents)}</td>
                  <td><StatusPill value={snap.over ? "over" : event.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {events.length === 0 ? <p className="p-4">No events match that search.</p> : null}
      </div>
    </div>
  );
}
