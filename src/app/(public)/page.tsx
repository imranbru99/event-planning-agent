import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { budgetSnapshot } from "@/lib/budget";
import { money } from "@/lib/format";
import { parseFeatures } from "@/lib/validators";
import { BudgetLedger } from "@/components/ui";

export default async function HomePage() {
  const [testimonials, plans] = await Promise.all([
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { createdAt: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);
  const over = budgetSnapshot(800000, [
    { amountCents: 520000, status: "booked" },
    { amountCents: 410000, status: "booked" },
    { amountCents: 180000, status: "requested" },
  ]);
  const within = budgetSnapshot(1200000, [
    { amountCents: 350000, status: "booked" },
    { amountCents: 280000, status: "booked" },
    { amountCents: 90000, status: "declined" },
  ]);

  return (
    <div>
      <section className="mx-auto grid w-[min(1120px,calc(100%-1.5rem))] items-center gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-wine">Catering · venue · music</p>
          <h1 className="mt-3 font-serif text-6xl leading-[0.92] text-ink md:text-7xl">The evening stays inside the budget.</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Hostwork is the desk where a planner keeps one event, the vendors on it, the tasks that lead up to it, and a budget stored in cents. When a quote is larger than the money left, the coordinator says so.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="btn" href="/register">Open a desk</Link>
            <Link className="btn ghost" href="/method">See the budget watch</Link>
          </div>
        </div>
        <div className="grid gap-4">
          <BudgetLedger name="Sample rehearsal dinner" budgetCents={over.budgetCents} bookedCents={over.bookedCents} watchOn />
          <BudgetLedger name="Sample garden lunch" budgetCents={within.budgetCents} bookedCents={within.bookedCents} watchOn />
        </div>
      </section>

      <section className="mx-auto grid w-[min(1120px,calc(100%-1.5rem))] gap-4 pb-8 md:grid-cols-3">
        {[
          ["01", "Catering", "A seated dinner is a booked line. A tasting menu still requested does not spend the budget until you book it."],
          ["02", "Venue", "The hall, the lawn, or the loft is its own quote. Decline it and the cents come back to the remainder."],
          ["03", "Music", "A quartet can sit as requested. If the fee is larger than what is left, the coordinator warns before you book it."],
        ].map(([index, title, body]) => (
          <article key={title} className="paper">
            <p className="font-serif text-4xl text-wine">{index}</p>
            <h2 className="font-serif text-3xl">{title}</h2>
            <p className="mt-2 text-muted">{body}</p>
          </article>
        ))}
      </section>

      <section className="mx-auto w-[min(1120px,calc(100%-1.5rem))] py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-5xl">How the desk answers</h2>
          <Link href="/stories">Read both sample evenings</Link>
        </div>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Write the budget in cents", "Eight thousand dollars is stored as 800000 cents. Every quote uses the same unit."],
            ["Book only what you mean", "Requested and declined quotes stay visible. Only booked quotes consume the budget."],
            ["Let the coordinator speak", "A background job named BUDGET_CHECK sums booked quotes and warns the planner when the total passes the budget."],
          ].map(([title, body], index) => (
            <li key={title} className="border-t border-line pt-4">
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Step {index + 1}</p>
              <h3 className="font-serif text-3xl">{title}</h3>
              <p className="text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto grid w-[min(1120px,calc(100%-1.5rem))] gap-4 py-8 lg:grid-cols-3">
        {testimonials.map((item) => (
          <blockquote key={item.id} className="paper">
            <p className="font-serif text-2xl leading-snug">&ldquo;{item.quote}&rdquo;</p>
            <footer className="mt-4 text-sm text-muted">
              {item.author}, {item.role} at {item.company}
            </footer>
          </blockquote>
        ))}
      </section>

      <section className="mx-auto w-[min(1120px,calc(100%-1.5rem))] py-8">
        <h2 className="font-serif text-5xl">Desk shapes</h2>
        <p className="mt-2 max-w-2xl text-muted">These figures describe the studio. Hostwork does not collect a card payment.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.id} className={`paper ${plan.highlighted ? "outline outline-2 outline-[#7f1d1d]" : ""}`}>
              <h3 className="font-serif text-3xl">{plan.name}</h3>
              <p className="font-serif text-4xl text-wine">{money(plan.priceCents)}<span className="text-base text-muted"> / {plan.interval}</span></p>
              <p className="mt-2 text-muted">{plan.description}</p>
              <ul className="mt-3 grid gap-1 text-sm">
                {parseFeatures(plan.features).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
