import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canReadEvent, canWriteEvent } from "@/lib/access";
import { isBudgetWatchEnabled } from "@/lib/settings";
import { EventBoard } from "@/components/event-board";
import { Crumbs, Flash } from "@/components/ui";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { deleteEvent } from "@/server/workspace-actions";

export default async function EventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string; warning?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      owner: { select: { name: true, email: true } },
      quotes: { include: { vendor: true }, orderBy: { createdAt: "asc" } },
      tasks: { orderBy: { dueOn: "asc" } },
    },
  });
  if (!event || !canReadEvent(user, event)) notFound();
  const watchOn = await isBudgetWatchEnabled();
  const canWrite = canWriteEvent(user, event);
  return (
    <div>
      <Crumbs items={[{ href: "/desk/events", label: "Events" }, { label: event.name }]} />
      <Flash notice={query.notice} error={query.error} warning={query.warning} />
      <div className="mt-4">
        <EventBoard event={event} watchOn={watchOn} canWrite={canWrite} />
      </div>
      {canWrite ? (
        <div className="mt-6">
          <ConfirmSubmit action={deleteEvent} message="Delete this event and its quotes and tasks?" label="Delete event" hidden={{ id: event.id }} />
        </div>
      ) : null}
    </div>
  );
}
