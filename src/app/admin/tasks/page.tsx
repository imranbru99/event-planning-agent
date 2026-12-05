import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { longDate } from "@/lib/format";
import { PageIntro, StatusPill } from "@/components/ui";

export default async function AdminTasksPage() {
  const tasks = await prisma.task.findMany({
    include: { event: true, assignee: true },
    orderBy: { dueOn: "asc" },
  });
  return (
    <div>
      <PageIntro kicker="Run of show" title="All tasks" lede="Due dates across the studio." />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Task</th>
              <th>Event</th>
              <th>Due</th>
              <th>Assignee</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>{task.title}</td>
                <td><Link href={`/admin/events/${task.eventId}`}>{task.event.name}</Link></td>
                <td>{longDate(task.dueOn)}</td>
                <td>{task.assignee?.name || "Unassigned"}</td>
                <td><StatusPill value={task.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
