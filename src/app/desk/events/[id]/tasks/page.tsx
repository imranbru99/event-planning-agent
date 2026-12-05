import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canWriteEvent } from "@/lib/access";
import { saveTask } from "@/server/workspace-actions";
import { TaskForm } from "@/components/forms";
import { Crumbs, Flash, PageIntro } from "@/components/ui";

export default async function EventTasksPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; task?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const user = await requireUser();
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event || !canWriteEvent(user, event)) notFound();
  const editing = query.task ? await prisma.task.findFirst({ where: { id: query.task, eventId: id } }) : null;
  return (
    <div>
      <Crumbs items={[{ href: `/desk/events/${id}`, label: event.name }, { label: "Tasks" }]} />
      <PageIntro kicker="Tasks" title="Work before the doors" lede="Due dates sit on the run of show. Marking a task done does not change the budget." />
      <Flash error={query.error} />
      <TaskForm action={saveTask} eventId={id} returnTo={`/desk/events/${id}`} task={editing || undefined} />
    </div>
  );
}
