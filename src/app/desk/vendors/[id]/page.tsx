import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canDeleteVendor, canWriteVendor, eventScope } from "@/lib/access";
import { longDate, money, titleCase } from "@/lib/format";
import { deleteVendor } from "@/server/workspace-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Crumbs, PageIntro, StatusPill } from "@/components/ui";

export default async function VendorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const vendor = await prisma.vendor.findUnique({
    where: { id },
    include: {
      createdBy: { select: { name: true } },
      quotes: { include: { event: true }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!vendor) notFound();
  const visible = vendor.quotes.filter((quote) => {
    const scope = eventScope(user);
    if ("ownerId" in scope && scope.ownerId) return quote.event.ownerId === user.id;
    return true;
  });
  return (
    <div>
      <Crumbs items={[{ href: "/desk/vendors", label: "Vendors" }, { label: vendor.name }]} />
      <PageIntro
        kicker={titleCase(vendor.category)}
        title={vendor.name}
        lede={[vendor.contactName, vendor.email, vendor.phone, vendor.city].filter(Boolean).join(" · ") || "No contact details yet."}
        actions={
          canWriteVendor(user, vendor) ? <Link className="btn" href={`/desk/vendors/${vendor.id}/edit`}>Edit</Link> : undefined
        }
      />
      {vendor.notes ? <p className="paper mb-4">{vendor.notes}</p> : null}
      <p className="mb-3 text-sm text-muted">Added by {vendor.createdBy?.name || "the studio"}.</p>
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
            {visible.map((quote) => (
              <tr key={quote.id}>
                <td><Link href={`/desk/events/${quote.event.id}`}>{quote.event.name}</Link></td>
                <td>{longDate(quote.event.date)}</td>
                <td>{quote.service}</td>
                <td>{money(quote.amountCents)}</td>
                <td><StatusPill value={quote.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 ? <p className="p-4">No quotes on events you can see.</p> : null}
      </div>
      {canDeleteVendor(user, vendor) ? (
        <div className="mt-4">
          <ConfirmSubmit action={deleteVendor} message="Delete this vendor? Quotes must be gone first." label="Delete vendor" hidden={{ id: vendor.id, returnTo: `/desk/vendors/${vendor.id}` }} />
        </div>
      ) : null}
    </div>
  );
}
