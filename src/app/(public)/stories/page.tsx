import type { Metadata } from "next";
import Link from "next/link";
import { budgetSnapshot } from "@/lib/budget";
import { money } from "@/lib/format";
import { BudgetLedger } from "@/components/ui";

export const metadata: Metadata = { title: "Stories" };

export default function StoriesPage() {
  const ashford = budgetSnapshot(800000, [
    { amountCents: 520000, status: "booked" },
    { amountCents: 410000, status: "booked" },
    { amountCents: 180000, status: "requested" },
  ]);
  const linden = budgetSnapshot(1200000, [
    { amountCents: 350000, status: "booked" },
    { amountCents: 280000, status: "booked" },
    { amountCents: 90000, status: "declined" },
    { amountCents: 90000, status: "requested" },
  ]);
  return (
    <article className="mx-auto w-[min(1000px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Two evenings</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">One past the budget. One inside it.</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        These figures are the same sums the seeded studio uses. Sign in as the planner to see them as live events.
      </p>
      <div className="mt-8 grid gap-8">
        <section className="grid gap-4 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-4xl">Ashford rehearsal dinner</h2>
            <p className="mt-2 text-muted">
              Harbor Hall is booked at {money(520000)} and Marlowe Catering at {money(410000)}. Together that is {money(ashford.bookedCents)} against a {money(800000)} budget. North Quartet is still requested at {money(180000)}, which also sits beyond the remainder.
            </p>
          </div>
          <BudgetLedger name="Ashford rehearsal dinner" budgetCents={ashford.budgetCents} bookedCents={ashford.bookedCents} watchOn />
        </section>
        <section className="grid gap-4 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-4xl">Linden garden lunch</h2>
            <p className="mt-2 text-muted">
              Linden Orchard is booked at {money(350000)} and Green Table at {money(280000)}. Booked cents total {money(linden.bookedCents)} inside a {money(1200000)} budget. A declined trio is ignored. A smaller acoustic quote of {money(90000)} still fits.
            </p>
          </div>
          <BudgetLedger name="Linden garden lunch" budgetCents={linden.budgetCents} bookedCents={linden.bookedCents} watchOn />
        </section>
      </div>
      <p className="mt-8">
        <Link className="btn" href="/login">Sign in and open the live events</Link>
      </p>
    </article>
  );
}
