import { prisma } from "@/lib/prisma";
import { saveSettings } from "@/server/system-actions";
import { Flash, PageIntro } from "@/components/ui";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const rows = await prisma.setting.findMany();
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  const watch = map.budgetWatchEnabled !== "false";
  return (
    <div>
      <PageIntro kicker="House" title="Settings" lede="The budget watch flag decides whether the coordinator speaks." />
      <Flash notice={query.notice} error={query.error} />
      <form action={saveSettings} className="paper grid max-w-xl gap-4">
        <label className="field"><span>Studio name</span><input name="orgName" defaultValue={map.orgName || "Hostwork"} required /></label>
        <label className="field"><span>Support email</span><input name="supportEmail" defaultValue={map.supportEmail || "hello@hostwork.test"} required /></label>
        <label className="field"><span>Default city</span><input name="cityDefault" defaultValue={map.cityDefault || ""} /></label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="budgetWatchEnabled" defaultChecked={watch} />
          <span>budgetWatchEnabled — warn when booked quotes pass the budget</span>
        </label>
        <button className="btn w-fit" type="submit">Save settings</button>
      </form>
    </div>
  );
}
