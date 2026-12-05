import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { hasPerm, eventScope } from "@/lib/access";
import { budgetSnapshot } from "@/lib/budget";
import { isBudgetWatchEnabled } from "@/lib/settings";
import { BudgetLedger, PageIntro } from "@/components/ui";
import { runBudgetJob } from "@/server/system-actions";

export default async function BudgetPage() {
  const user = await requireUser();
  const [events, watchOn] = await Promise.all([
    prisma.event.findMany({
      where: eventScope(user),
      include: { quotes: true },
      orderBy: { date: "asc" },
    }),
    isBudgetWatchEnabled(),
  ]);
  return (
    <div>
      <PageIntro
        kicker="Coordinator"
        title="Budget watch"
        lede={watchOn ? "The watch is on. Booked quotes are compared with each budget." : "The watch is off. Totals stay visible, and warnings stay quiet."}
      />
      {hasPerm(user, "jobs.manage") ? (
        <form action={runBudgetJob} className="mb-6">
          <button className="btn" type="submit">Run BUDGET_CHECK</button>
        </form>
      ) : (
        <p className="mb-6 text-sm text-muted">A staff member runs the studio-wide check from the back office.</p>
      )}
      <div className="grid gap-4">
        {events.map((event) => {
          const snap = budgetSnapshot(event.budgetCents, event.quotes);
          return (
            <Link key={event.id} href={`/desk/events/${event.id}`} className="no-underline">
              <BudgetLedger name={event.name} budgetCents={snap.budgetCents} bookedCents={snap.bookedCents} watchOn={watchOn} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
