import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canWriteEvent } from "@/lib/access";
import { saveEvent } from "@/server/workspace-actions";
import { EventForm } from "@/components/forms";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function EditEventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event || !canWriteEvent(user, event)) notFound();
  return (
    <div>
      <Crumbs items={[{ href: "/desk/events", label: "Events" }, { href: `/desk/events/${id}`, label: event.name }, { label: "Edit" }]} />
      <PageIntro kicker="Edit" title={event.name} lede="Changing the budget changes the remainder the coordinator uses." />
      <Flash error={query.error} />
      <EventForm action={saveEvent} submit="Save event" event={event} returnTo={`/desk/events/${id}`} />
    </div>
  );
}
