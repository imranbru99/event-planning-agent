import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canWriteEvent, eventScope } from "@/lib/access";
import { money, titleCase } from "@/lib/format";
import { setQuoteStatus } from "@/server/workspace-actions";
import { Flash, PageIntro, StatusPill } from "@/components/ui";

export default async function QuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; warning?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const quotes = await prisma.vendorQuote.findMany({
    where: { event: eventScope(user) },
    include: { event: true, vendor: true },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div>
      <PageIntro
        kicker="Quotes"
        title="Every vendor line"
        lede="Book a line to spend the budget. Decline a line to leave the cents untouched."
        actions={<a className="btn ghost" href="/desk/export/quotes">Download CSV</a>}
      />
      <Flash notice={query.notice} error={query.error} warning={query.warning} />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Vendor</th>
              <th>Amount</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((quote) => (
              <tr key={quote.id}>
                <td><Link href={`/desk/events/${quote.eventId}`}>{quote.event.name}</Link></td>
                <td>
                  {quote.vendor.name}
                  <div className="text-sm text-muted">{titleCase(quote.vendor.category)} · {quote.service}</div>
                </td>
                <td>{money(quote.amountCents)}</td>
                <td><StatusPill value={quote.status} /></td>
                <td>
                  {canWriteEvent(user, quote.event) && quote.status !== "booked" ? (
                    <form action={setQuoteStatus}>
                      <input type="hidden" name="id" value={quote.id} />
                      <input type="hidden" name="status" value="booked" />
                      <input type="hidden" name="returnTo" value="/desk/quotes" />
                      <button className="btn small" type="submit">Book</button>
                    </form>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
