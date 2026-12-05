import { headers } from "next/headers";
import { getCurrentUser } from "@/lib/session";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const path = (await headers()).get("x-pathname") || "/";
  return (
    <>
      <SiteHeader user={user} path={path} />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
