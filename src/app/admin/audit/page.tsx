import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { dateTime } from "@/lib/format";
import { PageIntro, SearchForm } from "@/components/ui";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const actor = await requireUser();
  const q = ((await searchParams).q || "").trim();
  const rows = await prisma.auditLog.findMany({
    where: q ? { OR: [{ action: { contains: q } }, { entityType: { contains: q } }] } : {},
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <div>
      <PageIntro kicker="Record" title="Audit log" lede="Sign-ins, quote changes, role edits, and budget checks." />
      <SearchForm action="/admin/audit" q={q} placeholder="Filter by action or entity" />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Who</th>
              <th>Action</th>
              <th>Entity</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{dateTime(row.createdAt, actor.timezone)}</td>
                <td>{row.user?.name || "System"}</td>
                <td>{row.action}</td>
                <td>{row.entityType}{row.entityId ? ` · ${row.entityId.slice(0, 8)}` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
