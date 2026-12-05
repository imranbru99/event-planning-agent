import { prisma } from "@/lib/prisma";
import { centsToInput } from "@/lib/format";
import { parseFeatures } from "@/lib/validators";
import { deletePlan, savePlan } from "@/server/content-actions";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Flash, PageIntro } from "@/components/ui";

export default async function AdminPricingPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageIntro kicker="Plans" title="Price list" lede="These numbers are published on the site. Hostwork does not collect payment." />
      <Flash notice={query.notice} error={query.error} />
      <form action={savePlan} className="paper mb-6 grid gap-3">
        <h2 className="font-serif text-3xl">New plan</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="field"><span>Name</span><input name="name" required /></label>
          <label className="field"><span>Price in dollars</span><input name="price" required placeholder="0.00" /></label>
          <label className="field">
            <span>Interval</span>
            <select name="interval" defaultValue="month">
              <option value="month">Month</option>
              <option value="year">Year</option>
            </select>
          </label>
          <label className="field"><span>Sort</span><input name="sortOrder" defaultValue="3" /></label>
        </div>
        <label className="field"><span>Description</span><textarea name="description" required /></label>
        <label className="field"><span>Features, one per line</span><textarea name="features" required /></label>
        <label className="flex items-center gap-2"><input type="checkbox" name="highlighted" /> <span>Highlighted</span></label>
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked /> <span>Active</span></label>
        <button className="btn w-fit" type="submit">Save plan</button>
      </form>
      <div className="grid gap-4">
        {plans.map((plan) => (
          <div key={plan.id} className="grid gap-2">
            <form action={savePlan} className="paper grid gap-3">
              <input type="hidden" name="id" value={plan.id} />
              <div className="grid gap-3 md:grid-cols-2">
                <label className="field"><span>Name</span><input name="name" defaultValue={plan.name} required /></label>
                <label className="field"><span>Price in dollars</span><input name="price" defaultValue={centsToInput(plan.priceCents)} required /></label>
                <label className="field">
                  <span>Interval</span>
                  <select name="interval" defaultValue={plan.interval}>
                    <option value="month">Month</option>
                    <option value="year">Year</option>
                  </select>
                </label>
                <label className="field"><span>Sort</span><input name="sortOrder" defaultValue={String(plan.sortOrder)} /></label>
              </div>
              <label className="field"><span>Description</span><textarea name="description" defaultValue={plan.description} required /></label>
              <label className="field"><span>Features, one per line</span><textarea name="features" defaultValue={parseFeatures(plan.features).join("\n")} required /></label>
              <label className="flex items-center gap-2"><input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} /> <span>Highlighted</span></label>
              <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={plan.active} /> <span>Active</span></label>
              <button className="btn small w-fit" type="submit">Save</button>
            </form>
            <ConfirmSubmit action={deletePlan} message="Remove this plan?" label="Remove plan" hidden={{ id: plan.id }} />
          </div>
        ))}
      </div>
    </div>
  );
}
