import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { money, titleCase } from "@/lib/format";
import { PageIntro, StatusPill } from "@/components/ui";

export default async function AdminQuotesPage() {
  const quotes = await prisma.vendorQuote.findMany({
    include: { event: true, vendor: true },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <div>
      <PageIntro kicker="Quotes" title="Studio quotes" lede="Requested, booked, and declined lines across every event." actions={<a className="btn ghost" href="/admin/export/quotes">Download CSV</a>} />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Vendor</th>
              <th>Service</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((quote) => (
              <tr key={quote.id}>
                <td><Link href={`/admin/events/${quote.eventId}`}>{quote.event.name}</Link></td>
                <td>{quote.vendor.name}<div className="text-sm text-muted">{titleCase(quote.vendor.category)}</div></td>
                <td>{quote.service}</td>
                <td>{money(quote.amountCents)}<div className="text-sm text-muted">{quote.amountCents.toLocaleString("en-US")} cents</div></td>
                <td><StatusPill value={quote.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
