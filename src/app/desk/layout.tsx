import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { WorkspaceShell } from "@/components/workspace-shell";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const pathname = (await headers()).get("x-pathname") || "/desk";
  const unread = await prisma.notification.count({ where: { userId: user.id, read: false } });
  return (
    <WorkspaceShell user={user} area="desk" pathname={pathname} unread={unread}>
      {children}
    </WorkspaceShell>
  );
}
