import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { budgetSnapshot } from "@/lib/budget";
import { longDate, money } from "@/lib/format";
import { PageIntro, SearchForm, StatusPill } from "@/components/ui";

export default async function AdminEventsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const query = await searchParams;
  const q = (query.q || "").trim();
  const events = await prisma.event.findMany({
    where: q ? { OR: [{ name: { contains: q } }, { city: { contains: q } }] } : {},
    include: { quotes: true, owner: true },
    orderBy: { date: "asc" },
  });
  return (
    <div>
      <PageIntro kicker="Studio" title="All events" lede="Every planner's evening, with the booked sum beside the budget." actions={<a className="btn ghost" href="/admin/export/events">Download CSV</a>} />
      <SearchForm action="/admin/events" q={q} placeholder="Search name or city" />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Planner</th>
              <th>Date</th>
              <th>Booked</th>
              <th>Fit</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => {
              const snap = budgetSnapshot(event.budgetCents, event.quotes);
              return (
                <tr key={event.id}>
                  <td><Link href={`/admin/events/${event.id}`}>{event.name}</Link></td>
                  <td>{event.owner.name}</td>
                  <td>{longDate(event.date)}</td>
                  <td>{money(snap.bookedCents)} / {money(event.budgetCents)}</td>
                  <td><StatusPill value={snap.over ? "over" : event.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
