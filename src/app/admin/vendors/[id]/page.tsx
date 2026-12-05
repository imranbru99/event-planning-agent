import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { longDate, money, titleCase } from "@/lib/format";
import { Crumbs, PageIntro, StatusPill } from "@/components/ui";

export default async function AdminVendorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vendor = await prisma.vendor.findUnique({
    where: { id },
    include: { quotes: { include: { event: true } }, createdBy: true },
  });
  if (!vendor) notFound();
  return (
    <div>
      <Crumbs items={[{ href: "/admin/vendors", label: "Vendors" }, { label: vendor.name }]} />
      <PageIntro
        kicker={titleCase(vendor.category)}
        title={vendor.name}
        lede={`${vendor.contactName || "No contact"} · ${vendor.email || "no email"} · ${vendor.city || "no city"}`}
        actions={<Link className="btn ghost" href={`/desk/vendors/${vendor.id}/edit`}>Edit on the desk</Link>}
      />
      {vendor.notes ? <p className="paper mb-4">{vendor.notes}</p> : null}
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Date</th>
              <th>Service</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {vendor.quotes.map((quote) => (
              <tr key={quote.id}>
                <td><Link href={`/admin/events/${quote.eventId}`}>{quote.event.name}</Link></td>
                <td>{longDate(quote.event.date)}</td>
                <td>{quote.service}</td>
                <td>{money(quote.amountCents)}</td>
                <td><StatusPill value={quote.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
