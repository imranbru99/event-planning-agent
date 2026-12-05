import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canWriteEvent } from "@/lib/access";
import { budgetSnapshot } from "@/lib/budget";
import { isBudgetWatchEnabled } from "@/lib/settings";
import { money } from "@/lib/format";
import { saveQuote } from "@/server/workspace-actions";
import { QuoteForm } from "@/components/forms";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function EventQuotesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; quote?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const event = await prisma.event.findUnique({ where: { id }, include: { quotes: true } });
  if (!event || !canWriteEvent(user, event)) notFound();
  const [vendors, watchOn, editing] = await Promise.all([
    prisma.vendor.findMany({ orderBy: { name: "asc" } }),
    isBudgetWatchEnabled(),
    query.quote ? prisma.vendorQuote.findFirst({ where: { id: query.quote, eventId: id } }) : Promise.resolve(null),
  ]);
  const snap = budgetSnapshot(event.budgetCents, event.quotes);
  return (
    <div>
      <Crumbs items={[{ href: `/desk/events/${id}`, label: event.name }, { label: "Quotes" }]} />
      <PageIntro
        kicker="Quotes"
        title="Add a vendor line"
        lede={`Booked quotes total ${money(snap.bookedCents)}. ${snap.remainingCents < 0 ? `${money(Math.abs(snap.remainingCents))} is already past the budget.` : `${money(snap.remainingCents)} remains.`} Budget watch is ${watchOn ? "on" : "off"}.`}
      />
      <Flash error={query.error} />
      {vendors.length === 0 ? (
        <p>Add a vendor before you can attach a quote.</p>
      ) : (
        <QuoteForm
          action={saveQuote}
          eventId={id}
          vendors={vendors}
          returnTo={`/desk/events/${id}`}
          quote={editing || undefined}
        />
      )}
    </div>
  );
}
