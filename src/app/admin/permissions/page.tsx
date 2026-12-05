import { prisma } from "@/lib/prisma";
import { PageIntro } from "@/components/ui";

export default async function PermissionsPage() {
  const [permissions, roles] = await Promise.all([
    prisma.permission.findMany({ orderBy: { key: "asc" }, include: { roles: { include: { role: true } } } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageIntro kicker="Access" title="Permission matrix" lede="A read-only map of which role holds which key. Edit a role to change it." />
      <div className="table-wrap paper">
        <table>
          <thead>
            <tr>
              <th>Permission</th>
              {roles.map((role) => <th key={role.id}>{role.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {permissions.map((permission) => {
              const holders = new Set(permission.roles.map((row) => row.roleId));
              return (
                <tr key={permission.id}>
                  <td>
                    <strong>{permission.key}</strong>
                    <div className="text-sm text-muted">{permission.description}</div>
                  </td>
                  {roles.map((role) => (
                    <td key={role.id}>{holders.has(role.id) ? "Yes" : "—"}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
