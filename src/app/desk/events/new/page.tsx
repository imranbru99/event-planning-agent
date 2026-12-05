import { saveEvent } from "@/server/workspace-actions";
import { EventForm } from "@/components/forms";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function NewEventPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  return (
    <div>
      <Crumbs items={[{ href: "/desk/events", label: "Events" }, { label: "New" }]} />
      <PageIntro kicker="New event" title="Open an evening" lede="Set the date and the budget. Quotes come after the event exists." />
      <Flash error={query.error} />
      <EventForm action={saveEvent} submit="Create event" />
    </div>
  );
}
