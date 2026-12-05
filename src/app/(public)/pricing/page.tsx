import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/format";
import { parseFeatures } from "@/lib/validators";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  return (
    <article className="mx-auto w-[min(1100px,calc(100%-1.5rem))] py-14">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Studio shapes</p>
      <h1 className="mt-2 font-serif text-6xl leading-none">A price list, not a checkout.</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Hostwork publishes these plans so a studio can see what the desk includes. There is no payment processor and no card form. Talk to the studio if you want a house account.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <section key={plan.id} className={`paper flex flex-col ${plan.highlighted ? "outline outline-2 outline-[#7f1d1d]" : ""}`}>
            <h2 className="font-serif text-4xl">{plan.name}</h2>
            <p className="font-serif text-5xl text-wine">
              {money(plan.priceCents)}
              <span className="text-lg text-muted"> / {plan.interval}</span>
            </p>
            <p className="mt-2 text-muted">{plan.description}</p>
            <ul className="mt-4 grid flex-1 gap-2">
              {parseFeatures(plan.features).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <Link className="btn mt-6" href="/contact">
              Write the studio
            </Link>
          </section>
        ))}
      </div>
    </article>
  );
}
