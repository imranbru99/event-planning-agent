import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canWriteEvent } from "@/lib/access";
import { isBudgetWatchEnabled } from "@/lib/settings";
import { EventBoard } from "@/components/event-board";
import { Crumbs } from "@/components/ui";

export default async function AdminEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      owner: { select: { name: true, email: true } },
      quotes: { include: { vendor: true }, orderBy: { createdAt: "asc" } },
      tasks: { orderBy: { dueOn: "asc" } },
    },
  });
  if (!event) notFound();
  const watchOn = await isBudgetWatchEnabled();
  return (
    <div>
      <Crumbs items={[{ href: "/admin/events", label: "Events" }, { label: event.name }]} />
      <EventBoard event={event} watchOn={watchOn} canWrite={canWriteEvent(user, event)} />
    </div>
  );
}
