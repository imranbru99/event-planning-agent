import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canWriteEvent, eventScope } from "@/lib/access";
import { longDate } from "@/lib/format";
import { setTaskStatus } from "@/server/workspace-actions";
import { Flash, PageIntro, StatusPill } from "@/components/ui";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const tasks = await prisma.task.findMany({
    where: { event: eventScope(user) },
    include: { event: true },
    orderBy: { dueOn: "asc" },
  });
  return (
    <div>
      <PageIntro kicker="Run of show" title="Tasks" lede="Every open item across the events you can see." />
      <Flash notice={query.notice} error={query.error} />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Event</th>
              <th>Due</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>{task.title}</td>
                <td><Link href={`/desk/events/${task.eventId}`}>{task.event.name}</Link></td>
                <td>{longDate(task.dueOn)}</td>
                <td><StatusPill value={task.status} /></td>
                <td>
                  {canWriteEvent(user, task.event) && task.status !== "done" ? (
                    <form action={setTaskStatus}>
                      <input type="hidden" name="id" value={task.id} />
                      <input type="hidden" name="status" value="done" />
                      <input type="hidden" name="returnTo" value="/desk/tasks" />
                      <button className="btn small" type="submit">Done</button>
                    </form>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tasks.length === 0 ? <p className="p-4">No tasks yet.</p> : null}
      </div>
    </div>
  );
}
