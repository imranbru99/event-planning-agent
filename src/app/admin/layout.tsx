import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { hasPerm } from "@/lib/access";
import { WorkspaceShell } from "@/components/workspace-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (!hasPerm(user, "admin.access")) redirect("/forbidden");
  const pathname = (await headers()).get("x-pathname") || "/admin";
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
  return (
    <WorkspaceShell user={user} area="admin" pathname={pathname} unread={unread}>
      {children}
    </WorkspaceShell>
  );
}
